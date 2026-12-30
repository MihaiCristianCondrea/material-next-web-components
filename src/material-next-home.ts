/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import '@material/web/button/filled-button.js';
import '@material/web/icon/icon.js';
import './app-showcase.js';
import './code-block.js';
import './docs-table-of-contents.js';
import './docs-vertical-tabs.js';
import './expressive-tab-bar.js';
import {LitElement, html, type PropertyValues} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
import {
  exampleNavigationItems,
  exampleTableOfContentsItems,
} from './docs-navigation.js';
import {entrance} from './motion/entrance.js';
import {slidePage} from './motion/page-transition.js';
import {styles} from './material-next-home-styles.js';

/**
 * Home and examples app shell for material-next-web-components. It switches
 * between a home view and an examples view from `location.hash` (`#home`,
 * `#examples` or an example's anchor), so use one per page.
 *
 * @slot - Optional supporting content displayed below the home content.
 * @csspart action - The "Get started" button, linking to `docs-href`.
 * @cssprop --mnw-home-min-height - Minimum height of the view. Default `100vh`.
 */
@customElement('mnw-home')
export class MaterialNextHome extends LitElement {
  static override styles = styles;

  /** The URL opened by the install call-to-action button. */
  @property({attribute: 'docs-href'})
  docsHref = './install/';

  /** Main hero headline. */
  @property()
  headline = 'Material-Next Web Components';

  @state()
  private activeView: 'home' | 'examples' = 'home';

  @state()
  private activeExampleIndex = 0;

  @state()
  private activeTocIndex = 0;

  private routeChangeController?: AbortController;

  override connectedCallback() {
    super.connectedCallback();
    this.syncRouteFromLocation({scroll: false});

    this.routeChangeController = new AbortController();
    window.addEventListener('hashchange', this.handleRouteChange, {
      signal: this.routeChangeController.signal,
    });
    window.addEventListener('popstate', this.handleRouteChange, {
      signal: this.routeChangeController.signal,
    });
  }

  override disconnectedCallback() {
    this.routeChangeController?.abort();
    this.routeChangeController = undefined;
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues) {
    const before = (changed as Map<string, unknown>).get('activeView');
    const view = this.renderRoot.querySelector<HTMLElement>('.docs-content');
    if (before && view)
      slidePage(view, this.activeView === 'home' ? 'previous' : 'next');
  }

  override render() {
    return html`
      <section class="app-shell">
        <section class="docs-content" tabindex="-1">
          ${
            this.activeView === 'home'
              ? this.renderHomeView()
              : this.renderExamplesView()
          }
        </section>
      </section>
    `;
  }

  private renderHomeView() {
    return html`
      <article class="home-view" id="home">
        <section class="content-grid" aria-label="Home documentation">
          <article class="info-card" ${entrance()}>
            <h2>Introduction</h2>
            <p>
              This package wraps Material Web primitives into product-ready Lit
              components, including navigation, showcase, and code presentation
              views you can drop into an application shell.
            </p>
          </article>

          <article class="info-card notice-card" ${entrance()}>
            <h2>Material Web experimental notice</h2>
            <p>
              Experimental components from Material Web can be used with no
              doubt in this project: wrap them behind the stable
              material-next-web-components API, document the behavior, and keep
              upgrades centralized here.
            </p>
          </article>
        </section>

        <footer class="home-summary" ${entrance()}>
          <h1>${this.headline}</h1>
          <p class="tagline">
            Built-in Lit custom elements and product views powered by Material
            Design.
          </p>
          <md-filled-button part="action" href=${this.docsHref}>
            <md-icon slot="icon">download</md-icon>
            Get started
          </md-filled-button>
        </footer>
        <slot></slot>
      </article>
    `;
  }

  private renderExamplesView() {
    return html`
      <article class="examples-view" id="examples">
        <aside class="example-nav">
          <mnw-docs-vertical-tabs
            .items=${exampleNavigationItems}
            .activeIndex=${this.activeExampleIndex}
            @navigate=${this.handleExampleNavigation}
          ></mnw-docs-vertical-tabs>
        </aside>

        <section class="example-content">
          <section id="examples-overview" class="example-panel" ${entrance()}>
            <h2>Examples</h2>
            <p>
              Browse reusable Material-Next Web Components with separated
              library navigation and page contents.
            </p>
          </section>
          <section id="expressive-tab-bar" class="example-panel" ${entrance()}>
            <h2>Expressive tab bar</h2>
            <p>
              Icons can be placed on the top, bottom, start, or end of each tab.
            </p>
            <mnw-expressive-tab-bar
              icon-position="top"
            ></mnw-expressive-tab-bar>
            <mnw-expressive-tab-bar
              icon-position="bottom"
            ></mnw-expressive-tab-bar>
          </section>

          <section id="app-showcase" class="example-panel" ${entrance()}>
            <h2>App showcase</h2>
            <mnw-app-showcase limit="3"></mnw-app-showcase>
          </section>

          <section id="code-block" class="example-panel" ${entrance()}>
            <h2>Code block</h2>
            <mnw-code-block
              language="html"
              copy
              code='<mnw-expressive-tab-bar icon-position="end"></mnw-expressive-tab-bar>'
            ></mnw-code-block>
          </section>
        </section>

        <aside class="toc-nav">
          <mnw-docs-table-of-contents
            .items=${exampleTableOfContentsItems}
            .activeIndex=${this.activeTocIndex}
            @navigate=${this.handleTocNavigation}
          ></mnw-docs-table-of-contents>
        </aside>
      </article>
    `;
  }

  private handleExampleNavigation(event: CustomEvent) {
    event.preventDefault();
    const item = event.detail.item as {href?: string};
    if (!item.href) {
      return;
    }

    this.navigateToHash(item.href);
  }

  private handleTocNavigation(event: CustomEvent) {
    event.preventDefault();
    const item = event.detail.item as {href?: string};
    if (item.href) {
      this.navigateToHash(item.href);
    }
  }

  private readonly handleRouteChange = () => {
    this.syncRouteFromLocation({scroll: true});
  };

  private navigateToHash(hash: string) {
    const targetHash = hash || '#home';
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }

    this.syncRouteFromLocation({scroll: true});
  }

  private syncRouteFromLocation({scroll}: {scroll: boolean}) {
    const hash = window.location.hash || '#home';
    const exampleIndex = exampleNavigationItems.findIndex(
      (tab) => tab.href === hash
    );

    const tocIndex = exampleTableOfContentsItems.findIndex(
      (item) => item.href === hash
    );

    if (hash === '#examples' || exampleIndex >= 0 || tocIndex >= 0) {
      this.activeView = 'examples';
      this.activeExampleIndex = exampleIndex >= 0 ? exampleIndex : 0;
      this.activeTocIndex = tocIndex >= 0 ? tocIndex : 0;
    } else {
      this.activeView = 'home';
      this.activeExampleIndex = 0;
      this.activeTocIndex = 0;
    }

    if (!scroll) {
      return;
    }

    this.updateComplete.then(() => {
      const target =
        this.getHashTarget(hash) ??
        (this.activeView === 'examples'
          ? this.getHashTarget(
              exampleNavigationItems[this.activeExampleIndex]?.href ?? ''
            )
          : null);

      target?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  private getHashTarget(hash: string) {
    if (!hash.startsWith('#')) {
      return null;
    }

    const id = decodeURIComponent(hash.slice(1));
    const target = this.shadowRoot?.getElementById(id);
    if (target) {
      return target;
    }

    try {
      return this.renderRoot.querySelector(hash);
    } catch {
      return null;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-home': MaterialNextHome;
  }
}
