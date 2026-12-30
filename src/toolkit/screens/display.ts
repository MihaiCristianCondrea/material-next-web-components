/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {setter, goer, saveSettings} from '../domain/state.js';
import {settingsOf} from '../domain/settings.js';
import type {Toolkit} from '../domain/toolkit.js';
import {choiceDialog} from '../ui/dialogs.js';
import {
  linkPref,
  prefSection,
  settingsList,
  switchLinkPref,
  switchPref,
} from '../ui/preferences.js';
import {toolkitPage} from './page.js';

export const displayScreen = (toolkit: Toolkit) => {
  const {settings, display: words, common} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'settings-display',
    title: settings.display,
    description: 'Theme, colors, the start page, navigation and language.',
    parent: 'settings',
    controls: [
      {
        type: 'presets',
        label: 'States',
        reset: true,
        options: [
          ['Page', {}],
          ['Startup page', {choosing: 'startup'}],
          ['Language', {choosing: 'language'}],
        ],
      },
    ],
    render(state) {
      const s = settingsOf(state);
      const save = (patch: Partial<typeof s>) =>
        saveSettings(state, toolkit, patch);
      const {tabs} = toolkit.app().config;
      const close = {choosing: null, draft: undefined};
      const startup = {
        icon: 'home',
        title: words.startupPage,
        subtitle: words.startupPageSubtitle,
        info: words.startupPageInfo,
        options: tabs.map(({id, label}) => [id, label] as const),
        selected: (state.draft as string) ?? s.startupPage ?? tabs[0].id,
        key: 'startupPage',
      };
      const language = {
        icon: 'language',
        title: words.languageTitle,
        subtitle: words.languageSubtitle,
        info: words.languageInfo,
        options: toolkit.languages.map((name) => [name, name] as const),
        selected: (state.draft as string) ?? s.language,
        key: 'language',
      };
      const dialog =
        state.choosing === 'startup'
          ? startup
          : state.choosing === 'language'
            ? language
            : null;
      return {
        overlay:
          dialog &&
          choiceDialog({
            ...dialog,
            confirm: common.ok,
            dismiss: common.cancel,
            onSelect: (draft) => state.set?.({draft}),
            onDismiss: setter(state, close),
            onConfirm: () =>
              saveSettings(
                state,
                toolkit,
                {[dialog.key]: dialog.selected},
                close
              ),
          }),
        content: settingsList([
          prefSection(words.appearance, [
            switchLinkPref({
              title: words.darkTheme,
              summary:
                s.themeMode === 'system'
                  ? words.darkThemeSystem
                  : words.darkThemeNever,
              checked: Boolean(state.dark),
              onToggle: (dark) => save({themeMode: dark ? 'dark' : 'light'}),
              onClick: goer(state, 'settings-theme'),
            }),
            switchPref({
              title: words.dynamicColors,
              summary: words.dynamicColorsSummary,
              checked: s.dynamicColors,
              onToggle: (dynamicColors) => save({dynamicColors}),
            }),
          ]),
          prefSection(words.appBehavior, [
            switchPref({
              title: words.bounceClick,
              summary: words.bounceClickSummary,
              checked: s.bounceClick,
              onToggle: (bounceClick) => save({bounceClick}),
            }),
          ]),
          prefSection(words.navigation, [
            tabs.length > 1 &&
              linkPref({
                title: words.startupPage,
                summary: words.startupPageSummary,
                onClick: setter(state, {choosing: 'startup'}),
              }),
            switchPref({
              title: words.bottomBarLabels,
              summary: words.bottomBarLabelsSummary,
              checked: s.bottomBarLabels,
              onToggle: (bottomBarLabels) => save({bottomBarLabels}),
            }),
          ]),
          prefSection(words.language, [
            linkPref({
              title: words.language,
              summary: words.languageSummary,
              onClick: setter(state, {choosing: 'language'}),
            }),
          ]),
        ]),
      };
    },
  });
};
