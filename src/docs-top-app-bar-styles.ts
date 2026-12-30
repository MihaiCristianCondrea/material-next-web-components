/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Generated from docs-top-app-bar.scss.
 * Do not edit directly; run npm run build:scss.
 */

import {css} from 'lit';
import {scrollbarStyles} from './scrollbar-styles.js';

export const styles = css`
  ${scrollbarStyles}
  :host {
    position: sticky;
    top: 0;
    z-index: 10;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: 'leading nav trailing';
    gap: 24px;
    align-items: center;
    width: 100%;
    min-height: 64px;
    padding: 8px clamp(16px, 4vw, 48px);
    padding-inline-end: clamp(8px, 2vw, 24px);
    border-bottom: 1px solid var(--md-sys-color-outline-variant, #cac4d0);
    background: color-mix(
      in srgb,
      var(--md-sys-color-surface, #fffbfe) 92%,
      transparent
    );
    color: var(--md-sys-color-on-surface, #1d1b20);
    backdrop-filter: blur(18px);
    overflow-x: clip;
  }

  .leading {
    --_side: -16px;
    animation:
      motion-fade var(--mnw-spring-slow-effects-ms, 300ms)
        var(--mnw-spring-slow-effects, cubic-bezier(0.34, 0.88, 0.34, 1))
        backwards,
      motion-side var(--mnw-spring-default-spatial-ms, 500ms)
        var(--mnw-spring-default-spatial, cubic-bezier(0.38, 1.21, 0.22, 1))
        backwards;
  }
  .leading:dir(rtl) {
    --_side: 16px;
  }
  @media (prefers-reduced-motion: reduce) {
    .leading {
      animation: none;
    }
  }
  .leading {
    grid-area: leading;
    min-width: 0;
  }

  .nav {
    grid-area: nav;
    justify-self: end;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .trailing {
    --_side: 16px;
    animation:
      motion-fade var(--mnw-spring-slow-effects-ms, 300ms)
        var(--mnw-spring-slow-effects, cubic-bezier(0.34, 0.88, 0.34, 1))
        backwards,
      motion-side var(--mnw-spring-default-spatial-ms, 500ms)
        var(--mnw-spring-default-spatial, cubic-bezier(0.38, 1.21, 0.22, 1))
        backwards;
  }
  .trailing:dir(rtl) {
    --_side: -16px;
  }
  @media (prefers-reduced-motion: reduce) {
    .trailing {
      animation: none;
    }
  }
  .trailing {
    grid-area: trailing;
    justify-self: end;
  }

  ::slotted(a) {
    color: inherit;
    text-decoration: none;
  }

  @media (max-width: 960px) {
    :host {
      grid-template-columns: minmax(0, 1fr) auto;
      grid-template-areas: 'leading trailing' 'nav nav';
      gap: 4px 16px;
      padding-block: 8px 4px;
    }
    .nav {
      justify-self: stretch;
    }
  }
  @media (max-width: 600px) {
    :host {
      position: static;
    }
  }
  @keyframes motion-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes motion-side {
    from {
      translate: var(--_side) 0;
    }
  }
`;
