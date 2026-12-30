/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import type {
  PreviewApp,
  PreviewAppConfig,
  PreviewEntry,
} from '../marketing/android/preview-app.js';
import {supportUs, toolkitFooter} from '../marketing/android/toolkit.js';
import type {MarketingScreen} from '../marketing/domain/screen.js';
import {
  resolveToolkit,
  type ToolkitConfig,
  type ToolkitScreen,
} from './domain/toolkit.js';
import {installSprings, type MotionTempo} from '../motion/springs.js';
import {aboutScreen, advancedScreen} from './screens/about.js';
import {displayScreen} from './screens/display.js';
import {helpScreen} from './screens/help.js';
import {onboardingScreen} from './screens/onboarding.js';
import {
  adsScreen,
  diagnosticsScreen,
  permissionsScreen,
  privacyScreen,
} from './screens/privacy.js';
import {settingsScreen} from './screens/settings.js';
import {supportScreen} from './screens/support.js';
import {themeScreen} from './screens/theme.js';
import {changelogSheet} from './ui/changelog-sheet.js';

export interface DefinedToolkit {
  /** `drawer {footer}`: Settings, Help & feedback, Updates with a changelog, and Share. */
  readonly footer: PreviewEntry[];
  /** `overflow {}`: Support the app. */
  readonly overflow: PreviewEntry[];
  /** The changelog sheet the Updates entry opens. */
  readonly overlays: NonNullable<PreviewAppConfig['overlays']>;
  /** The screens, for the app's registry after its own. */
  readonly screens: readonly MarketingScreen[];
}

const SCREENS = {
  onboarding: onboardingScreen,
  settings: settingsScreen,
  'settings-display': displayScreen,
  'settings-theme': themeScreen,
  'settings-privacy': privacyScreen,
  'settings-permissions': permissionsScreen,
  'settings-ads': adsScreen,
  'settings-diagnostics': diagnosticsScreen,
  'settings-advanced': advancedScreen,
  'settings-about': aboutScreen,
  help: helpScreen,
  support: supportScreen,
} satisfies Record<ToolkitScreen, unknown>;

/**
 * Everything App Toolkit gives an app besides its own screens: onboarding, settings, help, support and the
 * changelog. The app hands over what is its own and replaces words where it must.
 *
 *   const TOOLKIT = defineToolkit({
 *     app: () => IDENTITY.app,
 *     version: '1.4.0',
 *     palettes: {defaultPalette: 'green', wallpaperPalette: 'android', shipped: PALETTES},
 *     questions: [['Is it free?', 'Yes.']],
 *     changelog,
 *   });
 *   export const IDENTITY = defineProductIdentity({
 *     destinations: {tabs, drawer: {footer: TOOLKIT.footer}, overflow: TOOLKIT.overflow},
 *     overlays: TOOLKIT.overlays,
 *   });
 *   mountMarketingHub({screens: [home, ...TOOLKIT.screens]});
 */
export const defineToolkit = ({
  app,
  tempo,
  ...config
}: ToolkitConfig & {
  /** The app the screens draw themselves in, read when they render. */
  app: () => PreviewApp;
  /** How the app's springs move (`MotionScheme`). */
  tempo?: MotionTempo;
}): DefinedToolkit => {
  if (tempo && typeof document !== 'undefined') installSprings(tempo);
  const toolkit = resolveToolkit(config, app);
  const omitted = new Set<string>(config.omit);
  if (config.onboarding === false) omitted.add('onboarding');
  const ids = (Object.keys(SCREENS) as ToolkitScreen[]).filter(
    (id) => !omitted.has(id)
  );
  return {
    footer: toolkitFooter({
      updates: Boolean(toolkit.releases),
      // An app that omits a page draws it under the same id.
      screens: {settings: 'settings', help: 'help'},
      overlays: {updates: 'updates'},
    }),
    overflow: [supportUs({screen: 'support'})],
    overlays: toolkit.releases
      ? {updates: (state, close) => changelogSheet(state, toolkit, close)}
      : {},
    screens: ids.map((id) => SCREENS[id](toolkit)),
  };
};
