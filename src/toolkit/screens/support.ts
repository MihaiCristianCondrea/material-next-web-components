/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {html} from 'lit';
import {setter} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import {entrance} from '../../motion/entrance.js';
import {generalButton} from '../ui/parts.js';
import {settingsList} from '../ui/preferences.js';
import {toolkitPage} from './page.js';

export const supportScreen = (toolkit: Toolkit) => {
  const {support: words} = toolkit.strings;
  return toolkitPage(toolkit, {
    id: 'support',
    title: words.title,
    description: 'Donations, or watching an ad.',
    entry: 'support',
    render(state) {
      const title = (text: string) =>
        html`<h2 class="mnw-theme-title t-title-large" ${entrance()}>
          ${text}
        </h2>`;
      return {
        snackbar: state.thanked
          ? {message: words.thanks, onDismiss: setter(state, {thanked: false})}
          : null,
        content: settingsList([
          title(words.paid),
          html`<section class="mnw-donations" ${entrance()}>
            <p class="t-body-large">${words.donations}</p>
            <div>
              ${toolkit.donations.map((price) =>
                generalButton(price, {
                  icon: 'paid',
                  style: 'tonal',
                  block: true,
                  onClick: setter(state, {thanked: true}),
                })
              )}
            </div>
          </section>`,
          title(words.nonPaid),
          html`<div ${entrance()} title="Not part of this preview">
            ${generalButton(words.webAd, {icon: 'paid', style: 'tonal', block: true})}
          </div>`,
        ]),
      };
    },
  });
};
