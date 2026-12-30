/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {noChange, type ReactiveController, type ReactiveElement} from 'lit';
import {
  Directive,
  PartType,
  directive,
  type ElementPart,
  type PartInfo,
} from 'lit/directive.js';
import {ancestor, drawnIn} from '../internal/ancestor.js';
import {installSprings, spring, springCurve, stillMotion} from './springs.js';

/** `componentEntrance` waits this long per component, and stops adding delay after `LAST_STEP`. */
const STEP_MS = 50;
const LAST_STEP = 16;

interface Entrance {
  index?: number;
  animations: Animation[];
}

/** What has not come into view yet, by the element whose view starts it. */
const waiting = new Map<Element, Entrance[]>();
/** What is waiting or on its way in. */
const entering = new WeakSet<Element>();
let observer: IntersectionObserver | undefined;

const settled = (el: Element) => {
  if (
    stillMotion() ||
    ancestor(el, '[data-motion="none"], [data-motion="frame"]')
  )
    return true;
  // A gallery's thumbnails show the settled screen.
  const screen = ancestor(el, 'mnw-android-screen');
  return !!screen && !screen.hasAttribute('interactive');
};

/** Plays what came into view together, one after another within each preview screen or the page. */
const onSeen = (entries: IntersectionObserverEntry[]) => {
  const steps = new Map<Element | null, number>();
  for (const {isIntersecting, target} of entries) {
    const entrances = isIntersecting && waiting.get(target);
    if (!entrances) continue;
    observer!.unobserve(target);
    waiting.delete(target);
    const scope = ancestor(target, 'mnw-android-screen');
    for (const {index, animations} of entrances) {
      const step = index ?? steps.get(scope) ?? 0;
      steps.set(scope, step + 1);
      for (const animation of animations) {
        animation.effect?.updateTiming({
          delay: Math.min(step, LAST_STEP) * STEP_MS,
        });
        animation.play();
      }
    }
  }
};

/** Shows everything that has not been seen yet, as paper has no scrolling. */
const settleAll = () => {
  for (const entrances of waiting.values())
    for (const {animations} of entrances)
      for (const animation of animations) animation.cancel();
  waiting.clear();
  observer?.disconnect();
};

const observe = () => {
  if (!observer) {
    observer = new IntersectionObserver(onSeen);
    globalThis.addEventListener('beforeprint', settleAll);
  }
  // What left the page before it was seen must not come back hidden.
  for (const [target, entrances] of waiting) {
    if (target.isConnected) continue;
    observer.unobserve(target);
    waiting.delete(target);
    for (const {animations} of entrances)
      for (const animation of animations) animation.cancel();
  }
  return observer;
};

const animated = (el: HTMLElement) => {
  installSprings();
  const fade = springCurve(spring('slowEffects'));
  const rise = springCurve(spring('defaultSpatial'));
  return [
    el.animate([{opacity: 0}, {}], {...fade, fill: 'backwards'}),
    el.animate([{translate: '0 32px', scale: 0.98}, {}], {
      ...rise,
      fill: 'backwards',
    }),
  ];
};

/**
 * App Toolkit's `componentEntrance()` for an element already on the page: it fades in and rises into place the first
 * time it comes into view, 50 ms after the one before it, or after the ones before `index`. Inside an element marked
 * `data-entrance`, everything enters when that element comes into view.
 *
 * Nothing moves with reduced motion, in captures and videos (`data-motion="frame"`), or inside `data-motion="none"`.
 */
export const enter = (el: HTMLElement, index?: number) => {
  if (
    !el.isConnected ||
    !el.animate ||
    !('IntersectionObserver' in globalThis) ||
    settled(el)
  )
    return;
  const animations = animated(el);
  for (const animation of animations) animation.pause();
  entering.add(el);
  const done = () => entering.delete(el);
  animations[1].finished.then(done, done);
  const target = ancestor(el, '[data-entrance]') ?? el;
  observe().observe(target);
  waiting.set(target, [...(waiting.get(target) ?? []), {index, animations}]);
};

interface Added {
  el: HTMLElement;
  index?: number;
  /** Comes in with the element around it when that one enters too. */
  whole?: boolean;
}

let added: Added[] = [];

const start = () => {
  const batch = added;
  added = [];
  const together = new Set<Element>(batch.map(({el}) => el));
  const withParent = (el: Element): boolean => {
    const parent = drawnIn(el);
    return (
      !!parent &&
      (together.has(parent) || entering.has(parent) || withParent(parent))
    );
  };
  for (const {el, index, whole} of batch)
    if (!whole || !withParent(el)) enter(el, index);
};

/** `enter()` once the render that added the element is done, so a batch keeps its order. */
const enterSoon = (entry: Added) => {
  if (!added.length) queueMicrotask(start);
  added.push(entry);
};

class EntranceDirective extends Directive {
  private seen = false;

  constructor(part: PartInfo) {
    super(part);
    if (part.type !== PartType.ELEMENT)
      throw new Error('entrance() goes on an element: <div ${entrance()}>.');
  }

  override render(_index?: number) {
    return noChange;
  }

  override update(part: ElementPart, [index]: [number?]) {
    if (!this.seen) {
      this.seen = true;
      enterSoon({el: part.element as HTMLElement, index});
    }
    return noChange;
  }
}

/**
 * `enter()` in a template. It plays once, when the element first comes into view; a state change that keeps the element
 * does not repeat it.
 *
 *   html`<div class="card" ${entrance()}>...</div>`
 */
export const entrance = directive(EntranceDirective);

/** Enters its host as a whole the first time it is on a page. */
class EntranceController implements ReactiveController {
  private done = false;

  constructor(private readonly host: ReactiveElement) {
    host.addController(this);
  }

  hostConnected() {
    installSprings();
  }

  hostUpdated() {
    if (this.done) return;
    this.done = true;
    // A panel or a dialog brings what it holds.
    if (!ancestor(this.host, '[popover], dialog'))
      enterSoon({el: this.host, whole: true});
  }
}

/**
 * Lets a Lit element enter as a whole the first time it is on a page. One inside another that enters, or inside a
 * panel, comes in with it.
 *
 *   @customElement('app-card')
 *   @componentEntrance()
 *   class AppCard extends LitElement {}
 */
export const componentEntrance =
  () =>
  (element: typeof ReactiveElement): void =>
    element.addInitializer((host) => new EntranceController(host));
