/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/button/outlined-button.js';
import {html, render} from 'lit';
import {keyed} from 'lit/directives/keyed.js';
import {entrance, slidePage, type PageMove} from '../../motion/index.js';

const ROWS = ['Shopping list', 'Trip to the lake', 'Birthday ideas'];

export default (root: HTMLElement) => {
  const view = root.querySelector<HTMLElement>('.demo-motion__view')!;
  let page = 0;
  const show = (move?: PageMove) => {
    page += 1;
    render(
      keyed(
        page,
        ROWS.map((row) => html`<p ${entrance()}>${row}</p>`)
      ),
      view
    );
    if (move) slidePage(view, move);
  };
  show();
  for (const button of root.querySelectorAll<HTMLElement>('[data-move]'))
    button.addEventListener('click', () =>
      show(button.dataset.move as PageMove)
    );
};
