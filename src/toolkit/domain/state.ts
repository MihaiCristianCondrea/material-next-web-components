/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {appearanceOf, sessionOf, type ToolkitSettings} from './settings.js';
import type {Toolkit} from './toolkit.js';
import type {
  ScreenRenderContext,
  ScreenState,
} from '../../marketing/domain/screen.js';

/** A screen's state while it draws. */
export type ToolkitState = ScreenState & ScreenRenderContext;

/**
 * Stores settings in the session and gives the preview the look they ask for. An app's own settings go in the same
 * way: `saveSettings(state, toolkit, {reminders: false})`, read back with `settingsOf(state, defaults)`.
 */
export const saveSettings = (
  state: ScreenState & Partial<ScreenRenderContext>,
  {palettes}: Pick<Toolkit, 'palettes'>,
  patch: Partial<ToolkitSettings> & Record<string, unknown>,
  /** What else changes in the screen's own state. */
  screenPatch: ScreenState = {}
) => {
  const session = sessionOf(state);
  const settings = {...session.settings, ...patch};
  state.set?.({
    ...screenPatch,
    session: {
      ...session,
      settings,
      appearance: appearanceOf(settings, palettes),
    },
  });
};

/** A listener that merges `patch` into the screen's state. */
export const setter =
  (state: Partial<ScreenRenderContext>, patch: ScreenState) => () =>
    state.set?.(patch);

/** A listener that opens another screen. */
export const goer =
  (state: Partial<ScreenRenderContext>, screen: string, patch?: ScreenState) =>
  () =>
    state.go?.(screen, patch);

/** `list` without `value`, or with it. */
export const toggled = <T>(list: readonly T[], value: T): T[] =>
  list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
