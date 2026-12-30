/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html, nothing, type TemplateResult} from 'lit';
import {ifDefined} from 'lit/directives/if-defined.js';
import type {ScreenRenderContext, ScreenState} from '../domain/screen.js';
import type {
  PreviewApp,
  PreviewDestinationKind,
  PreviewEntry,
  PreviewNavigationState,
  PreviewOverlayContent,
  PreviewTab,
} from './preview-app.js';
import type {
  PreviewAction,
  PreviewOverlay,
  PreviewSnackbar,
  PreviewTopBar,
} from './android-screen.js';
import './android-screen.js';

/** What one destination declares; the shell derives everything else. */
export interface PreviewDestination {
  /** The tab the destination belongs to. */
  tab?: string;
  /** The drawer, rail or overflow entry that opens the page: beside a rail or drawer it takes a tab's place. */
  entry?: string;
  /** A child drawn as the detail beside its tab's list (wide windows): the tab stays marked. */
  besideList?: boolean;
  kind?: PreviewDestinationKind;
  /** The app bar title; defaults to the tab's label. */
  title?: string;
  topBar?: PreviewTopBar;
  /** The tab's search field (`topBar: 'search'` when set). */
  search?: {
    placeholder: string;
    value?: string;
    onInput?: (value: string) => void;
  };
  actions?: PreviewAction[];
  onAction?: (id: string) => void;
  /** A page's own overflow menu. */
  menu?: PreviewEntry[];
  /** Back from a child or page. Defaults to the screen that opened it. */
  onBack?: () => void;
  /** The screen Back opens when nothing opened this one: a preview started here. */
  parent?: string;
  content: unknown;
  fab?: unknown;
  /** The destination's own bottom bar: an action row or a message field above the navigation. */
  bottom?: unknown;
  /** How far a large app bar has collapsed (0 to 1), when the screen scrolls from its state. */
  collapse?: number;
  /** A large title's lines before it ellipsises. */
  titleLines?: number;
  /** Where the content starts scrolled to, in dp (a capture of a scrolled screen). */
  scrollPosition?: number;
  /** The navigation bar has hidden on scroll (HideOnScrollBottomBar). */
  hideNavigationBar?: boolean;
  /** The content scrolled: its position, for screens that follow it (reading progress). */
  onScroll?: (detail: {
    scrollTop: number;
    scrollHeight: number;
    clientHeight: number;
    collapseHeight: number;
  }) => void;
  /** Replaces the app bar. */
  top?: unknown;
  /** What is open over the destination, if anything. */
  overlay?: PreviewOverlayContent | null;
  /** A message at the bottom, above the floating button's place. `onDismiss` also runs when its time is up. */
  snackbar?:
    (PreviewSnackbar & {onAction?: () => void; onDismiss?: () => void}) | null;
  /** The app bar starts in its scrolled colour. */
  scrolled?: boolean;
}

/** The screen state the shell reads: the screen's own keys plus its navigation state. */
export type PreviewScreenState = ScreenState &
  ScreenRenderContext &
  PreviewNavigationState & {
    /** The app overlay that is open, by its key in `PreviewAppConfig.overlays`. */
    appOverlay?: string | null;
  };

const NAVIGATION_KEYS = [
  'drawerOpen',
  'railExpanded',
  'railOpen',
  'overflowOpen',
] as const;

/** What the shell draws of an overlay; its content goes in a slot. */
const surfaceOf = (
  overlay: PreviewOverlayContent | null | undefined
): PreviewOverlay | null =>
  overlay
    ? {
        presentation: overlay.presentation,
        label: overlay.label,
        handle: overlay.handle,
        flush: overlay.flush,
      }
    : null;

/**
 * Renders a marketing screen's destination inside the app's shell. The navigation state (drawer,
 * rail, menu) lives in the screen's state under `drawerOpen`, `railExpanded`, `railOpen` and
 * `overflowOpen`, and an app overlay under `appOverlay`, so presets and URLs can open them. Without
 * `set()` (videos) the shell is static.
 *
 *   render(s) {
 *     return previewScreen(APP, s, {tab: 'numbers', content: html`...`});
 *   }
 */
export const previewScreen = (
  app: PreviewApp,
  state: PreviewScreenState,
  d: PreviewDestination
): TemplateResult => {
  const navigation: PreviewNavigationState = {};
  for (const key of NAVIGATION_KEYS) navigation[key] = Boolean(state[key]);
  // Another destination opens with its own state; an expanded rail stays expanded, as the frame
  // around the app's displays keeps it.
  const open = (target: PreviewTab | PreviewEntry) =>
    state.go?.(target.screen || target.id, {
      ...(state.railExpanded ? {railExpanded: true} : {}),
      ...target.screenState,
    });
  const openEntry = (entry: PreviewEntry) => {
    if (entry.onSelect) entry.onSelect();
    else if (entry.screen) open(entry);
    else if (entry.overlay) state.set?.({appOverlay: entry.overlay});
    else if (entry.href) window.open(entry.href, '_blank', 'noreferrer');
  };
  const closeAppOverlay = () => state.set?.({appOverlay: null});
  const appOverlay =
    state.appOverlay &&
    app.config.overlays?.[state.appOverlay]?.(state, closeAppOverlay);
  const overlay = appOverlay
    ? {onDismiss: closeAppOverlay, ...appOverlay}
    : d.overlay;
  const settings = (
    state.session as {settings?: {bottomBarLabels?: boolean}} | undefined
  )?.settings;
  const topBar = d.topBar ?? (d.search ? 'search' : 'small');
  return html`<mnw-android-screen
    .app=${app}
    .window=${state.window}
    nav-type=${state.navType ?? 'gesture'}
    tab=${ifDefined(d.tab)}
    entry=${ifDefined(d.entry)}
    kind=${d.kind ?? 'root'}
    ?beside-list=${Boolean(d.besideList)}
    heading=${ifDefined(d.title)}
    top-bar=${topBar}
    search-placeholder=${d.search?.placeholder ?? 'Search'}
    search-value=${d.search?.value ?? ''}
    .actions=${d.actions ?? []}
    .menu=${d.menu}
    .navigation=${navigation}
    .overlay=${surfaceOf(overlay)}
    .overlayOver=${surfaceOf(overlay?.over)}
    .snackbar=${d.snackbar ?? null}
    ?scrolled=${Boolean(d.scrolled)}
    .collapse=${d.collapse}
    .titleLines=${d.titleLines ?? 1}
    .scrollPosition=${d.scrollPosition}
    ?hide-navigation-bar=${Boolean(d.hideNavigationBar)}
    ?hide-navigation-labels=${settings?.bottomBarLabels === false}
    ?interactive=${Boolean(state.set)}
    @preview-navigation=${(e: CustomEvent<{patch: PreviewNavigationState}>) => state.set?.({...e.detail.patch})}
    @preview-tab=${(e: CustomEvent<{tab: PreviewTab}>) => open(e.detail.tab)}
    @preview-entry=${(e: CustomEvent<{entry: PreviewEntry}>) => openEntry(e.detail.entry)}
    @preview-search=${(e: CustomEvent<{value: string}>) => d.search?.onInput?.(e.detail.value)}
    @preview-action=${(e: CustomEvent<{id: string}>) => d.onAction?.(e.detail.id)}
    @preview-back=${() => (d.onBack ? d.onBack() : state.back?.(d.parent))}
    @preview-dismiss=${() => (overlay?.over ? overlay.over : overlay)?.onDismiss?.()}
    @preview-snackbar=${(e: CustomEvent<{action: boolean}>) => (e.detail.action ? d.snackbar?.onAction : d.snackbar?.onDismiss)?.()}
    @preview-scroll=${(e: CustomEvent) => d.onScroll?.(e.detail)}
  >
    ${d.content} ${d.fab ? html`<div slot="fab">${d.fab}</div>` : nothing}
    ${d.top ? html`<div slot="top">${d.top}</div>` : nothing}
    ${d.bottom ? html`<div slot="bottom">${d.bottom}</div>` : nothing}
    ${overlay ? html`<div slot="overlay">${overlay.content}</div>` : nothing}
    ${overlay?.over ? html`<div slot="overlay-over">${overlay.over.content}</div>` : nothing}
  </mnw-android-screen>`;
};
