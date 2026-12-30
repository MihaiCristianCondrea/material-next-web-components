/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import type {PreviewApp} from '../../marketing/android/preview-app.js';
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

/**
 * A Material Symbol in a circle, before a settings row (`SettingsPreferenceStyle`). The colors stay the same in every
 * theme; without them the circle takes the theme's secondary container.
 */
export interface SettingsIcon {
  name: string;
  color?: string;
  container?: string;
}

/** One row of the app's own settings, which opens one of its screens. */
export interface AppSettingsRow {
  title: string;
  summary?: string;
  icon?: SettingsIcon;
  /** Without a screen the row stands for something the preview does not draw. */
  screen?: string;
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
  /** The app's version name: About and Version info. */
  version: string;
  /** The App Toolkit version About names. */
  toolkitVersion?: string;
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
  /** The app's own settings, between Display and Security & privacy. */
  settings?: ReadonlyArray<{title?: string; rows: readonly AppSettingsRow[]}>;
  /** Web pages the rows open, over App Toolkit's own. A row without its link says it is not part of the preview. */
  links?: Partial<Record<ToolkitLink, string>>;
  /** The donation buttons' prices. */
  donations?: readonly string[];
  /** The languages the picker lists, by their own names. */
  languages?: readonly string[];
  /** About's rows on the device, `[name, value]`. */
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
  readonly version: string;
  readonly toolkitVersion: string;
  readonly palettes: AppPalettes;
  readonly questions: NonNullable<ToolkitConfig['questions']>;
  /** Null when the app has no changelog. */
  readonly releases: readonly ChangelogRelease[] | null;
  readonly permissions: NonNullable<ToolkitConfig['permissions']>;
  readonly settings: NonNullable<ToolkitConfig['settings']>;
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
    version: config.version,
    toolkitVersion: config.toolkitVersion ?? '3.0.0',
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
    links: {...LINKS, ...config.links},
    donations: config.donations ?? ['$1.00', '$3.00', '$5.00', '$10.00'],
    languages: config.languages ?? LANGUAGES,
    device: config.device ?? [
      ['Manufacturer', 'Google'],
      ['Device model', 'Pixel 10 Pro'],
      ['Android version', '17'],
      ['API level', '37'],
    ],
    onboarding: onboarding || ['style', 'diagnostics', 'ready'],
    strings: toolkitStrings(config.strings),
    app,
  };
};
