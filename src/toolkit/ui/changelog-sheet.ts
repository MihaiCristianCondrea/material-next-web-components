/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** `ChangelogSheet`: the app's releases in a full-height sheet, newest first. */

import '@material/web/iconbutton/icon-button.js';
import {html, nothing} from 'lit';
import type {PreviewOverlayContent} from '../../marketing/android/preview-app.js';
import type {ScreenState} from '../../marketing/domain/screen.js';
import type {Toolkit} from '../domain/toolkit.js';
import {loadingIndicator} from './loading-indicator.js';
import {generalButton, symbol, wavyDivider} from './parts.js';

/** `**bold**` and `` `code` ``, the only Markdown a release note uses inside a line. */
const inline = (text: string) =>
  text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
    .map((part) =>
      part.startsWith('**')
        ? html`<b>${part.slice(2, -2)}</b>`
        : part.startsWith('`')
          ? html`<code>${part.slice(1, -1)}</code>`
          : part
    );

/** `state.changelogPhase` shows it `loading` or with an `error`. */
export const changelogSheet = (
  state: ScreenState & {set?: (patch: ScreenState) => void},
  {releases, strings, version}: Toolkit,
  close: () => void
): PreviewOverlayContent => {
  const {changelog: words, common} = strings;
  const phase = state.changelogPhase as 'loading' | 'error' | undefined;
  return {
    presentation: 'sheet',
    label: words.title,
    handle: true,
    onDismiss: close,
    content: html`<div class="mnw-changelog">
      <header>
        ${symbol('new_releases', {color: 'var(--md-sys-color-primary)'})}
        <h2 class="t-headline-small">${words.title}</h2>
        <md-icon-button aria-label=${words.all} title="Not part of this preview"
          >${symbol('info')}</md-icon-button
        >
      </header>
      <div class="mnw-changelog__list" tabindex="0">
        ${
          phase === 'loading'
            ? html`<div class="mnw-changelog__message" role="status">
                ${loadingIndicator()}<span class="t-body-medium"
                  >${words.loading}</span
                >
              </div>`
            : phase === 'error' || !releases?.length
              ? html`<p class="mnw-changelog__message t-body-medium">
                  ${phase === 'error' ? words.error : words.empty}
                </p>`
              : releases.map(
                  (release, i) =>
                    html`${i ? wavyDivider() : nothing}
                      <section>
                        <h3 class="t-title-large">
                          ${release.title}
                          ${release.version === version ? html`<span class="t-label-medium">${words.current}</span>` : nothing}
                        </h3>
                        <p class="t-body-medium">
                          <b>Version:</b> <code>${release.version}</code>
                        </p>
                        ${release.sections.map(
                          ({title, items}) =>
                            html`${title ? html`<h4 class="t-title-medium">${title}</h4>` : nothing}
                              <ul class="t-body-medium">
                                ${items.map((item) => html`<li>${inline(item)}</li>`)}
                              </ul>`
                        )}
                      </section>`
                )
        }
      </div>
      ${generalButton(phase === 'error' ? common.tryAgain : common.done, {
        size: 'medium',
        block: true,
        onClick:
          phase === 'error'
            ? () => state.set?.({changelogPhase: undefined})
            : close,
      })}
    </div>`,
  };
};
