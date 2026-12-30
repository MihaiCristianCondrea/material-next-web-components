/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Entrances as they are made. A busy machine can pause for longer than one lasts, so a test that looks for a running
 * animation can miss it.
 */
const made = new WeakMap<Element, Animation[]>();

const animate = Element.prototype.animate;
Element.prototype.animate = function (...args) {
  const animation = animate.apply(this, args);
  made.set(this, [...entrancesOf(this), animation]);
  return animation;
};

export const entrancesOf = (el: Element) => made.get(el) ?? [];

/** The element enters now or has entered. */
export const entered = (el: Element) =>
  entrancesOf(el).some(({playState}) => /running|finished/.test(playState));

export const delaysOf = (el: Element) =>
  entrancesOf(el).map(({effect}) => effect!.getTiming().delay);
