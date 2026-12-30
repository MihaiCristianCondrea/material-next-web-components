/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {css} from 'lit';
import {pageArrives} from '../internal/page-motion.js';
import {stillMotion} from './springs.js';

/**
 * How one page gives way to another: `open` brings a page in from the end edge, `back` returns to the one under it, and
 * `next` and `previous` switch between destinations that sit beside each other in a tab bar.
 */
export type PageMove = 'open' | 'back' | 'next' | 'previous';

export interface PageTransitionOptions {
  move?: PageMove;
  /**
   * What stays where it is, such as the app bar. Asked before and after the update, and matched by position. An
   * `<mnw-app-shell>` keeps its app bar and its permanent drawer.
   */
  keep?: () => Iterable<Element | null | undefined>;
}

/**
 * The preview shell's page motion, with the slide capped for wide windows: a page opens over 450 ms on the emphasized
 * curve, tabs switch in 260 ms, and what arrives fades in over the start of its slide, on the page's own color.
 */
const styles = css`
  @keyframes mnw-page-in {
    from {
      translate: calc(var(--mnw-page-from) * var(--mnw-page-side, 1)) 0;
    }
  }
  @keyframes mnw-page-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes mnw-page-out {
    to {
      opacity: 0;
    }
  }
  html[data-mnw-move]::view-transition {
    background: var(--mnw-page-background);
  }
  html[data-mnw-move]::view-transition-image-pair(root) {
    isolation: auto;
  }
  html[data-mnw-move]::view-transition-old(root) {
    mix-blend-mode: normal;
    animation: mnw-page-out 90ms linear forwards;
  }
  html[data-mnw-move]::view-transition-new(root) {
    mix-blend-mode: normal;
    animation:
      mnw-page-in 260ms cubic-bezier(0.4, 0, 0.2, 1) backwards,
      mnw-page-fade 220ms linear backwards;
  }
  html:is([data-mnw-move='open'], [data-mnw-move='back'])::view-transition-new(
      root
    ) {
    animation:
      mnw-page-in 450ms cubic-bezier(0.2, 0, 0, 1) backwards,
      mnw-page-fade 120ms linear backwards;
  }
  html[data-mnw-move='open'] {
    --mnw-page-from: min(25vw, 160px);
  }
  html[data-mnw-move='back'] {
    --mnw-page-from: max(-8vw, -48px);
  }
  html[data-mnw-move='next'] {
    --mnw-page-from: min(20vw, 128px);
  }
  html[data-mnw-move='previous'] {
    --mnw-page-from: max(-20vw, -128px);
  }
  html[data-mnw-move]:dir(rtl) {
    --mnw-page-side: -1;
  }
  mnw-app-shell[data-mnw-kept]::part(top-app-bar) {
    view-transition-name: mnw-app-bar;
  }
  mnw-app-shell[data-mnw-kept][layout='permanent']::part(drawer) {
    view-transition-name: mnw-drawer;
  }
`;

let installed = false;

const installStyles = () => {
  if (installed || !styles.styleSheet) return;
  installed = true;
  document.adoptedStyleSheets = [
    ...document.adoptedStyleSheets,
    styles.styleSheet,
  ];
};

const named = new Set<HTMLElement>();

/** Names what stays, so each is a still picture of its own above the page. */
const name = (keep: Iterable<Element | null | undefined> = []) =>
  [...keep].forEach((el, i) => {
    if (!(el instanceof HTMLElement)) return;
    if (el.localName === 'mnw-app-shell') el.dataset.mnwKept = '';
    else el.style.viewTransitionName = `mnw-kept-${i}`;
    named.add(el);
  });

const clearNames = () => {
  for (const el of named) {
    el.style.viewTransitionName = '';
    delete el.dataset.mnwKept;
  }
  named.clear();
};

/** What is behind the pages while neither is solid: the browser would show white. */
const pageBackground = () =>
  [document.body, document.documentElement]
    .map((el) => getComputedStyle(el).backgroundColor)
    .find((color) => !/, 0\)$|^transparent$/.test(color)) ?? 'Canvas';

let running = 0;

/**
 * Changes the page with App Toolkit's screen transition. `update` puts the new page in place; load what it needs first,
 * because the old page stands still while it runs and no animation frame comes. Resolves once the new page is there; the
 * motion goes on by itself. Where nothing should move, or the browser has no view transitions, the page just changes.
 *
 *   await pageTransition(() => router.render(url), {move: 'open', keep: () => [appBar]});
 */
export const pageTransition = async (
  update: () => unknown,
  {move = 'open', keep}: PageTransitionOptions = {}
): Promise<void> => {
  if (
    stillMotion() ||
    !document.startViewTransition ||
    // A hidden page has nothing to animate, and its transition would wait.
    document.visibilityState !== 'visible'
  ) {
    await update();
    return;
  }
  installStyles();
  const root = document.documentElement;
  const id = ++running;
  root.dataset.mnwMove = move;
  root.style.setProperty('--mnw-page-background', pageBackground());
  name(keep?.());
  const transition = document.startViewTransition(async () => {
    pageArrives(transition.finished);
    await update();
    root.style.setProperty('--mnw-page-background', pageBackground());
    name(keep?.());
  });
  // A later page can cut this motion short; its own update still ran.
  transition.ready.catch(() => {});
  void transition.finished
    .catch(() => {})
    .then(() => {
      // Unless the next page is already on its way.
      if (id !== running) return;
      clearNames();
      delete root.dataset.mnwMove;
      root.style.removeProperty('--mnw-page-background');
    });
  await transition.updateCallbackDone;
};

/** Where a page starts from, as a share of its width and in pixels at most. */
const STARTS: Record<PageMove, [share: number, most: number]> = {
  open: [0.25, 160],
  back: [-0.08, 48],
  next: [0.2, 128],
  previous: [-0.2, 128],
};

/**
 * The same motion for a page inside an element, such as one view of a tabbed layout: call it on the new view once it is
 * on the page. The rest of the document does not move, and the view that was there is gone at once. Give the element
 * around it `overflow: clip`, so a view that comes in from beside it does not widen the page.
 */
export const slidePage = (page: HTMLElement, move: PageMove = 'open') => {
  if (stillMotion() || !page.animate) return;
  const {width} = page.getBoundingClientRect();
  const [share, most] = STARTS[move];
  const side = getComputedStyle(page).direction === 'rtl' ? -1 : 1;
  const from = Math.sign(share) * Math.min(Math.abs(share) * width, most);
  const beside = move === 'next' || move === 'previous';
  page.animate(
    {translate: [`${side * from}px 0`, '0 0']},
    beside
      ? {duration: 260, easing: 'cubic-bezier(0.4, 0, 0.2, 1)'}
      : {duration: 450, easing: 'cubic-bezier(0.2, 0, 0, 1)'}
  );
  page.animate({opacity: [0, 1]}, {duration: beside ? 220 : 120});
};
