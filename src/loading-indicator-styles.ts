/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Generated from loading-indicator.scss.
 * Do not edit directly; run npm run build:scss.
 */

import {css} from 'lit';
import {scrollbarStyles} from './scrollbar-styles.js';

export const styles = css`
  ${scrollbarStyles}
  :host {
    --_size: var(--mnw-loading-indicator-size, 48px);
    display: inline-block;
    flex: none;
    width: var(--_size);
    height: var(--_size);
    vertical-align: middle;
  }

  :host([hidden]) {
    display: none;
  }

  div {
    height: 100%;
    display: grid;
    place-items: center;
    border-radius: 50%;
  }

  :host([contained]) div {
    background: var(
      --mnw-loading-indicator-container-color,
      var(--md-sys-color-primary-container, #eaddff)
    );
  }

  span {
    width: 100%;
    height: 100%;
    animation: turn 4666ms linear infinite;
  }

  i {
    display: block;
    height: 100%;
    background: var(
      --mnw-loading-indicator-color,
      var(--md-sys-color-primary, #6750a4)
    );
    animation:
      morph 4550ms infinite,
      turn-by-quarters 2600ms infinite;
    animation-timing-function: cubic-bezier(0.34, 0.88, 0.34, 1);
  }

  :host([contained]) i {
    background: var(
      --mnw-loading-indicator-color,
      var(--md-sys-color-on-primary-container, #21005d)
    );
  }

  @keyframes turn {
    to {
      rotate: 1turn;
    }
  }
  @keyframes turn-by-quarters {
    25% {
      rotate: 90deg;
    }
    50% {
      rotate: 180deg;
    }
    75% {
      rotate: 270deg;
    }
    100% {
      rotate: 360deg;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    span {
      animation: none;
    }
    i {
      animation: morph 4550ms cubic-bezier(0.4, 0, 0.2, 1) infinite;
    }
  }
  .still * {
    animation: none;
  }

  @media (forced-colors: active) {
    i {
      forced-color-adjust: none;
      background: CanvasText;
    }
  }
`;
