/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * App Toolkit's shared Compose components on the web (`library/core/ui`, `library/core/designsystem`), as Lit
 * templates in light DOM. A press, a switch or a selection moves on the same springs as in the app.
 */

import '@material/web/button/filled-button.js';
import '@material/web/button/filled-tonal-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/button/text-button.js';
import '@material/web/elevation/elevation.js';
import '@material/web/focus/md-focus-ring.js';
import '@material/web/icon/icon.js';
import '@material/web/ripple/ripple.js';
import {html, nothing} from 'lit';
import {
  iconOf,
  type PreviewIconInput,
} from '../../marketing/android/preview-app.js';
import {parseColor} from '../../marketing/domain/appearance.js';
import './install-styles.js';

/** A Material Symbol, or paths of its own. `size` is in dp; `rounded` takes it from Material Symbols Rounded. */
export const symbol = (
  icon: PreviewIconInput,
  {
    size = 24,
    fill = false,
    rounded = false,
    color,
    cls = '',
  }: {
    size?: number;
    fill?: boolean;
    rounded?: boolean;
    color?: string;
    cls?: string;
  } = {}
) => {
  const own = iconOf(icon);
  const tint = color ?? own.color;
  const path = fill ? (own.paths?.on ?? own.paths?.off) : own.paths?.off;
  return html`<md-icon
    class="mnw-symbol ${rounded || own.rounded ? 'mnw-symbol--rounded' : ''} ${fill ? 'mnw-symbol--fill' : ''} ${cls}"
    style=${`--md-icon-size:${size}px;${tint ? `color:${tint};` : ''}`}
    aria-hidden="true"
    >${path ? html`<svg viewBox="0 -960 960 960"><path d=${path} /></svg>` : own.name}</md-icon
  >`;
};

/** `GeneralButtonStyle`. */
export type ButtonStyle = 'filled' | 'tonal' | 'outlined' | 'text';

export interface GeneralButtonOptions {
  /** A Material Symbol before the label. */
  icon?: string;
  rounded?: boolean;
  fill?: boolean;
  /** The icon points along the reading direction and turns with it. */
  mirrored?: boolean;
  /** Draws the icon after the label (`ButtonIconPosition.End`). */
  trailing?: boolean;
  style?: ButtonStyle;
  /** `small` is 40 dp tall, `medium` 56 dp (`ButtonMeasurements`). */
  size?: 'small' | 'medium';
  /** As wide as its container. */
  block?: boolean;
  disabled?: boolean;
  label?: string;
  /** Opens a page in a new tab instead of reporting a click. */
  href?: string;
  cls?: string;
  onClick?: () => void;
}

/** `GeneralButton`: a Material button with the label's optional icon, at rest in its full shape. */
export const generalButton = (
  text: unknown,
  {
    icon,
    rounded = false,
    fill = false,
    mirrored = false,
    trailing = false,
    style = 'filled',
    size = 'small',
    block = false,
    disabled = false,
    label,
    href,
    cls = '',
    onClick,
  }: GeneralButtonOptions = {}
) => {
  const inner = html`${
    icon
      ? html`<md-icon
          slot="icon"
          class="mnw-symbol ${rounded ? 'mnw-symbol--rounded' : ''} ${fill ? 'mnw-symbol--fill' : ''} ${mirrored ? 'mnw-symbol--mirrored' : ''}"
          >${icon}</md-icon
        >`
      : nothing
  }${text}`;
  const classes = `mnw-button mnw-button--${size} ${block ? 'mnw-button--block' : ''} ${cls}`;
  const click = () => {
    if (!disabled) onClick?.();
  };
  const link = href ?? '';
  const target = href ? ('_blank' as const) : ('' as const);
  switch (style) {
    case 'tonal':
      return html`<md-filled-tonal-button
        class=${classes}
        .href=${link}
        .target=${target}
        .disabled=${disabled}
        .hasIcon=${Boolean(icon)}
        .trailingIcon=${trailing}
        aria-label=${label ?? nothing}
        @click=${click}
        >${inner}</md-filled-tonal-button
      >`;
    case 'outlined':
      return html`<md-outlined-button
        class=${classes}
        .href=${link}
        .target=${target}
        .disabled=${disabled}
        .hasIcon=${Boolean(icon)}
        .trailingIcon=${trailing}
        aria-label=${label ?? nothing}
        @click=${click}
        >${inner}</md-outlined-button
      >`;
    case 'text':
      return html`<md-text-button
        class=${classes}
        .href=${link}
        .target=${target}
        .disabled=${disabled}
        .hasIcon=${Boolean(icon)}
        .trailingIcon=${trailing}
        aria-label=${label ?? nothing}
        @click=${click}
        >${inner}</md-text-button
      >`;
    default:
      return html`<md-filled-button
        class=${classes}
        .href=${link}
        .target=${target}
        .disabled=${disabled}
        .hasIcon=${Boolean(icon)}
        .trailingIcon=${trailing}
        aria-label=${label ?? nothing}
        @click=${click}
        >${inner}</md-filled-button
      >`;
  }
};

/**
 * `CustomSwitch`: a Material 3 switch whose thumb carries an icon. The two icons trade places vertically: checking
 * brings the check up from below, unchecking brings the other down from above.
 *
 * Without `onToggle` it only draws the state, for a row that is itself the switch. With it, it is a control of its
 * own and needs a `label`.
 */
export const customSwitch = ({
  checked,
  disabled = false,
  checkIcon = 'check',
  uncheckIcon = 'close',
  label,
  onToggle,
}: {
  checked: boolean;
  disabled?: boolean;
  checkIcon?: string;
  uncheckIcon?: string;
  label?: string;
  onToggle?: (checked: boolean) => void;
}) => {
  const parts = html`<span class="mnw-switch__track" aria-hidden="true">
    <span class="mnw-switch__thumb">
      <span class="mnw-switch__icon mnw-switch__icon--on"
        >${symbol(checkIcon, {size: 16, fill: true})}</span
      >
      <span class="mnw-switch__icon mnw-switch__icon--off"
        >${symbol(uncheckIcon, {size: 16, fill: true})}</span
      >
    </span>
  </span>`;
  return onToggle
    ? html`<button
        type="button"
        class="mnw-switch mnw-switch--control"
        role="switch"
        aria-checked=${checked ? 'true' : 'false'}
        aria-label=${label ?? nothing}
        ?data-checked=${checked}
        ?disabled=${disabled}
        @click=${(e: Event) => {
          e.stopPropagation();
          onToggle(!checked);
        }}
      >
        ${parts}
      </button>`
    : html`<span
        class="mnw-switch"
        ?data-checked=${checked}
        ?data-disabled=${disabled}
        >${parts}</span
      >`;
};

/** A radio button's mark, for a row that is itself the radio. */
export const radioMark = (selected: boolean) =>
  html`<span
    class="mnw-radio"
    ?data-selected=${selected}
    aria-hidden="true"
  ></span>`;

/** A checkbox's mark, for a row that is itself the checkbox. */
export const checkboxMark = (checked: boolean) =>
  html`<span class="mnw-checkbox" ?data-checked=${checked} aria-hidden="true">
    <svg viewBox="0 0 18 18">
      <path d="M4.2 9.3l3.1 3.1 6.5-6.6" pathLength="1"></path>
    </svg>
  </span>`;

/** The arrow keys of a radio group: they move to the next choice and pick it, round the ends. */
export const radioKeys = (event: KeyboardEvent) => {
  const group = event.currentTarget as HTMLElement;
  const rtl = getComputedStyle(group).direction === 'rtl';
  const step = {
    ArrowDown: 1,
    ArrowUp: -1,
    ArrowRight: rtl ? -1 : 1,
    ArrowLeft: rtl ? 1 : -1,
  }[event.key];
  const radios = [
    ...group.querySelectorAll<HTMLButtonElement>('[role=radio]:not(:disabled)'),
  ];
  const at = radios.indexOf(event.target as HTMLButtonElement);
  if (!step || at < 0) return;
  event.preventDefault();
  const next = radios[(at + step + radios.length) % radios.length];
  next.focus();
  next.click();
};

/** A choice of a few values: `[value, label]`. */
export type Choice<T> = readonly [value: T, label: string];

/** `SegmentedButtons`: outlined segments, the chosen one filled, with a check that scales in. */
export const segmentedButtons = <T>({
  options,
  selected,
  label,
  onSelect,
}: {
  options: ReadonlyArray<Choice<T>>;
  selected: T;
  label: string;
  onSelect?: (value: T) => void;
}) =>
  html`<div
    class="mnw-segmented"
    role="radiogroup"
    aria-label=${label}
    @keydown=${radioKeys}
  >
    ${options.map(
      ([value, text]) =>
        html`<button
          type="button"
          class="mnw-segmented__item t-label-large"
          role="radio"
          aria-checked=${value === selected ? 'true' : 'false'}
          @click=${() => onSelect?.(value)}
        >
          <md-ripple></md-ripple>
          ${value === selected ? symbol('check', {size: 18}) : nothing}
          <span>${text}</span>
        </button>`
    )}
  </div>`;

const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** `toSelectionBadgeColor()`: the primary darkened or lightened, whichever stands out more against it. */
const badgeColor = (primary: string) => {
  const rgb = parseColor(primary);
  const mix = (to: number, amount: number) =>
    rgb.map((c) => Math.round(c + (to - c) * amount));
  const contrast = (other: number[]) => {
    const [hi, lo] = [luminance(rgb), luminance(other)].sort((a, b) => b - a);
    return (hi + 0.05) / (lo + 0.05);
  };
  const [deep, pale] = [mix(0, 0.72), mix(255, 0.8)];
  return `rgb(${(contrast(deep) >= contrast(pale) ? deep : pale).join(' ')})`;
};

/** `WallpaperColorOptionCard`: a palette as a tile, its primary over its secondary and tertiary. */
export const paletteSwatch = ({
  colors: [primary, secondary, tertiary],
  selected,
  seasonal = false,
  label,
  onClick,
}: {
  colors: string[];
  selected: boolean;
  /** Marks a holiday's palette. */
  seasonal?: boolean;
  label: string;
  onClick?: () => void;
}) =>
  html`<button
    type="button"
    class="mnw-swatch"
    role="radio"
    aria-checked=${selected ? 'true' : 'false'}
    aria-label=${label}
    style=${`--_p:${primary};--_s:${secondary};--_t:${tertiary};--_badge:${badgeColor(primary)}`}
    @click=${onClick}
  >
    <md-ripple></md-ripple>
    ${seasonal ? html`<span class="mnw-swatch__season">${symbol('ac_unit', {size: 12})}</span>` : nothing}
    <span class="mnw-swatch__circle" aria-hidden="true"
      ><span class="mnw-swatch__badge"
        >${symbol('check', {size: 18})}</span
      ></span
    >
  </button>`;

/** `ThemeChoicePreviewCard`: a tiny phone in one mode, under the mode's icon, over its name. */
export const themeCard = ({
  mode,
  title,
  description,
  icon,
  selected,
  onClick,
}: {
  mode: 'light' | 'dark' | 'system';
  title: string;
  description?: string;
  icon: string;
  selected: boolean;
  onClick?: () => void;
}) =>
  html`<div class="mnw-theme-card" ?data-selected=${selected}>
    <button
      type="button"
      class="mnw-theme-card__surface"
      role="radio"
      aria-checked=${selected ? 'true' : 'false'}
      aria-label=${title}
      @click=${onClick}
    >
      <md-elevation></md-elevation><md-ripple></md-ripple>
      <span class="mnw-theme-card__icon">${symbol(icon, {fill: true})}</span>
      <span class="mnw-mini-ui" data-mode=${mode} aria-hidden="true">
        <span class="mnw-mini-ui__screen">
          <span class="mnw-mini-ui__pill"><i></i><i></i></span>
          ${[0, 1, 2].map(
            (row) =>
              html`<span class="mnw-mini-ui__row"
                ><b></b
                ><span><i></i><i></i></span
                >${row === 2 ? html`<em></em>` : nothing}</span
              >`
          )}
        </span>
      </span>
    </button>
    <span class="mnw-theme-card__title t-title-medium">${title}</span>
    ${description ? html`<span class="mnw-theme-card__text t-body-small">${description}</span>` : nothing}
  </div>`;

/** `HorizontalWavyDivider`. */
export const wavyDivider = () =>
  html`<div class="mnw-wavy-divider" role="separator"></div>`;

/** `groupedCorners()`: rows 2 dp apart with small inner corners and large outer ones. Falsy rows are left out. */
export const groupedList = (
  rows: unknown[],
  {corner = 20, color}: {corner?: number; color?: string} = {}
) =>
  html`<div
    class="mnw-group"
    style=${`--_corner:${corner}px;${color ? `--_row:${color};` : ''}`}
  >
    ${rows.filter(Boolean).map((row) => html`<div class="mnw-group__row">${row}</div>`)}
  </div>`;
