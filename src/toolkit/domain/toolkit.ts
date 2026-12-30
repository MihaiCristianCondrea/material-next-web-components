/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import type {
  PreviewApp,
  PreviewIconInput,
} from '../../marketing/android/preview-app.js';
import {parseChangelog, type ChangelogRelease} from './changelog.js';
import type {AppPalettes} from './settings.js';
import {
  toolkitStrings,
  type ToolkitStringOverrides,
  type ToolkitStrings,
} from './strings.js';

/** The ids of the screens `defineToolkit()` makes. An app that draws one itself leaves it out with `omit`. */
export const TOOLKIT_SCREENS = [
  'onboarding',
  'settings',
  'settings-display',
  'settings-theme',
  'settings-privacy',
  'settings-permissions',
  'settings-ads',
  'settings-diagnostics',
  'settings-advanced',
  'settings-about',
  'help',
  'support',
] as const;

export type ToolkitScreen = (typeof TOOLKIT_SCREENS)[number];

/** The permissions App Toolkit has words for (`PermissionSettingsMappers.kt`). */
export type KnownPermission = keyof ToolkitStrings['permissions']['known'];

const reference =
  'https://developer.android.com/reference/android/Manifest.permission#';

/** The page each of those permissions opens (`PermissionLinkConstants.kt`). */
export const PERMISSION_LINKS: Readonly<Record<KnownPermission, string>> = {
  ACCESS_NETWORK_STATE: `${reference}ACCESS_NETWORK_STATE`,
  AD_ID:
    'https://support.google.com/googleplay/android-developer/answer/6048248',
  BILLING: 'https://developer.android.com/google/play/billing',
  CHECK_LICENSE: 'https://developer.android.com/google/play/licensing',
  FOREGROUND_SERVICE: `${reference}FOREGROUND_SERVICE`,
  INTERNET: `${reference}INTERNET`,
  POST_NOTIFICATIONS: `${reference}POST_NOTIFICATIONS`,
  WAKE_LOCK: `${reference}WAKE_LOCK`,
};

export interface PermissionGroup {
  /** App Toolkit's own groups are `Normal`, `Runtime` and `Other permissions` (`TOOLKIT_STRINGS.permissions`). */
  title: string;
  rows: ReadonlyArray<
    KnownPermission | readonly [label: string, summary: string, href?: string]
  >;
}

/** App Toolkit's own rows of the settings list. */
export const TOOLKIT_SETTINGS = [
  'notifications',
  'display',
  'privacy',
  'advanced',
  'about',
] as const;

export type ToolkitSetting = (typeof TOOLKIT_SETTINGS)[number];

/** One row of the settings list (`SettingsCatalogEntry`). */
export interface AppSettingsRow {
  /** Finds the row's style in `preferenceStyles`. */
  key?: string;
  title: string;
  summary?: string;
  /** The screen the row opens. Without one, or an `action`, it stands for something the preview does not draw. */
  screen?: string;
  /** Runs before the screen opens. When it returns `false` it did not handle the tap, and the screen opens. */
  action?: () => boolean | void;
}

/** One of App Toolkit's rows by its key, that row with something changed, or the app's own. */
export type SettingsRow =
  | ToolkitSetting
  | (Partial<AppSettingsRow> & {key: ToolkitSetting})
  | AppSettingsRow;

/** A group of the settings list in display order. Without a title it has no heading (`SettingsCatalogCategory`). */
export interface SettingsCategory {
  title?: string;
  rows: readonly SettingsRow[];
}

/** How the settings list draws a row's icon (`SettingsPreferenceStyle`). The colors are the same in every theme. */
export interface SettingsPreferenceStyle {
  icon?: PreviewIconInput;
  /** Draws the icon in a filled circle. */
  useIconContainer?: boolean;
  /** Without one, a darker shade of the circle's color, or the theme's. */
  iconColor?: string;
  /** The circle's color; without one, the theme's secondary container. */
  iconContainerColor?: string;
}

/** A row of one of the app's own settings pages, for the settings search (`SettingsSearchEntry`). */
export interface SettingsSearchEntry {
  title: string;
  /** The page the row is on, shown under its title. */
  section: string;
  /** Searched, and not shown. */
  summary?: string;
  screen: string;
}

/** A page of onboarding with an icon, a title and a sentence (`DefaultOnboardingPage`). */
export interface OnboardingInfoPage {
  name: string;
  icon: string;
  title: string;
  text: string;
}

/** A page the app draws itself. `name` labels it for assistive technology and in the prototype panel. */
export interface OnboardingCustomPage {
  name: string;
  render(page: OnboardingPageContext): unknown;
}

export interface OnboardingPageContext {
  /** The screen's state, with the app's own keys. */
  state: Record<string, unknown> & {
    set?: (patch: Record<string, unknown>) => void;
  };
  dark: boolean;
  /** The page the pager is nearest to. */
  current: boolean;
  /** Moves on, as the footer's Next does. */
  next: () => void;
}

/** App Toolkit's own pages by name, or the app's. */
export type OnboardingPage =
  'style' | 'diagnostics' | 'ready' | OnboardingInfoPage | OnboardingCustomPage;

/** What sets an app's copy of App Toolkit's screens apart. Everything has the library's own default. */
export interface ToolkitConfig {
  /** The app's full name, which About starts with. */
  fullName?: string;
  /** The app's version name: About and Version info. */
  version: string;
  /** The version code About shows after the name. */
  versionCode?: number;
  /** The App Toolkit version About names. */
  toolkitVersion?: string;
  /** The Google Play services version About names; `''` for a device without them. */
  playServicesVersion?: string;
  palettes: AppPalettes;
  /** Help's questions, `[question, answer]`. The first few show until "Show more". */
  questions?: ReadonlyArray<readonly [question: string, answer: string]>;
  /** The app's `CHANGELOG.md`, or its releases. Without one there is no Updates entry. */
  changelog?: string | readonly ChangelogRelease[];
  /**
   * What the app's manifest requests, in titled groups. A row is `[label, what it is for, page]`, or the name of a
   * permission App Toolkit explains itself, such as `INTERNET` (`TOOLKIT_STRINGS.permissions.known`). A row opens its
   * page; without one it is only text.
   */
  permissions?: readonly PermissionGroup[];
  /**
   * The settings list. Groups of the app's own rows go between Display and Security & privacy. Once a group names one
   * of App Toolkit's rows (`TOOLKIT_SETTINGS`), the groups are the whole list: their order is the list's, and a row
   * nobody names is left out.
   */
  settings?: readonly SettingsCategory[];
  /** The icon and colors of the list's rows, by key. A style replaces App Toolkit's whole one; `{}` has no icon. */
  preferenceStyles?: Readonly<Record<string, SettingsPreferenceStyle>>;
  /** The rows of the app's own settings pages the settings search finds. */
  settingsSearch?: readonly SettingsSearchEntry[];
  /** Web pages the rows open, over App Toolkit's own. A row without its link says it is not part of the preview. */
  links?: Partial<Record<ToolkitLink, string>>;
  /** The donation buttons' prices. */
  donations?: readonly string[];
  /** The languages the picker lists, by their own names. */
  languages?: readonly string[];
  /** The lines of About's device report, `[name, value]`. */
  device?: ReadonlyArray<readonly [name: string, value: string]>;
  /** Onboarding's pages, in order; `false` leaves the screen out. */
  onboarding?: readonly OnboardingPage[] | false;
  /** Screens the app draws itself. */
  omit?: readonly ToolkitScreen[];
  /** The words an app replaces, by page. */
  strings?: ToolkitStringOverrides;
}

export type ToolkitLink =
  | 'privacy'
  | 'terms'
  | 'conduct'
  | 'notices'
  | 'license'
  | 'issues'
  | 'store'
  | 'beta'
  | 'request'
  | 'consent'
  | 'provider'
  | 'ads';

/** A toolkit with its defaults filled in: what its screens draw from. */
export interface Toolkit {
  /** The app's own name when it gives no full one. */
  readonly fullName: string;
  readonly version: string;
  readonly versionCode?: number;
  readonly toolkitVersion: string;
  readonly playServicesVersion: string;
  readonly palettes: AppPalettes;
  readonly questions: NonNullable<ToolkitConfig['questions']>;
  /** Null when the app has no changelog. */
  readonly releases: readonly ChangelogRelease[] | null;
  readonly permissions: NonNullable<ToolkitConfig['permissions']>;
  readonly settings: NonNullable<ToolkitConfig['settings']>;
  readonly preferenceStyles: NonNullable<ToolkitConfig['preferenceStyles']>;
  readonly settingsSearch: NonNullable<ToolkitConfig['settingsSearch']>;
  readonly links: Partial<Record<ToolkitLink, string>>;
  readonly donations: readonly string[];
  readonly languages: readonly string[];
  readonly device: NonNullable<ToolkitConfig['device']>;
  readonly onboarding: readonly OnboardingPage[];
  readonly strings: ToolkitStrings;
  /** The app the screens draw themselves in. */
  readonly app: () => PreviewApp;
}

/** `preference_language_entries`, in the picker's order. The app's flags are left out: Windows draws them as letters. */
const LANGUAGES = [
  'العربية',
  'বাংলা',
  'Português (Brasil)',
  'Български',
  'English',
  'Filipino',
  'Français',
  'Deutsch',
  'हिन्दी',
  'Magyar',
  'Bahasa Indonesia',
  'Italiano',
  '日本語',
  '한국어',
  'Polski',
  'Română',
  'Русский',
  'Español',
  'Español (México)',
  'Svenska',
  'ไทย',
  '中文',
  'Türkçe',
  'Українська',
  'اردو',
  'Tiếng Việt',
];

/** What App Toolkit's own screens link to (`AppLinks`), until an app names other pages. */
const LEGAL = 'https://mihaicristiancondrea.github.io/profile/';
const LINKS: Toolkit['links'] = {
  privacy: `${LEGAL}#privacy-policy-end-user-software`,
  terms: `${LEGAL}#terms-of-service-end-user-software`,
  conduct: `${LEGAL}#code-of-conduct`,
  notices: `${LEGAL}#legal-notices`,
  ads: `${LEGAL}#ads-help-center`,
  license: 'https://www.gnu.org/licenses/gpl-3.0',
  request: 'https://forms.gle/RM5Ar8C6T3iWcjbCA',
  consent:
    'https://developers.google.com/tag-platform/security/guides/app-consent',
  provider: 'https://business.safety.google/privacy/',
};

export const resolveToolkit = (
  config: ToolkitConfig,
  app: () => PreviewApp
): Toolkit => {
  if (!config.version) throw new Error("A toolkit needs the app's version.");
  const {changelog, onboarding} = config;
  return {
    get fullName() {
      return config.fullName ?? app().config.name;
    },
    version: config.version,
    versionCode: config.versionCode,
    toolkitVersion: config.toolkitVersion ?? '3.0.0',
    playServicesVersion:
      config.playServicesVersion ?? '26.49.34 (190400-1044288524)',
    palettes: config.palettes,
    questions: config.questions ?? [],
    releases:
      changelog === undefined
        ? null
        : typeof changelog === 'string'
          ? parseChangelog(changelog)
          : changelog,
    permissions: config.permissions ?? [],
    settings: config.settings ?? [],
    preferenceStyles: config.preferenceStyles ?? {},
    settingsSearch: config.settingsSearch ?? [],
    links: {...LINKS, ...config.links},
    donations: config.donations ?? ['$1.00', '$3.00', '$5.00', '$10.00'],
    languages: config.languages ?? LANGUAGES,
    device: config.device ?? [
      ['Manufacturer', 'Google'],
      ['Device model', 'Pixel 10 Pro'],
      ['Android version', '17'],
      ['API level', '37'],
      ['Arch', 'arm64-v8a'],
    ],
    onboarding: onboarding || ['style', 'diagnostics', 'ready'],
    strings: toolkitStrings(config.strings),
    app,
  };
};
