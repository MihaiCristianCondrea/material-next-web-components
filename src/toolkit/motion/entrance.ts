/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {noChange} from 'lit';
import {
  Directive,
  PartType,
  directive,
  type ElementPart,
  type PartInfo,
} from 'lit/directive.js';

/** `componentEntrance` stops adding delay after this many components. */
const LAST_STEP = 16;

let waiting: Array<{el: HTMLElement; index?: number}> = [];

/** Starts what one render added, counted per screen in the order it was rendered. */
const start = () => {
  const added = waiting;
  waiting = [];
  const counts = new Map<Element, number>();
  for (const {el, index} of added) {
    const screen = el.closest('mnw-android-screen[interactive]');
    if (!el.isConnected || !screen || el.closest('[data-motion="frame"]'))
      continue;
    const step = index ?? counts.get(screen) ?? 0;
    counts.set(screen, step + 1);
    el.style.setProperty('--mnw-enter', String(Math.min(step, LAST_STEP)));
    el.toggleAttribute('data-enter', true);
  }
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
      if (!waiting.length) queueMicrotask(start);
      waiting.push({el: part.element as HTMLElement, index});
    }
    return noChange;
  }
}

/**
 * App Toolkit's `componentEntrance()`: the element fades in and rises into place when its screen opens, 50 ms after
 * the one before it. Elements are counted in the order they render, or by `index`. It plays once, when the element
 * appears; a state change that keeps the element does not repeat it, and captures and videos skip it.
 *
 *   html`<div class="card" ${entrance()}>...</div>`
 */
export const entrance = directive(EntranceDirective);
