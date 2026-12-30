/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** `FirebaseConsentDialog`: what the app may collect, in three tabs. Neither Back nor the scrim closes it. */

import '@material/web/divider/divider.js';
import '@material/web/tabs/primary-tab.js';
import '@material/web/tabs/tabs.js';
import {html, nothing} from 'lit';
import {ifDefined} from 'lit/directives/if-defined.js';
import type {PreviewOverlayContent} from '../../marketing/android/preview-app.js';
import {
  CONSENTS,
  type Consent,
  type ToolkitSettings,
} from '../domain/settings.js';
import {saveSettings, toggled, type ToolkitState} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import {customSwitch, generalButton, symbol} from './parts.js';

const ICONS: Record<Consent, string> = {
  analytics: 'analytics',
  adStorage: 'storage',
  adUserData: 'info',
  adPersonalization: 'campaign',
};

/**
 * Open while `state.consentOpen`. The tab and the expanded choices stay in `state.consentTab` and
 * `state.consentExpanded`; the choices themselves are settings.
 */
export const consentDialog = (
  state: ToolkitState,
  toolkit: Toolkit,
  {consent}: Pick<ToolkitSettings, 'consent'>
): PreviewOverlayContent => {
  const {consent: words} = toolkit.strings;
  const {links} = toolkit;
  const tab = (state.consentTab as number | undefined) ?? 0;
  const expanded = (state.consentExpanded as Consent[] | undefined) ?? [];
  const close = {consentOpen: false};
  const allow = (ads: boolean) => () =>
    saveSettings(
      state,
      toolkit,
      {
        diagnostics: true,
        consent: {
          analytics: true,
          adStorage: true,
          adUserData: ads,
          adPersonalization: ads,
        },
      },
      close
    );
  return {
    presentation: 'dialog',
    label: words.title,
    flush: true,
    onDismiss: () => undefined,
    content: html`<div class="mnw-consent">
      <h2 class="mnw-consent__title t-title-large w-semibold">
        ${symbol('security', {color: 'var(--md-sys-color-primary)'})}${words.title}
      </h2>
      <md-tabs
        .activeTabIndex=${tab}
        @change=${(e: Event) =>
          state.set?.({
            consentTab: (e.target as HTMLElement & {activeTabIndex: number})
              .activeTabIndex,
          })}
      >
        ${[words.tabConsent, words.tabDetails, words.tabAbout].map((label) => html`<md-primary-tab>${label}</md-primary-tab>`)}
      </md-tabs>
      <div class="mnw-tab-pager" style=${`--_tab:${tab}`}>
        <div class="mnw-tab-pager__track">
          <div class="mnw-consent__page t-body-medium" .inert=${tab !== 0}>
            <p>${words.intro}</p>
            <p>${words.introControl}</p>
            <div class="mnw-info">
              ${symbol('info')}
              <p>${words.learnMessage}</p>
              <a
                href=${ifDefined(links.consent)}
                target="_blank"
                rel="noreferrer"
                >${words.learnLink}</a
              >
            </div>
          </div>
          <div class="mnw-consent__page t-body-medium" .inert=${tab !== 1}>
            <p>${words.details}</p>
            ${CONSENTS.map((id) => {
              const open = expanded.includes(id);
              return html`<div class="mnw-consent__item">
                <div>
                  <button
                    type="button"
                    class="mnw-consent__expand t-title-small w-semibold"
                    aria-expanded=${open ? 'true' : 'false'}
                    @click=${() => state.set?.({consentExpanded: toggled(expanded, id)})}
                  >
                    <md-ripple></md-ripple
                    >${symbol('expand_more', {size: 18})}${words[id]}
                  </button>
                  ${customSwitch({
                    checked: Boolean(consent[id]),
                    checkIcon: ICONS[id],
                    uncheckIcon: 'block',
                    label: words[id],
                    onToggle: (on) =>
                      saveSettings(state, toolkit, {
                        consent: {...consent, [id]: on},
                      }),
                  })}
                </div>
                <p class="t-body-small">${words[`${id}Summary`]}</p>
                ${
                  open
                    ? html`<a
                        class="mnw-consent__provider t-body-small"
                        href=${ifDefined(links.provider)}
                        target="_blank"
                        rel="noreferrer"
                        ><span><b>Google</b><span>${words.provider}</span></span
                        >${symbol('open_in_new')}</a
                      >`
                    : nothing
                }
              </div>`;
            })}
          </div>
          <div class="mnw-consent__page t-body-medium" .inert=${tab !== 2}>
            <h3 class="t-title-medium w-semibold">${words.aboutTitle}</h3>
            <p>${words.aboutFirebase}</p>
            <p>${words.aboutGoogle}</p>
          </div>
        </div>
      </div>
      <md-divider></md-divider>
      <div class="mnw-consent__actions">
        ${generalButton(words.allowAll, {block: true, onClick: allow(true)})}
        ${generalButton(words.confirm, {style: 'outlined', block: true, onClick: () => state.set?.(close)})}
        ${generalButton(words.essentials, {style: 'outlined', block: true, onClick: allow(false)})}
      </div>
    </div>`,
  };
};
