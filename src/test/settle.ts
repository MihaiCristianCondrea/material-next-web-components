/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** Lets everything inside `root` finish coming in, so positions can be measured. */
export const settle = async (root: Element) => {
  // An element starts to come in just after its first render.
  await new Promise((resolve) => setTimeout(resolve));
  for (const animation of root.getAnimations({subtree: true}))
    if (animation.effect?.getComputedTiming().endTime !== Infinity)
      animation.finish();
};
