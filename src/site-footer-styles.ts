/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Generated from site-footer.scss.
 * Do not edit directly; run npm run build:scss.
 */

import {css} from 'lit';
import {scrollbarStyles} from './scrollbar-styles.js';

export const styles = css`
  ${scrollbarStyles}
  :host {
    display: block;
    box-sizing: border-box;
    width: min(100%, var(--mnw-site-footer-max-width, 900px));
    margin-inline: auto;
    padding: 0 16px 24px;
    overflow: clip;
    color: var(--md-sys-color-on-surface-variant, #44474c);
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 20px;
    padding: 12px 16px 12px 20px;
    border-radius: 24px;
    background: var(
      --mnw-site-footer-container-color,
      var(--md-sys-color-surface-container, #edeef4)
    );
    font: 400 14px / 20px
      var(--md-ref-typeface-plain, 'Google Sans Flex', system-ui, sans-serif);
  }

  .copyright {
    flex: 1 1 280px;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    margin-inline-start: auto;
  }

  nav[hidden] {
    display: none;
  }

  ::slotted(md-icon-button) {
    --md-icon-button-icon-color: var(
      --md-sys-color-on-surface-variant,
      #44474c
    );
    --md-icon-button-icon-size: 20px;
  }

  ::slotted(a) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 4px 10px;
    border-radius: 999px;
    color: inherit;
    text-decoration: none;
  }

  ::slotted(a:hover) {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }

  ::slotted(a:focus-visible) {
    outline: 2px solid var(--md-sys-color-primary, #0b57d0);
    outline-offset: 2px;
  }

  @media (max-width: 600px) {
    footer {
      flex-direction: column;
      justify-content: center;
      padding: 16px;
      text-align: center;
    }
    .copyright {
      flex-basis: auto;
    }
    nav {
      justify-content: center;
      margin-inline-start: 0;
    }
  }
`;
