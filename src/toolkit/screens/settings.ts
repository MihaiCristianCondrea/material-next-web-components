/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/textfield/outlined-text-field.js';
import {html, nothing} from 'lit';
import {entrance} from '../../motion/entrance.js';
import {
  searchSettings,
  settingsCatalog,
  type SettingsPreference,
} from '../domain/settings-catalog.js';
import {setter} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import {symbol} from '../ui/parts.js';
import {linkPref, prefSection, settingsList} from '../ui/preferences.js';
import {toolkitPage} from './page.js';

export const settingsScreen = (toolkit: Toolkit) => {
  const {settings: words, help} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings',
    title: words.title,
    description:
      'Every settings page of the app, with a search across all of them.',
    entry: 'settings',
    defaults: {query: ''},
    controls: [
      {
        type: 'presets',
        label: 'States',
        reset: true,
        options: [
          ['Pages', {}],
          ['Search', {query: 'theme'}],
          ['No results', {query: 'zzz'}],
          ...(toolkit.releases
            ? ([
                ['Changelog', {appOverlay: 'updates'}],
                [
                  'Changelog, loading',
                  {appOverlay: 'updates', changelogPhase: 'loading'},
                ],
                [
                  'Changelog, error',
                  {appOverlay: 'updates', changelogPhase: 'error'},
                ],
              ] as Array<[string, Record<string, unknown>]>)
            : []),
        ],
      },
    ],
    render(state) {
      const query = String(state.query ?? '');
      const row = ({screen, action, ...preference}: SettingsPreference) =>
        linkPref({
          ...preference,
          previewOnly: !screen && !action,
          onClick: () => {
            if ((!action || action() === false) && screen) state.go?.(screen);
          },
        });
      const found = query.trim() ? searchSettings(toolkit, query) : null;
      return {
        menu: [
          {
            id: 'help',
            label: help.menu,
            icon: 'help_outline',
            screen: 'help',
          },
        ],
        content: settingsList([
          html`<md-outlined-text-field
            class="mnw-settings__search"
            type="search"
            placeholder=${words.search}
            aria-label=${words.search}
            .value=${query}
            @input=${(e: Event) => state.set?.({query: (e.target as HTMLInputElement).value})}
            ${entrance()}
          >
            <md-icon slot="leading-icon">search</md-icon>
            ${
              query
                ? html`<md-icon-button
                    slot="trailing-icon"
                    aria-label="Clear search"
                    @click=${setter(state, {query: ''})}
                    >${symbol('close')}</md-icon-button
                  >`
                : nothing
            }
          </md-outlined-text-field>`,
          !found
            ? settingsCatalog(toolkit).map(({title, rows}) =>
                prefSection(title ?? null, rows.map(row), {corner: 28})
              )
            : found.length
              ? prefSection(null, found.map(row), {corner: 28})
              : html`<p class="mnw-settings__none t-body-large" role="status">
                  ${words.noResults}
                </p>`,
        ]),
      };
    },
  });
};
