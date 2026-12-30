/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html} from 'lit';
import {ifDefined} from 'lit/directives/if-defined.js';
import './install-styles.js';

/**
 * Outlines of Material's loading shapes as 90-point polygons, so the browser can morph one into the next: lobes
 * around a circle, `depth` deep.
 */
const lobes = (count: number, depth: number, turn = 0) => {
  const points: string[] = [];
  for (let i = 0; i < 90; i++) {
    const angle = (i / 90) * Math.PI * 2;
    const r = 50 * (1 - depth + depth * Math.cos(count * angle + turn));
    points.push(
      `${(50 + r * Math.sin(angle)).toFixed(2)}% ${(50 - r * Math.cos(angle)).toFixed(2)}%`
    );
  }
  return `polygon(${points.join(',')})`;
};

/** Soft burst, 9-sided cookie, pentagon, pill, sunny, 4-sided cookie and oval, in the indicator's order. */
const SHAPES = [
  lobes(10, 0.06),
  lobes(9, 0.05),
  lobes(5, 0.07),
  lobes(2, 0.16, Math.PI / 2),
  lobes(8, 0.06),
  lobes(4, 0.09),
  lobes(2, 0.09),
];

if (
  typeof document !== 'undefined' &&
  typeof CSSStyleSheet === 'function' &&
  'replaceSync' in CSSStyleSheet.prototype
) {
  const step = 100 / SHAPES.length;
  // Each shape holds for a third of its turn, then morphs into the next.
  const frames = SHAPES.map((shape, i) => {
    const at = i * step;
    return `${at.toFixed(2)}%, ${(at + step / 3).toFixed(2)}% { clip-path: ${shape}; }`;
  });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(
    `@keyframes mnw-loading-morph { ${frames.join(' ')} 100% { clip-path: ${SHAPES[0]}; } }`
  );
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

/**
 * Material 3's `LoadingIndicator`: a shape that turns and morphs through seven others. `size` is its box in dp, of
 * which the shape fills 38/48. `label` names what is loading; without one the indicator is decoration.
 */
export const loadingIndicator = ({
  size = 48,
  label,
}: {size?: number; label?: string} = {}) =>
  html`<span
    class="mnw-loading"
    role=${ifDefined(label ? ('progressbar' as const) : undefined)}
    aria-label=${ifDefined(label)}
    aria-hidden=${ifDefined(label ? undefined : ('true' as const))}
    style=${`--_size:${size}px;--_shape:${SHAPES[0]}`}
    ><i></i
  ></span>`;
