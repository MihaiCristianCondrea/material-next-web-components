/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** Advanced and About: the ends of App Toolkit's settings. */

import type {Toolkit} from '../domain/toolkit.js';
import {setter} from '../domain/state.js';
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
    render: () => ({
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
      ]),
    }),
  });
};

export const aboutScreen = (toolkit: Toolkit) => {
  const {settings, about: words} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-about',
    title: settings.about,
    description:
      'Versions, licenses and the device. Tapping a value copies it.',
    parent: 'settings',
    render(state) {
      const copy = (message: string) => setter(state, {copied: message});
      return {
        snackbar: state.copied
          ? {
              message: String(state.copied),
              onDismiss: setter(state, {copied: null}),
            }
          : null,
        content: settingsList([
          prefSection(words.app, [
            infoPref({
              title: words.build,
              summary: toolkit.version,
              onClick: copy(words.copied),
            }),
            infoPref({
              title: words.toolkit,
              summary: toolkit.toolkitVersion,
              onClick: copy(words.copied),
            }),
            linkPref({
              title: words.licenses,
              summary: words.licensesSummary,
              previewOnly: true,
            }),
          ]),
          prefSection(
            words.device,
            toolkit.device.map(([title, summary]) =>
              infoPref({title, summary, onClick: copy(words.deviceCopied)})
            )
          ),
        ]),
      };
    },
  });
};
