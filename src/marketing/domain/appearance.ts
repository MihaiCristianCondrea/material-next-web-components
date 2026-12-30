/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * The look a person picks inside the app (App Toolkit's theme settings and onboarding), as a value the preview
 * can keep and hand from screen to screen. Pure: `ui/color-schemes.ts` reads the palettes from the page.
 */

import {paletteLabel} from './preview-settings.js';

/** Light, dark, or whichever the device asks for (`ThemeMode`). */
export type AppThemeMode = 'light' | 'dark' | 'system';

export interface ScreenAppearance {
  /** A palette of the app, as a `data-palette` value. Unset keeps the preview's own. */
  palette?: string;
  mode?: AppThemeMode;
  /** Black surfaces while dark. */
  amoled?: boolean;
  /** A wallpaper colour variant of `palette`, 0 to 7 (`applyDynamicVariant`). */
  variant?: number;
}

/** How many ways Android rearranges one wallpaper's colours in the picker. */
export const WALLPAPER_VARIANTS = 8;

/** A colour scheme's roles by name, without the `--md-sys-color-` prefix. */
export type SchemeRoles = Record<string, string>;

const ACCENTS = ['primary', 'secondary', 'tertiary'] as const;
type Accent = (typeof ACCENTS)[number];

/** An accent's eight roles: the colour, its container and its fixed pair, each with what sits on it. */
const rolesOf = (accent: Accent) => [
  accent,
  `on-${accent}`,
  `${accent}-container`,
  `on-${accent}-container`,
  `${accent}-fixed`,
  `${accent}-fixed-dim`,
  `on-${accent}-fixed`,
  `on-${accent}-fixed-variant`,
];

/** Every role a wallpaper variant can move. */
export const ACCENT_ROLES: readonly string[] = ACCENTS.flatMap(rolesOf);

const arrange = (scheme: SchemeRoles, order: Accent[], swapped = false) => {
  const out: SchemeRoles = {};
  ACCENTS.forEach((accent, i) => {
    const values = rolesOf(order[i]).map((role) => scheme[role]);
    // The accent and its container trade places.
    if (swapped)
      [values[0], values[1], values[2], values[3]] = [
        values[2],
        values[3],
        values[0],
        values[1],
      ];
    rolesOf(accent).forEach((role, j) => (out[role] = values[j]));
  });
  return out;
};

/** `applyDynamicVariant(variant)`: the wallpaper's accents, rearranged. */
export const wallpaperVariant = (
  scheme: SchemeRoles,
  variant: number
): SchemeRoles => {
  switch (variant) {
    case 1:
      return arrange(scheme, ['primary', 'secondary', 'tertiary'], true);
    case 2:
      return arrange(scheme, ['tertiary', 'primary', 'secondary']);
    case 3:
      return arrange(scheme, ['tertiary', 'secondary', 'primary']);
    case 4:
      return arrange(scheme, ['secondary', 'primary', 'tertiary']);
    case 5:
      return arrange(scheme, ['primary', 'tertiary', 'secondary']);
    case 6:
      return arrange(scheme, ['secondary', 'tertiary', 'primary']);
    case 7: {
      const out = {...scheme};
      for (const accent of ACCENTS) {
        out[accent] = scheme[`${accent}-fixed-dim`] || scheme[accent];
        out[`on-${accent}`] =
          scheme[`on-${accent}-fixed`] || scheme[`on-${accent}`];
      }
      return out;
    }
    default:
      return scheme;
  }
};

/** Whether the app draws dark: the chosen mode, or the preview's own theme while it follows the system. */
export const isDarkAppearance = (
  appearance: ScreenAppearance | undefined,
  hostDark: boolean
) => appearance?.mode === 'dark' || (appearance?.mode !== 'light' && hostDark);

/** `#rgb`, `#rrggbb` or `rgb()` as three channels, 0 to 255. */
export const parseColor = (value: string): [number, number, number] => {
  const v = value.trim();
  if (v.startsWith('#')) {
    const hex =
      v.length === 4 ? [...v.slice(1)].map((c) => c + c).join('') : v.slice(1);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) || 0) as [
      number,
      number,
      number,
    ];
  }
  const channels = v.match(/[\d.]+/g)?.map(Number) ?? [];
  return [channels[0] ?? 0, channels[1] ?? 0, channels[2] ?? 0];
};

const colorfulness = (value: string) => {
  const rgb = parseColor(value || '#000');
  return Math.max(...rgb) - Math.min(...rgb);
};

/** The three colours a palette's swatch shows: of each accent and its container, the more colourful. */
export const swatchColors = (scheme: SchemeRoles): string[] =>
  ACCENTS.map((accent) => {
    const container = scheme[`${accent}-container`];
    return colorfulness(container) > colorfulness(scheme[accent])
      ? container
      : scheme[accent];
  });

/** The static palettes App Toolkit ships, in picker order (`StaticPaletteIds.withDefault`), with their names. */
export const TOOLKIT_PALETTES: ReadonlyArray<readonly [string, string]> = [
  ['default', 'Default'],
  ['monochrome', 'Monochrome'],
  ['blue', 'Blue'],
  ['purple', 'Purple'],
  ['android', 'Android'],
  ['green', 'Green'],
  ['red', 'Red'],
  ['orange', 'Orange'],
  ['yellow', 'Yellow'],
  ['rose', 'Rose'],
  ['christmas', 'Christmas'],
  ['halloween', 'Halloween'],
  ['skin', 'Skin'],
];

const NAMES = new Map(TOOLKIT_PALETTES);

const within = (date: Date, start: number, end: number) => {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return start <= end ? day >= start && day <= end : day >= start || day <= end;
};

/** The holidays with a palette of their own: 24 December to 7 January, and 31 October to 2 November. */
export const seasonOf = (date = new Date()) => ({
  christmas: within(date, 1224, 107),
  halloween: within(date, 1031, 1102),
});

export type Season = ReturnType<typeof seasonOf>;

/**
 * The palettes the picker offers: those the app ships, a holiday's only in its season (or while chosen), and the
 * app's own default first instead of its double further down (`dedupeStaticPaletteIds`). Palettes only the app has come
 * last, named after their ids.
 */
export const paletteOptions = ({
  shipped,
  defaultPalette,
  selected,
  season = seasonOf(),
}: {
  shipped: readonly string[];
  defaultPalette: string;
  selected?: string;
  season?: Season;
}) =>
  [...NAMES.keys(), ...shipped.filter((id) => !NAMES.has(id))]
    .filter((id) => {
      if (id === 'default') return true;
      if (id === defaultPalette || !shipped.includes(id)) return false;
      if (id === 'christmas' || id === 'halloween')
        return season[id] || selected === id;
      return true;
    })
    .map((id) => ({
      palette: id === 'default' ? defaultPalette : id,
      label: NAMES.get(id) ?? paletteLabel(id),
      seasonal: id === 'christmas' || id === 'halloween',
    }));
