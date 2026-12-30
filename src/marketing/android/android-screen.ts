/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/icon/icon.js';
import '@material/web/iconbutton/filled-tonal-icon-button.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/ripple/ripple.js';
import '@material/web/textfield/filled-text-field.js';
import {LitElement, html, nothing, type PropertyValues} from 'lit';
import {customElement, property, query} from 'lit/decorators.js';
import {ifDefined} from 'lit/directives/if-defined.js';
import {keyed} from 'lit/directives/keyed.js';
import {prefersReducedMotion} from '../../internal/environment.js';
import type {WindowSpec} from '../domain/windows.js';
import {
  iconOf,
  isPreviewOnly,
  logoOf,
  previewChrome,
  type PreviewApp,
  type PreviewChrome,
  type PreviewDestinationKind,
  type PreviewEntry,
  type PreviewIconInput,
  type PreviewNavigationState,
  type PreviewTab,
} from './preview-app.js';
import {styles} from './android-screen-styles.js';

/** A trailing app bar action. `selected` makes it a toggle drawn filled while on. */
export interface PreviewAction {
  id: string;
  icon: string;
  label: string;
  selected?: boolean;
}

/** The app bar a destination asks for. `search` draws the tab's search field; `none` hides the bar. */
export type PreviewTopBar = 'small' | 'center' | 'large' | 'search' | 'none';

/** Something the shell draws over the destination, with its content in the `overlay` slot. */
export interface PreviewOverlay {
  /**
   * `sheet` is a ModalBottomSheet; `dialog` an AlertDialog centred over a scrim; `fullscreen` a full-screen dialog
   * over the status bar.
   */
  presentation: 'sheet' | 'dialog' | 'fullscreen';
  /** The dialog's accessible name. */
  label: string;
  /** A sheet's drag handle (BottomSheetDefaults.DragHandle). */
  handle?: boolean;
  /** No padding around the content, which lays itself out (a sheet still keeps clear of the system navigation). */
  flush?: boolean;
}

/** A Material 3 snackbar: what just happened, with one way to take it back if there is one. */
export interface PreviewSnackbar {
  message: string;
  action?: string;
}

const icon = (input: PreviewIconInput, {filled = false} = {}) => {
  const {name, rounded, paths, color} = iconOf(input);
  const drawn = filled && paths?.on ? paths.on : paths?.off;
  return html`<md-icon
    class="${rounded ? 'rounded' : ''} ${filled ? 'filled' : ''}"
    style=${ifDefined(color ? `color:${color}` : undefined)}
    >${drawn ? html`<svg viewBox="0 -960 960 960"><path d=${drawn} /></svg>` : name}</md-icon
  >`;
};

const PREVIEW_ONLY = 'Not part of this preview';

/** How long a snackbar without an answer stays (`SnackbarDuration.Short`). */
const SNACKBAR_MS = 4000;

/** The screen a mount showed last, for the entrance of the next one. */
interface LeftScreen {
  app?: PreviewApp;
  kind: PreviewDestinationKind;
  tab?: string;
  searchWidth: number;
  at: number;
}
const left = new WeakMap<Element, LeftScreen>();

/** A screen that shows up later than this replaced nothing: it did not follow from a tap. */
const HANDOVER_MS = 1000;

const EMPHASIZED = 'cubic-bezier(0.2, 0, 0, 1)';
const FAST_OUT_SLOW_IN = 'cubic-bezier(0.4, 0, 0.2, 1)';

/** The deepest focused element, through shadow roots. */
const deepActive = () => {
  let el = document.activeElement as HTMLElement | null;
  while (el?.shadowRoot?.activeElement)
    el = el.shadowRoot.activeElement as HTMLElement;
  return el;
};

/**
 * An app screen inside the App Toolkit shell, drawn as Compose draws it: status bar, app bar,
 * the navigation the window's layout calls for (bar, rail, expanded rail or permanent drawer), the
 * system navigation, and the modal drawer, modal rail, overflow menu and sheets over it.
 *
 * The app declares itself once with `definePreviewApp()`; each destination sets its tab, title,
 * app bar and overlay. Which buttons appear comes from `previewChrome()`, never from the screen.
 * Content stays in light DOM, so the app's own CSS applies to it.
 *
 * Without `interactive` (videos and captures) nothing reacts and nothing animates in: the shell
 * renders the state it is given. Interactive, a tab slides in from its side of the bar and a page
 * from the end edge, as the app's do. It never changes its own state; it asks the host:
 *
 * @fires preview-navigation - `{patch}`: a PreviewNavigationState change (drawer, rail, menu).
 * @fires preview-tab - `{tab}`: a tab was chosen.
 * @fires preview-entry - `{entry}`: a drawer, rail or overflow entry was chosen.
 * @fires preview-back - The app bar's or the system's Back.
 * @fires preview-search - `{value}`: the tab's search text changed.
 * @fires preview-action - `{id}`: an app bar action was pressed.
 * @fires preview-dismiss - The topmost overlay was dismissed: scrim, Escape or Back.
 * @fires preview-snackbar - `{action}`: the snackbar's action was pressed, or its time is up.
 * @fires preview-scroll - `{scrollTop, scrollHeight, clientHeight, collapseHeight}`: the content scrolled.
 *
 * @slot - The destination's content.
 * @slot fab - A floating action button, placed above the navigation bar and the system bars.
 * @slot bottom - The destination's own bottom bar (Scaffold's `bottomBar`): an action row or a message field,
 *   between the content and the navigation bar.
 * @slot top - Replaces the app bar, for a destination with its own (an article's).
 * @slot overlay - The overlay's content (see `overlay`).
 * @slot overlay-over - The content of the overlay on top of it (see `overlayOver`).
 *
 * @cssprop --mnw-large-title - The height a large title takes at the top of the content: 0px without one. Content
 *   that fills the screen subtracts it.
 */
@customElement('mnw-android-screen')
export class MaterialNextAndroidScreen extends LitElement {
  static override styles = styles;

  /** The app's declaration (`definePreviewApp()`). */
  @property({attribute: false}) app?: PreviewApp;

  /** A window name (`phone`, `fold`, `desktop`) or size. */
  @property({attribute: false}) window?: string | WindowSpec;

  /** The system navigation drawn at the bottom edge. */
  @property({attribute: 'nav-type'}) navType: 'gesture' | 'buttons' = 'gesture';

  /** The tab this destination belongs to, selected in the navigation. */
  @property() tab?: string;

  /** What the destination is: a tab's `root`, a `child` of it, a `page`, or a `standalone` screen without navigation. */
  @property({reflect: true}) kind: PreviewDestinationKind = 'root';

  /** The navigation entry a page belongs to: beside a rail or drawer it takes a tab's place. */
  @property() entry?: string;

  /** A child open as the detail beside its tab's list: its tab stays marked in the navigation. */
  @property({type: Boolean, attribute: 'beside-list'}) besideList = false;

  /**
   * The app bar title, overriding the shell's: a tab's root names the app, or the tab once the
   * navigation beside it names the app; a child or page has no default.
   */
  @property() heading?: string;

  /** The app bar: `small`, `center`, `large` with a collapsing title, `search`, or `none`. */
  @property({attribute: 'top-bar'}) topBar: PreviewTopBar = 'small';

  /** The search field's hint. */
  @property({attribute: 'search-placeholder'}) searchPlaceholder = 'Search';

  /** What is typed in the search field. */
  @property({attribute: 'search-value'}) searchValue = '';

  /** Icon buttons at the end of the app bar. */
  @property({attribute: false}) actions: PreviewAction[] = [];

  /** The destination's own overflow menu, in place of the app's. */
  @property({attribute: false}) menu?: PreviewEntry[];

  /** Which of the drawer, the rail and the menu is open. */
  @property({attribute: false}) navigation: PreviewNavigationState = {};

  /** The sheet or dialog open over the screen, with its content in the `overlay` slot. */
  @property({attribute: false}) overlay: PreviewOverlay | null = null;

  /** Another overlay on top of the first: a dialog a sheet opened. */
  @property({attribute: false}) overlayOver: PreviewOverlay | null = null;

  /** The message showing at the bottom. */
  @property({attribute: false}) snackbar: PreviewSnackbar | null = null;

  /** The app bar and status bar take the scrolled colour. */
  @property({type: Boolean}) scrolled = false;

  /**
   * How far a large app bar has collapsed, 0 to 1, for screens that scroll from their state (captures).
   * Unset, the bar follows the content's own scrolling.
   */
  @property({type: Number}) collapse?: number;

  /** A large title's lines before it ellipsises (an article's title wraps to two). */
  @property({type: Number, attribute: 'title-lines'}) titleLines = 1;

  /**
   * Where the content is scrolled to, for screens and captures that start scrolled. Applied when it changes; the
   * person can scroll on from there.
   */
  @property({type: Number, attribute: 'scroll-position'})
  scrollPosition?: number;

  /** The navigation bar has hidden on scroll (HideOnScrollBottomBar): the content takes its place. */
  @property({type: Boolean, attribute: 'hide-navigation-bar'})
  hideNavigationBar = false;

  /** The navigation bar shows icons only (`Show labels on bottom bar` is off). */
  @property({type: Boolean, attribute: 'hide-navigation-labels'})
  hideNavigationLabels = false;

  /** Live preview: reacts to input and animates overlays in. Off in videos and captures. */
  @property({type: Boolean, reflect: true}) interactive = false;

  @query('.content') private content?: HTMLElement;

  private chrome!: PreviewChrome;
  /** What had the focus when each open layer opened. */
  private returnFocus: Array<HTMLElement | null> = [];
  private mount: Element | null = null;
  private searchWidth = 0;
  private snackbarTimer?: ReturnType<typeof setTimeout>;

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('keydown', this.onKeyDown);
    this.mount = this.closest('.mnw-mount') ?? this.parentElement;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.onKeyDown);
    clearTimeout(this.snackbarTimer);
    if (this.mount && this.interactive)
      left.set(this.mount, {
        app: this.app,
        kind: this.kind,
        tab: this.tab,
        searchWidth: this.searchWidth,
        at: performance.now(),
      });
  }

  /** How many layers are open over the destination. */
  private get layers() {
    const c = this.chrome;
    if (!c) return 0;
    return [
      this.overlay,
      this.overlay && this.overlayOver,
      c.drawerOpen || c.railOpen,
      c.overflowOpen,
    ].filter(Boolean).length;
  }

  /** Whether anything is open over the destination. */
  get covered() {
    return this.layers > 0;
  }

  private emit(type: string, detail?: unknown) {
    if (!this.interactive) return;
    this.dispatchEvent(
      new CustomEvent(type, {detail, bubbles: true, composed: true})
    );
  }

  private navigate(patch: PreviewNavigationState) {
    this.emit('preview-navigation', {patch});
  }

  private chooseTab(tab: PreviewTab) {
    this.navigate({drawerOpen: false, railOpen: false, overflowOpen: false});
    this.emit('preview-tab', {tab});
  }

  private chooseEntry(entry: PreviewEntry) {
    this.navigate({drawerOpen: false, railOpen: false, overflowOpen: false});
    this.emit('preview-entry', {entry});
  }

  /** Escape closes the topmost layer: the menu, then the navigation, then the overlay. */
  private onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !this.interactive || !this.dismissTop()) return;
    e.preventDefault();
    e.stopPropagation();
  };

  /** Closes the topmost layer, as Back does. Returns whether anything closed. */
  dismissTop() {
    const c = this.chrome;
    if (!c) return false;
    if (c.overflowOpen) this.navigate({overflowOpen: false});
    else if (c.drawerOpen || c.railOpen)
      this.navigate({drawerOpen: false, railOpen: false});
    else if (this.overlay) this.emit('preview-dismiss');
    else return false;
    return true;
  }

  private systemBack = () => {
    if (
      !this.dismissTop() &&
      this.chrome.navButton !== 'menu' &&
      this.kind !== 'root'
    )
      this.emit('preview-back');
  };

  /** The expanded large title's height: 36 dp per line and 52 dp around them. */
  private get largeTitleHeight() {
    return 52 + 36 * Math.max(1, this.titleLines);
  }

  private setCollapse(collapse: number) {
    this.style.setProperty('--_collapse', collapse.toFixed(3));
    this.style.setProperty(
      '--_title-opacity',
      collapse > 0.75 ? ((collapse - 0.75) / 0.25).toFixed(3) : '0'
    );
  }

  private onScroll = () => {
    const el = this.content;
    if (!el) return;
    const top = el.scrollTop;
    this.toggleAttribute(
      'data-scrolled',
      this.scrolled || top > 4 || (this.collapse ?? 0) > 0
    );
    if (this.collapse === undefined)
      this.setCollapse(Math.min(1, Math.max(0, top / this.largeTitleHeight)));
    // The content scrolls in this shadow root, where its scroll events stay: screens that read the position (reading
    // progress) get it here.
    this.dispatchEvent(
      new CustomEvent('preview-scroll', {
        detail: {
          scrollTop: top,
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight,
          collapseHeight: this.largeTitleHeight,
        },
      })
    );
  };

  /** The app bar the window gives the destination: a page in a tab's place has a tab's. */
  private get bar(): PreviewTopBar {
    return this.topBar === 'large' && this.chrome.selectedEntry
      ? 'small'
      : this.topBar;
  }

  /** The large title scrolls with the content, unless the screen says how far it has collapsed. */
  private get titleInContent() {
    return this.bar === 'large' && this.collapse === undefined;
  }

  private get moves() {
    return (
      this.interactive &&
      !prefersReducedMotion() &&
      !this.closest('[data-motion="frame"]')
    );
  }

  /**
   * The entrance of a screen that replaced another in the same mount: a tab comes from its side of the navigation
   * bar, a page from the end edge, and what Back returns to from the start.
   */
  private playEntrance(from: LeftScreen) {
    if (!this.moves || from.app !== this.app) return;
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const tabs = this.app!.config.tabs.map((t) => t.id);
    if (from.kind === 'root' && this.kind === 'root') {
      const [was, is] = [tabs.indexOf(from.tab!), tabs.indexOf(this.tab!)];
      if (was < 0 || is < 0 || was === is) return;
      this.slideIn('.content', `${rtl * Math.sign(is - was) * 20}%`, 220);
      this.glideSearch(from.searchWidth);
      return;
    }
    if (this.kind === 'standalone' || from.kind === 'standalone') {
      this.slideIn('.body', '0', 250);
      return;
    }
    const back =
      this.mount instanceof HTMLElement &&
      this.mount.dataset.navigated === 'back';
    this.slideIn(
      this.chrome.layout.framed ? '.frame__card' : '.body',
      `${rtl * (back ? -8 : 25)}%`,
      120,
      450,
      EMPHASIZED
    );
  }

  private slideIn(
    target: string,
    offset: string,
    fade: number,
    duration = 260,
    easing = FAST_OUT_SLOW_IN
  ) {
    const el = this.renderRoot.querySelector(target);
    el?.animate(
      {transform: [`translateX(${offset})`, 'none']},
      {duration, easing}
    );
    el?.animate({opacity: [0, 1]}, {duration: fade, easing: 'linear'});
  }

  /** The search field stays where it is between tabs: only its width follows the actions beside it. */
  private glideSearch(from: number) {
    const field = this.renderRoot.querySelector<HTMLElement>('.search');
    if (!field || !from || Math.abs(from - this.searchWidth) < 1) return;
    field.animate(
      {flex: [`0 0 ${from}px`, `0 0 ${this.searchWidth}px`]},
      {duration: 260, easing: EMPHASIZED}
    );
  }

  override willUpdate() {
    if (!this.app) return;
    const wasExpanded = this.chrome?.railExpanded;
    this.chrome = previewChrome(this.app, {
      window: this.window,
      kind: this.kind,
      navType: this.navType,
      navigation: this.navigation,
      tab: this.tab,
      entry: this.entry,
      besideList: this.besideList,
      menu: Boolean(this.menu?.length),
    });
    if (this.hideNavigationBar && this.chrome.bottomBar)
      this.chrome = {...this.chrome, bottomBar: 0};
    // Tab navigation can remount an already-expanded shell. Reveal labels only
    // when this mounted rail actually opens, not when it starts expanded.
    if (!this.chrome.railExpanded) this.removeAttribute('data-rail-opening');
    else if (this.hasUpdated && wasExpanded === false)
      this.setAttribute('data-rail-opening', '');
  }

  protected override updated(changed: PropertyValues<this>) {
    super.updated(changed);
    const c = this.chrome;
    if (!c) return;
    const {layout} = c;
    this.style.setProperty('--_width', `${layout.width}px`);
    this.style.setProperty('--_height', `${layout.height}px`);
    this.style.setProperty('--_status-bar', `${layout.statusBar}px`);
    this.style.setProperty('--_system-nav', `${c.systemNav}px`);
    this.style.setProperty('--_bottom-bar', `${c.bottomBar}px`);
    this.style.setProperty(
      '--_title-lines',
      String(Math.max(1, this.titleLines))
    );
    if (changed.has('scrollPosition') && this.scrollPosition !== undefined) {
      const el = this.content;
      if (el) {
        // Starts there, then travels: a preset moves an open screen as a person would.
        const first = changed.get('scrollPosition') === undefined;
        el.scrollTo({
          top: this.scrollPosition,
          behavior: this.moves && !first ? 'smooth' : 'instant',
        });
        this.onScroll();
      }
    }
    this.style.setProperty(
      '--mnw-large-title',
      this.titleInContent ? `${this.largeTitleHeight}px` : '0px'
    );
    this.toggleAttribute('data-framed', layout.framed);
    this.toggleAttribute(
      'data-scrolled',
      this.scrolled ||
        (this.content?.scrollTop ?? 0) > 4 ||
        (this.collapse ?? 0) > 0
    );
    if (this.collapse !== undefined)
      this.setCollapse(Math.min(1, Math.max(0, this.collapse)));
    // Focus moves into what opened and back to what opened it, as Compose's dialogs do.
    const {layers} = this;
    if (layers > this.returnFocus.length) {
      const opener = this.interactive ? deepActive() : null;
      while (this.returnFocus.length < layers) this.returnFocus.push(opener);
      if (this.interactive)
        [...this.renderRoot.querySelectorAll<HTMLElement>('[data-surface]')]
          .pop()
          ?.focus({preventScroll: true});
    } else if (layers < this.returnFocus.length) {
      const [target] = this.returnFocus.splice(layers);
      if (target?.isConnected) target.focus({preventScroll: true});
    }
    if (changed.has('snackbar')) {
      clearTimeout(this.snackbarTimer);
      if (this.snackbar && this.interactive)
        this.snackbarTimer = setTimeout(
          () => this.emit('preview-snackbar', {action: false}),
          SNACKBAR_MS
        );
    }
    if (this.interactive)
      this.searchWidth =
        this.renderRoot.querySelector<HTMLElement>('.search')?.offsetWidth ?? 0;
    if (!this.wasUpdated) {
      this.wasUpdated = true;
      const from = this.mount && left.get(this.mount);
      if (from && performance.now() - from.at < HANDOVER_MS)
        this.playEntrance(from);
    } else if (changed.has('tab') && changed.get('tab')) {
      // The same screen drawing another tab.
      this.playEntrance({
        app: this.app,
        kind: 'root',
        tab: changed.get('tab'),
        searchWidth: 0,
        at: 0,
      });
    }
  }
  private wasUpdated = false;

  private renderStatusBar() {
    if (!this.chrome.layout.statusBar) return nothing;
    // A blank status bar keeps captures timeless: no clock, no system icons.
    if (this.app!.config.statusBar === 'blank')
      return html`<div class="status" aria-hidden="true"></div>`;
    return html`<div class="status" aria-hidden="true">
      <span>12:00</span>
      <span class="status__icons"
        ><md-icon>signal_wifi_4_bar</md-icon
        ><md-icon>signal_cellular_4_bar</md-icon
        ><md-icon>battery_full</md-icon></span
      >
    </div>`;
  }

  /** The destination's own title, or what the shell names: the app, or the tab beside a navigation that names it. */
  private get titleText() {
    const {config} = this.app!;
    if (this.heading !== undefined) return this.heading;
    const {titleSource} = this.chrome;
    if (titleSource === 'destination') return '';
    const tab = titleSource === 'tab' && this.app!.tab(this.tab);
    return tab ? tab.label : config.name;
  }

  private renderTopBar() {
    const c = this.chrome;
    const {bar, titleText: text} = this;
    if (bar === 'none') return nothing;
    // PageScaffold's Back is a tonal button; a screen inside a tab keeps the plain one.
    const back =
      this.kind === 'page'
        ? html`<md-filled-tonal-icon-button
            class="back"
            aria-label="Navigate up"
            @click=${() => this.emit('preview-back')}
            ><md-icon class="rounded"
              >arrow_back</md-icon
            ></md-filled-tonal-icon-button
          >`
        : html`<md-icon-button
            aria-label="Navigate up"
            @click=${() => this.emit('preview-back')}
            ><md-icon>arrow_back</md-icon></md-icon-button
          >`;
    const nav =
      c.navButton === 'back'
        ? back
        : c.navButton
          ? html`<md-icon-button
              aria-label="Open navigation drawer"
              @click=${() => this.navigate({drawerOpen: true})}
              ><md-icon>menu</md-icon></md-icon-button
            >`
          : nothing;
    const actions = html`<div class="actions">
      ${this.actions.map(
        (a, i) =>
          html`<md-icon-button
            class="action"
            style="--_i: ${i}"
            aria-label=${a.label}
            .ariaPressed=${a.selected === undefined ? null : String(a.selected)}
            @click=${() => this.emit('preview-action', {id: a.id})}
            ><md-icon class=${a.selected ? 'filled' : ''}
              >${a.icon}</md-icon
            ></md-icon-button
          >`
      )}
      ${
        c.overflow
          ? html`<md-icon-button
              class=${c.overflowOpen ? 'menu-open' : ''}
              aria-label="More options"
              aria-haspopup="menu"
              .ariaExpanded=${String(c.overflowOpen)}
              @click=${() => this.navigate({overflowOpen: !c.overflowOpen})}
              ><md-icon>more_vert</md-icon></md-icon-button
            >`
          : nothing
      }
    </div>`;
    // A new title fades in where the old one stood, as the app's shared title bounds do.
    const title = keyed(text, html`<span class="title__text">${text}</span>`);
    const barClass = `topbar topbar--${bar} ${c.navButton ? '' : 'topbar--no-nav'}`;
    if (bar === 'search') {
      return html`<div class=${barClass}>
        ${nav}
        <md-filled-text-field
          class="search"
          type="search"
          aria-label=${this.searchPlaceholder}
          placeholder=${this.searchPlaceholder}
          .value=${this.searchValue}
          @input=${(e: Event) => this.emit('preview-search', {value: (e.target as HTMLInputElement).value})}
        >
          <md-icon slot="leading-icon">search</md-icon>
          ${
            this.searchValue
              ? html`<md-icon-button
                  slot="trailing-icon"
                  aria-label="Clear search"
                  @click=${() => this.emit('preview-search', {value: ''})}
                  ><md-icon>close</md-icon></md-icon-button
                >`
              : nothing
          }
        </md-filled-text-field>
        ${actions}
      </div>`;
    }
    if (bar === 'large') {
      return html`<div class=${barClass}>
        <div class="row">
          ${nav}
          <h1 class="title">${title}</h1>
          ${actions}
        </div>
        ${this.titleInContent ? nothing : this.renderLargeTitle()}
      </div>`;
    }
    return html`<div class=${barClass}>
      ${nav}
      <h1 class="title">${title}</h1>
      ${actions}
    </div>`;
  }

  /** The expanded title of a large app bar; the bar's own fades in once it has scrolled away. */
  private renderLargeTitle() {
    return html`<div class="large-title" aria-hidden="true">
      <span class="large-title__text">${this.titleText}</span>
    </div>`;
  }

  private tabIcon(tab: PreviewTab, selected: boolean) {
    return selected
      ? icon(tab.selectedIcon ?? tab.icon, {filled: true})
      : icon(tab.icon);
  }

  /** ShellNavigationBar (Compose NavigationBar): 80 dp, a 56 x 32 dp pill behind the selected icon. */
  private renderNavigationBar() {
    const c = this.chrome;
    if (
      c.mode !== 'bottomBar' ||
      this.kind === 'page' ||
      this.kind === 'standalone' ||
      this.hideNavigationBar
    )
      return nothing;
    // Under a child no tab is marked (`highlightedTab`).
    return html`<nav
      class="navbar ${this.hideNavigationLabels ? 'navbar--icons' : ''}"
      aria-label="Tabs"
    >
      ${this.app!.config.tabs.map((t) => {
        const selected = t.id === c.selectedTab;
        return html`<button
          class="navbar__item"
          aria-current=${ifDefined(selected ? 'page' : undefined)}
          @click=${() => this.chooseTab(t)}
        >
          <span class="navbar__indicator"
            ><md-ripple></md-ripple>${this.tabIcon(t, selected)}</span
          >
          <span class="navbar__label">${t.shortLabel ?? t.label}</span>
        </button>`;
      })}
    </nav>`;
  }

  private entryItem(
    entry: PreviewEntry,
    cls: 'drawer' | 'rail',
    expanded = true
  ) {
    // Pages the preview does not draw: drawn as the app draws them, the entry only closes the navigation.
    const previewOnly = isPreviewOnly(entry);
    const selected = entry.id === this.chrome.selectedEntry;
    const drawn = icon(entry.icon, {filled: selected});
    if (cls === 'rail' && !expanded) {
      return html`<button
        class="rail__item"
        aria-current=${ifDefined(selected ? 'page' : undefined)}
        data-preview-only=${previewOnly || nothing}
        title=${ifDefined(previewOnly ? PREVIEW_ONLY : undefined)}
        @click=${() => this.chooseEntry(entry)}
      >
        <span class="rail__indicator"><md-ripple></md-ripple>${drawn}</span
        ><span class="rail__label">${entry.label}</span>
      </button>`;
    }
    return html`<button
      class="${cls === 'rail' ? 'rail__item' : 'drawer__item'}"
      aria-current=${ifDefined(selected ? 'page' : undefined)}
      data-preview-only=${previewOnly || nothing}
      title=${ifDefined(previewOnly ? PREVIEW_ONLY : undefined)}
      @click=${() => this.chooseEntry(entry)}
    >
      <md-ripple></md-ripple>
      ${cls === 'rail' ? html`<span class="rail__indicator">${drawn}</span><span class="rail__label">${entry.label}</span>` : html`${drawn}<span>${entry.label}</span>${entry.badge !== undefined ? html`<span class="badge">${entry.badge}</span>` : nothing}`}
    </button>`;
  }

  private renderRail({
    expanded,
    modal = false,
  }: {
    expanded: boolean;
    modal?: boolean;
  }) {
    const c = this.chrome;
    const {tabs, drawer = {}} = this.app!.config;
    const button = modal ? 'collapse' : c.railButton;
    const toggle = () => {
      if (modal) this.navigate({railOpen: false});
      else if (c.mode === 'rail') this.navigate({railOpen: true});
      else this.navigate({railExpanded: !c.railExpanded});
    };
    return html`<nav
      class="rail ${expanded ? 'rail--expanded' : ''}"
      aria-label="Navigation"
    >
      <div class="rail__header">
        ${
          button
            ? html`<md-icon-button
                aria-label=${button === 'collapse' ? 'Collapse navigation' : 'Expand navigation'}
                .ariaExpanded=${String(button === 'collapse')}
                @click=${toggle}
                ><md-icon
                  >${button === 'collapse' ? 'menu_open' : 'menu'}</md-icon
                ></md-icon-button
              >`
            : nothing
        }
        ${expanded ? html`<span class="rail__title">${this.app!.config.name}</span>` : nothing}
      </div>
      <div class="rail__items">
        ${tabs.map(
          (t) =>
            html`<button
              class="rail__item"
              aria-current=${ifDefined(t.id === this.chrome.selectedTab ? 'page' : undefined)}
              @click=${() => this.chooseTab(t)}
            >
              ${expanded ? html`<md-ripple></md-ripple>` : nothing}
              <span class="rail__indicator"
                >${expanded ? nothing : html`<md-ripple></md-ripple>`}${this.tabIcon(t, t.id === this.chrome.selectedTab)}</span
              >
              <span class="rail__label"
                >${expanded ? t.label : (t.shortLabel ?? t.label)}</span
              >
            </button>`
        )}
        ${drawer.entries?.length ? html`<span class="rail__divider"></span>` : nothing}
        ${(drawer.entries ?? []).map((e) => this.entryItem(e, 'rail', expanded))}
      </div>
      <div class="rail__items rail__footer">
        ${(drawer.footer ?? []).map((e) => this.entryItem(e, 'rail', expanded))}
      </div>
    </nav>`;
  }

  /** ShellDrawerContent: the header, the tabs when nothing else shows them, the entries, the footer. */
  private renderDrawerContent(showTabs: boolean) {
    const {name, tabs, drawer = {}} = this.app!.config;
    const logo = logoOf(this.app!);
    return html`
      <div class="drawer__header">
        ${logo ? html`<img src=${logo} alt="" />` : nothing}<span>${name}</span>
      </div>
      <div class="drawer__items">
        ${
          showTabs
            ? tabs.map(
                (t) =>
                  html`<button
                    class="drawer__item"
                    aria-current=${ifDefined(t.id === this.chrome.selectedTab ? 'page' : undefined)}
                    @click=${() => this.chooseTab(t)}
                  >
                    <md-ripple></md-ripple
                    >${this.tabIcon(t, t.id === this.chrome.selectedTab)}<span
                      >${t.label}</span
                    >
                    ${t.badge !== undefined ? html`<span class="badge">${t.badge}</span>` : nothing}
                  </button>`
              )
            : nothing
        }
        ${showTabs && drawer.entries?.length ? html`<span class="drawer__divider"></span>` : nothing}
        ${(drawer.entries ?? []).map((e) => this.entryItem(e, 'drawer'))}
      </div>
      <div class="drawer__items drawer__footer">
        ${(drawer.footer ?? []).map((e) => this.entryItem(e, 'drawer'))}
      </div>
    `;
  }

  private renderSystemNav() {
    const c = this.chrome;
    if (!c.systemNav) return nothing;
    const underBar = c.bottomBar > 0 ? 'sysnav--under-bar' : '';
    if (this.navType === 'buttons') {
      return html`<div class="sysnav sysnav--buttons ${underBar}">
        <button
          class="sysnav__button"
          aria-label="Back"
          @click=${this.systemBack}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M17 4.5v15a1 1 0 0 1-1.5.86l-11.25-7.5a1 1 0 0 1 0-1.72L15.5 3.64A1 1 0 0 1 17 4.5z"
            />
          </svg>
        </button>
        <button class="sysnav__button" aria-label="Home" tabindex="-1">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="8" />
          </svg>
        </button>
        <button class="sysnav__button" aria-label="Recents" tabindex="-1">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <rect x="5" y="5" width="14" height="14" rx="2.5" />
          </svg>
        </button>
      </div>`;
    }
    return html`<div
      class="sysnav sysnav--gesture ${underBar}"
      aria-hidden="true"
    >
      <span class="sysnav__handle"></span>
    </div>`;
  }

  private renderOverlay(overlay: PreviewOverlay, slot: string, inert: boolean) {
    const {presentation, flush, handle, label} = overlay;
    return html`<div class="overlay overlay--${presentation}" .inert=${inert}>
      ${presentation !== 'fullscreen' ? html`<div class="scrim" @click=${() => this.emit('preview-dismiss')}></div>` : nothing}
      <div
        class="${presentation} ${flush ? 'flush' : ''}"
        role=${presentation === 'dialog' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-label=${label}
        tabindex="-1"
        data-surface
      >
        ${presentation === 'sheet' && handle ? html`<div class="sheet__handle" aria-hidden="true"></div>` : nothing}
        <slot name=${slot}></slot>
      </div>
    </div>`;
  }

  /** The app's snackbar host: at the bottom of the content, with the floating button above it. */
  private renderFloating() {
    const {snackbar} = this;
    return html`<div class="floating">
      <div class="fab"><slot name="fab"></slot></div>
      ${
        snackbar
          ? keyed(
              snackbar.message,
              html`<div class="snackbar" role="status">
                <span>${snackbar.message}</span>
                ${
                  snackbar.action
                    ? html`<button
                        @click=${() => this.emit('preview-snackbar', {action: true})}
                      >
                        <md-ripple></md-ripple>${snackbar.action}
                      </button>`
                    : nothing
                }
              </div>`
            )
          : nothing
      }
    </div>`;
  }

  private renderOverlays() {
    const c = this.chrome;
    const over = this.overlay && this.overlayOver;
    const scrim = (close: () => void) =>
      html`<div class="scrim" @click=${close}></div>`;
    return html`
      ${this.overlay ? this.renderOverlay(this.overlay, 'overlay', Boolean(over)) : nothing}
      ${over ? this.renderOverlay(over, 'overlay-over', false) : nothing}
      ${
        c.drawerOpen
          ? html`<div class="overlay">
              ${scrim(() => this.navigate({drawerOpen: false}))}
              <aside
                class="modal-drawer drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Navigation"
                tabindex="-1"
                data-surface
              >
                ${this.renderDrawerContent(false)}
              </aside>
            </div>`
          : nothing
      }
      ${
        c.railOpen
          ? html`<div class="overlay">
              ${scrim(() => this.navigate({railOpen: false}))}
              <div
                class="modal-rail"
                role="dialog"
                aria-modal="true"
                aria-label="Navigation"
                tabindex="-1"
                data-surface
              >
                ${this.renderRail({expanded: true, modal: true})}
              </div>
            </div>`
          : nothing
      }
      ${
        c.overflowOpen
          ? html`<div
              class="menu-layer"
              @click=${() => this.navigate({overflowOpen: false})}
            >
              <div
                class="menu"
                role="menu"
                tabindex="-1"
                data-surface
                @click=${(e: Event) => e.stopPropagation()}
              >
                ${(this.menu ?? this.app!.config.overflow ?? []).map(
                  (e) =>
                    html`<button
                      class="menu__item"
                      role="menuitem"
                      data-preview-only=${isPreviewOnly(e) || nothing}
                      title=${ifDefined(isPreviewOnly(e) ? PREVIEW_ONLY : undefined)}
                      @click=${() => this.chooseEntry(e)}
                    >
                      <md-ripple></md-ripple>${icon(e.icon)}<span
                        >${e.label}</span
                      >
                    </button>`
                )}
              </div>
            </div>`
          : nothing
      }
    `;
  }

  override render() {
    if (!this.app || !this.chrome) return nothing;
    const c = this.chrome;
    const covered = this.covered;
    const top = html`<slot name="top">${this.renderTopBar()}</slot>`;
    const content = html`<div class="content" @scroll=${this.onScroll}>
        ${this.titleInContent ? this.renderLargeTitle() : nothing}
        <slot></slot>
      </div>
      <div class="bottom">
        <slot
          name="bottom"
          @slotchange=${(e: Event) =>
            this.toggleAttribute(
              'data-bottom',
              (e.target as HTMLSlotElement).assignedElements().length > 0
            )}
        ></slot>
      </div>
      ${this.renderFloating()}`;
    if (c.layout.framed) {
      const nav =
        c.mode === 'permanentDrawer'
          ? html`<nav class="drawer drawer--permanent" aria-label="Navigation">
              ${this.renderDrawerContent(true)}
            </nav>`
          : this.renderRail({expanded: c.railExpanded});
      return html`
        <div class="body" .inert=${covered}>
          ${this.renderStatusBar()}
          <div class="frame">
            ${nav}
            <div class="frame__body">
              ${top}
              <div class="frame__card">${content}</div>
            </div>
          </div>
        </div>
        ${this.renderSystemNav()} ${this.renderOverlays()}
      `;
    }
    return html`
      <div class="body" .inert=${covered}>
        ${this.renderStatusBar()} ${top} ${content}
        ${this.renderNavigationBar()}
      </div>
      ${this.renderSystemNav()} ${this.renderOverlays()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-android-screen': MaterialNextAndroidScreen;
  }
}
