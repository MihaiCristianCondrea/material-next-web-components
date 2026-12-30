/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html} from 'lit';
import {ifDefined} from 'lit/directives/if-defined.js';
import '../../loading-indicator.js';

/** `<mnw-loading-indicator>` as a template, at a `size` in dp. `label` names what is loading. */
export const loadingIndicator = ({
  size = 48,
  label,
}: {size?: number; label?: string} = {}) =>
  html`<mnw-loading-indicator
    label=${ifDefined(label)}
    style=${`--mnw-loading-indicator-size:${size}px`}
  ></mnw-loading-indicator>`;
