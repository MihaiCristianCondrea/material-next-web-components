/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import type {
  AppThemeMode,
  ScreenAppearance,
} from '../../marketing/domain/appearance.js';
import type {ScreenState} from '../../marketing/domain/screen.js';

/** The consent types of `UsageAndDiagnosticsSettings`, in the privacy choices' order. */
export const CONSENTS = [
  'analytics',
  'adStorage',
  'adUserData',
  'adPersonalization',
] as const;

export type Consent = (typeof CONSENTS)[number];

export type WeatherEffect = 'automatic' | 'snow' | 'rain' | 'off';

/** What App Toolkit's own settings store. */
export interface ToolkitSettings {
  themeMode: AppThemeMode;
  amoled: boolean;
  /** Colours from the wallpaper instead of a palette. */
  dynamicColors: boolean;
  wallpaperVariant: number;
  /** The palette picked under "Other colors". */
  palette?: string;
  weather: WeatherEffect;
  bounceClick: boolean;
  startupPage?: string;
  bottomBarLabels: boolean;
  /** The picker's name for the chosen language. */
  language: string;
  diagnostics: boolean;
  consent: Partial<Record<Consent, boolean>>;
  reduceAds: boolean;
  /** Five taps on About's version keep the holidays' palettes all year and show the developer options. */
  extrasUnlocked: boolean;
}

export const DEFAULT_SETTINGS: ToolkitSettings = {
  themeMode: 'system',
  amoled: false,
  dynamicColors: true,
  wallpaperVariant: 0,
  weather: 'automatic',
  bounceClick: true,
  bottomBarLabels: true,
  language: 'English',
  diagnostics: true,
  consent: {analytics: true, adStorage: true},
  reduceAds: false,
  extrasUnlocked: false,
};

/**
 * What an app keeps while it is open: `state.session`, which every `go()` and `back()` hands on. `settings` holds only
 * what the person changed, the app's own settings included.
 */
export interface ToolkitSession {
  settings?: Partial<ToolkitSettings> & Record<string, unknown>;
  appearance?: ScreenAppearance;
}

export const sessionOf = (state: ScreenState): ToolkitSession =>
  (state.session as ToolkitSession | undefined) ?? {};

/** The settings as they are now: the defaults under what was changed. Pass the app's own defaults to read its own. */
export const settingsOf = <D extends object = ToolkitSettings>(
  state: ScreenState,
  defaults: D = DEFAULT_SETTINGS as D
): D => ({...defaults, ...sessionOf(state).settings}) as D;

/** The palettes an app's settings choose between. */
export interface AppPalettes {
  /** What the app starts with. */
  defaultPalette: string;
  /** The palette that stands for the device's wallpaper colours. */
  wallpaperPalette: string;
  /** Every palette the app ships, as `data-palette` values. */
  shipped: readonly string[];
}

/** The look the stored settings ask for. A choice nobody made keeps the preview's own palette and theme. */
export const appearanceOf = (
  stored: Partial<ToolkitSettings>,
  {
    defaultPalette,
    wallpaperPalette,
  }: Pick<AppPalettes, 'defaultPalette' | 'wallpaperPalette'>
): ScreenAppearance => {
  const {themeMode, amoled, dynamicColors, wallpaperVariant, palette} = stored;
  const appearance: ScreenAppearance = {};
  if (themeMode) appearance.mode = themeMode;
  if (amoled) appearance.amoled = true;
  if (dynamicColors === false) appearance.palette = palette ?? defaultPalette;
  else if (dynamicColors || wallpaperVariant !== undefined) {
    appearance.palette = wallpaperPalette;
    appearance.variant = wallpaperVariant ?? 0;
  }
  return appearance;
};
