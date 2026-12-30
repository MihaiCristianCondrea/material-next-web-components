/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/textfield/outlined-text-field.js';
import {html, nothing} from 'lit';
import {entrance} from '../../motion/entrance.js';
import type {
  AppSettingsRow,
  Toolkit,
  ToolkitScreen,
} from '../domain/toolkit.js';
import {setter} from '../domain/state.js';
import {symbol} from '../ui/parts.js';
import {linkPref, prefSection, settingsList} from '../ui/preferences.js';
import {toolkitPage} from './page.js';

/** A settings page of App Toolkit's, as the settings list opens it. */
interface RootRow extends AppSettingsRow {
  screen?: ToolkitScreen;
}

/** App Toolkit's own rows: those over the app's settings, and those under them. */
const rootRows = ({
  strings: {settings: words},
}: Toolkit): {top: RootRow[]; bottom: RootRow[]} => ({
  top: [
    {
      title: words.notifications,
      summary: words.notificationsSummary,
      icon: {name: 'notifications', color: '#8d0154', container: '#ffd8ef'},
    },
    {
      title: words.display,
      summary: words.displaySummary,
      icon: {name: 'palette', color: '#763504', container: '#ffdcc3'},
      screen: 'settings-display',
    },
  ],
  bottom: [
    {
      title: words.privacy,
      summary: words.privacySummary,
      icon: {name: 'security', color: '#014e69', container: '#bde9ff'},
      screen: 'settings-privacy',
    },
    {
      title: words.advanced,
      summary: words.advancedSummary,
      icon: {name: 'build', color: '#572aa4', container: '#eedcfe'},
      screen: 'settings-advanced',
    },
    {
      title: words.about,
      summary: words.aboutSummary,
      icon: {name: 'info', color: '#484848', container: '#e3e3e3'},
      screen: 'settings-about',
    },
  ],
});

/** A row the search finds by its `text`. */
interface Result {
  row: AppSettingsRow;
  text: string;
}

/**
 * What the search looks through (`SettingsSearchIndex`): the settings list's own rows, shown as they are there, then
 * every row of every page, shown with the page it is on.
 */
const searchIndex = (toolkit: Toolkit): Result[] => {
  const {settings, display, privacy, advanced, about, theme} = toolkit.strings;
  const {top, bottom} = rootRows(toolkit);
  const root = [
    ...top,
    ...toolkit.settings.flatMap(({rows}) => rows),
    ...bottom,
  ].map((row) => ({row, text: `${row.title} ${row.summary ?? ''}`}));
  const on = (
    screen: ToolkitScreen,
    page: string,
    ...rows: Array<[title: string, summary?: string]>
  ) =>
    rows.map(([title, summary]) => ({
      row: {title, summary: page, screen},
      text: `${title} ${summary ?? ''} ${page}`,
    }));
  return [
    ...root,
    ...on(
      'settings-display',
      settings.display,
      [display.darkTheme, display.darkThemeSystem],
      [display.dynamicColors, display.dynamicColorsSummary],
      [display.bounceClick, display.bounceClickSummary],
      [display.startupPage, display.startupPageSummary],
      [display.bottomBarLabels, display.bottomBarLabelsSummary],
      [display.language, display.languageSummary]
    ),
    ...on(
      'settings-theme',
      theme.title,
      [theme.palette],
      [theme.mode],
      [theme.amoled, theme.amoledSummary]
    ),
    ...on(
      'settings-privacy',
      settings.privacy,
      [privacy.policy, privacy.policySummary],
      [privacy.terms, privacy.termsSummary],
      [privacy.conduct, privacy.conductSummary],
      [privacy.notices, privacy.noticesSummary],
      [privacy.license, privacy.licenseSummary]
    ),
    ...on('settings-permissions', settings.privacy, [
      privacy.permissions,
      privacy.permissionsSummary,
    ]),
    ...on('settings-ads', settings.privacy, [privacy.ads, privacy.adsSummary]),
    ...on('settings-diagnostics', settings.privacy, [
      privacy.diagnostics,
      privacy.diagnosticsSummary,
    ]),
    ...on(
      'settings-advanced',
      settings.advanced,
      [advanced.bugReport, advanced.bugReportSummary],
      [advanced.storageAndCache, advanced.storageAndCacheSummary]
    ),
    ...on(
      'settings-about',
      settings.about,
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
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      const row = ({title, summary, icon, screen}: AppSettingsRow) =>
        linkPref({
          title,
          summary,
          icon,
          previewOnly: !screen,
          onClick: () => screen && state.go?.(screen),
        });
      const {top, bottom} = rootRows(toolkit);
      const groups = () => [
        prefSection(null, top.map(row), {corner: 28}),
        ...toolkit.settings.map(({title, rows}) =>
          prefSection(title ?? null, rows.map(row), {corner: 28})
        ),
        prefSection(null, bottom.map(row), {corner: 28}),
      ];
      const found = searchIndex(toolkit).filter(({text}) =>
        terms.every((word) => text.toLowerCase().includes(word))
      );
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
          terms.length
            ? found.length
              ? prefSection(
                  null,
                  found.map(({row: result}) => row(result)),
                  {
                    corner: 28,
                  }
                )
              : html`<p class="mnw-settings__none t-body-large" role="status">
                  ${words.noResults}
                </p>`
            : groups(),
        ]),
      };
    },
  });
};
