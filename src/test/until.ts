/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

const TURNS = 200;

/**
 * Resolves once `check()` holds. It counts its turns, about 3 seconds of them,
 * and not the clock: where there is no GPU the first 3D phone can block the
 * page for longer than any fair time limit.
 */
export const until = async (check: () => boolean, message = String(check)) => {
  for (let turns = 0; !check(); turns++) {
    if (turns === TURNS) throw new Error(`Timed out: ${message}`);
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
};
