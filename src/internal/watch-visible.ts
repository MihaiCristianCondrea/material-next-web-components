/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Reports whether an element is in view, now and on every change, until the returned function is called. A busy page can
 * hear of several changes at once, and then only the last one is true.
 */
export const watchVisible = (
  el: Element,
  onChange: (visible: boolean) => void,
  options?: IntersectionObserverInit
): (() => void) => {
  if (!('IntersectionObserver' in globalThis)) return () => {};
  const observer = new IntersectionObserver(
    (entries) => onChange(entries[entries.length - 1].isIntersecting),
    options
  );
  observer.observe(el);
  return () => observer.disconnect();
};
