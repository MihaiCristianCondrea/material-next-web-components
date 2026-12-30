/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import type {TemplateResult} from 'lit';
import type {NavType} from './preview-settings.js';
import type {WindowSpec} from './windows.js';

/** Any screen state. Each app's screens define their own fields. */
export type ScreenState = Record<string, unknown>;

/** What a screen's `render()` receives besides its own state. */
export interface ScreenRenderContext {
  /** Merges a patch into the state and renders again. Absent in videos. */
  set?: (patch: ScreenState | ((state: ScreenState) => ScreenState)) => void;
  /**
   * Opens another screen. The state's `session` goes with it: what the app keeps while it is open, such as its
   * settings. Absent in videos.
   */
  go?: (id: string, state?: ScreenState) => void;
  /** Returns to the screen that opened this one, as it was left, or opens `fallback`. Absent in videos. */
  back?: (fallback?: string) => void;
  /** Whether the app draws dark: the preview's theme, or the one chosen inside the app. */
  dark?: boolean;
  /** System navigation the frame draws. */
  navType: NavType;
  /** The window the screen lays itself out for (a WINDOWS key or a size). */
  window?: string | WindowSpec;
  /** Ad stand-ins. Off unless a reviewer asks for them. */
  showAds: boolean;
}

/** A tweak in the prototype panel. Mirrors the apps' existing `controls`. */
export type ScreenControl =
  | {
      type: 'presets';
      label: string;
      options: Array<[label: string, patch: ScreenState]>;
      /**
       * Each preset shows one whole state: it starts from the screen's defaults, so a sheet or a filter never stays
       * from before. What the other controls set stays.
       */
      reset?: boolean;
    }
  | {
      type: 'choice';
      key: string;
      label: string;
      options: Array<string | number>;
      patch?: ScreenState | ((value: unknown) => ScreenState);
    }
  | {
      type: 'toggle';
      key: string;
      label: string;
      patch?: ScreenState | ((value: unknown) => ScreenState);
    }
  | {
      type?: 'slider';
      key: string;
      label: string;
      min: number;
      max: number;
      step?: number;
      unit?: string;
      patch?: ScreenState | ((value: unknown) => ScreenState);
    };

/**
 * One app screen in the kit: a pure function of state, translated from its
 * Composable. The app owns these; the library only hosts them.
 */
export interface MarketingScreen<S extends ScreenState = ScreenState> {
  id: string;
  title: string;
  description: string;
  /** Group id for the catalog filter. */
  category?: string;
  /** Label for `category`; defaults to the id. */
  categoryLabel?: string;
  /** Palette of the reference capture, used by the "As captured" palette. */
  palette?: string;
  defaults: S;
  controls?: ScreenControl[];
  render(state: S & ScreenRenderContext): TemplateResult | unknown;
  /**
   * Optional clock: called every animation frame while the screen is visible.
   * Returns a patch to apply, or nothing. Videos never call it.
   */
  tick?(state: S, dt: number): Partial<S> | void | undefined;
}

const keysOf = (control: ScreenControl) =>
  control.type === 'presets'
    ? control.options.flatMap(([, patch]) => Object.keys(patch))
    : [control.key];

/** What choosing a preset changes: its patch, after the defaults a `reset` group goes back to. */
export const presetPatch = (
  {controls = [], defaults}: Pick<MarketingScreen, 'controls' | 'defaults'>,
  group: ScreenControl,
  patch: ScreenState
): ScreenState => {
  if (group.type !== 'presets' || !group.reset) return patch;
  const own = new Set(keysOf(group));
  const others = new Set(
    controls.filter((control) => control !== group).flatMap(keysOf)
  );
  const cleared: ScreenState = {appOverlay: null};
  // A key only a preset sets has no default to go back to.
  for (const key of own) cleared[key] = undefined;
  for (const [key, value] of Object.entries(defaults))
    if (own.has(key) || !others.has(key)) cleared[key] = value;
  return {...cleared, ...patch};
};

/** An app's screens, in catalog order, with lookup by id. */
export interface ScreenRegistry {
  readonly screens: readonly MarketingScreen[];
  byId(id: string | null | undefined): MarketingScreen | undefined;
  /** Distinct categories in catalog order, with their labels. */
  categories(): Array<{id: string; label: string}>;
}

/** Builds a registry and rejects duplicate ids, which would make links ambiguous. */
export const createScreenRegistry = (
  screens: readonly MarketingScreen[]
): ScreenRegistry => {
  const index = new Map<string, MarketingScreen>();
  for (const screen of screens) {
    if (index.has(screen.id)) {
      throw new Error(`Duplicate screen id "${screen.id}"`);
    }
    index.set(screen.id, screen);
  }
  return {
    screens,
    byId: (id) => (id ? index.get(id) : undefined),
    categories: () => {
      const seen = new Map<string, string>();
      for (const s of screens) {
        if (s.category && !seen.has(s.category)) {
          seen.set(s.category, s.categoryLabel ?? s.category);
        }
      }
      return [...seen].map(([id, label]) => ({id, label}));
    },
  };
};
