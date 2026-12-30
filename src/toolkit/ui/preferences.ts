/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * App Toolkit's preference rows (`PreferenceCategoryItem`, `SwitchPreferenceItem`, `SettingsPreferenceItem` and the
 * rest). A page is a `settingsList()` of `prefSection()`s.
 */

import '@material/web/slider/slider.js';
import {html, nothing} from 'lit';
import {ifDefined} from 'lit/directives/if-defined.js';
import {styleMap} from 'lit/directives/style-map.js';
import {entrance} from '../../motion/entrance.js';
import type {SettingsPreferenceStyle} from '../domain/toolkit.js';
import {
  customSwitch,
  groupedList,
  radioKeys,
  radioMark,
  symbol,
  type Choice,
} from './parts.js';

/** What every row says: its title and, under it, what it does or what it is set to. */
export interface PrefText {
  title: string;
  summary?: string;
}

const copy = ({title, summary}: PrefText) =>
  html`<span class="mnw-pref__copy">
    <span class="t-title-medium w-semibold">${title}</span>
    ${summary ? html`<span class="t-body-medium">${summary}</span>` : nothing}
  </span>`;

/** The icon at the start of a row (`PreferenceLeadingIcon`). */
const leadingIcon = ({
  icon,
  useIconContainer = false,
  iconColor,
  iconContainerColor,
}: SettingsPreferenceStyle) => {
  if (!icon) return nothing;
  if (!useIconContainer) {
    return html`<span
      class="mnw-pref__icon"
      style=${styleMap({color: iconColor})}
      >${symbol(icon)}</span
    >`;
  }
  return html`<span
    class="mnw-pref__icon mnw-pref__icon--contained"
    style=${styleMap({
      color:
        iconColor ??
        (iconContainerColor &&
          `hsl(from ${iconContainerColor} h s calc(l * 0.6))`),
      'background-color': iconContainerColor,
    })}
    >${symbol(icon)}</span
  >`;
};

/** A page of settings: one scrolling column. `fab` leaves room under it for a floating button. */
export const settingsList = (
  content: unknown,
  {fab = false}: {fab?: boolean} = {}
) => html`<div class="mnw-settings" ?data-fab=${fab}>${content}</div>`;

/** A titled group of rows. Falsy rows are left out, so a row can depend on another one's value. */
export const prefSection = (
  title: string | null,
  rows: unknown[],
  {corner}: {corner?: number} = {}
) =>
  html`<section class="mnw-pref-section" aria-label=${title ?? nothing}>
    ${title ? html`<h2 class="t-body-medium w-semibold c-primary" ${entrance()}>${title}</h2>` : nothing}
    ${groupedList(
      rows.filter(Boolean).map((row) => html`<div ${entrance()}>${row}</div>`),
      {corner}
    )}
  </section>`;

/** Opens a page, a dialog, or something the preview does not draw (`href` for a web page). */
export const linkPref = ({
  title,
  summary,
  value,
  disabled = false,
  href,
  previewOnly = false,
  onClick,
  ...style
}: PrefText &
  SettingsPreferenceStyle & {
    /** The current value, at the end of the row. */
    value?: unknown;
    disabled?: boolean;
    href?: string;
    /** The row opens a page of Android's or a sheet the preview does not have. */
    previewOnly?: boolean;
    onClick?: () => void;
  }) =>
  href
    ? html`<a class="mnw-pref" href=${href} target="_blank" rel="noreferrer"
        ><md-ripple></md-ripple
        >${leadingIcon(style)}${copy({title, summary})}${value ?? nothing}</a
      >`
    : html`<button
        type="button"
        class="mnw-pref"
        ?disabled=${disabled}
        data-preview-only=${previewOnly || nothing}
        title=${ifDefined(previewOnly ? 'Not part of this preview' : undefined)}
        @click=${onClick}
      >
        <md-ripple .disabled=${disabled}></md-ripple
        >${leadingIcon(style)}${copy({title, summary})}${value ?? nothing}
      </button>`;

/** The whole row is the switch. */
export const switchPref = ({
  title,
  summary,
  checked,
  disabled = false,
  onToggle,
}: PrefText & {
  checked: boolean;
  disabled?: boolean;
  onToggle?: (checked: boolean) => void;
}) =>
  html`<button
    type="button"
    class="mnw-pref mnw-pref--switch"
    role="switch"
    aria-checked=${checked ? 'true' : 'false'}
    ?disabled=${disabled}
    @click=${() => onToggle?.(!checked)}
  >
    <md-ripple .disabled=${disabled}></md-ripple>
    ${copy({title, summary})}${customSwitch({checked})}
  </button>`;

/** A row that opens its own page, with its switch beside it (`SwitchPreferenceItemWithDivider`). */
export const switchLinkPref = ({
  title,
  summary,
  checked,
  onToggle,
  onClick,
}: PrefText & {
  checked: boolean;
  onToggle?: (checked: boolean) => void;
  onClick?: () => void;
}) =>
  html`<div class="mnw-pref mnw-pref--switch mnw-pref--split">
    <button type="button" class="mnw-pref__link" @click=${onClick}>
      <md-ripple></md-ripple>${copy({title, summary})}
      ${symbol('arrow_forward_ios', {size: 12, cls: 'mnw-pref__more'})}
    </button>
    <span class="mnw-pref__divider"></span>
    ${customSwitch({checked, label: title, onToggle: (next) => onToggle?.(next)})}
  </div>`;

/** A value to read, with an optional action at the end. Pass `onClick` when tapping it does something. */
export const infoPref = ({
  title,
  summary,
  action,
  onClick,
}: PrefText & {action?: unknown; onClick?: () => void}) =>
  onClick
    ? linkPref({title, summary, value: action, onClick})
    : html`<div class="mnw-pref">
        ${copy({title, summary})}${action ?? nothing}
      </div>`;

/** One setting with a few values, all of them in sight: a connected group of buttons (`[value, label, spoken label]`). */
export const choicePref = <T>({
  title,
  summary,
  options,
  selected,
  onSelect,
}: PrefText & {
  options: ReadonlyArray<readonly [value: T, label: string, spoken?: string]>;
  selected: T;
  onSelect?: (value: T) => void;
}) =>
  html`<div class="mnw-choice">
    ${copy({title, summary})}
    <div
      class="mnw-choice__group"
      role="radiogroup"
      aria-label=${title}
      @keydown=${radioKeys}
    >
      ${options.map(
        ([value, label, spoken]) =>
          html`<button
            type="button"
            class="mnw-choice__item t-label-large"
            role="radio"
            aria-label=${spoken ?? label}
            aria-checked=${value === selected ? 'true' : 'false'}
            @click=${() => onSelect?.(value)}
          >
            <md-ripple></md-ripple>${label}
          </button>`
      )}
    </div>
  </div>`;

/** A setting with many values: what it means now, in words, over a slider with its ends named. */
export const sliderPref = ({
  label,
  text,
  value,
  min,
  max,
  step = 1,
  ends,
  onChange,
}: {
  label: string;
  text: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  ends?: readonly [string, string];
  onChange?: (value: number) => void;
}) =>
  html`<div class="mnw-slider-pref">
    <span class="t-title-medium c-primary" aria-live="polite">${text}</span>
    <md-slider
      min=${min}
      max=${max}
      step=${step}
      .value=${value}
      aria-label=${label}
      aria-valuetext=${text}
      @input=${(e: Event) => onChange?.(Number((e.target as HTMLInputElement).value))}
    ></md-slider>
    ${
      ends
        ? html`<div
            class="mnw-slider-pref__ends t-body-small c-variant"
            aria-hidden="true"
          >
            <span>${ends[0]}</span><span>${ends[1]}</span>
          </div>`
        : nothing
    }
  </div>`;

/** `SwitchCardItem`: the switch a whole page depends on, above everything it controls. */
export const switchCard = ({
  title,
  checked,
  disabled = false,
  checkIcon,
  onToggle,
}: {
  title: string;
  checked: boolean;
  disabled?: boolean;
  checkIcon?: string;
  onToggle?: (checked: boolean) => void;
}) =>
  html`<button
    type="button"
    class="mnw-switch-card"
    role="switch"
    aria-checked=${checked ? 'true' : 'false'}
    ?disabled=${disabled}
    @click=${() => onToggle?.(!checked)}
    ${entrance()}
  >
    <md-ripple .disabled=${disabled}></md-ripple>
    <span class="t-body-large w-semibold">${title}</span>
    ${customSwitch({checked, disabled, checkIcon})}
  </button>`;

/** `InfoMessageSection`: what a page does, under its settings. A blank line starts a new paragraph. */
export const infoMessage = (
  message: string,
  {
    link,
    inline = false,
    href,
    onLink,
  }: {
    /** A link's text, after the message. */
    link?: string;
    /** The link ends the message's own sentence instead of standing under it. */
    inline?: boolean;
    href?: string;
    onLink?: () => void;
  } = {}
) => {
  const more = link
    ? href
      ? html`<a href=${href} target="_blank" rel="noreferrer">${link}</a>`
      : html`<button type="button" @click=${onLink}>${link}</button>`
    : nothing;
  return html`<div class="mnw-info" ${entrance()}>
    ${symbol('info')}
    ${message.split('\n\n').map((paragraph, i, all) => html`<p class="t-body-medium">${paragraph}${inline && i === all.length - 1 ? html` ${more}` : nothing}</p>`)}
    ${inline ? nothing : more}
  </div>`;
};

/** Rows to pick one value from, as App Toolkit's radio lists draw them. */
export const radioRows = <T>({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: ReadonlyArray<Choice<T>>;
  selected: T;
  onSelect?: (value: T) => void;
}) =>
  html`<div role="radiogroup" aria-label=${label} @keydown=${radioKeys}>
    ${groupedList(
      options.map(
        ([value, text]) =>
          html`<button
            type="button"
            class="mnw-radio-row"
            role="radio"
            aria-checked=${value === selected ? 'true' : 'false'}
            @click=${() => onSelect?.(value)}
          >
            <md-ripple></md-ripple>${radioMark(value === selected)}
            <span class="t-body-medium">${text}</span>
          </button>`
      )
    )}
  </div>`;
