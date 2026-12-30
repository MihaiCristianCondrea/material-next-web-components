/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html} from 'lit';
import {
  ScreenHost,
  createScreenRegistry,
  definePreviewApp,
  previewScreen,
  type MarketingScreen,
  type PreviewApp,
  type PreviewScreenState,
} from '../../marketing/index.js';
import {defineToolkit} from '../../toolkit/index.js';

const CHANGELOG = `
# December 24, 2026

**Version:** \`2.1.0\`

### Added

- Notes can be **pinned**.

### Fixed

- The focus timer keeps running when the screen is off.

# November 30, 2026

**Version:** \`2.0.0\`

### Changed

- A new look for the list of notes.
`;

// What is the app's own. Every other word and page is App Toolkit's.
const TOOLKIT = defineToolkit({
  app: () => APP,
  version: '2.1.0',
  palettes: {
    defaultPalette: 'ocean',
    wallpaperPalette: 'ocean',
    shipped: ['ocean', 'clay'],
  },
  changelog: CHANGELOG,
  questions: [
    ['Where are my notes kept?', 'On your device, and in your backup.'],
    ['Can I share a note?', 'Open the note and tap Share.'],
    ['How do I pin a note?', 'Press and hold it, then tap Pin.'],
    ['Does it work offline?', 'Yes. Nothing needs a connection.'],
  ],
  settings: [
    {
      rows: [
        {
          title: 'Notes',
          summary: 'Order, size and what a tap does',
          icon: {
            name: 'sticky_note_2',
            color: '#0b5723',
            container: '#c4efc9',
          },
        },
        {
          title: 'Focus timer',
          summary: 'Session length and its sound',
          icon: {name: 'timer', color: '#7a2e0e', container: '#ffdbcc'},
        },
      ],
    },
  ],
  onboarding: [
    {
      name: 'Welcome',
      icon: 'sticky_note_2',
      title: 'Welcome to Pocket Notes',
      text: 'Short notes, kept close at hand.',
    },
    'style',
    'diagnostics',
    'ready',
  ],
});

const APP: PreviewApp = definePreviewApp({
  name: 'Pocket Notes',
  logo: new URL('./demos/assets/pocket-notes-icon.svg', import.meta.url).href,
  tabs: [{id: 'notes', label: 'Notes', icon: 'sticky_note_2'}],
  drawer: {footer: TOOLKIT.footer},
  overflow: TOOLKIT.overflow,
  overlays: TOOLKIT.overlays,
});

const notes: MarketingScreen = {
  id: 'notes',
  title: 'Notes',
  description: 'The app’s own screen.',
  defaults: {},
  render: (state) =>
    previewScreen(APP, state as PreviewScreenState, {
      tab: 'notes',
      content: html`<p style="margin: 0; padding: 16px">Your notes.</p>`,
    }),
};
const registry = createScreenRegistry([notes, ...TOOLKIT.screens]);

export default (root: HTMLElement) => {
  // A host without onGo opens a screen in place, and Back returns.
  const hosts = [...root.querySelectorAll<HTMLElement>('[data-screen]')].map(
    (el) =>
      new ScreenHost(el, {
        registry,
        id: el.dataset.screen!,
        palette: 'ocean',
        frame: true,
      })
  );
  return () => hosts.forEach((host) => host.destroy());
};
