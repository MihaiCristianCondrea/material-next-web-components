/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** Advanced and About: the ends of App Toolkit's settings. */

import {html, nothing} from 'lit';
import {keyed} from 'lit/directives/keyed.js';
import {settingsOf} from '../domain/settings.js';
import {saveSettings, setter} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import '../ui/confetti.js';
import {
  infoPref,
  linkPref,
  prefSection,
  settingsList,
} from '../ui/preferences.js';
import {toolkitPage} from './page.js';

export const advancedScreen = (toolkit: Toolkit) => {
  const {settings, advanced: words} = toolkit.strings;
  const {issues} = toolkit.links;
  return toolkitPage(toolkit, {
    id: 'settings-advanced',
    title: settings.advanced,
    description: 'Bug reports, and the app’s storage in Android.',
    parent: 'settings',
    render: (state) => ({
      content: settingsList([
        prefSection(words.errorReporting, [
          linkPref({
            title: words.bugReport,
            summary: words.bugReportSummary,
            href: issues,
            previewOnly: !issues,
          }),
        ]),
        prefSection(words.storage, [
          linkPref({
            title: words.storageAndCache,
            summary: words.storageAndCacheSummary,
            previewOnly: true,
          }),
        ]),
        settingsOf(state).extrasUnlocked
          ? prefSection(words.developer, [
              linkPref({
                title: words.developerOptions,
                summary: words.developerOptionsSummary,
                previewOnly: true,
              }),
            ])
          : nothing,
      ]),
    }),
  });
};

/** How many taps on the version unlock the extras, and bring confetti every time. */
const UNLOCK_TAPS = 5;

export const aboutScreen = (toolkit: Toolkit) => {
  const {settings, about: words, help} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-about',
    title: settings.about,
    description:
      'The app, its versions, the licenses and the device. Tapping a row copies it; five taps on the version unlock the holiday palettes and the developer options.',
    parent: 'settings',
    controls: [
      {
        type: 'presets',
        label: 'States',
        reset: true,
        options: [
          ['Page', {}],
          [
            'Extras unlocked',
            {versionTaps: UNLOCK_TAPS, message: words.unlocked},
          ],
        ],
      },
    ],
    render(state) {
      const {
        fullName,
        version,
        versionCode,
        toolkitVersion,
        playServicesVersion,
      } = toolkit;
      const taps = Number(state.versionTaps ?? 0);
      const copy = (message: string) => setter(state, {message});
      const tapVersion = () => {
        const versionTaps = taps + 1;
        if (versionTaps % UNLOCK_TAPS || settingsOf(state).extrasUnlocked) {
          state.set?.({versionTaps});
          return;
        }
        saveSettings(
          state,
          toolkit,
          {extrasUnlocked: true},
          {versionTaps, message: words.unlocked}
        );
      };
      return {
        snackbar: state.message
          ? {
              message: String(state.message),
              onDismiss: setter(state, {message: null}),
            }
          : null,
        content: html`<div class="mnw-about">
          ${settingsList([
            prefSection(words.app, [
              infoPref({
                title: fullName,
                summary: help.copyright,
                onClick: copy(words.copied),
              }),
              infoPref({
                title: words.build,
                summary: versionCode ? `${version} (${versionCode})` : version,
                onClick: tapVersion,
              }),
              infoPref({
                title: words.toolkit,
                summary: toolkitVersion,
                onClick: copy(words.copied),
              }),
              playServicesVersion &&
                infoPref({
                  title: words.playServices,
                  summary: playServicesVersion,
                  onClick: copy(words.copied),
                }),
              linkPref({
                title: words.licenses,
                summary: words.licensesSummary,
                previewOnly: true,
              }),
            ]),
            prefSection(words.device, [
              infoPref({
                title: words.device,
                summary: [
                  words.buildType,
                  ...toolkit.device.map((line) => line.join(' ')),
                ].join('\n'),
                onClick: copy(words.deviceCopied),
              }),
            ]),
          ])}
          ${
            taps >= UNLOCK_TAPS
              ? keyed(
                  Math.floor(taps / UNLOCK_TAPS),
                  html`<mnw-confetti></mnw-confetti>`
                )
              : nothing
          }
        </div>`,
      };
    },
  });
};
