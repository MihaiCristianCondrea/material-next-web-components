/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Generated from toolkit.scss.
 * Do not edit directly; run npm run build:scss.
 */

import {css} from 'lit';

export const styles = css`
  @layer mnw-toolkit {
    .t-display-large {
      font: 400 57px / 64px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: -0.25px;
    }
    .t-display-medium {
      font: 400 45px / 52px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0;
    }
    .t-display-small {
      font: 400 36px / 44px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0;
    }
    .t-headline-large {
      font: 400 32px / 40px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0;
    }
    .t-headline-medium {
      font: 400 28px / 36px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0;
    }
    .t-headline-small {
      font: 400 24px / 32px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0;
    }
    .t-title-large {
      font: 400 22px / 28px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0;
    }
    .t-title-medium {
      font: 500 16px / 24px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.15px;
    }
    .t-title-small {
      font: 500 14px / 20px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.1px;
    }
    .t-body-large {
      font: 400 16px / 24px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.5px;
    }
    .t-body-medium {
      font: 400 14px / 20px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.25px;
    }
    .t-body-small {
      font: 400 12px / 16px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.4px;
    }
    .t-label-large {
      font: 500 14px / 20px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.1px;
    }
    .t-label-medium {
      font: 500 12px / 16px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.5px;
    }
    .t-label-small {
      font: 500 11px / 16px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.5px;
    }
    .w-medium {
      font-weight: 500;
    }
    .w-semibold {
      font-weight: 600;
    }
    .w-bold {
      font-weight: 700;
    }
    .c-primary {
      color: var(--md-sys-color-primary);
    }
    .c-on-surface {
      color: var(--md-sys-color-on-surface);
    }
    .c-variant {
      color: var(--md-sys-color-on-surface-variant);
    }
    .c-error {
      color: var(--md-sys-color-error);
    }
    .c-tertiary {
      color: var(--md-sys-color-tertiary);
    }
    .mnw-symbol {
      --md-icon-font: 'Material Symbols Outlined', 'Material Symbols Rounded';
      flex: none;
    }
    .mnw-symbol--rounded {
      --md-icon-font: 'Material Symbols Rounded', 'Material Symbols Outlined';
    }
    .mnw-symbol--fill {
      font-variation-settings: 'FILL' 1;
    }
    .mnw-symbol--mirrored:dir(rtl) {
      transform: scaleX(-1);
    }
    .mnw-switch--control,
    .mnw-segmented__item,
    .mnw-swatch,
    .mnw-theme-card__surface,
    .mnw-pref,
    .mnw-pref__link,
    .mnw-choice__item,
    .mnw-switch-card,
    .mnw-radio-row,
    .mnw-row,
    .mnw-card-button {
      box-sizing: border-box;
      margin: 0;
      border: 0;
      font-family: var(
        --md-ref-typeface-plain,
        'Google Sans Flex',
        Roboto,
        sans-serif
      );
      text-align: start;
      text-decoration: none;
      -webkit-tap-highlight-color: transparent;
      --md-ripple-hover-color: currentColor;
      --md-ripple-pressed-color: currentColor;
    }
    .mnw-switch--control:is(button, a):not(:disabled),
    .mnw-segmented__item:is(button, a):not(:disabled),
    .mnw-swatch:is(button, a):not(:disabled),
    .mnw-theme-card__surface:is(button, a):not(:disabled),
    .mnw-pref:is(button, a):not(:disabled),
    .mnw-pref__link:is(button, a):not(:disabled),
    .mnw-choice__item:is(button, a):not(:disabled),
    .mnw-switch-card:is(button, a):not(:disabled),
    .mnw-radio-row:is(button, a):not(:disabled),
    .mnw-row:is(button, a):not(:disabled),
    .mnw-card-button:is(button, a):not(:disabled) {
      cursor: pointer;
    }
    .mnw-switch--control:focus-visible,
    .mnw-segmented__item:focus-visible,
    .mnw-swatch:focus-visible,
    .mnw-theme-card__surface:focus-visible,
    .mnw-pref:focus-visible,
    .mnw-pref__link:focus-visible,
    .mnw-choice__item:focus-visible,
    .mnw-switch-card:focus-visible,
    .mnw-radio-row:focus-visible,
    .mnw-row:focus-visible,
    .mnw-card-button:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary);
      outline-offset: -3px;
    }
    [data-enter] {
      animation:
        mnw-enter-fade var(--mnw-spring-slow-effects-ms)
          var(--mnw-spring-slow-effects) calc(var(--mnw-enter, 0) * 50ms)
          backwards,
        mnw-enter-rise var(--mnw-spring-default-spatial-ms)
          var(--mnw-spring-default-spatial) calc(var(--mnw-enter, 0) * 50ms)
          backwards;
    }
    @keyframes mnw-enter-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes mnw-enter-rise {
      from {
        translate: 0 32px;
        scale: 0.98;
      }
    }
    .mnw-button {
      --_height: 40px;
      --_space: 16px;
      --_icon: 20px;
      --md-filled-button-container-height: var(--_height);
      --md-filled-button-container-shape: calc(var(--_height) / 2);
      --md-filled-button-leading-space: var(--_space);
      --md-filled-button-trailing-space: var(--_space);
      --md-filled-button-with-leading-icon-leading-space: var(--_space);
      --md-filled-button-with-leading-icon-trailing-space: var(--_space);
      --md-filled-button-with-trailing-icon-leading-space: var(--_space);
      --md-filled-button-with-trailing-icon-trailing-space: var(--_space);
      --md-filled-button-icon-size: var(--_icon);
      --md-filled-button-label-text-font: var(
        --md-ref-typeface-plain,
        'Google Sans Flex',
        Roboto,
        sans-serif
      );
      --md-filled-tonal-button-container-height: var(--_height);
      --md-filled-tonal-button-container-shape: calc(var(--_height) / 2);
      --md-filled-tonal-button-leading-space: var(--_space);
      --md-filled-tonal-button-trailing-space: var(--_space);
      --md-filled-tonal-button-with-leading-icon-leading-space: var(--_space);
      --md-filled-tonal-button-with-leading-icon-trailing-space: var(--_space);
      --md-filled-tonal-button-with-trailing-icon-leading-space: var(--_space);
      --md-filled-tonal-button-with-trailing-icon-trailing-space: var(--_space);
      --md-filled-tonal-button-icon-size: var(--_icon);
      --md-filled-tonal-button-label-text-font: var(
        --md-ref-typeface-plain,
        'Google Sans Flex',
        Roboto,
        sans-serif
      );
      --md-outlined-button-container-height: var(--_height);
      --md-outlined-button-container-shape: calc(var(--_height) / 2);
      --md-outlined-button-leading-space: var(--_space);
      --md-outlined-button-trailing-space: var(--_space);
      --md-outlined-button-with-leading-icon-leading-space: var(--_space);
      --md-outlined-button-with-leading-icon-trailing-space: var(--_space);
      --md-outlined-button-with-trailing-icon-leading-space: var(--_space);
      --md-outlined-button-with-trailing-icon-trailing-space: var(--_space);
      --md-outlined-button-icon-size: var(--_icon);
      --md-outlined-button-label-text-font: var(
        --md-ref-typeface-plain,
        'Google Sans Flex',
        Roboto,
        sans-serif
      );
      --md-text-button-container-height: var(--_height);
      --md-text-button-container-shape: calc(var(--_height) / 2);
      --md-text-button-leading-space: var(--_space);
      --md-text-button-trailing-space: var(--_space);
      --md-text-button-with-leading-icon-leading-space: var(--_space);
      --md-text-button-with-leading-icon-trailing-space: var(--_space);
      --md-text-button-with-trailing-icon-leading-space: var(--_space);
      --md-text-button-with-trailing-icon-trailing-space: var(--_space);
      --md-text-button-icon-size: var(--_icon);
      --md-text-button-label-text-font: var(
        --md-ref-typeface-plain,
        'Google Sans Flex',
        Roboto,
        sans-serif
      );
      --md-outlined-button-outline-color: var(--md-sys-color-outline-variant);
      --md-outlined-button-label-text-color: var(
        --md-sys-color-on-surface-variant
      );
      --md-outlined-button-icon-color: var(--md-sys-color-on-surface-variant);
      --md-outlined-button-hover-label-text-color: var(
        --md-sys-color-on-surface-variant
      );
      --md-outlined-button-hover-icon-color: var(
        --md-sys-color-on-surface-variant
      );
      --md-outlined-button-focus-label-text-color: var(
        --md-sys-color-on-surface-variant
      );
      --md-outlined-button-focus-icon-color: var(
        --md-sys-color-on-surface-variant
      );
      --md-outlined-button-pressed-label-text-color: var(
        --md-sys-color-on-surface-variant
      );
      --md-outlined-button-pressed-icon-color: var(
        --md-sys-color-on-surface-variant
      );
    }
    .mnw-button--medium {
      --_height: 56px;
      --_space: 24px;
      --_icon: 24px;
      --md-filled-button-label-text-size: 16px;
      --md-filled-button-label-text-line-height: 24px;
      --md-filled-tonal-button-label-text-size: 16px;
      --md-filled-tonal-button-label-text-line-height: 24px;
      --md-outlined-button-label-text-size: 16px;
      --md-outlined-button-label-text-line-height: 24px;
      --md-text-button-label-text-size: 16px;
      --md-text-button-label-text-line-height: 24px;
    }
    .mnw-button--block {
      width: 100%;
    }
    .mnw-switch {
      flex: none;
      display: inline-grid;
      place-items: center;
      width: 52px;
      height: 32px;
      padding: 0;
      background: none;
    }
    .mnw-switch--control {
      height: 48px;
      border-radius: 24px;
    }
    .mnw-switch__track {
      position: relative;
      box-sizing: border-box;
      width: 52px;
      height: 32px;
      border: 2px solid var(--md-sys-color-outline);
      border-radius: 16px;
      background: var(--md-sys-color-surface-container-highest);
    }
    .mnw-switch__thumb {
      position: absolute;
      inset-block-start: 2px;
      inset-inline-start: 2px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      overflow: hidden;
      background: var(--md-sys-color-outline);
      color: var(--md-sys-color-surface-container-highest);
      transition:
        translate var(--mnw-spring-fast-spatial-ms)
          var(--mnw-spring-fast-spatial),
        scale var(--mnw-spring-fast-spatial-ms) var(--mnw-spring-fast-spatial);
    }
    :active > .mnw-switch .mnw-switch__thumb,
    .mnw-switch--control:active .mnw-switch__thumb {
      scale: 1.1667;
    }
    .mnw-switch__icon {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      transition:
        translate var(--mnw-spring-medium-low-ms) var(--mnw-spring-medium-low),
        opacity var(--mnw-spring-medium-low-ms) var(--mnw-spring-medium-low);
    }
    .mnw-switch__icon--on {
      translate: 0 100%;
      opacity: 0;
    }
    .mnw-switch[data-checked] .mnw-switch__icon--on {
      translate: none;
      opacity: 1;
    }
    .mnw-switch[data-checked] .mnw-switch__icon--off {
      translate: 0 -100%;
      opacity: 0;
    }
    .mnw-switch[data-checked] .mnw-switch__track {
      border-color: var(--md-sys-color-primary);
      background: var(--md-sys-color-primary);
    }
    .mnw-switch[data-checked] .mnw-switch__thumb {
      translate: 20px 0;
      background: var(--md-sys-color-on-primary);
      color: var(--md-sys-color-on-primary-container);
    }
    .mnw-switch[data-checked]:dir(rtl) .mnw-switch__thumb {
      translate: -20px 0;
    }
    .mnw-switch:is([data-disabled], :disabled) {
      opacity: 0.38;
    }
    .mnw-radio {
      flex: none;
      box-sizing: border-box;
      width: 20px;
      height: 20px;
      display: grid;
      place-items: center;
      border: 2px solid var(--md-sys-color-on-surface-variant);
      border-radius: 50%;
      transition: border-color 100ms cubic-bezier(0.4, 0, 0.2, 1);
    }
    .mnw-radio::after {
      content: '';
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--md-sys-color-primary);
      scale: 0;
      transition: scale 100ms cubic-bezier(0.4, 0, 0.2, 1);
    }
    .mnw-radio[data-selected] {
      border-color: var(--md-sys-color-primary);
    }
    .mnw-radio[data-selected]::after {
      scale: 1;
    }
    .mnw-checkbox {
      flex: none;
      box-sizing: border-box;
      width: 18px;
      height: 18px;
      display: grid;
      border: 2px solid var(--md-sys-color-on-surface-variant);
      border-radius: 2px;
      transition:
        background-color 100ms cubic-bezier(0.4, 0, 0.2, 1),
        border-color 100ms cubic-bezier(0.4, 0, 0.2, 1);
    }
    .mnw-checkbox svg {
      width: 18px;
      height: 18px;
      margin: -2px;
    }
    .mnw-checkbox path {
      fill: none;
      stroke: var(--md-sys-color-on-primary);
      stroke-width: 2;
      stroke-linecap: square;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      transition: stroke-dashoffset 100ms cubic-bezier(0.4, 0, 0.2, 1);
    }
    .mnw-checkbox[data-checked] {
      border-color: var(--md-sys-color-primary);
      background: var(--md-sys-color-primary);
    }
    .mnw-checkbox[data-checked] path {
      stroke-dashoffset: 0;
    }
    .mnw-segmented {
      display: flex;
      width: 100%;
    }
    .mnw-segmented__item {
      position: relative;
      flex: 1 1 0;
      min-width: 0;
      min-height: 52px;
      margin-inline-start: -1px;
      padding: 0 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      overflow: hidden;
      border: 1px solid var(--md-sys-color-outline);
      background: transparent;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-segmented__item:first-child {
      margin-inline-start: 0;
      border-start-start-radius: 26px;
      border-end-start-radius: 26px;
    }
    .mnw-segmented__item:last-child {
      border-start-end-radius: 26px;
      border-end-end-radius: 26px;
    }
    .mnw-segmented__item[aria-checked='true'] {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .mnw-segmented__item .mnw-symbol {
      transform-origin: 0 100%;
      animation: mnw-check-in 350ms cubic-bezier(0.4, 0, 0.2, 1) both;
    }
    @keyframes mnw-check-in {
      from {
        opacity: 0;
        scale: 0;
      }
    }
    .mnw-swatch {
      flex: none;
      position: relative;
      width: 72px;
      height: 72px;
      padding: 0;
      display: grid;
      place-items: center;
      overflow: hidden;
      border: 2px solid transparent;
      border-radius: 16px;
      background: var(--md-sys-color-surface-container);
      color: var(--md-sys-color-on-surface);
      transition: border-color var(--mnw-spring-default-effects-ms)
        var(--mnw-spring-default-effects);
    }
    .mnw-swatch[aria-checked='true'] {
      border-color: var(--md-sys-color-primary);
    }
    .mnw-swatch[aria-checked='true'] .mnw-swatch__badge {
      opacity: 1;
      scale: 1;
    }
    .mnw-swatch__circle {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background:
        linear-gradient(to bottom, var(--_p) 50%, transparent 50%),
        linear-gradient(to right, var(--_s) 50%, var(--_t) 50%);
    }
    .mnw-swatch__badge {
      display: grid;
      padding: 4px;
      border-radius: 50%;
      background: var(--_badge);
      color: var(--_p);
      opacity: 0;
      scale: 0.8;
      transition:
        opacity var(--mnw-spring-medium-bouncy-low-ms)
          var(--mnw-spring-medium-bouncy-low),
        scale var(--mnw-spring-medium-bouncy-low-ms)
          var(--mnw-spring-medium-bouncy-low);
    }
    .mnw-swatch__season {
      position: absolute;
      inset-block-start: 2px;
      inset-inline-end: 2px;
      display: grid;
      padding: 3px;
      border-radius: 50%;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .mnw-theme-cards {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    .mnw-theme-card {
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .mnw-theme-card__surface {
      position: relative;
      width: 100%;
      padding: 12px 12px 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      border-radius: 16px;
      background: var(--md-sys-color-surface-container-high);
      color: var(--md-sys-color-on-surface-variant);
      --md-elevation-level: 1;
      transition: background-color var(--mnw-spring-default-effects-ms)
        var(--mnw-spring-default-effects);
    }
    .mnw-theme-card__surface > md-ripple {
      border-radius: inherit;
    }
    .mnw-theme-card__icon {
      display: grid;
      padding: 4px;
      border-radius: 50%;
      transition:
        background-color var(--mnw-spring-default-effects-ms)
          var(--mnw-spring-default-effects),
        color var(--mnw-spring-default-effects-ms)
          var(--mnw-spring-default-effects);
    }
    .mnw-theme-card__icon .mnw-symbol {
      transition: scale var(--mnw-spring-medium-bouncy-ms)
        var(--mnw-spring-medium-bouncy);
    }
    .mnw-theme-card[data-selected] .mnw-theme-card__surface {
      background: var(--md-sys-color-primary-container);
      --md-elevation-level: 2;
    }
    .mnw-theme-card[data-selected] .mnw-theme-card__icon {
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }
    .mnw-theme-card[data-selected] .mnw-theme-card__icon .mnw-symbol {
      scale: 1.1;
    }
    .mnw-theme-card__title {
      max-width: 100%;
      margin-top: 8px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 600;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-theme-card__text {
      margin-top: 2px;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-mini-ui {
      --_bg: linear-gradient(135deg, #f4f6fa, #eff2f7);
      --_surface: rgb(255 255 255 / 0.92);
      --_line: 27 31 42;
      --_body: rgb(255 255 255 / 0.64);
      box-sizing: border-box;
      width: 100%;
      height: 92px;
      padding: 4px 4px 0;
      display: flex;
      overflow: hidden;
      border-radius: 20px 20px 0 0;
      background: var(--_body);
    }
    .mnw-mini-ui[data-mode='dark'] {
      --_bg: linear-gradient(135deg, #16181d, #0f1115);
      --_surface: rgb(35 38 45 / 0.95);
      --_line: 255 255 255;
      --_body: rgb(0 0 0 / 0.32);
    }
    .mnw-mini-ui[data-mode='system'] {
      --_bg: linear-gradient(to right, #f2f4f8 50%, #111318 50%);
      --_surface: rgb(255 255 255 / 0.72);
    }
    .mnw-mini-ui__screen {
      flex: 1;
      min-width: 0;
      padding: 8px 4px 4px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      border-radius: 14px 14px 0 0;
      background: var(--_bg);
    }
    .mnw-mini-ui__pill,
    .mnw-mini-ui__row {
      flex: none;
      display: flex;
      background: var(--_surface);
    }
    .mnw-mini-ui__pill {
      gap: 4px;
      padding: 4px 8px;
      border-radius: 6px;
    }
    .mnw-mini-ui__row {
      gap: 8px;
      padding: 6px 8px;
      border-radius: 8px;
    }
    .mnw-mini-ui__row > :is(b, em) {
      flex: none;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--md-sys-color-primary);
    }
    .mnw-mini-ui__row > em {
      background: rgb(var(--_line) / 0.75);
    }
    .mnw-mini-ui__row > span {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .mnw-mini-ui i {
      width: 72px;
      max-width: 100%;
      height: 4px;
      border-radius: 2px;
      background: rgb(var(--_line) / 0.9);
    }
    .mnw-mini-ui i + i {
      width: 44px;
      background: rgb(var(--_line) / 0.6);
    }
    .mnw-mini-ui__pill i {
      width: 32px;
    }
    .mnw-mini-ui__pill i + i {
      width: 20px;
    }
    .mnw-wavy-divider {
      height: 8px;
      background: var(--md-sys-color-outline-variant);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='30.4' height='8' fill='none' stroke='%23000'%3E%3Cpath d='M-7.6 4C-2.5-.7 2.5-.7 7.6 4s10.1 4.7 15.2 0 10.1-4.7 15.2 0'/%3E%3C/svg%3E")
        0 0 / 30.4px 8px repeat-x;
    }
    .mnw-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .mnw-group__row {
      overflow: hidden;
      border-radius: 4px;
      background: var(--_row, var(--md-sys-color-surface-container-highest));
      color: var(--md-sys-color-on-surface);
    }
    .mnw-group__row:first-child {
      border-start-start-radius: var(--_corner);
      border-start-end-radius: var(--_corner);
    }
    .mnw-group__row:last-child {
      border-end-start-radius: var(--_corner);
      border-end-end-radius: var(--_corner);
    }
    .mnw-loading {
      width: var(--_size);
      height: var(--_size);
      display: grid;
      place-items: center;
    }
    .mnw-loading > i {
      width: calc(var(--_size) * 38 / 48);
      height: calc(var(--_size) * 38 / 48);
      background: var(--mnw-loading-color, var(--md-sys-color-primary));
      clip-path: var(--_shape);
      animation:
        mnw-loading-morph 4550ms cubic-bezier(0.4, 0, 0.2, 1) infinite,
        mnw-loading-turn 4550ms linear infinite;
    }
    @keyframes mnw-loading-turn {
      to {
        rotate: 1turn;
      }
    }
    .mnw-state {
      box-sizing: border-box;
      min-height: calc(100% - var(--mnw-large-title, 0px));
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      text-align: center;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-state > p {
      margin: 0;
    }
    .mnw-state[data-error] {
      color: var(--md-sys-color-error);
      --mnw-loading-color: var(--md-sys-color-error-container);
    }
    .mnw-state[data-error] .mnw-state__mark > .mnw-symbol {
      color: var(--md-sys-color-error);
    }
    .mnw-state__mark {
      display: grid;
      place-items: center;
    }
    .mnw-state__mark > * {
      grid-area: 1 / 1;
    }
    .mnw-state__mark > .mnw-symbol {
      position: relative;
      color: var(--md-sys-color-primary-container);
    }
    .mnw-settings {
      box-sizing: border-box;
      width: 100%;
      max-width: 840px;
      margin-inline: auto;
      padding: max(0px, 8px - var(--mnw-large-title, 0px)) 16px 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .mnw-settings[data-fab] {
      padding-bottom: 104px;
    }
    .mnw-pref-section > h2 {
      margin: 0;
      padding: 16px 0 8px 16px;
    }
    .mnw-pref-section .mnw-group__row {
      overflow: visible;
      background: none;
      border-radius: 0;
    }
    .mnw-pref-section .mnw-group__row > div {
      overflow: hidden;
      border-radius: 4px;
      background: var(--md-sys-color-surface-container-highest);
    }
    .mnw-pref-section .mnw-group__row:first-child > div {
      border-start-start-radius: var(--_corner);
      border-start-end-radius: var(--_corner);
    }
    .mnw-pref-section .mnw-group__row:last-child > div {
      border-end-start-radius: var(--_corner);
      border-end-end-radius: var(--_corner);
    }
    .mnw-pref {
      position: relative;
      width: 100%;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      background: none;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-pref:disabled {
      opacity: 0.38;
    }
    .mnw-pref--switch {
      min-height: 80px;
    }
    .mnw-pref__copy {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .mnw-pref__copy > :nth-child(2) {
      color: var(--md-sys-color-on-surface-variant);
      overflow-wrap: anywhere;
    }
    .mnw-pref--split {
      gap: 0;
      padding: 0 16px 0 0;
      padding-inline: 0 16px;
    }
    .mnw-pref__link {
      position: relative;
      flex: 1;
      min-width: 0;
      min-height: 80px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      background: none;
      color: inherit;
    }
    .mnw-pref__more {
      opacity: 0.5;
    }
    .mnw-pref__more:dir(rtl) {
      transform: scaleX(-1);
    }
    .mnw-pref__divider {
      width: 1px;
      height: 36px;
      margin-inline-end: 16px;
      background: var(--md-sys-color-outline-variant);
    }
    .mnw-switch-card {
      position: relative;
      width: 100%;
      min-height: 80px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
      overflow: hidden;
      border-radius: 28px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .mnw-switch-card > .t-body-large {
      flex: 1;
      min-width: 0;
    }
    .mnw-switch-card:disabled {
      opacity: 0.38;
    }
    .mnw-switch-card:disabled .mnw-switch {
      opacity: 1;
    }
    .mnw-info {
      padding: 8px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-info p {
      margin: 0;
    }
    .mnw-info :is(a, button) {
      padding: 0;
      border: 0;
      background: none;
      font: 400 14px / 20px
        var(--md-ref-typeface-plain, 'Google Sans Flex', Roboto, sans-serif);
      letter-spacing: 0.25px;
      color: var(--md-sys-color-primary);
      text-decoration: underline;
      cursor: pointer;
    }
    .mnw-choice {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .mnw-choice__group {
      display: flex;
      gap: 2px;
    }
    .mnw-choice__item {
      position: relative;
      flex: 1;
      min-width: 0;
      height: 48px;
      padding: 0;
      overflow: hidden;
      border-radius: 8px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      text-align: center;
      transition:
        border-radius var(--mnw-spring-fast-spatial-ms)
          var(--mnw-spring-fast-spatial),
        background-color var(--mnw-spring-default-effects-ms)
          var(--mnw-spring-default-effects);
    }
    .mnw-choice__item:first-child {
      border-start-start-radius: 24px;
      border-end-start-radius: 24px;
    }
    .mnw-choice__item:last-child {
      border-start-end-radius: 24px;
      border-end-end-radius: 24px;
    }
    .mnw-choice__item[aria-checked='true'] {
      border-radius: 24px;
      background: var(--md-sys-color-primary);
      color: var(--md-sys-color-on-primary);
    }
    .mnw-slider-pref {
      padding: 16px;
      display: flex;
      flex-direction: column;
    }
    .mnw-slider-pref md-slider {
      width: calc(100% + 16px);
      margin-inline: -8px;
    }
    .mnw-slider-pref__ends {
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }
    .mnw-radio-row {
      position: relative;
      width: 100%;
      min-height: 48px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      background: none;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-alert {
      box-sizing: border-box;
      width: 312px;
      max-width: 100%;
      max-height: calc(var(--_height, 957px) - 144px);
      display: flex;
      flex-direction: column;
    }
    .mnw-alert__icon {
      margin-bottom: 16px;
      display: grid;
      place-items: center;
      color: var(--md-sys-color-secondary);
    }
    .mnw-alert__title {
      margin: 0;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-alert__title[data-centered] {
      text-align: center;
    }
    .mnw-alert__text {
      margin-top: 16px;
      white-space: pre-line;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-alert__choices {
      min-height: 0;
      margin-top: 12px;
      overflow-y: auto;
      border-radius: 20px;
      scrollbar-width: none;
      --_row: var(--md-sys-color-surface-container-lowest);
    }
    .mnw-alert__choices .mnw-info {
      margin-top: 8px;
      padding-inline: 0;
    }
    .mnw-alert__check {
      margin: 12px 0 -4px -12px;
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
    }
    .mnw-alert__actions {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .mnw-tab-pager {
      min-height: 0;
      overflow: clip;
    }
    .mnw-tab-pager__track {
      height: 100%;
      display: flex;
      transform: translateX(calc(var(--_tab) * -100%));
      transition: transform var(--mnw-spring-medium-low-ms)
        var(--mnw-spring-medium-low);
    }
    .mnw-tab-pager__track:dir(rtl) {
      transform: translateX(calc(var(--_tab) * 100%));
    }
    .mnw-tab-pager__track > * {
      flex: 0 0 100%;
      box-sizing: border-box;
      min-width: 0;
    }
    .mnw-palettes {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .mnw-palettes__row {
      display: flex;
      justify-content: safe center;
      gap: 12px;
      padding-block: 2px;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
    }
    .mnw-palette-art {
      width: 100%;
      height: 220px;
      display: block;
      border-radius: 24px;
    }
    .mnw-theme-title {
      margin: 0;
      padding-inline: 16px;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-theme-divider {
      padding: 8px 0;
    }
    .mnw-theme-amoled {
      padding-inline: 8px;
    }
    .mnw-settings__search {
      width: 100%;
      margin-top: 12px;
      --md-outlined-text-field-container-shape: 28px;
    }
    .mnw-settings__none {
      margin: 32px 0;
      text-align: center;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-sheet {
      box-sizing: border-box;
      width: 100%;
      padding-bottom: 8px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .mnw-sheet > h2 {
      margin: 0;
    }
    .mnw-changelog {
      box-sizing: border-box;
      width: 100%;
      height: calc(var(--_height, 957px) * 0.84);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .mnw-changelog > header {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .mnw-changelog > header > h2 {
      flex: 1;
      margin: 0;
    }
    .mnw-changelog__list {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
      overflow-y: auto;
      scrollbar-width: none;
      outline: none;
    }
    .mnw-changelog__list > .mnw-wavy-divider {
      flex: none;
    }
    .mnw-changelog__list h3 {
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .mnw-changelog__list h3 > span {
      padding: 4px 8px;
      border-radius: 8px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }
    .mnw-changelog__list h4 {
      margin: 16px 0 4px;
      font-weight: 600;
    }
    .mnw-changelog__list :is(p, ul) {
      margin: 0;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-changelog__list ul {
      padding-inline-start: 20px;
    }
    .mnw-changelog__list li + li {
      margin-top: 4px;
    }
    .mnw-changelog__list code {
      padding: 1px 4px;
      border-radius: 4px;
      font-size: 0.9em;
      background: var(--md-sys-color-surface-container-highest);
    }
    .mnw-changelog__message {
      margin: auto !important;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      text-align: center;
    }
    .mnw-consent {
      box-sizing: border-box;
      width: min(560px, var(--_width, 430px) - 48px);
      height: max(256px, var(--_height, 957px) * 0.78);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      border-radius: 28px;
      background: color-mix(
        in srgb,
        var(--md-sys-color-primary) 7%,
        var(--md-sys-color-surface)
      );
      color: var(--md-sys-color-on-surface);
      box-shadow:
        0 2px 3px rgba(0, 0, 0, 0.3),
        0 6px 10px 4px rgba(0, 0, 0, 0.15);
    }
    .mnw-consent md-tabs {
      flex: none;
      --md-primary-tab-container-color: transparent;
      --md-primary-tab-label-text-font: var(
        --md-ref-typeface-plain,
        'Google Sans Flex',
        Roboto,
        sans-serif
      );
      --md-primary-tab-label-text-weight: 600;
      --md-primary-tab-label-text-color: var(--md-sys-color-primary);
      --md-primary-tab-hover-label-text-color: var(--md-sys-color-primary);
      --md-primary-tab-focus-label-text-color: var(--md-sys-color-primary);
      --md-primary-tab-pressed-label-text-color: var(--md-sys-color-primary);
    }
    .mnw-consent > .mnw-tab-pager {
      flex: 1;
    }
    .mnw-consent__title {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .mnw-consent__page {
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow-y: auto;
      scrollbar-width: none;
    }
    .mnw-consent__page :is(p, h3) {
      margin: 0;
    }
    .mnw-consent__page p {
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-consent__page > .mnw-info {
      padding-inline: 0;
    }
    .mnw-consent__item {
      padding-bottom: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      border-bottom: 2px solid var(--md-sys-color-surface-variant);
    }
    .mnw-consent__item > div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .mnw-consent__expand {
      position: relative;
      margin: 0;
      padding: 6px 8px 6px 0;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      border: 0;
      border-radius: 16px;
      background: none;
      color: var(--md-sys-color-on-surface);
      text-align: start;
      cursor: pointer;
    }
    .mnw-consent__expand .mnw-symbol {
      transition: rotate var(--mnw-spring-medium-low-ms)
        var(--mnw-spring-medium-low);
    }
    .mnw-consent__expand[aria-expanded='true'] .mnw-symbol {
      rotate: 180deg;
    }
    .mnw-consent__expand:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary);
    }
    .mnw-consent__provider {
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 12px;
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 12px;
      color: var(--md-sys-color-on-surface);
      text-decoration: none;
    }
    .mnw-consent__provider > span {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .mnw-consent__provider > span > span {
      color: var(--md-sys-color-on-surface-variant);
      text-decoration: underline;
    }
    .mnw-consent__actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px 4px;
    }
    .mnw-consent__actions > :first-child {
      grid-column: 1 / -1;
    }
    .mnw-consent__actions > :not(:first-child) {
      --_space: 8px;
      min-width: 0;
    }
    .mnw-version {
      display: flex;
      gap: 16px;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-version > img {
      width: 48px;
      height: 48px;
    }
    .mnw-version h2 {
      margin: 0;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-version p {
      margin: 0;
    }
    .mnw-version p + p {
      margin-top: 16px;
    }
    .mnw-help {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .mnw-help > h2 {
      margin: 0;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-badge {
      flex: none;
      box-sizing: border-box;
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-primary);
    }
    .mnw-badge--cookie {
      width: 48px;
      height: 48px;
      border-radius: 0;
      color: var(--md-sys-color-on-primary-container);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cg%3E%3Ccircle cx='24' cy='24' r='21'/%3E%3Cg id='a'%3E%3Ccircle cx='24' cy='6' r='6'/%3E%3Ccircle cx='33' cy='8.41' r='6'/%3E%3Ccircle cx='39.59' cy='15' r='6'/%3E%3Ccircle cx='42' cy='24' r='6'/%3E%3Ccircle cx='39.59' cy='33' r='6'/%3E%3Ccircle cx='33' cy='39.59' r='6'/%3E%3Ccircle cx='24' cy='42' r='6'/%3E%3Ccircle cx='15' cy='39.59' r='6'/%3E%3Ccircle cx='8.41' cy='33' r='6'/%3E%3Ccircle cx='6' cy='24' r='6'/%3E%3Ccircle cx='8.41' cy='15' r='6'/%3E%3Ccircle cx='15' cy='8.41' r='6'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")
        center / contain no-repeat;
    }
    .mnw-question {
      position: relative;
      box-sizing: border-box;
      width: 100%;
      margin: 0;
      padding: 16px;
      display: block;
      border: 0;
      background: none;
      color: inherit;
      text-align: start;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .mnw-question:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary);
      outline-offset: -3px;
    }
    .mnw-question[aria-expanded='true'] .mnw-question__answer {
      grid-template-rows: 1fr;
      opacity: 1;
    }
    .mnw-question[aria-expanded='true'] .mnw-question__arrow {
      rotate: 180deg;
    }
    .mnw-question__head {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .mnw-question__head > .t-title-medium {
      flex: 1;
      min-width: 0;
    }
    .mnw-question__arrow {
      transition: rotate var(--mnw-spring-medium-low-ms)
        var(--mnw-spring-medium-low);
    }
    .mnw-question__answer {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      color: var(--md-sys-color-on-surface-variant);
      transition:
        grid-template-rows var(--mnw-spring-medium-low-ms)
          var(--mnw-spring-medium-low),
        opacity var(--mnw-spring-default-effects-ms)
          var(--mnw-spring-default-effects);
    }
    .mnw-question__answer > span {
      min-height: 0;
      overflow: hidden;
      white-space: pre-line;
    }
    .mnw-question__answer > span::before {
      content: '';
      display: block;
      height: 12px;
    }
    .mnw-card-button {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 16px;
      overflow: hidden;
      border-radius: 28px;
      background: var(--md-sys-color-surface-container-highest);
      color: var(--md-sys-color-on-surface);
    }
    .mnw-help__more {
      padding: 12px 16px;
      justify-content: center;
      gap: 8px;
    }
    .mnw-contact {
      padding: 16px;
    }
    .mnw-contact > .mnw-pref__copy {
      gap: 2px;
    }
    .mnw-donations {
      border: 1px solid var(--md-sys-color-outline-variant);
      border-radius: 28px;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-donations > p {
      margin: 0;
      padding: 16px;
    }
    .mnw-donations > div {
      padding: 0 16px 16px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .mnw-onboarding__top {
      box-sizing: border-box;
      height: 64px;
      padding-inline: 4px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      overflow: clip;
    }
    .mnw-onboarding__footer {
      box-sizing: border-box;
      height: 64px;
      padding: 8px 16px;
      display: flex;
      align-items: center;
      overflow: clip;
      background: var(--md-sys-color-surface-container);
    }
    .mnw-onboarding__footer > div {
      flex: 1 1 0;
      min-width: 0;
      display: flex;
    }
    .mnw-onboarding__footer > div:last-child {
      justify-content: flex-end;
    }
    .mnw-onboarding__top > span,
    .mnw-onboarding__footer > div > span {
      --_away: 100%;
      transition:
        translate var(--mnw-spring-medium-low-ms) var(--mnw-spring-medium-low),
        opacity var(--mnw-spring-medium-low-ms) var(--mnw-spring-medium-low),
        visibility 0s;
    }
    .mnw-onboarding__top > span[data-hidden],
    .mnw-onboarding__footer > div > span[data-hidden] {
      translate: var(--_away) 0;
      opacity: 0;
      visibility: hidden;
      transition-delay: 0s, 0s, var(--mnw-spring-medium-low-ms);
    }
    .mnw-onboarding__top > span:dir(rtl),
    .mnw-onboarding__footer > div > span:dir(rtl) {
      --_away: -100%;
    }
    .mnw-onboarding__footer > div > span {
      --_away: -100%;
    }
    .mnw-onboarding__footer > div > span:dir(rtl) {
      --_away: 100%;
    }
    .mnw-onboarding {
      position: relative;
      color: var(--md-sys-color-on-surface);
    }
    .mnw-onboarding > div:first-child {
      height: 100%;
      overflow: hidden auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
    }
    .mnw-onboarding > div:first-child > div {
      container-type: inline-size;
      box-sizing: border-box;
      max-width: 640px;
      min-height: 100%;
      margin-inline: auto;
      padding: 12px 16px 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      text-align: center;
    }
    .mnw-onboarding h1 {
      margin: 0;
    }
    .mnw-onboarding:not([data-entered]) [data-enter] {
      animation-play-state: paused;
    }
    .mnw-onboarding:is([data-page='app'], [data-page='ready']) > div > div {
      justify-content: center;
    }
    .mnw-onboarding__title {
      font: 600 30px / 40px
        var(--md-ref-typeface-brand, 'Google Sans Flex', Roboto, sans-serif);
      text-wrap: balance;
    }
    .mnw-onboarding__text {
      margin: 0;
      padding-inline: 16px;
      color: var(--md-sys-color-on-surface-variant);
      text-wrap: pretty;
    }
    .mnw-onboarding__wide {
      width: 100%;
    }
    .mnw-onboarding__mark {
      display: grid;
      place-items: center;
    }
    .mnw-onboarding__mark > * {
      grid-area: 1 / 1;
    }
    .mnw-onboarding__mark > .mnw-symbol {
      position: relative;
      color: var(--md-sys-color-on-secondary);
    }
    .mnw-onboarding__icon {
      margin-bottom: 12px;
      display: grid;
      color: var(--md-sys-color-primary);
    }
    .mnw-onboarding__toggle {
      padding: 16px 20px;
      border-radius: 16px;
      overflow: visible;
      --md-elevation-level: 1;
    }
    .mnw-onboarding__toggle > md-ripple {
      border-radius: inherit;
    }
    .mnw-onboarding__toggle[aria-checked='true'] {
      --md-elevation-level: 2;
    }
    .mnw-onboarding__toggle:disabled {
      opacity: 0.55;
    }
    .mnw-onboarding__policy {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .mnw-onboarding__policy > p {
      margin: 0;
      padding-inline: 24px;
      color: var(--md-sys-color-on-surface-variant);
    }
    .mnw-onboarding__done {
      margin-bottom: 16px;
      display: grid;
      color: var(--md-sys-color-primary);
      animation:
        mnw-enter-fade 300ms cubic-bezier(0.4, 0, 0.2, 1) backwards,
        mnw-done-rise 400ms cubic-bezier(0.4, 0, 0.2, 1) 200ms backwards,
        mnw-done-settle 200ms cubic-bezier(0.4, 0, 0.2, 1) 400ms backwards;
    }
    .mnw-onboarding:not([data-visited]) .mnw-onboarding__done {
      animation-play-state: paused;
    }
    mnw-android-screen:not([interactive]) .mnw-onboarding__done {
      animation: none;
    }
    @keyframes mnw-done-rise {
      from {
        translate: 0 30px;
      }
    }
    @keyframes mnw-done-settle {
      from {
        scale: 1.2;
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    @layer mnw-toolkit {
      [data-enter],
      .mnw-loading > i,
      .mnw-segmented__item .mnw-symbol,
      .mnw-onboarding__done {
        animation: none;
      }
      [class*='mnw-'] {
        transition: none;
      }
    }
  }
`;
