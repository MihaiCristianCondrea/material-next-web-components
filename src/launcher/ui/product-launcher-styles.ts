/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Generated from product-launcher.scss.
 * Do not edit directly; run npm run build:scss.
 */

import {css} from 'lit';
import {scrollbarStyles} from '../../scrollbar-styles.js';

export const styles = css`
  ${scrollbarStyles}
  :host {
    --_panel: light-dark(#e9eef6, #2d2e30);
    --_card: light-dark(#f8fafd, #1b1b1b);
    --_well: light-dark(#e9eef6, #2d2e30);
    --_text: light-dark(#1f1f1f, #e3e3e3);
    --_muted: light-dark(#444746, #c4c7c5);
    --_primary: light-dark(#0b57d0, #a8c7fa);
    --_on-primary: light-dark(#ffffff, #062e6f);
    --_primary-container: light-dark(#d4e2fc, #004a77);
    --_on-primary-container: light-dark(#041e49, #c2e7ff);
    --_error: #b3261e;
    --_on-error: light-dark(#ffffff, #062e6f);
    --_outline: light-dark(#c4c7c5, #5e5e5e);
    --_hover: light-dark(#f0f4f9, #333537);
    --_redirect-hover: light-dark(#dde3ea, #3c4043);
    --mnw-scrollbar-thumb: light-dark(#c4c7c5, #5e5e5e);
    font-family: var(
      --md-ref-typeface-plain,
      'Google Sans Flex',
      system-ui,
      sans-serif
    );
    position: relative;
    display: inline-flex;
    vertical-align: middle;
  }

  :host([follow-color-palette]) {
    --_panel: var(--md-sys-color-surface-container, #e9eef6);
    --_card: var(--md-sys-color-surface-container-lowest, #f8fafd);
    --_well: var(--md-sys-color-surface-container, #e9eef6);
    --_text: var(--md-sys-color-on-surface, #1f1f1f);
    --_muted: var(--md-sys-color-on-surface-variant, #444746);
    --_primary: var(--md-sys-color-primary, #0b57d0);
    --_on-primary: var(--md-sys-color-on-primary, #ffffff);
    --_primary-container: var(--md-sys-color-primary-container, #d4e2fc);
    --_on-primary-container: var(--md-sys-color-on-primary-container, #041e49);
    --_error: var(--md-sys-color-error, #b3261e);
    --_on-error: var(--md-sys-color-on-error, #ffffff);
    --_outline: var(--md-sys-color-outline-variant, #c4c7c5);
    --_hover: color-mix(in srgb, var(--_text) 5%, var(--_card));
    --_redirect-hover: color-mix(in srgb, var(--_text) 8%, var(--_panel));
    --mnw-scrollbar-thumb: var(--md-sys-color-primary, #0b57d0);
  }

  .trigger[aria-expanded='true'] {
    --md-icon-button-icon-color: var(--_primary);
    --md-icon-button-hover-icon-color: var(--_primary);
    --md-icon-button-focus-icon-color: var(--_primary);
  }

  .popover {
    position: fixed;
    inset: auto;
    top: var(--_top, 64px);
    inset-inline-end: var(--_end, 8px);
    width: min(var(--mnw-launcher-width, 360px), 100vw - 16px);
    max-height: calc(100dvh - var(--_top, 64px) - 16px);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--_text);
    color-scheme: inherit;
    --md-focus-ring-color: var(--_primary);
    overflow: visible;
    z-index: 60;
    transition:
      overlay var(--mnw-spring-fast-effects-ms, 150ms) allow-discrete,
      display var(--mnw-spring-fast-effects-ms, 150ms) allow-discrete;
  }

  .popover:not([data-open]) {
    display: none;
  }

  .popover::backdrop {
    background: transparent;
    pointer-events: none;
  }

  .panel {
    box-sizing: border-box;
    max-height: inherit;
    overflow: auto;
    overscroll-behavior: contain;
    padding: 8px;
    border: 0;
    border-radius: 28px;
    background: var(--_panel);
    box-shadow:
      0 4px 12px rgba(0, 0, 0, 0.12),
      0 16px 48px rgba(0, 0, 0, 0.16);
    font-family: inherit;
    transform-origin: top right;
    animation:
      fade var(--mnw-spring-default-effects-ms, 200ms)
        var(--mnw-spring-default-effects, cubic-bezier(0.34, 0.8, 0.34, 1))
        backwards,
      open var(--mnw-spring-default-spatial-ms, 500ms)
        var(--mnw-spring-default-spatial, cubic-bezier(0.38, 1.21, 0.22, 1))
        backwards;
    transition: opacity var(--mnw-spring-fast-effects-ms, 150ms)
      var(--mnw-spring-fast-effects, cubic-bezier(0.31, 0.94, 0.34, 1));
  }

  :host(:dir(rtl)) .panel {
    transform-origin: top left;
  }

  .popover:not([data-open]) .panel {
    opacity: 0;
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes open {
    from {
      transform: translateY(-8px) scale(0.94);
    }
  }
  .card {
    padding: 8px;
    border-radius: 24px;
    background: var(--_card);
  }

  .header {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 4px 12px 12px;
  }

  .heading {
    flex: 1;
    min-width: 0;
  }

  h2 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5rem;
    letter-spacing: -0.01em;
  }

  .edit,
  .close {
    --md-icon-button-icon-color: var(--_text);
    --md-icon-button-hover-icon-color: var(--_text);
    --md-icon-button-focus-icon-color: var(--_text);
    --md-icon-button-pressed-icon-color: var(--_text);
  }

  .edit:hover {
    --md-icon-button-selected-icon-color: var(--_on-primary-container);
    --md-icon-button-selected-hover-icon-color: var(--_on-primary-container);
    --md-icon-button-selected-focus-icon-color: var(--_on-primary-container);
    --md-icon-button-selected-pressed-icon-color: var(--_on-primary-container);
    border-radius: 999px;
    background: var(--_primary-container);
  }

  .close {
    display: none;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 4px;
    margin: 0;
    padding: 0 4px 4px;
    list-style: none;
  }

  .grid--favorites {
    padding: 4px 0 8px;
  }

  .grid--redirects {
    padding-top: 16px;
  }

  .cell {
    display: flex;
    min-width: 0;
  }

  .tile {
    position: relative;
    box-sizing: border-box;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    min-width: 0;
    min-height: 96px;
    margin: 0;
    padding: 12px 4px 10px;
    border: 0;
    border-radius: 16px;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.875rem;
    line-height: 1.125rem;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color var(--mnw-spring-default-effects-ms, 200ms)
        var(--mnw-spring-default-effects, cubic-bezier(0.34, 0.8, 0.34, 1)),
      box-shadow var(--mnw-spring-default-effects-ms, 200ms)
        var(--mnw-spring-default-effects, cubic-bezier(0.34, 0.8, 0.34, 1));
    --md-focus-ring-shape: 16px;
  }

  .icon {
    display: grid;
    place-items: center;
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 14px;
    background: transparent;
    color: var(--_primary);
    --md-icon-size: 32px;
  }

  .icon img {
    display: block;
    width: 40px;
    height: 40px;
    min-width: 0;
    object-fit: contain;
    box-sizing: border-box;
    padding: 0;
  }

  .icon--monochrome {
    position: relative;
  }

  .icon--monochrome img {
    opacity: 0;
  }

  .icon--monochrome::after {
    content: '';
    position: absolute;
    inset: 4px;
    background: var(--_text);
    mask: var(--_logo) center / contain no-repeat;
    filter: var(--mnw-launcher-monochrome-filter, none);
  }

  .tile:hover,
  .tile:focus-visible {
    background: var(--_hover);
  }

  .grid--redirects .tile:hover,
  .grid--redirects .tile:focus-visible {
    background: var(--_redirect-hover);
  }

  :host([follow-color-palette]) .popover {
    color-scheme: inherit;
  }

  .title {
    display: block;
    width: 100%;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-weight: 400;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .edit-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 4px;
  }

  .text-action {
    min-height: 44px;
    padding: 8px 12px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--_text);
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;
  }

  .text-action:hover {
    background: var(--_hover);
  }

  .text-action:focus-visible {
    outline: 2px solid var(--_primary);
    outline-offset: -2px;
  }

  .done {
    font-weight: 600;
  }

  .edit-heading {
    margin: 8px 0 20px;
    text-align: center;
    font-size: 0.875rem;
    font-weight: 400;
  }

  .available {
    min-height: 120px;
    padding-bottom: 4px;
  }

  .available .section-title {
    font-weight: 400;
  }

  .reset {
    display: block;
    margin: 8px auto 0;
    color: var(--_primary);
  }

  .tile--editing,
  .tile--add {
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .tile--dragging,
  .tile--landing {
    opacity: 0;
  }

  .drag-preview {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 2;
    pointer-events: none;
    cursor: grabbing;
    background: var(--_card);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    transform-origin: center;
    will-change: transform;
  }

  .hint,
  .empty {
    margin: 8px 8px 4px;
    color: var(--_muted);
    font-size: 0.875rem;
    line-height: 1.125rem;
    text-align: center;
  }

  .empty {
    padding: 24px 8px;
    border-radius: 20px;
    background: var(--_well);
  }

  .hint[hidden] {
    display: none;
  }

  .section-title {
    margin: 0;
    padding: 16px 16px 8px;
    color: var(--_muted);
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.25rem;
  }

  @media (max-width: 599px) {
    .popover {
      inset: auto 0 0;
      width: 100%;
      max-height: 88dvh;
    }
    .popover::backdrop {
      background: rgba(0, 0, 0, 0.32);
      pointer-events: auto;
    }
    .panel {
      padding: 8px 8px max(12px, env(safe-area-inset-bottom));
      border-width: 1px 0 0;
      border-radius: 28px 28px 0 0;
      transform-origin: bottom center;
      animation-name: sheet;
    }
    .panel::before {
      content: '';
      display: block;
      width: 32px;
      height: 4px;
      margin: 4px auto 12px;
      border-radius: 2px;
      background: var(--_outline);
    }
    .close {
      display: inline-flex;
    }
    .tile {
      min-height: 100px;
    }
  }
  @keyframes sheet {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .panel,
    .tile--editing {
      animation: none;
    }
    .popover,
    .panel,
    .tile,
    .tile--editing {
      transition: none;
    }
  }
`;
