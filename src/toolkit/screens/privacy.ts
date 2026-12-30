/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** Security & privacy, and the pages behind it: permissions, ads, and usage and diagnostics. */

import {html} from 'lit';
import {settingsOf} from '../domain/settings.js';
import {goer, saveSettings, setter} from '../domain/state.js';
import {
  PERMISSION_LINKS,
  type Toolkit,
  type ToolkitLink,
} from '../domain/toolkit.js';
import {consentDialog} from '../ui/consent-dialog.js';
import {
  infoMessage,
  infoPref,
  linkPref,
  prefSection,
  settingsList,
  switchCard,
} from '../ui/preferences.js';
import {messageState} from '../ui/states.js';
import {toolkitPage} from './page.js';

export const privacyScreen = (toolkit: Toolkit) => {
  const {settings, privacy: words} = toolkit.strings;
  const page = (title: string, summary: string, link: ToolkitLink) =>
    linkPref({
      title,
      summary,
      href: toolkit.links[link],
      previewOnly: !toolkit.links[link],
    });
  return toolkitPage(toolkit, {
    id: 'settings-privacy',
    title: settings.privacy,
    description: 'The legal pages, permissions, ads and diagnostics.',
    parent: 'settings',
    render: (state) => ({
      content: settingsList([
        prefSection(words.privacy, [
          page(words.policy, words.policySummary, 'privacy'),
          page(words.terms, words.termsSummary, 'terms'),
          page(words.conduct, words.conductSummary, 'conduct'),
          linkPref({
            title: words.permissions,
            summary: words.permissionsSummary,
            onClick: goer(state, 'settings-permissions'),
          }),
          linkPref({
            title: words.ads,
            summary: words.adsSummary,
            onClick: goer(state, 'settings-ads'),
          }),
          linkPref({
            title: words.diagnostics,
            summary: words.diagnosticsSummary,
            onClick: goer(state, 'settings-diagnostics'),
          }),
        ]),
        prefSection(words.legal, [
          page(words.notices, words.noticesSummary, 'notices'),
          page(words.license, words.licenseSummary, 'license'),
        ]),
      ]),
    }),
  });
};

export const permissionsScreen = (toolkit: Toolkit) => {
  const {permissions: words, privacy} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-permissions',
    title: privacy.permissions,
    description: 'What the app asks Android for, and why.',
    parent: 'settings-privacy',
    render: () => ({
      content: toolkit.permissions.length
        ? settingsList(
            toolkit.permissions.map(({title: group, rows}) =>
              prefSection(
                group,
                rows.map((row) => {
                  const [title, summary, href] =
                    typeof row === 'string'
                      ? [...words.known[row], PERMISSION_LINKS[row]]
                      : row;
                  return href
                    ? linkPref({title, summary, href})
                    : infoPref({title, summary});
                })
              )
            )
          )
        : messageState({text: words.empty}),
    }),
  });
};

export const adsScreen = (toolkit: Toolkit) => {
  const {ads: words, privacy, common} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-ads',
    title: privacy.ads,
    description: 'Fewer ads, and what personalizes them.',
    parent: 'settings-privacy',
    render(state) {
      const {reduceAds} = settingsOf(state);
      return {
        content: settingsList([
          switchCard({
            title: words.reduce,
            checked: reduceAds,
            onToggle: (on) => saveSettings(state, toolkit, {reduceAds: on}),
          }),
          prefSection(null, [
            linkPref({
              title: words.personalized,
              summary: words.personalizedSummary,
              previewOnly: true,
            }),
          ]),
          infoMessage(words.info, {
            link: common.learnMore,
            href: toolkit.links.ads,
          }),
        ]),
      };
    },
  });
};

export const diagnosticsScreen = (toolkit: Toolkit) => {
  const {diagnostics: words, common} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-diagnostics',
    title: words.title,
    description: 'Whether the app reports usage, and the privacy choices.',
    parent: 'settings-privacy',
    controls: [
      {
        type: 'presets',
        label: 'States',
        reset: true,
        options: [
          ['Page', {}],
          ['Privacy choices', {consentOpen: true}],
          [
            'Privacy choices, details',
            {
              consentOpen: true,
              consentTab: 1,
              consentExpanded: ['analytics'],
            },
          ],
        ],
      },
    ],
    render(state) {
      const s = settingsOf(state);
      return {
        overlay: state.consentOpen ? consentDialog(state, toolkit, s) : null,
        content: settingsList([
          switchCard({
            title: words.title,
            checked: s.diagnostics,
            onToggle: (diagnostics) =>
              saveSettings(state, toolkit, {diagnostics}),
          }),
          prefSection(null, [
            linkPref({
              title: words.choices,
              summary: words.choicesSummary,
              onClick: setter(state, {consentOpen: true}),
            }),
          ]),
          html`${infoMessage(words.info, {link: common.learnMore, href: toolkit.links.privacy})}`,
        ]),
      };
    },
  });
};
