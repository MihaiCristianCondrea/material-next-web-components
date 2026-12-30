/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Material-Next toolkit: the App Toolkit library on the web, for an app's marketing previews. `defineToolkit()` makes
 * the screens every App Toolkit app has; the rest is what they are built from, for the app's own.
 *
 *   domain/   settings, strings, the changelog and what an app configures: pure, no DOM
 *   motion/   the pager; the springs, the entrance and the page transitions are the library's (`../motion/`)
 *   ui/       the shared components, as templates in light DOM, and their stylesheet
 *   screens/  onboarding, settings, help and support
 */

export * from '../motion/index.js';
export * from './domain/changelog.js';
export * from './domain/settings-catalog.js';
export * from './domain/settings.js';
export * from './domain/state.js';
export * from './domain/strings.js';
export * from './domain/toolkit.js';
export * from './motion/pager.js';
export * from './ui/changelog-sheet.js';
export * from './ui/confetti.js';
export * from './ui/consent-dialog.js';
export * from './ui/dialogs.js';
export * from './ui/install-styles.js';
export * from './ui/loading-indicator.js';
export * from './ui/page-indicator.js';
export * from './ui/palette-illustration.js';
export * from './ui/parts.js';
export * from './ui/preferences.js';
export * from './ui/states.js';
export * from './ui/theme-picker.js';
export {MaterialNextPager} from './screens/onboarding.js';
export * from './screens/page.js';
export * from './define-toolkit.js';
