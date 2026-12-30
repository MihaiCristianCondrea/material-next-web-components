/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {LitElement, html, unsafeCSS} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import {ifDefined} from 'lit/directives/if-defined.js';
import {ancestor} from './internal/ancestor.js';
import {LOADING_SHAPES} from './internal/loading-shapes.js';
import {styles} from './loading-indicator-styles.js';
import {springCurve} from './motion/springs.js';

/** `LoadingIndicator.kt`: how long each shape lasts, and the spring that brings it in. */
const STEP_SECONDS = 0.65;
const MORPH = springCurve({damping: 0.6, stiffness: 200}, STEP_SECONDS);

const MORPH_FRAMES = [...LOADING_SHAPES, LOADING_SHAPES[0]].map(
  (shape, i, {length}) =>
    `${((i / (length - 1)) * 100).toFixed(3)}% { clip-path: ${shape}; }`
);

const shapes = unsafeCSS(`
  i {
    clip-path: ${LOADING_SHAPES[0]};
  }
  @media (prefers-reduced-motion: no-preference) {
    i {
      animation-timing-function: ${MORPH.easing};
    }
  }
  @keyframes morph { ${MORPH_FRAMES.join(' ')} }
`);

/**
 * Material 3 Expressive's loading indicator: one shape that turns while it springs through seven, for a short wait of
 * unknown length.
 *
 * @cssprop --mnw-loading-indicator-size - Its box, of which the shape fills about two thirds. Default `48px`.
 * @cssprop --mnw-loading-indicator-color - The shape. Default `primary`, or `on-primary-container` when contained.
 * @cssprop --mnw-loading-indicator-container-color - The circle behind a contained one. Default `primary-container`.
 */
@customElement('mnw-loading-indicator')
export class MaterialNextLoadingIndicator extends LitElement {
  static override styles = [styles, shapes];

  /** What is loading, for assistive technology. Without it the indicator is decoration beside a text that says so. */
  @property() label = '';

  /** Sits on a circle, to stand out over other content. */
  @property({type: Boolean, reflect: true}) contained = false;

  override render() {
    return html`<div
      class=${ancestor(this, '[data-motion="frame"]') ? 'still' : ''}
      role=${ifDefined(this.label ? ('progressbar' as const) : undefined)}
      aria-label=${ifDefined(this.label || undefined)}
      aria-hidden=${ifDefined(this.label ? undefined : ('true' as const))}
    >
      <span><i></i></span>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-loading-indicator': MaterialNextLoadingIndicator;
  }
}
