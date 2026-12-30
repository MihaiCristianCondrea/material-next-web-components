/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {LitElement, html, svg} from 'lit';
import {customElement, property} from 'lit/decorators.js';
import {marketingAsset} from './assets.js';
import {componentEntrance} from '../../motion/entrance.js';
import {styles} from './badges-styles.js';

/** Trademark line for pages displaying the Google Play badge. */
export const PLAY_TRADEMARK =
  'Google Play and the Google Play logo are trademarks of Google LLC.';

/**
 * Google's official "Get it on Google Play" badge, unaltered. Size it with
 * `--mnw-play-badge-height`; Google's guidelines allow scaling the artwork
 * whole, never redrawing, recolouring, cropping or animating it. Pages that
 * show it carry PLAY_TRADEMARK alongside their store links.
 *
 * @cssprop --mnw-play-badge-height - Badge height, clear space included. Default `56px`.
 */
@customElement('mnw-play-badge')
@componentEntrance()
export class MaterialNextPlayBadge extends LitElement {
  static override styles = styles;

  /** The app's Google Play listing. */
  @property()
  href = '';

  override render() {
    return html`<a
      class="play"
      href=${this.href}
      target="_blank"
      rel="noopener"
    >
      <img
        src=${marketingAsset('badges/google-play/en.svg')}
        alt="Get it on Google Play"
        width="239"
        height="71"
      />
    </a>`;
  }
}

/** GitHub's mark (Primer Octicons, mark-github, 16 px grid). */
const githubMark = svg`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"></path></svg>`;

/** A link to the app's source repository, with GitHub's mark. */
@customElement('mnw-github-badge')
@componentEntrance()
export class MaterialNextGithubBadge extends LitElement {
  static override styles = styles;

  /** Repository URL. */
  @property()
  href = '';

  /** Link text; with `compact`, the accessible name and tooltip. */
  @property()
  label = 'View source';

  /** Icon only, with the label kept for assistive technology. */
  @property({type: Boolean, reflect: true})
  compact = false;

  override render() {
    return html`<a
      class="github"
      href=${this.href}
      target="_blank"
      rel="noopener"
      title=${this.compact ? this.label : ''}
    >
      ${githubMark}<span class="label">${this.label}</span>
    </a>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-play-badge': MaterialNextPlayBadge;
    'mnw-github-badge': MaterialNextGithubBadge;
  }
}
