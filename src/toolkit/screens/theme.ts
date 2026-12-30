/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html} from 'lit';
import {settingsOf, type WeatherEffect} from '../domain/settings.js';
import {saveSettings, setter} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import {entrance} from '../../motion/entrance.js';
import {choiceDialog} from '../ui/dialogs.js';
import {paletteIllustration} from '../ui/palette-illustration.js';
import {wavyDivider} from '../ui/parts.js';
import {infoMessage, settingsList, switchCard} from '../ui/preferences.js';
import {palettePicker, themeModePicker} from '../ui/theme-picker.js';
import {toolkitPage} from './page.js';

const WEATHER_ICONS: Record<WeatherEffect, string> = {
  automatic: 'auto_awesome',
  snow: 'ac_unit',
  rain: 'water_drop',
  off: 'cloud_off',
};

export const themeScreen = (toolkit: Toolkit) => {
  const {theme: words, common} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-theme',
    title: words.title,
    description:
      'The palette, light or dark mode, and black for OLED screens. The preview takes each choice at once.',
    parent: 'settings-display',
    controls: [
      {
        type: 'presets',
        label: 'States',
        reset: true,
        options: [
          ['Wallpaper colors', {paletteTab: 0}],
          ['Other colors', {paletteTab: 1}],
          ['Weather effect', {choosingWeather: true}],
        ],
      },
    ],
    render(state) {
      const s = settingsOf(state);
      const title = (text: string) =>
        html`<h2 class="mnw-theme-title t-title-large w-semibold" ${entrance()}>
          ${text}
        </h2>`;
      const close = {choosingWeather: false, draft: undefined};
      const weather = (state.draft as WeatherEffect | undefined) ?? s.weather;
      return {
        actions: [
          {id: 'weather', icon: WEATHER_ICONS[s.weather], label: words.weather},
        ],
        onAction: setter(state, {choosingWeather: true}),
        overlay: state.choosingWeather
          ? choiceDialog<WeatherEffect>({
              icon: WEATHER_ICONS[weather],
              title: words.weather,
              options: [
                ['automatic', words.weatherAutomatic],
                ['snow', words.weatherSnow],
                ['rain', words.weatherRain],
                ['off', words.weatherOff],
              ],
              selected: weather,
              info: words.weatherInfo,
              confirm: common.ok,
              dismiss: common.cancel,
              onSelect: (draft) => state.set?.({draft}),
              onDismiss: setter(state, close),
              onConfirm: () => saveSettings(state, toolkit, {weather}, close),
            })
          : null,
        content: settingsList([
          html`<div ${entrance()}>${paletteIllustration()}</div>`,
          title(words.palette),
          html`<div ${entrance()}>${palettePicker(state, toolkit)}</div>`,
          html`<div class="mnw-theme-divider">${wavyDivider()}</div>`,
          title(words.mode),
          html`<div ${entrance()}>${themeModePicker(state, toolkit)}</div>`,
          html`<div class="mnw-theme-amoled">
            ${switchCard({
              title: words.amoled,
              checked: s.amoled,
              disabled: s.themeMode === 'light',
              checkIcon: 'contrast',
              onToggle: (amoled) => saveSettings(state, toolkit, {amoled}),
            })}
          </div>`,
          infoMessage(words.info, {link: words.infoLink, inline: true}),
        ]),
      };
    },
  });
};
