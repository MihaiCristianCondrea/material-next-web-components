/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html, render} from 'lit';
import {keyed} from 'lit/directives/keyed.js';
import {isDarkAppearance, type ScreenAppearance} from '../domain/appearance.js';
import {
  CAPTURED_PALETTE,
  resolvePalette,
  type NavType,
  type ResolvedTheme,
} from '../domain/preview-settings.js';
import type {
  MarketingScreen,
  ScreenRegistry,
  ScreenState,
} from '../domain/screen.js';
import {windowOf, type WindowSpec} from '../domain/windows.js';
import {applyAppearance} from '../ui/color-schemes.js';
import '../ui/device-frame.js';
import {watchVisible} from '../../internal/watch-visible.js';

export interface ScreenHostOptions {
  registry: ScreenRegistry;
  id: string;
  state?: ScreenState;
  /** A palette name, or "captured" for the screen's own. */
  palette?: string;
  theme?: ResolvedTheme;
  frame?: boolean;
  navType?: NavType;
  window?: string | WindowSpec;
  showAds?: boolean;
  /** Stretch a frameless screen over its container instead of its window size. */
  fill?: boolean;
  /** Navigation out of the screen. Without it the host loads the target itself. */
  onGo?: (id: string, state: ScreenState | undefined, host: ScreenHost) => void;
  /** Navigation back. Without it the host returns to the screen it came from itself. */
  onBack?: (fallback: string | undefined, host: ScreenHost) => void;
  /** After set() and reset(), for panels that show the state. load() and go() do not call it. */
  onChange?: (host: ScreenHost) => void;
}

type MutableOptions = Pick<
  ScreenHostOptions,
  'palette' | 'theme' | 'frame' | 'navType' | 'window' | 'showAds' | 'fill'
>;

/**
 * One shared animation clock for screens that have `tick()`. It runs only
 * while such a screen is mounted and visible, so a hub without animated
 * screens never wakes up every frame.
 */
const ticking = new Set<ScreenHost>();
let frameId = 0;
let last = 0;

const loop = (now: number) => {
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  for (const host of ticking) host.step(dt);
  frameId = ticking.size ? requestAnimationFrame(loop) : 0;
  if (!frameId) last = 0;
};

const startClock = () => {
  if (!frameId) frameId = requestAnimationFrame(loop);
};

/** How many screens Back can return through. */
const HISTORY_LIMIT = 20;

/** What an app keeps while it is open, whichever screen shows: handed over by `go()` and `back()`. */
const sessionOf = (state: ScreenState): ScreenState =>
  state.session ? {session: state.session} : {};

/**
 * Hosts one live screen in an element: owns its state, passes it `set()`, `go()` and `back()`, applies the palette
 * and theme to the element, and draws the device frame around it when asked.
 *
 * `state.session` belongs to the app rather than to one screen: it goes along to every screen opened or returned to.
 * Its `appearance` (a `ScreenAppearance`) recolours the preview, as the app's theme settings recolour the app.
 */
export class ScreenHost {
  readonly el: HTMLElement;
  screen?: MarketingScreen;
  state: ScreenState = {};
  private readonly registry: ScreenRegistry;
  private readonly opts: Omit<ScreenHostOptions, 'registry' | 'id' | 'state'>;
  private visible = true;
  private history: Array<{id: string; state: ScreenState}> = [];
  private stopWatching?: () => void;

  constructor(
    el: HTMLElement,
    {registry, id, state = {}, ...opts}: ScreenHostOptions
  ) {
    this.el = el;
    this.registry = registry;
    this.opts = {
      palette: CAPTURED_PALETTE,
      navType: 'gesture',
      frame: false,
      showAds: false,
      ...opts,
    };
    el.classList.add('mnw-mount');
    this.load(id, state);
  }

  get options(): Readonly<MutableOptions> {
    return this.opts;
  }

  load(id: string, state: ScreenState = {}) {
    const screen = this.registry.byId(id);
    if (!screen) {
      throw new Error(
        `Unknown screen "${id}". Known: ${this.registry.screens.map((s) => s.id).join(', ')}`
      );
    }
    this.screen = screen;
    this.state = {...structuredClone(screen.defaults), ...state};
    this.syncClock();
    this.applyTheme();
    this.draw();
  }

  /** Loads another screen over this one, which `back()` returns to. */
  open(id: string, state?: ScreenState) {
    if (this.screen) this.history.push({id: this.screen.id, state: this.state});
    if (this.history.length > HISTORY_LIMIT) this.history.shift();
    this.el.dataset.navigated = 'forward';
    this.load(id, state);
  }

  /** Returns to the screen that opened this one, as it was left, or loads `fallback`. Returns whether it did. */
  returnTo(fallback?: string) {
    const last = this.history.pop();
    const id = last?.id ?? fallback;
    if (!id) return false;
    this.el.dataset.navigated = 'back';
    this.load(id, {...last?.state, ...sessionOf(this.state)});
    return true;
  }

  reset() {
    if (!this.screen) return;
    this.history = [];
    delete this.el.dataset.navigated;
    this.load(this.screen.id);
    this.opts.onChange?.(this);
  }

  setOptions(patch: MutableOptions) {
    const changed = (Object.keys(patch) as Array<keyof MutableOptions>).some(
      (key) => this.opts[key] !== patch[key]
    );
    if (!changed) return;
    Object.assign(this.opts, patch);
    this.applyTheme();
    this.draw();
  }

  set = (patch: ScreenState | ((state: ScreenState) => ScreenState)) => {
    const next = typeof patch === 'function' ? patch(this.state) : patch;
    Object.assign(this.state, next);
    if ('session' in next) this.applyTheme();
    this.draw();
    this.opts.onChange?.(this);
  };

  go = (id: string, state?: ScreenState) => {
    const next = {...sessionOf(this.state), ...state};
    if (this.opts.onGo) this.opts.onGo(id, next, this);
    else this.open(id, next);
  };

  back = (fallback?: string) => {
    if (this.opts.onBack) this.opts.onBack(fallback, this);
    else this.returnTo(fallback);
  };

  /** One clock step. Called by the shared loop. */
  step(dt: number) {
    if (!dt || !this.visible || !this.screen?.tick) return;
    const patch = this.screen.tick(this.state, dt);
    if (patch) {
      Object.assign(this.state, patch);
      this.draw();
    }
  }

  destroy() {
    ticking.delete(this);
    this.stopWatching?.();
    render(null, this.el);
  }

  private syncClock() {
    if (this.screen?.tick) {
      ticking.add(this);
      this.stopWatching ??= watchVisible(this.el, (visible) => {
        this.visible = visible;
      });
      startClock();
    } else {
      ticking.delete(this);
    }
  }

  /** The look chosen inside the app, over the preview's own. */
  private get appearance() {
    return (this.state.session as {appearance?: ScreenAppearance} | undefined)
      ?.appearance;
  }

  private get dark() {
    return isDarkAppearance(this.appearance, this.opts.theme === 'dark');
  }

  private applyTheme() {
    const {appearance, dark} = this;
    const palette =
      appearance?.palette ??
      resolvePalette(
        this.opts.palette ?? CAPTURED_PALETTE,
        this.screen?.palette
      );
    if (palette) this.el.dataset.palette = palette;
    else delete this.el.dataset.palette;
    if (dark) this.el.dataset.theme = 'dark';
    else delete this.el.dataset.theme;
    applyAppearance(this.el, appearance, {palette, dark});
    this.el.classList.toggle(
      'mnw-mount--fill',
      !!this.opts.fill && !this.opts.frame
    );
  }

  draw() {
    const screen = this.screen;
    if (!screen) return;
    const navType =
      this.opts.navType ?? (this.state.navType as NavType) ?? 'gesture';
    // The window and ads belong to the host, not the screen: they hold across navigation.
    const win =
      this.opts.window ??
      (this.state.window as string | WindowSpec | undefined);
    const showAds = this.opts.showAds ?? false;
    const tpl = screen.render({
      ...this.state,
      window: win,
      showAds,
      set: this.set,
      go: this.go,
      back: this.back,
      dark: this.dark,
      navType,
    });
    // Every screen starts afresh, but in the same phone: a new frame would play its entrance on every navigation.
    const fresh = keyed(screen.id, tpl);
    const device = windowOf(win).device;
    render(
      this.opts.frame && device
        ? html`<mnw-device-frame
            device=${device}
            tone=${this.dark ? 'dark' : 'light'}
            >${fresh}</mnw-device-frame
          >`
        : fresh,
      this.el
    );
  }
}
