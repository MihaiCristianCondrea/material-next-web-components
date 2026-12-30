/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/fab/fab.js';
import {html, nothing} from 'lit';
import {logoOf} from '../../marketing/android/preview-app.js';
import {entrance} from '../../motion/entrance.js';
import {setter} from '../domain/state.js';
import type {Toolkit} from '../domain/toolkit.js';
import {groupedList, symbol} from '../ui/parts.js';
import {linkPref, settingsList} from '../ui/preferences.js';
import {screenState, type ScreenPhase} from '../ui/states.js';
import {toolkitPage} from './page.js';

/** How many questions show before "Show more". */
const FIRST_QUESTIONS = 3;

export const helpScreen = (toolkit: Toolkit) => {
  const {help: words, common, privacy, about} = toolkit.strings;
  const {questions, links} = toolkit;
  return toolkitPage(toolkit, {
    id: 'help',
    title: words.title,
    description: 'Popular questions, support, and three ways to give feedback.',
    entry: 'help',
    defaults: {phase: 'ready', openQuestion: null, allQuestions: false},
    controls: [
      {
        type: 'presets',
        label: 'States',
        reset: true,
        options: [
          ['Questions', {phase: 'ready'}],
          ['An answer', {openQuestion: 0}],
          ['Every question', {allQuestions: true}],
          ['Loading', {phase: 'loading'}],
          ['Feedback', {dialog: 'feedback'}],
          ['Menu', {overflowOpen: true}],
          ['Version info', {dialog: 'version'}],
        ],
      },
    ],
    render(state) {
      const all = Boolean(state.allQuestions);
      const shown = all ? questions : questions.slice(0, FIRST_QUESTIONS);
      const close = setter(state, {dialog: null});
      const app = toolkit.app();
      const logo = logoOf(app);
      const question = (
        [title, answer]: readonly [string, string],
        i: number
      ) => {
        const open = state.openQuestion === i;
        return html`<button
          type="button"
          class="mnw-question"
          aria-expanded=${open ? 'true' : 'false'}
          @click=${setter(state, {openQuestion: open ? null : i})}
        >
          <md-ripple></md-ripple>
          <span class="mnw-question__head">
            <span class="mnw-badge">${symbol('question_answer')}</span>
            <span class="t-title-medium">${title}</span>
            ${symbol('expand_more', {cls: 'mnw-question__arrow'})}
          </span>
          <span class="mnw-question__answer t-body-medium" .inert=${!open}
            ><span>${answer}</span></span
          >
        </button>`;
      };
      const content = () =>
        settingsList(
          [
            questions.length
              ? html`<section class="mnw-help">
                  <h2 class="t-body-large" ${entrance()}>${words.popular}</h2>
                  ${groupedList(
                    shown.map(
                      (item, i) =>
                        html`<div ${entrance()}>${question(item, i)}</div>`
                    ),
                    {corner: 32}
                  )}
                  ${
                    questions.length > shown.length
                      ? html`<button
                          type="button"
                          class="mnw-card-button mnw-help__more t-title-medium"
                          @click=${setter(state, {allQuestions: true})}
                          ${entrance()}
                        >
                          <md-ripple></md-ripple
                          >${words.showMore}${symbol('expand_more')}
                        </button>`
                      : nothing
                  }
                </section>`
              : nothing,
            html`<section class="mnw-help">
              <h2 class="t-body-large" ${entrance()}>${words.more}</h2>
              <button
                type="button"
                class="mnw-card-button mnw-contact"
                title="Not part of this preview"
                ${entrance()}
              >
                <md-ripple></md-ripple>
                <span class="mnw-badge mnw-badge--cookie"
                  >${symbol('support')}</span
                >
                <span class="mnw-pref__copy">
                  <span class="t-title-medium w-semibold"
                    >${words.contact}</span
                  >
                  <span class="t-body-medium">${words.contactSummary}</span>
                </span>
              </button>
            </section>`,
          ],
          {fab: true}
        );
      return {
        content: screenState(state.phase as ScreenPhase, {
          content,
          loading: common.loading,
        }),
        fab: html`<md-fab
          variant="primary"
          label=${words.feedback}
          @click=${setter(state, {dialog: 'feedback'})}
          ><md-icon slot="icon">rate_review</md-icon></md-fab
        >`,
        menu: [
          {
            id: 'store',
            label: words.store,
            icon: 'shop',
            href: links.store,
          },
          {
            id: 'version',
            label: words.versionInfo,
            icon: 'info',
            onSelect: setter(state, {dialog: 'version', overflowOpen: false}),
          },
          {
            id: 'beta',
            label: words.beta,
            icon: 'science',
            href: links.beta,
          },
          {
            id: 'terms',
            label: privacy.terms,
            icon: 'description',
            href: links.terms,
          },
          {
            id: 'privacy',
            label: privacy.policy,
            icon: 'privacy_tip',
            href: links.privacy,
          },
          {id: 'licenses', label: about.licenses, icon: 'balance'},
        ],
        overlay:
          state.dialog === 'version'
            ? {
                presentation: 'dialog',
                label: words.versionInfo,
                onDismiss: close,
                content: html`<div class="mnw-version">
                  ${logo ? html`<img src=${logo} alt="" />` : nothing}
                  <div>
                    <h2 class="t-title-large">${app.config.name}</h2>
                    <p class="t-body-medium">
                      ${words.version.replace('{version}', toolkit.version)}
                    </p>
                    <p class="t-body-medium">${words.copyright}</p>
                  </div>
                </div>`,
              }
            : state.dialog === 'feedback'
              ? {
                  presentation: 'sheet',
                  label: words.feedbackTitle,
                  handle: true,
                  onDismiss: close,
                  content: html`<div class="mnw-sheet">
                    <h2 class="t-title-large w-semibold">
                      ${words.feedbackTitle}
                    </h2>
                    ${groupedList([
                      linkPref({
                        title: words.request,
                        summary: words.requestSummary,
                        href: links.request,
                      }),
                      linkPref({
                        title: words.review,
                        summary: words.reviewSummary,
                        href: links.store,
                        previewOnly: !links.store,
                      }),
                    ])}
                  </div>`,
                }
              : null,
      };
    },
  });
};
