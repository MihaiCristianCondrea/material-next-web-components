/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/divider/divider.js';
import {LitElement, css, html, nothing} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import type {
  MarketingScreen,
  ScreenState,
} from '../../marketing/domain/screen.js';
import {previewScreen} from '../../marketing/android/preview-screen.js';
import {DEFAULT_SETTINGS, settingsOf} from '../domain/settings.js';
import {saveSettings, setter, type ToolkitState} from '../domain/state.js';
import type {OnboardingPage, Toolkit} from '../domain/toolkit.js';
import {entrance} from '../motion/entrance.js';
import {PagerController, followFinger} from '../motion/pager.js';
import {consentDialog} from '../ui/consent-dialog.js';
import {loadingIndicator} from '../ui/loading-indicator.js';
import {customSwitch, generalButton, symbol} from '../ui/parts.js';
import {palettePicker, themeModePicker} from '../ui/theme-picker.js';
import '../ui/confetti.js';
import '../ui/page-indicator.js';

/** Nothing is reported until the person chooses. */
const DEFAULTS = {...DEFAULT_SETTINGS, diagnostics: false, consent: {}};

/**
 * Onboarding's pages side by side (`HorizontalPager`), one per slotted child. It moves with the controller's
 * position and turns a drag into the controller's. Pages in sight have `data-near`, those that have been in sight
 * `data-entered`, and those that have been current `data-visited`.
 */
@customElement('mnw-pager')
export class MaterialNextPager extends LitElement {
  static override styles = css`
    :host {
      display: block;
      height: 100%;
      overflow: clip;
      touch-action: pan-y;
    }
    :host([data-dragging]) {
      cursor: grabbing;
      user-select: none;
    }
    div {
      display: flex;
      height: 100%;
    }
    ::slotted(*) {
      flex: 0 0 100%;
      min-width: 0;
      height: 100%;
      overflow: clip;
      visibility: hidden;
    }
    ::slotted([data-near]) {
      visibility: visible;
    }
  `;

  /** Holds the position the pages are drawn at. */
  @property({attribute: false}) controller?: PagerController;

  private stopWatching?: () => void;
  private stopFollowing?: () => void;

  override connectedCallback() {
    super.connectedCallback();
    this.stopFollowing = followFinger(this, () => this.controller);
    if (this.hasUpdated) this.watch();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stopWatching?.();
    this.stopFollowing?.();
  }

  protected override updated() {
    this.watch();
  }

  override render() {
    return html`<div><slot @slotchange=${this.watch}></slot></div>`;
  }

  private readonly watch = () => {
    this.stopWatching?.();
    this.stopWatching = this.controller?.watch((position) => {
      const track = this.renderRoot.querySelector('div');
      if (!track) return;
      const sign = getComputedStyle(this).direction === 'rtl' ? 1 : -1;
      track.style.transform = `translate3d(${(sign * position * 100).toFixed(3)}%,0,0)`;
      [...this.children].forEach((child, i) => {
        child.toggleAttribute('data-near', Math.abs(i - position) < 1);
        (child as HTMLElement).inert = i !== Math.round(position);
        if (this.controller!.entered.has(i))
          child.toggleAttribute('data-entered', true);
        if (this.controller!.visited.has(i))
          child.toggleAttribute('data-visited', true);
      });
    });
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-pager': MaterialNextPager;
  }
}

const controllers = new WeakMap<object, PagerController>();

/** One pager per place onboarding is drawn, kept across renders. A still render gets its own. */
const pagerFor = (state: ToolkitState, count: number, step: number) => {
  if (!state.set) return new PagerController(count, step);
  let controller = controllers.get(state.set);
  if (controller?.count !== count) {
    controller = new PagerController(count, step);
    controllers.set(state.set, controller);
  }
  return controller;
};

const NAMES = {
  style: 'Appearance',
  diagnostics: 'Usage and diagnostics',
  ready: 'Ready',
};
const nameOf = (page: OnboardingPage) =>
  typeof page === 'string' ? NAMES[page] : page.name;

/**
 * `OnboardingScreen`: the app's pages and App Toolkit's own, outside the app's navigation. The choices made on them
 * are settings, so the screen it finishes on, and the settings pages, already have them.
 */
export const onboardingScreen = (toolkit: Toolkit): MarketingScreen => {
  const {onboarding: words, theme, diagnostics} = toolkit.strings;
  const pages = toolkit.onboarding;
  const last = pages.length - 1;
  const diagnosticsStep = pages.indexOf('diagnostics');

  const heading = (
    title: string,
    text: string,
    enter: () => ReturnType<typeof entrance>
  ) =>
    html`<h1 class="mnw-onboarding__title" ${enter()}>${title}</h1>
      <p class="mnw-onboarding__text t-body-large" ${enter()}>${text}</p>`;

  /** A card that is a switch: AMOLED mode, usage and diagnostics. */
  const toggle = ({
    title,
    text,
    checked,
    disabled = false,
    icons: [checkIcon, uncheckIcon],
    onToggle,
    enter,
  }: {
    title: string;
    text: string;
    checked: boolean;
    disabled?: boolean;
    icons: [string, string];
    onToggle: () => void;
    enter: () => ReturnType<typeof entrance>;
  }) =>
    html`<button
      type="button"
      class="mnw-card-button mnw-onboarding__toggle"
      role="switch"
      aria-checked=${checked ? 'true' : 'false'}
      ?disabled=${disabled}
      @click=${onToggle}
      ${enter()}
    >
      <md-elevation></md-elevation><md-ripple .disabled=${disabled}></md-ripple>
      <span class="mnw-pref__copy">
        <span class="t-title-medium w-semibold">${title}</span>
        <span class="t-body-small">${text}</span>
      </span>
      ${customSwitch({checked, checkIcon, uncheckIcon})}
    </button>`;

  const draw = (
    page: OnboardingPage,
    state: ToolkitState,
    current: boolean,
    next: () => void
  ) => {
    const s = settingsOf(state, DEFAULTS);
    // Neighbours are drawn before they are in sight, so each page counts its own components.
    let count = 0;
    const enter = () => entrance(count++);
    if (page === 'style')
      return html`${heading(words.styleTitle, words.styleText, enter)}
        <div class="mnw-onboarding__wide" ${enter()}>
          ${themeModePicker(state, toolkit, {descriptions: true})}
        </div>
        ${toggle({
          enter,
          title: theme.amoled,
          text: theme.amoledSummary,
          checked: s.amoled,
          disabled: s.themeMode === 'light',
          icons: ['contrast', 'tonality'],
          onToggle: () => saveSettings(state, toolkit, {amoled: !s.amoled}),
        })}
        <div class="mnw-onboarding__wide" ${enter()}>
          ${palettePicker(state, toolkit)}
        </div>`;
    if (page === 'diagnostics')
      return html`<span class="mnw-onboarding__icon" ${enter()}
          >${symbol('analytics', {size: 64})}</span
        >
        ${heading(words.diagnosticsTitle, words.diagnosticsText, enter)}
        ${toggle({
          enter,
          title: diagnostics.title,
          text: s.diagnostics ? words.reportingOn : words.reportingOff,
          checked: s.diagnostics,
          icons: ['analytics', 'policy'],
          onToggle: () =>
            saveSettings(state, toolkit, {diagnostics: !s.diagnostics}),
        })}
        <div class="mnw-onboarding__wide" ${enter()}>
          ${generalButton(words.details, {
            style: 'outlined',
            icon: 'privacy_tip',
            block: true,
            onClick: setter(state, {consentOpen: true}),
          })}
        </div>
        <section class="mnw-onboarding__policy" ${enter()}>
          <md-divider></md-divider>
          <p class="t-body-small">${words.policyText}</p>
          ${generalButton(words.policyLink, {
            style: 'outlined',
            icon: 'launch',
            mirrored: true,
            href: toolkit.links.privacy,
          })}
        </section>`;
    if (page === 'ready')
      return html`<span class="mnw-onboarding__done"
          >${symbol('check_circle', {size: 80, fill: true})}</span
        >
        <h1 class="mnw-onboarding__title">${words.readyTitle}</h1>
        <p class="mnw-onboarding__text t-body-large">${words.readyText}</p>`;
    if ('render' in page)
      return page.render({state, dark: Boolean(state.dark), current, next});
    return html`<span class="mnw-onboarding__mark"
        >${loadingIndicator({size: 256})}${symbol(page.icon, {size: 80})}</span
      >
      <h1 class="t-headline-large">${page.title}</h1>
      <p class="mnw-onboarding__text t-body-large">${page.text}</p>`;
  };

  return {
    id: 'onboarding',
    title: 'Onboarding',
    description: `${pages.length} setup pages, swiped or stepped through, that already apply what is chosen on them.`,
    category: 'app-toolkit',
    categoryLabel: 'Settings & help',
    // The privacy choices open by themselves the first time their page is reached.
    defaults: {step: 0, consentOpen: true},
    controls: [
      {
        type: 'presets',
        label: 'Pages',
        options: pages.map((page, step): [string, ScreenState] => [
          nameOf(page),
          {step, consentOpen: false},
        ]),
      },
      ...(diagnosticsStep < 0
        ? []
        : [
            {
              type: 'presets' as const,
              label: 'States',
              options: [
                [
                  'Privacy choices',
                  {step: diagnosticsStep, consentOpen: true, consentTab: 0},
                ],
                [
                  'Privacy choices, details',
                  {
                    step: diagnosticsStep,
                    consentOpen: true,
                    consentTab: 1,
                    consentExpanded: ['analytics'],
                  },
                ],
              ] as Array<[string, ScreenState]>,
            },
          ]),
    ],
    render(state) {
      const step = Math.min(
        last,
        Math.max(0, Math.trunc(Number(state.step) || 0))
      );
      const pager = pagerFor(state, pages.length, step);
      pager.onPage = (page) => state.set?.({step: page});
      pager.sync(step);
      const current = pager.page;
      const {tabs} = toolkit.app().config;
      const finish = () => {
        const {startupPage} = settingsOf(state, DEFAULTS);
        const home = tabs.find(({id}) => id === startupPage) ?? tabs[0];
        state.go?.(home.screen ?? home.id, home.screenState);
      };
      const next = () =>
        current === last ? finish() : pager.animateTo(current + 1);
      const back = () => {
        if (current > 0) pager.animateTo(current - 1);
      };
      return previewScreen(toolkit.app(), state, {
        kind: 'standalone',
        title: 'Onboarding',
        onBack: back,
        overlay:
          current === diagnosticsStep && state.consentOpen
            ? consentDialog(state, toolkit, settingsOf(state, DEFAULTS))
            : null,
        top: html`<div class="mnw-onboarding__top">
          <span ?data-hidden=${current === last} .inert=${current === last}>
            ${generalButton(words.skip, {
              style: 'outlined',
              icon: 'skip_next',
              rounded: true,
              fill: true,
              onClick: finish,
            })}
          </span>
        </div>`,
        content: html`<mnw-pager .controller=${pager}>
          ${pages.map(
            (page, i) =>
              html`<section
                class="mnw-onboarding"
                data-page=${typeof page === 'string' ? page : 'app'}
                aria-label=${nameOf(page)}
              >
                <div>
                  <div>
                    ${
                      Math.abs(i - current) <= 1
                        ? draw(page, state, i === current, next)
                        : nothing
                    }
                  </div>
                </div>
                ${
                  page === 'ready' && state.set && pager.visited.has(i)
                    ? html`<mnw-confetti></mnw-confetti>`
                    : nothing
                }
              </section>`
          )}
        </mnw-pager>`,
        bottom: html`<nav
          class="mnw-onboarding__footer"
          aria-label="Onboarding"
        >
          <div>
            <span ?data-hidden=${current === 0} .inert=${current === 0}>
              ${generalButton(words.back, {
                style: 'outlined',
                icon: 'keyboard_arrow_left',
                mirrored: true,
                onClick: back,
              })}
            </span>
          </div>
          <mnw-page-indicator
            .count=${pages.length}
            .controller=${pager}
          ></mnw-page-indicator>
          <div>
            ${
              current === last
                ? generalButton(words.done, {icon: 'check', onClick: finish})
                : generalButton(words.next, {
                    icon: 'keyboard_arrow_right',
                    mirrored: true,
                    onClick: next,
                  })
            }
          </div>
        </nav>`,
      });
    },
  };
};
