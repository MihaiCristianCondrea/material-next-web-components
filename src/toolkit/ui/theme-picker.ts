/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** App Toolkit's theme pickers (`ThemePalettePicker`, `ThemeModePicker`), shared by its settings and onboarding. */

import {html} from 'lit';
import {
  WALLPAPER_VARIANTS,
  paletteOptions,
  swatchColors,
  wallpaperVariant,
} from '../../marketing/domain/appearance.js';
import {readScheme} from '../../marketing/ui/color-schemes.js';
import {settingsOf} from '../domain/settings.js';
import {saveSettings, type ToolkitState} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import {
  paletteSwatch,
  radioKeys,
  segmentedButtons,
  themeCard,
} from './parts.js';

const MODES = [
  ['light', 'light_mode'],
  ['dark', 'dark_mode'],
  ['system', 'brightness_auto'],
] as const;

/** Light, dark or the system's, each as a small phone. */
export const themeModePicker = (
  state: ToolkitState,
  toolkit: Toolkit,
  {descriptions = false}: {descriptions?: boolean} = {}
) => {
  const {theme} = toolkit.strings;
  const {themeMode} = settingsOf(state);
  return html`<div
    class="mnw-theme-cards"
    role="radiogroup"
    aria-label=${theme.mode}
    @keydown=${radioKeys}
  >
    ${MODES.map(([mode, icon]) =>
      themeCard({
        mode,
        icon,
        title: theme[mode],
        description: descriptions ? theme[`${mode}Summary`] : undefined,
        selected: themeMode === mode,
        onClick: () => saveSettings(state, toolkit, {themeMode: mode}),
      })
    )}
  </div>`;
};

/** The wallpaper's colours in eight arrangements, or one of the app's palettes. The open tab is `state.paletteTab`. */
export const palettePicker = (state: ToolkitState, toolkit: Toolkit) => {
  const {theme} = toolkit.strings;
  const {defaultPalette, wallpaperPalette, shipped} = toolkit.palettes;
  const settings = settingsOf(state);
  const {dynamicColors, wallpaperVariant: variant} = settings;
  const palette = settings.palette ?? defaultPalette;
  const dark = Boolean(state.dark);
  const wallpaper = readScheme(wallpaperPalette, dark);
  const tab =
    (state.paletteTab as number | undefined) ?? (dynamicColors ? 0 : 1);
  return html`<div class="mnw-palettes">
    ${segmentedButtons({
      label: theme.colorSource,
      options: [
        [0, theme.wallpaperColors],
        [1, theme.otherColors],
      ],
      selected: tab,
      onSelect: (paletteTab) => state.set?.({paletteTab}),
    })}
    <div class="mnw-tab-pager" style=${`--_tab:${tab}`}>
      <div class="mnw-tab-pager__track">
        <div
          class="mnw-palettes__row"
          role="radiogroup"
          aria-label=${theme.wallpaperColors}
          data-pager-ignore
          @keydown=${radioKeys}
          .inert=${tab !== 0}
        >
          ${Array.from({length: WALLPAPER_VARIANTS}, (_, i) =>
            paletteSwatch({
              colors: swatchColors(wallpaperVariant(wallpaper, i)),
              selected: dynamicColors && variant === i,
              label: `${theme.wallpaperColor} ${i + 1}`,
              onClick: () =>
                saveSettings(state, toolkit, {
                  dynamicColors: true,
                  wallpaperVariant: i,
                }),
            })
          )}
        </div>
        <div
          class="mnw-palettes__row"
          role="radiogroup"
          aria-label=${theme.otherColors}
          data-pager-ignore
          @keydown=${radioKeys}
          .inert=${tab !== 1}
        >
          ${paletteOptions({
            shipped,
            defaultPalette,
            selected: palette,
            season: settings.extrasUnlocked
              ? {christmas: true, halloween: true}
              : undefined,
          }).map((option) =>
            paletteSwatch({
              colors: swatchColors(readScheme(option.palette, dark)),
              selected: !dynamicColors && palette === option.palette,
              seasonal: option.seasonal,
              label: option.label,
              onClick: () =>
                saveSettings(
                  state,
                  toolkit,
                  {dynamicColors: false, palette: option.palette},
                  {paletteTab: 1}
                ),
            })
          )}
        </div>
      </div>
    </div>
  </div>`;
};
