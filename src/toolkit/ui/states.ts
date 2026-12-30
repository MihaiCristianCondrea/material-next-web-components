/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/** App Toolkit's screen states (`LoadingScreen`, `NoDataScreen`): what fills a screen with nothing to show yet. */

import {html, nothing} from 'lit';
import {entrance} from '../../motion/entrance.js';
import {loadingIndicator} from './loading-indicator.js';
import {generalButton, symbol} from './parts.js';

export interface MessageState {
  /** Defaults to an exclamation mark for an error, or an info mark. */
  icon?: string;
  text: string;
  /** Drawn in the error roles, with its way out: `Try again`. */
  error?: boolean;
  action?: string;
  actionIcon?: string;
  onAction?: () => void;
}

/** `LoadingScreen`. */
export const loadingState = (text = 'Loading') =>
  html`<div class="mnw-state" role="status">
    ${loadingIndicator({size: 96})}
    <span class="t-body-medium">${text}</span>
  </div>`;

/** `NoDataScreen`: nothing to list, or an error, with one action if there is something to do about it. */
export const messageState = ({
  error = false,
  icon = error ? 'error' : 'info',
  text,
  action,
  actionIcon = error ? 'refresh' : undefined,
  onAction,
}: MessageState) =>
  html`<div class="mnw-state" ?data-error=${error} role="status" ${entrance()}>
    <span class="mnw-state__mark"
      >${loadingIndicator({size: 144})}${symbol(icon, {size: 58})}</span
    >
    <p class="t-display-small">${text}</p>
    ${action ? generalButton(action, {icon: actionIcon, onClick: onAction}) : nothing}
  </div>`;

/** The states a screen can be in besides showing its content. */
export type ScreenPhase = 'ready' | 'loading' | 'empty' | 'error';

/**
 * Draws a screen for the phase in its state: `ready` calls `content`, the others fill the screen. Pair it with
 * `phasePresets()` so reviewers can open each one.
 */
export const screenState = (
  phase: ScreenPhase | undefined,
  {
    content,
    loading,
    empty,
    error,
  }: {
    content: () => unknown;
    loading?: string;
    empty?: MessageState;
    error?: MessageState;
  }
) => {
  if (phase === 'loading') return loadingState(loading);
  if (phase === 'empty' && empty) return messageState(empty);
  if (phase === 'error' && error)
    return messageState({error: true, action: 'Try again', ...error});
  return content();
};

/** The prototype panel's "States" group for a screen that keeps its phase under `phase`. */
export const phasePresets = (
  phases: ReadonlyArray<readonly [phase: ScreenPhase, label: string]>
) => ({
  type: 'presets' as const,
  label: 'States',
  reset: true,
  options: phases.map(([phase, label]): [string, Record<string, unknown>] => [
    label,
    {phase},
  ]),
});
