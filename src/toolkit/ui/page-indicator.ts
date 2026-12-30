/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {LitElement, css, html, type PropertyValues} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import type {PagerController} from '../motion/pager.js';

/** How far the active dot stretches between two pages, as a share of the distance between dots. */
const CAPSULE_STRETCH = 0.7;

const DOT = 8;
const STEP = DOT + 3.2;

/** More pages than this slide past, with the current one near the middle. */
const VISIBLE_DOTS = 7;

/**
 * App Toolkit's `AospPageIndicator`: a dot per page and a capsule that stretches from one to the next as the pager
 * moves. `position` is the pager's page plus the way to the next one, so it can follow a finger.
 *
 * @cssprop --mnw-page-indicator-color - The dots' colour. Default: the primary role.
 */
@customElement('mnw-page-indicator')
export class MaterialNextPageIndicator extends LitElement {
  static override styles = css`
    :host {
      --_color: var(
        --mnw-page-indicator-color,
        var(--md-sys-color-primary, #6750a4)
      );
      position: relative;
      display: block;
      flex: none;
      height: ${DOT}px;
      overflow: hidden;
    }
    i {
      position: absolute;
      inset: 0 auto auto 0;
      width: ${DOT}px;
      height: ${DOT}px;
      border-radius: ${DOT / 2}px;
      background: color-mix(in srgb, var(--_color) 42%, transparent);
    }
    .active {
      background: var(--_color);
    }
  `;

  /** How many pages there are. */
  @property({type: Number}) count = 0;

  /** The page the capsule is on; a fraction is the way to the next one. */
  @property({type: Number}) position = 0;

  /** A pager to follow every frame, instead of setting `position`. */
  @property({attribute: false}) controller?: PagerController;

  private stopWatching?: () => void;

  override connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.watch();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.stopWatching?.();
  }

  private watch() {
    this.stopWatching?.();
    this.stopWatching = this.controller?.watch((position) => {
      this.position = position;
    });
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (changed.has('controller')) this.watch();
    const page = Math.round(this.position) + 1;
    this.role ??= 'img';
    this.ariaLabel = `Page ${page} of ${this.count}`;
  }

  override render() {
    const {count} = this;
    if (count < 2) return html``;
    const visible = Math.min(count, VISIBLE_DOTS);
    const position = Math.min(count - 1, Math.max(0, this.position));
    const width = DOT + STEP * (visible - 1);
    this.style.width = `${width}px`;
    const start = Math.min(
      count - visible,
      Math.max(0, position - (visible - 1) / 2)
    );
    const rtl = getComputedStyle(this).direction === 'rtl';
    const center = (page: number) => {
      const x = DOT / 2 + (page - start) * STEP;
      return rtl ? width - x : x;
    };
    const capsule =
      DOT +
      STEP *
        CAPSULE_STRETCH *
        Math.sin(Math.PI * (position - Math.floor(position)));
    return html`${Array.from(
        {length: count},
        (_, i) =>
          html`<i
            style=${`transform:translateX(${(center(i) - DOT / 2).toFixed(2)}px)`}
          ></i>`
      )}<i
        class="active"
        style=${`width:${capsule.toFixed(2)}px;transform:translateX(${(center(position) - capsule / 2).toFixed(2)}px)`}
      ></i>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-page-indicator': MaterialNextPageIndicator;
  }
}
