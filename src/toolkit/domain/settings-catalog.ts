/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  TOOLKIT_SETTINGS,
  type AppSettingsRow,
  type SettingsPreferenceStyle,
  type SettingsRow,
  type Toolkit,
  type ToolkitScreen,
  type ToolkitSetting,
} from './toolkit.js';

/** A row as the settings list draws it (`SettingsPreference`). */
export interface SettingsPreference
  extends AppSettingsRow, SettingsPreferenceStyle {}

const circle = (
  icon: string,
  iconColor: string,
  iconContainerColor: string
): SettingsPreferenceStyle => ({
  icon,
  useIconContainer: true,
  iconColor,
  iconContainerColor,
});

const STYLES: Record<ToolkitSetting, SettingsPreferenceStyle> = {
  notifications: circle('notifications', '#8d0154', '#ffd8ef'),
  display: circle('palette', '#763504', '#ffdcc3'),
  privacy: circle('security', '#014e69', '#bde9ff'),
  advanced: circle('build', '#572aa4', '#eedcfe'),
  about: circle('info', '#484848', '#e3e3e3'),
};

/** Notifications opens a page of Android's, which the preview does not draw. */
const SCREENS: Partial<Record<ToolkitSetting, ToolkitScreen>> = {
  display: 'settings-display',
  privacy: 'settings-privacy',
  advanced: 'settings-advanced',
  about: 'settings-about',
};

const isToolkitSetting = (key?: string): key is ToolkitSetting =>
  (TOOLKIT_SETTINGS as readonly string[]).includes(key ?? '');

const keyOf = (row: SettingsRow) => (typeof row === 'string' ? row : row.key);

/** The settings list's groups, every row with its words, its screen and its style. */
export const settingsCatalog = ({
  settings,
  preferenceStyles,
  strings: {settings: words},
}: Toolkit): Array<{title?: string; rows: SettingsPreference[]}> => {
  const preference = (row: SettingsRow): SettingsPreference => {
    const key = keyOf(row);
    const toolkit = isToolkitSetting(key)
      ? {
          title: words[key],
          summary: words[`${key}Summary`],
          screen: SCREENS[key],
        }
      : {title: ''};
    const style =
      preferenceStyles[key ?? ''] ??
      (isToolkitSetting(key) ? STYLES[key] : undefined);
    return {
      ...toolkit,
      ...(typeof row === 'string' ? {} : row),
      ...style,
      key,
    };
  };
  const isWholeList = settings.some(({rows}) =>
    rows.some((row) => isToolkitSetting(keyOf(row)))
  );
  const categories = isWholeList
    ? settings
    : [
        {rows: ['notifications', 'display'] as const},
        ...settings,
        {rows: ['privacy', 'advanced', 'about'] as const},
      ];
  return categories.map(({title, rows}) => ({
    title,
    rows: rows.map(preference),
  }));
};

/**
 * The rows that hold every word of the query, in any order (`SettingsSearchIndex`): the settings list's own, as they
 * are there, then those of every page, each with the page it is on.
 */
export const searchSettings = (
  toolkit: Toolkit,
  query: string
): SettingsPreference[] => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return searchIndex(toolkit)
    .filter(({text}) => terms.every((term) => text.includes(term)))
    .map(({row}) => row);
};

const searchIndex = (toolkit: Toolkit) => {
  const {settings, display, privacy, advanced, about, theme} = toolkit.strings;
  const found = (
    row: SettingsPreference,
    ...text: Array<string | undefined>
  ) => ({
    row,
    text: [row.title, row.summary, ...text].join(' ').toLowerCase(),
  });
  const root = settingsCatalog(toolkit)
    .flatMap(({rows}) => rows)
    .map((row) => found(row));
  const on = (
    screen: ToolkitScreen,
    section: string,
    ...rows: Array<[title: string, summary?: string]>
  ) =>
    rows.map(([title, summary]) =>
      found({title, summary: section, screen}, summary)
    );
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
    ...toolkit.settingsSearch.map(({title, section, summary, screen}) =>
      found({title, summary: section, screen}, summary)
    ),
  ];
};
