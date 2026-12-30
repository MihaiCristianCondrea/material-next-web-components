/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {assert, fixture, html} from '@open-wc/testing';
import {LitElement, render} from 'lit';
import {customElement} from 'lit/decorators.js';
import '../loading-indicator.js';
import '../app-shell/index.js';
import '../marketing/index.js';
import {
  componentEntrance,
  enter,
  entrance,
  pageTransition,
  slidePage,
  type PageMove,
} from '../motion/index.js';
import {until} from './until.js';

@customElement('test-entering')
@componentEntrance()
class TestEntering extends LitElement {
  override render() {
    return html`<slot></slot>`;
  }
}

const delays = (el: Element) =>
  el.getAnimations().map(({effect}) => effect!.getTiming().delay);
const moves = (el: Element) => el.getAnimations().length > 0;
const plays = (el: Element) =>
  el.getAnimations().some(({playState}) => playState === 'running');
const pause = () => new Promise((resolve) => setTimeout(resolve, 60));

suite('entrance', () => {
  test('what appears together comes in one after another, and only once', async () => {
    const root = await fixture<HTMLElement>(html`<div></div>`);
    const draw = (extra = false) =>
      render(
        html`<p ${entrance()}>One</p>
          <p ${entrance()}>Two</p>
          ${extra ? html`<p ${entrance()}>Three</p>` : ''}`,
        root
      );
    draw();
    const [one, two] = root.querySelectorAll('p');
    await until(() => plays(one) && plays(two));
    assert.deepEqual(
      [delays(one), delays(two)],
      [
        [0, 0],
        [50, 50],
      ]
    );
    for (const el of [one, two])
      for (const animation of el.getAnimations()) animation.finish();
    draw(true);
    const three = root.querySelectorAll('p')[2];
    await until(() => plays(three));
    assert.deepEqual(delays(three), [0, 0], 'only what is new enters');
    assert.isFalse(moves(one));
  });

  test('waits until it is seen', async () => {
    const root = await fixture(
      html`<div style="height:100px;overflow:auto">
        <p style="margin-top:900px" ${entrance()}>Below</p>
      </div>`
    );
    const below = root.querySelector('p')!;
    await until(() => moves(below));
    await pause();
    assert.isFalse(plays(below));
    assert.equal(getComputedStyle(below).opacity, '0');
    root.scrollTop = 900;
    await until(() => plays(below));
  });

  test('a group enters together when the group is seen', async () => {
    const root = await fixture(
      html`<div style="height:100px;overflow:auto">
        <div data-entrance style="margin-top:900px;height:900px">
          <p ${entrance()}>First</p>
          <p style="margin-top:700px" ${entrance()}>Out of sight</p>
        </div>
      </div>`
    );
    const [first, last] = root.querySelectorAll('p');
    await until(() => moves(first) && moves(last));
    assert.isFalse(plays(first));
    root.scrollTop = 900;
    await until(() => plays(first) && plays(last));
    assert.deepEqual([delays(first)[0], delays(last)[0]], [0, 50]);
  });

  test('paper shows everything', async () => {
    const root = await fixture(
      html`<div style="height:100px;overflow:auto">
        <p style="margin-top:900px" ${entrance()}>Below</p>
      </div>`
    );
    const below = root.querySelector('p')!;
    await until(() => moves(below));
    dispatchEvent(new Event('beforeprint'));
    assert.equal(getComputedStyle(below).opacity, '1');
  });

  test('nothing enters in a capture, a still or a part that keeps still', async () => {
    const root = await fixture(
      html`<div>
        <div data-motion="none"><p>None</p></div>
        <div data-motion="frame"><p>Frame</p></div>
      </div>`
    );
    for (const el of root.querySelectorAll('p')) {
      enter(el);
      assert.isFalse(moves(el), el.textContent!);
    }
    document.documentElement.dataset.motion = 'frame';
    try {
      const p = root.appendChild(document.createElement('p'));
      enter(p);
      assert.isFalse(moves(p));
    } finally {
      delete document.documentElement.dataset.motion;
    }
  });

  test('an element enters as a whole, with the elements inside it', async () => {
    const outer = await fixture<TestEntering>(
      html`<test-entering><test-entering>Inner</test-entering></test-entering>`
    );
    const inner = outer.querySelector('test-entering')!;
    await until(() => plays(outer));
    await pause();
    assert.isFalse(moves(inner));
    const panel = await fixture(
      html`<div .popover=${'auto'}>
        <test-entering>In a panel</test-entering>
      </div>`
    );
    await pause();
    assert.isFalse(moves(panel.querySelector('test-entering')!));
  });

  test('every element of the library that is a component enters', async () => {
    for (const component of [
      html`<mnw-play-badge href="#"></mnw-play-badge>`,
      html`<mnw-screen-card heading="Home"></mnw-screen-card>`,
      html`<mnw-preview-controls></mnw-preview-controls>`,
    ]) {
      const el = await fixture(component);
      await until(() => plays(el), el.localName);
      el.remove();
    }
  });
});

suite('page transition', () => {
  test('changes the page and leaves nothing behind', async () => {
    const page = await fixture(
      html`<div>
        <header>Bar</header>
        <p>A</p>
      </div>`
    );
    const bar = page.querySelector('header')!;
    for (const move of ['open', 'back', 'next', 'previous'] as PageMove[]) {
      await pageTransition(
        async () => {
          await Promise.resolve();
          page.querySelector('p')!.textContent = move;
        },
        {move, keep: () => [bar, null]}
      );
      assert.equal(page.querySelector('p')!.textContent, move);
    }
    await until(() => !document.documentElement.dataset.mnwMove);
    assert.equal(bar.style.viewTransitionName, '');
  });

  test('an app shell keeps its app bar, and its drawer when it is permanent', async () => {
    if (!document.startViewTransition) return;
    const shell = await fixture<HTMLElement>(
      html`<mnw-app-shell heading="Notes" navigation-mode="permanent">
        <mnw-navigation-item slot="navigation" href="#"
          >Notes</mnw-navigation-item
        >
        <p>A</p>
      </mnw-app-shell>`
    );
    await pageTransition(() => (shell.querySelector('p')!.textContent = 'B'), {
      keep: () => [shell],
    });
    const parts = () =>
      document
        .getAnimations()
        .map(({effect}) => (effect as KeyframeEffect).pseudoElement ?? '')
        .join();
    await until(() => parts().includes('(mnw-app-bar)'));
    assert.include(parts(), '(mnw-drawer)');
    assert.include(parts(), '(root)');
    await until(() => !document.documentElement.dataset.mnwMove);
    assert.isFalse(shell.hasAttribute('data-mnw-kept'));
  });

  test('a failed page reaches the caller', async () => {
    let error: unknown;
    await pageTransition(() => Promise.reject(new Error('No page'))).catch(
      (e) => (error = e)
    );
    assert.equal((error as Error)?.message, 'No page');
    await until(() => !document.documentElement.dataset.mnwMove);
  });

  test('a view inside an element slides from its own side', async () => {
    const view = await fixture<HTMLElement>(
      html`<div style="width:200px">View</div>`
    );
    const from = (move: PageMove) => {
      slidePage(view, move);
      const [{effect}] = view.getAnimations();
      const [{translate}] = (effect as KeyframeEffect).getKeyframes();
      for (const animation of view.getAnimations()) animation.cancel();
      return parseFloat(String(translate));
    };
    assert.equal(from('open'), 50);
    assert.equal(from('back'), -16);
    assert.equal(from('previous'), -40);
    view.style.direction = 'rtl';
    assert.equal(from('open'), -50);
  });
});

suite('mnw-loading-indicator', () => {
  test('is decoration without a label, and progress with one', async () => {
    const el = await fixture<HTMLElementTagNameMap['mnw-loading-indicator']>(
      html`<mnw-loading-indicator></mnw-loading-indicator>`
    );
    const box = el.shadowRoot!.querySelector('div')!;
    assert.equal(box.getAttribute('aria-hidden'), 'true');
    assert.isFalse(box.hasAttribute('role'));
    el.label = 'Loading apps';
    await el.updateComplete;
    assert.equal(box.getAttribute('role'), 'progressbar');
    assert.equal(box.getAttribute('aria-label'), 'Loading apps');
    assert.isFalse(box.hasAttribute('aria-hidden'));
    await assert.isAccessible(el);
  });

  test('springs through seven shapes, and keeps the first in a capture', async () => {
    const root = await fixture(
      html`<div>
        <mnw-loading-indicator></mnw-loading-indicator>
        <div data-motion="frame">
          <mnw-loading-indicator></mnw-loading-indicator>
        </div>
      </div>`
    );
    const [moving, still] = [
      ...root.querySelectorAll('mnw-loading-indicator'),
    ].map((el) => el.shadowRoot!.querySelector('i')!);
    const morph = moving
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === 'morph')!;
    const shapes = (morph.effect as KeyframeEffect)
      .getKeyframes()
      .map(({clipPath}) => clipPath);
    assert.lengthOf(shapes, 8);
    assert.equal(new Set(shapes).size, 7);
    assert.equal(shapes[0], shapes[7]);
    assert.lengthOf(still.getAnimations(), 0);
    assert.match(getComputedStyle(still).clipPath, /^polygon/);
  });
});

declare global {
  interface HTMLElementTagNameMap {
    'test-entering': TestEntering;
  }
}
