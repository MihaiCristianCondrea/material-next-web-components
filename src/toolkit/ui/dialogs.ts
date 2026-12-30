/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Overlays for `previewScreen()`: each returns what the shell draws, with its content. The shell brings the scrim,
 * the entrance, the focus and the ways out; open one over another with the first one's `over`.
 */

import '@material/web/checkbox/checkbox.js';
import {html, nothing} from 'lit';
import type {PreviewOverlayContent} from '../../marketing/android/preview-app.js';
import {generalButton, symbol, type Choice} from './parts.js';
import {infoMessage, radioRows} from './preferences.js';

export interface AlertDialogOptions {
  title: string;
  /** A symbol over the title, which centres it. */
  icon?: string;
  text?: unknown;
  /** Between the text and the buttons. */
  content?: unknown;
  /** A checkbox over the buttons: "Don't show again". */
  checkbox?: {label: string; checked: boolean; onChange?: () => void};
  confirm?: string;
  dismiss?: string;
  onConfirm?: () => void;
  onDismiss?: () => void;
}

/** A Material 3 alert dialog. */
export const alertDialog = ({
  title,
  icon,
  text,
  content,
  checkbox,
  confirm,
  dismiss,
  onConfirm,
  onDismiss,
}: AlertDialogOptions): PreviewOverlayContent => ({
  presentation: 'dialog',
  label: title,
  onDismiss,
  content: html`<div class="mnw-alert">
    ${icon ? html`<span class="mnw-alert__icon">${symbol(icon)}</span>` : nothing}
    <h2
      class="mnw-alert__title t-headline-small"
      ?data-centered=${Boolean(icon)}
    >
      ${title}
    </h2>
    ${text ? html`<div class="mnw-alert__text t-body-medium">${text}</div>` : nothing}
    ${content ?? nothing}
    ${
      checkbox
        ? html`<label class="mnw-alert__check t-body-medium"
            ><md-checkbox
              touch-target="wrapper"
              .checked=${checkbox.checked}
              @change=${() => checkbox.onChange?.()}
            ></md-checkbox
            >${checkbox.label}</label
          >`
        : nothing
    }
    ${
      confirm || dismiss
        ? html`<div class="mnw-alert__actions">
            ${dismiss ? generalButton(dismiss, {style: 'outlined', onClick: onDismiss}) : nothing}
            ${confirm ? generalButton(confirm, {onClick: onConfirm}) : nothing}
          </div>`
        : nothing
    }
  </div>`,
});

/** App Toolkit's single-choice dialog: a list to pick from, and what the choice means. */
export const choiceDialog = <T>({
  subtitle,
  options,
  selected,
  info,
  confirm = 'OK',
  dismiss = 'Cancel',
  onSelect,
  ...dialog
}: Pick<
  AlertDialogOptions,
  'title' | 'icon' | 'confirm' | 'dismiss' | 'onConfirm' | 'onDismiss'
> & {
  subtitle?: string;
  options: ReadonlyArray<Choice<T>>;
  selected: T;
  info?: string;
  onSelect?: (value: T) => void;
}): PreviewOverlayContent =>
  alertDialog({
    ...dialog,
    confirm,
    dismiss,
    text: subtitle,
    content: html`<div class="mnw-alert__choices">
      ${radioRows({label: dialog.title, options, selected, onSelect})}
      ${info ? infoMessage(info) : nothing}
    </div>`,
  });
