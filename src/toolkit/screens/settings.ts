/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/textfield/outlined-text-field.js';
import {html, nothing} from 'lit';
import {entrance} from '../../motion/entrance.js';
import type {Toolkit, ToolkitScreen} from '../domain/toolkit.js';
import {setter} from '../domain/state.js';
import {symbol} from '../ui/parts.js';
import {linkPref, prefSection, settingsList} from '../ui/preferences.js';
import {toolkitPage} from './page.js';

interface Entry {
  title: string;
  summary?: string;
  screen?: string;
}

/** Every row of every settings page, with the page it is on (`SettingsSearchDataSource`). */
const searchIndex = ({strings, settings}: Toolkit): Entry[] => {
  const {display, privacy, advanced, about, theme} = strings;
  const on = (
    screen: ToolkitScreen,
    ...rows: Array<[title: string, summary?: string]>
  ) => rows.map(([title, summary]) => ({title, summary, screen}));
  return [
    ...on(
      'settings-display',
      [display.darkTheme, display.darkThemeSystem],
      [display.dynamicColors, display.dynamicColorsSummary],
      [display.bounceClick, display.bounceClickSummary],
      [display.startupPage, display.startupPageSummary],
      [display.bottomBarLabels, display.bottomBarLabelsSummary],
      [display.language, display.languageSummary]
    ),
    ...on(
      'settings-theme',
      [theme.palette],
      [theme.mode],
      [theme.amoled, theme.amoledSummary]
    ),
    ...settings.flatMap(({rows}) => rows),
    ...on(
      'settings-privacy',
      [privacy.policy, privacy.policySummary],
      [privacy.terms, privacy.termsSummary],
      [privacy.conduct, privacy.conductSummary],
      [privacy.notices, privacy.noticesSummary],
      [privacy.license, privacy.licenseSummary]
    ),
    ...on('settings-permissions', [
      privacy.permissions,
      privacy.permissionsSummary,
    ]),
    ...on('settings-ads', [privacy.ads, privacy.adsSummary]),
    ...on('settings-diagnostics', [
      privacy.diagnostics,
      privacy.diagnosticsSummary,
    ]),
    ...on(
      'settings-advanced',
      [advanced.bugReport, advanced.bugReportSummary],
      [advanced.storageAndCache, advanced.storageAndCacheSummary]
    ),
    ...on(
      'settings-about',
      [about.build],
      [about.toolkit],
      [about.licenses, about.licensesSummary],
      [about.device]
    ),
  ];
};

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
      const needle = query.trim().toLowerCase();
      const row = ({title, summary, screen}: Entry) =>
        linkPref({
          title,
          summary,
          previewOnly: !screen,
          onClick: () => screen && state.go?.(screen),
        });
      const page = (title: string, summary: string, screen?: ToolkitScreen) =>
        row({title, summary, screen});
      const groups = () => [
        prefSection(
          null,
          [
            page(words.notifications, words.notificationsSummary),
            page(words.display, words.displaySummary, 'settings-display'),
          ],
          {corner: 28}
        ),
        ...toolkit.settings.map(({title, rows}) =>
          prefSection(title ?? null, rows.map(row), {corner: 28})
        ),
        prefSection(
          null,
          [
            page(words.privacy, words.privacySummary, 'settings-privacy'),
            page(words.advanced, words.advancedSummary, 'settings-advanced'),
            page(words.about, words.aboutSummary, 'settings-about'),
          ],
          {corner: 28}
        ),
      ];
      const found = needle
        ? searchIndex(toolkit).filter(({title, summary}) =>
            `${title} ${summary ?? ''}`.toLowerCase().includes(needle)
          )
        : [];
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
          needle
            ? found.length
              ? prefSection(null, found.map(row), {corner: 28})
              : html`<p class="mnw-settings__none t-body-large" role="status">
                  ${words.noResults}
                </p>`
            : groups(),
        ]),
      };
    },
  });
};
