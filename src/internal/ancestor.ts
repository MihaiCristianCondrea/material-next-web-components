/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** What an element is drawn in: its slot, its parent or the element whose shadow root holds it. */
export const drawnIn = (el: Element): Element | null =>
  el.assignedSlot ??
  el.parentElement ??
  (el.getRootNode() as Partial<ShadowRoot>).host ??
  null;

/** The closest element that matches, starting with the element itself, as they are drawn. */
export const ancestor = (el: Element, selector: string): Element | null => {
  for (let at: Element | null = el; at; at = drawnIn(at))
    if (at.matches(selector)) return at;
  return null;
};
