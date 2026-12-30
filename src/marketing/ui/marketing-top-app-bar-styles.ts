/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Generated from marketing-top-app-bar.scss.
 * Do not edit directly; run npm run build:scss.
 */

import {css} from 'lit';
import {scrollbarStyles} from '../../scrollbar-styles.js';

export const styles = css`
  ${scrollbarStyles}
  :host {
    --_hub-font: var(
      --mnw-hub-font,
      'Google Sans Flex',
      'Google Sans',
      system-ui,
      sans-serif
    );
    font-family: var(--_hub-font);
    --md-ref-typeface-plain: var(--_hub-font);
    --md-ref-typeface-brand: var(--_hub-font);
    position: sticky;
    top: 0;
    z-index: 20;
    display: block;
    background: var(--mnw-hub-bg);
    transition:
      background-color var(--mnw-spring-default-effects-ms, 200ms)
        var(--mnw-spring-default-effects, cubic-bezier(0.34, 0.8, 0.34, 1)),
      box-shadow var(--mnw-spring-default-effects-ms, 200ms)
        var(--mnw-spring-default-effects, cubic-bezier(0.34, 0.8, 0.34, 1));
  }

  :host([scrolled]) {
    background: var(--mnw-hub-scrolled);
    box-shadow: inset 0 -1px 0 var(--mnw-hub-border-subtle);
    backdrop-filter: saturate(1.2) blur(16px);
    -webkit-backdrop-filter: saturate(1.2) blur(16px);
  }

  .bar {
    display: flex;
    align-items: center;
    gap: 16px;
    height: 64px;
    padding: 0 var(--mnw-hub-gutter, 16px);
  }

  .brand {
    --_side: -16px;
    animation:
      motion-fade var(--mnw-spring-slow-effects-ms, 300ms)
        var(--mnw-spring-slow-effects, cubic-bezier(0.34, 0.88, 0.34, 1))
        backwards,
      motion-side var(--mnw-spring-default-spatial-ms, 500ms)
        var(--mnw-spring-default-spatial, cubic-bezier(0.38, 1.21, 0.22, 1))
        backwards;
  }
  .brand:dir(rtl) {
    --_side: 16px;
  }
  @media (prefers-reduced-motion: reduce) {
    .brand {
      animation: none;
    }
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 4px 8px 4px 4px;
    margin-left: -4px;
    border-radius: 12px;
    color: var(--mnw-hub-text);
    text-decoration: none;
    outline: none;
  }

  .brand:focus-visible {
    outline: 2px solid var(--mnw-hub-accent);
    outline-offset: 2px;
  }

  .brand img {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    flex-shrink: 0;
  }

  .name {
    font: 500 18px / 24px var(--_hub-font);
    letter-spacing: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (prefers-reduced-motion: reduce) {
    :host {
      transition: none;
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
