/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  previewScreen,
  type PreviewDestination,
} from '../../marketing/android/preview-screen.js';
import type {
  MarketingScreen,
  ScreenControl,
  ScreenState,
} from '../../marketing/domain/screen.js';
import type {ToolkitState} from '../domain/state.js';
import type {Toolkit, ToolkitScreen} from '../domain/toolkit.js';

/** What a page of App Toolkit's declares; the shell and the catalog get the rest. */
export interface ToolkitPage {
  id: ToolkitScreen;
  title: string;
  description: string;
  /** The page Back opens when nothing opened this one. */
  parent?: ToolkitScreen;
  /** The navigation entry that lists the page. */
  entry?: string;
  defaults?: ScreenState;
  controls?: ScreenControl[];
  render(state: ToolkitState): Omit<PreviewDestination, 'kind' | 'title'>;
}

/** Turns pages into the app's screens: a page with a large title that collapses, as App Toolkit's settings have. */
export const toolkitPage = (
  toolkit: Toolkit,
  {
    id,
    title,
    description,
    parent,
    entry,
    defaults = {},
    controls,
    render,
  }: ToolkitPage
): MarketingScreen => ({
  id,
  title,
  description,
  category: 'app-toolkit',
  categoryLabel: 'Settings & help',
  defaults,
  controls,
  render: (state) =>
    previewScreen(toolkit.app(), state, {
      kind: 'page',
      topBar: 'large',
      title,
      entry,
      parent:
        parent ??
        toolkit.app().config.tabs[0].screen ??
        toolkit.app().config.tabs[0].id,
      ...render(state),
    }),
});
