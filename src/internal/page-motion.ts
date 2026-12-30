/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** The longest that work waits for a page to arrive. */
const PATIENCE_MS = 1000;

let arriving: Promise<unknown> = Promise.resolve();

/** Tells the rest of the library that a page is on its way in, until `arrival` settles. */
export const pageArrives = (arrival: Promise<unknown>) => {
  arriving = arrival;
};

/** Resolves once no page is on its way in, for work heavy enough to make its motion stutter. */
export const pageAtRest = () =>
  Promise.race([
    arriving.catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, PATIENCE_MS)),
  ]);
