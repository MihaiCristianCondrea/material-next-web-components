/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {assert} from '@open-wc/testing';
import {html, render} from 'lit';
import {
  ScreenHost,
  createScreenRegistry,
  definePreviewApp,
  presetPatch,
  previewScreen,
  type MarketingScreen,
  type MaterialNextAndroidScreen,
  type PreviewApp,
  type PreviewScreenState,
} from '../marketing/index.js';
import {
  DEFAULT_SETTINGS,
  PagerController,
  TOOLKIT_SCREENS,
  alertDialog,
  appearanceOf,
  choicePref,
  customSwitch,
  defineToolkit,
  entrance,
  groupedList,
  messageState,
  parseChangelog,
  prefSection,
  screenState,
  settingsOf,
  spring,
  springCurve,
  stepSpring,
  toggled,
  toolkitStrings,
} from '../toolkit/index.js';
import {delaysOf, entered} from './entrances.js';
import {until} from './until.js';

const CHANGELOG = `# Changelog

---

# Unreleased

### Added

- Not out yet.

---

# December 24, 2026

**Version:** \`2.0.0\`

### Added

- **Bold** things and \`code\`.
- Another.

### Fixed

- A bug.

# December 1, 2026

**Version:** \`1.0.0\`

- First release.
`;

const PALETTES = {
  defaultPalette: 'green',
  wallpaperPalette: 'android',
  shipped: ['green', 'blue', 'christmas', 'halloween'],
};

const TOOLKIT = defineToolkit({
  app: () => APP,
  fullName: 'Sample for Android',
  version: '2.0.0',
  versionCode: 200,
  palettes: PALETTES,
  changelog: CHANGELOG,
  questions: [1, 2, 3, 4].map((n) => [`Question ${n}`, `Answer ${n}`] as const),
  settings: [
    {
      rows: [
        {
          key: 'cleaning',
          title: 'Cleaning',
          summary: 'What it removes',
          screen: 'home',
        },
      ],
    },
  ],
  preferenceStyles: {
    cleaning: {
      icon: 'cleaning_services',
      useIconContainer: true,
      iconColor: '#0b5723',
    },
  },
  settingsSearch: [
    {
      title: 'Reminders',
      section: 'Cleaning',
      summary: 'Every evening',
      screen: 'home',
    },
  ],
  onboarding: [
    {name: 'Welcome', icon: 'home', title: 'Welcome', text: 'Hello.'},
    'style',
    'diagnostics',
    'ready',
  ],
  permissions: [
    {title: 'Normal', rows: ['INTERNET', 'WAKE_LOCK']},
    {title: 'Special', rows: [['Camera', 'Takes photos']]},
  ],
  strings: {help: {title: 'Help center'}},
});

const APP: PreviewApp = definePreviewApp({
  name: 'Sample',
  tabs: [
    {id: 'home', label: 'Home', icon: 'home'},
    {id: 'tools', label: 'Tools', icon: 'grid_view'},
  ],
  drawer: {footer: TOOLKIT.footer},
  overflow: TOOLKIT.overflow,
  overlays: TOOLKIT.overlays,
});

const tab = (id: string): MarketingScreen => ({
  id,
  title: id,
  description: '',
  defaults: {},
  render: (s) =>
    previewScreen(APP, s as PreviewScreenState, {
      tab: id,
      content: html`<p>${id}</p>`,
    }),
});
const REGISTRY = createScreenRegistry([
  tab('home'),
  tab('tools'),
  ...TOOLKIT.screens,
]);

suite('toolkit domain', () => {
  test('a changelog is read by release, without what is not released', () => {
    const releases = parseChangelog(CHANGELOG);
    assert.deepEqual(
      releases.map(({title, version}) => [title, version]),
      [
        ['December 24, 2026', '2.0.0'],
        ['December 1, 2026', '1.0.0'],
      ]
    );
    assert.deepEqual(
      releases[0].sections.map(({title, items}) => [title, items.length]),
      [
        ['Added', 2],
        ['Fixed', 1],
      ]
    );
    assert.deepEqual(releases[1].sections, [
      {title: '', items: ['First release.']},
    ]);
    assert.deepEqual(parseChangelog('# Changelog\r\n\r\nNothing.'), []);
  });

  test('strings are replaced one by one', () => {
    const strings = toolkitStrings({settings: {display: 'Look'}});
    assert.equal(strings.settings.display, 'Look');
    assert.equal(strings.settings.about, 'About');
    assert.equal(toolkitStrings().settings.display, 'Display');
  });

  test('settings keep their defaults until they change', () => {
    assert.deepEqual(settingsOf({}), DEFAULT_SETTINGS);
    const state = {session: {settings: {amoled: true}}};
    assert.isTrue(settingsOf(state).amoled);
    assert.isTrue(settingsOf(state).dynamicColors);
  });

  test('the settings decide the preview’s look, and nothing else does', () => {
    assert.deepEqual(appearanceOf({}, PALETTES), {});
    assert.deepEqual(
      appearanceOf({themeMode: 'dark', amoled: true}, PALETTES),
      {
        mode: 'dark',
        amoled: true,
      }
    );
    assert.deepEqual(appearanceOf({dynamicColors: false}, PALETTES), {
      palette: 'green',
    });
    assert.deepEqual(
      appearanceOf({dynamicColors: false, palette: 'blue'}, PALETTES),
      {palette: 'blue'}
    );
    assert.deepEqual(appearanceOf({wallpaperVariant: 3}, PALETTES), {
      palette: 'android',
      variant: 3,
    });
  });

  test('toggled adds and removes', () => {
    assert.deepEqual(toggled([1, 2], 2), [1]);
    assert.deepEqual(toggled([1], 2), [1, 2]);
  });

  test('a preset that shows a whole state clears the others, not the other controls', () => {
    const screen = {
      defaults: {phase: 'ready', count: 3},
      controls: [
        {
          type: 'presets' as const,
          label: 'States',
          reset: true,
          options: [
            ['Loading', {phase: 'loading'}],
            ['Sheet', {sheet: true}],
          ] as Array<[string, Record<string, unknown>]>,
        },
        {key: 'count', label: 'Count', min: 0, max: 9},
      ],
    };
    const patch = presetPatch(screen, screen.controls[0], {phase: 'loading'});
    assert.equal(patch.phase, 'loading');
    assert.isUndefined(patch.sheet);
    assert.isTrue('sheet' in patch);
    assert.isNull(patch.appOverlay);
    assert.isFalse('count' in patch);
  });
});

suite('toolkit motion', () => {
  test('a spring settles on its target, and its curve runs from 0 to 1', () => {
    let state = {value: 0, velocity: 0};
    for (let i = 0; i < 120; i++)
      state = stepSpring(spring('mediumLow'), state, 1, 1 / 60);
    assert.closeTo(state.value, 1, 0.001);
    const {easing, duration} = springCurve(spring('mediumLow'));
    assert.match(easing, /^linear\(0, .*, 1\)$/);
    assert.isAbove(duration, 100);
    assert.notEqual(
      getComputedStyle(document.documentElement).getPropertyValue(
        '--mnw-spring-default-spatial-ms'
      ),
      ''
    );
  });

  test('the pager turns one page at a fling, and settles on the nearest otherwise', async () => {
    const pager = new PagerController(4);
    const pages: number[] = [];
    pager.onPage = (page) => pages.push(page);
    pager.beginDrag();
    pager.dragTo(0.3);
    pager.release(0.1, {from: 0, fling: false});
    await until(() => pager.position === 0, 'back to the first page');
    pager.beginDrag();
    pager.dragTo(0.3);
    pager.release(8, {from: 0, fling: true});
    await until(() => pager.position === 1, 'a fling turns one page');
    assert.deepEqual(pages, [1]);
    pager.sync(3);
    assert.equal(pager.position, 3, 'a far page is jumped to');
    assert.isTrue(pager.visited.has(3));
    assert.isFalse(pager.visited.has(2));
  });

  test('entrance counts per screen, and a still screen has none', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    const screen = (interactive: boolean) =>
      html`<mnw-android-screen
        style="display:inline-block;width:100px;height:200px"
        .app=${APP}
        ?interactive=${interactive}
      >
        <p ${entrance()}>One</p>
        <p ${entrance()}>Two</p>
      </mnw-android-screen>`;
    render([screen(true), screen(true), screen(false)], root);
    const paragraphs = [...root.querySelectorAll('p')];
    await until(() => paragraphs.slice(0, 4).every(entered));
    assert.deepEqual(
      paragraphs.map((p) => delaysOf(p)[0]),
      [0, 50, 0, 50, undefined, undefined]
    );
    root.remove();
  });
});

suite('toolkit parts', () => {
  let root: HTMLElement;
  setup(() => {
    root = document.createElement('div');
    document.body.append(root);
  });
  teardown(() => root.remove());

  test('the app’s own styles win over the module’s', async () => {
    const style = document.createElement('style');
    style.textContent = '.mnw-group{gap:7px}';
    document.head.append(style);
    render(groupedList([html`a`, null, html`b`]), root);
    const group = root.querySelector('.mnw-group')!;
    assert.equal(getComputedStyle(group).gap, '7px');
    assert.lengthOf(group.children, 2, 'falsy rows are left out');
    style.remove();
    assert.equal(getComputedStyle(group).gap, '2px');
  });

  test('a switch is a control only when it can be toggled', () => {
    let on: boolean | undefined;
    render(
      customSwitch({checked: false, label: 'Wi-Fi', onToggle: (v) => (on = v)}),
      root
    );
    const control = root.querySelector('button')!;
    assert.equal(control.getAttribute('role'), 'switch');
    assert.equal(control.getAttribute('aria-checked'), 'false');
    control.click();
    assert.isTrue(on);
    render(customSwitch({checked: true}), root);
    assert.isNull(root.querySelector('button'));
  });

  test('a choice names itself and its buttons', () => {
    let picked = '';
    render(
      prefSection('How often', [
        false,
        choicePref({
          title: 'Repeat',
          options: [
            ['w', 'W', 'Weekly'],
            ['m', 'M', 'Monthly'],
          ],
          selected: 'w',
          onSelect: (v) => (picked = v),
        }),
      ]),
      root
    );
    assert.lengthOf(root.querySelectorAll('.mnw-group__row'), 1);
    const [weekly, monthly] = root.querySelectorAll('[role=radio]');
    assert.equal(weekly.getAttribute('aria-checked'), 'true');
    assert.equal(monthly.getAttribute('aria-label'), 'Monthly');
    (monthly as HTMLElement).click();
    assert.equal(picked, 'm');
  });

  test('a screen draws its phase', () => {
    const draw = (phase: 'ready' | 'loading' | 'error') =>
      render(
        screenState(phase, {
          content: () => html`<i>content</i>`,
          error: {text: 'No connection'},
        }),
        root
      );
    draw('ready');
    assert.isNotNull(root.querySelector('i'));
    draw('loading');
    assert.include(root.textContent!, 'Loading');
    draw('error');
    assert.include(root.textContent!, 'No connection');
    assert.include(root.textContent!, 'Try again');
    render(messageState({text: 'Nothing here'}), root);
    assert.isNull(root.querySelector('.mnw-button'));
  });

  test('a dialog has the buttons it is given', () => {
    const dialog = alertDialog({title: 'Delete?', confirm: 'Delete'});
    assert.equal(dialog.presentation, 'dialog');
    assert.equal(dialog.label, 'Delete?');
    render(dialog.content, root);
    assert.lengthOf(root.querySelectorAll('.mnw-button'), 1);
  });
});

suite('defineToolkit', () => {
  let root: HTMLElement;
  let host: ScreenHost;
  const open = (id: string, state = {}) => {
    host = new ScreenHost(root, {registry: REGISTRY, id, state});
  };
  const screen = () =>
    root.querySelector<MaterialNextAndroidScreen>('mnw-android-screen')!;
  const shadow = (selector: string) =>
    screen().shadowRoot!.querySelector<HTMLElement>(selector);
  const row = (title: string) =>
    [
      ...root.querySelectorAll<HTMLElement>(
        '.mnw-pref:not(.mnw-pref--split), .mnw-pref__link, .mnw-switch-card, .mnw-button, .mnw-question'
      ),
    ].find((el) => el.textContent!.includes(title))!;
  const click = async (title: string) => {
    row(title).click();
    await screen().updateComplete;
  };

  setup(() => {
    root = document.createElement('div');
    document.body.append(root);
  });
  teardown(() => {
    host.destroy();
    root.remove();
  });

  test('it makes every page, each with a way to it from the shell', () => {
    open('settings');
    assert.deepEqual(
      TOOLKIT.screens.map(({id}) => id),
      [...TOOLKIT_SCREENS]
    );
    assert.deepEqual(
      TOOLKIT.footer.map(({id, screen, overlay}) => [id, screen ?? overlay]),
      [
        ['settings', 'settings'],
        ['help', 'help'],
        ['updates', 'updates'],
        ['share', undefined],
      ]
    );
    const small = defineToolkit({
      app: () => APP,
      version: '1',
      palettes: PALETTES,
      onboarding: false,
      omit: ['support'],
    });
    assert.notInclude(
      small.screens.map(({id}) => id),
      'onboarding'
    );
    assert.notInclude(
      small.screens.map(({id}) => id),
      'support'
    );
    assert.notInclude(
      small.footer.map(({id}) => id),
      'updates'
    );
    assert.throws(() =>
      defineToolkit({app: () => APP, version: '', palettes: PALETTES})
    );
  });

  for (const id of TOOLKIT_SCREENS)
    test(`${id} draws in every state its panel offers`, async () => {
      open(id);
      const states = [
        {},
        ...(host.screen!.controls ?? []).flatMap((control) =>
          control.type === 'presets' ? control.options.map(([, p]) => p) : []
        ),
      ];
      for (const patch of states) {
        host.set(patch);
        await screen().updateComplete;
        assert.isAbove(
          screen().textContent!.trim().length,
          20,
          JSON.stringify(patch)
        );
      }
    });

  test('pages open from one another, and Back returns as it was left', async () => {
    open('settings');
    await click('Display');
    assert.equal(host.screen!.id, 'settings-display');
    await click('Dark theme');
    assert.equal(host.screen!.id, 'settings-theme');
    host.back();
    host.back('home');
    assert.equal(host.screen!.id, 'settings');
    host.back('home');
    assert.equal(host.screen!.id, 'home', 'the parent, when nothing opened it');
  });

  test('a theme choice recolours the preview and stays on the next screens', async () => {
    open('settings-display');
    const toggle = root.querySelector<HTMLElement>('.mnw-switch--control')!;
    toggle.click();
    await screen().updateComplete;
    const mount = root.querySelector<HTMLElement>('.mnw-mount') ?? root;
    assert.equal(mount.dataset.theme, 'dark');
    assert.include(row('Dark theme').textContent!, 'never turn on');
    await click('Dynamic colors');
    assert.equal(mount.dataset.palette, 'green');
    host.go('home');
    assert.equal(mount.dataset.theme, 'dark');
    assert.equal(mount.dataset.palette, 'green');
  });

  test('permissions keep the app’s groups, with App Toolkit’s words for those it knows', () => {
    open('settings-permissions');
    const [normal, special] = root.querySelectorAll('.mnw-pref-section');
    assert.include(normal.textContent!, 'Keep device awake [WAKE_LOCK]');
    assert.include(special.textContent!, 'Takes photos');
  });

  test('a permission opens the page that explains it, and one without a page is only text', () => {
    open('settings-permissions');
    const page = (title: string) =>
      row(title).closest<HTMLAnchorElement>('a')?.href;
    assert.equal(
      page('[WAKE_LOCK]'),
      'https://developer.android.com/reference/android/Manifest.permission#WAKE_LOCK'
    );
    assert.isUndefined(page('Takes photos'));
  });

  test('About names the app, its versions and the device in one report', () => {
    open('settings-about');
    const texts = [...root.querySelectorAll('.mnw-pref__copy')].map((copy) =>
      [...copy.children].map((line) => line.textContent)
    );
    assert.deepEqual(texts.slice(0, 3), [
      ['Sample for Android', 'Copyright ©2020-2026, Mihai-Cristian Condrea'],
      ['Application build version', '2.0.0 (200)'],
      ['App Toolkit version', '3.0.0'],
    ]);
    assert.equal(texts[3][0], 'Google Play services version');
    assert.equal(texts[4][0], 'Open source licenses');
    assert.deepEqual(texts[5], [
      'Device info',
      'App build: Release\nManufacturer Google\nDevice model Pixel 10 Pro\nAndroid version 17\nAPI level 37\nArch arm64-v8a',
    ]);
    assert.lengthOf(texts, 6);
  });

  test('an app can come after its toolkit', () => {
    assert.doesNotThrow(() =>
      defineToolkit({
        app: () => {
          throw new Error('The app is not there yet');
        },
        version: '1.0.0',
        palettes: PALETTES,
        changelog: CHANGELOG,
      })
    );
  });

  test('five taps on the version unlock the extras once', async () => {
    open('settings-about');
    const version = 'Application build version';
    for (let i = 0; i < 4; i++) await click(version);
    assert.isNull(root.querySelector('mnw-confetti'));
    await click(version);
    const confetti = root.querySelector('mnw-confetti');
    assert.isNotNull(confetti);
    assert.include(String(host.state.message), 'developer options unlocked');
    host.set({message: null});
    for (let i = 0; i < 5; i++) await click(version);
    // Every fifth tap has its own confetti, but only the first unlocks something.
    assert.notStrictEqual(root.querySelector('mnw-confetti'), confetti);
    assert.isNull(host.state.message);
    host.go('settings-advanced');
    assert.exists(row('Developer options'));
    host.go('settings-theme');
    for (const holiday of ['Christmas', 'Halloween'])
      assert.exists(root.querySelector(`[aria-label*='${holiday}']`), holiday);
  });

  test('hiding the labels reaches the navigation bar', async () => {
    open('settings-display');
    await click('Show labels on bottom bar');
    host.go('home');
    await screen().updateComplete;
    assert.isTrue(screen().hideNavigationLabels);
  });

  test('every row of the settings list has its icon in a circle', async () => {
    open('settings');
    await screen().updateComplete;
    const icons = [...root.querySelectorAll<HTMLElement>('.mnw-pref__icon')];
    assert.deepEqual(
      icons.map((icon) => icon.textContent!.trim()),
      [
        'notifications',
        'palette',
        'cleaning_services',
        'security',
        'build',
        'info',
      ]
    );
    assert.equal(getComputedStyle(icons[0]).color, 'rgb(141, 1, 84)');
    assert.equal(
      getComputedStyle(icons[0]).backgroundColor,
      'rgb(255, 216, 239)'
    );
    assert.equal(getComputedStyle(icons[2]).color, 'rgb(11, 87, 35)');
  });

  test('an app orders the list, changes a row, restyles it and leaves others out', async () => {
    let opened = 0;
    const toolkit = defineToolkit({
      app: () => APP,
      version: '2.0.0',
      palettes: PALETTES,
      settings: [
        {title: 'First', rows: ['about', {key: 'display', title: 'Look'}]},
        {
          rows: [
            {
              key: 'notifications',
              action: () => {
                opened++;
              },
            },
            {title: 'Plain'},
          ],
        },
      ],
      preferenceStyles: {
        about: {icon: 'help', iconColor: '#014e69'},
        display: {icon: 'tune', useIconContainer: true},
        notifications: {
          icon: 'notifications',
          useIconContainer: true,
          iconContainerColor: '#ffffff',
        },
      },
    });
    host = new ScreenHost(root, {
      registry: createScreenRegistry([...toolkit.screens]),
      id: 'settings',
      state: {},
    });
    await screen().updateComplete;
    const rows = [...root.querySelectorAll<HTMLElement>('.mnw-pref')];
    assert.deepEqual(
      rows.map(
        (item) => item.querySelector('.mnw-pref__copy > span')!.textContent
      ),
      ['About', 'Look', 'Notifications', 'Plain']
    );
    const [about, look, notifications, plain] = rows.map((item) =>
      item.querySelector<HTMLElement>('.mnw-pref__icon')
    );
    assert.equal(getComputedStyle(about!).color, 'rgb(1, 78, 105)');
    assert.isFalse(about!.matches('.mnw-pref__icon--contained'));
    assert.isTrue(look!.matches('.mnw-pref__icon--contained'));
    assert.match(
      getComputedStyle(notifications!).color,
      /60%|0\.6 0\.6 0\.6|153, 153, 153/,
      'a darker shade of its circle'
    );
    assert.isNull(plain);
    rows[2].click();
    assert.equal(opened, 1);
    assert.equal(host.screen!.id, 'settings');
    rows[1].click();
    assert.equal(host.screen!.id, 'settings-display');
  });

  test('search finds the rows of the app’s own pages', async () => {
    open('settings', {query: 'evening'});
    await screen().updateComplete;
    const rows = root.querySelectorAll('.mnw-pref');
    assert.lengthOf(rows, 1);
    assert.include(rows[0].textContent!, 'Reminders');
    assert.include(rows[0].textContent!, 'Cleaning');
  });

  test('search shows the list’s rows as they are, and the page of any other row', async () => {
    open('settings', {query: 'advanced'});
    await screen().updateComplete;
    const [list, page] = root.querySelectorAll('.mnw-pref');
    assert.exists(list.querySelector('.mnw-pref__icon'));
    assert.include(list.textContent!, 'Explore more advanced settings');
    assert.notExists(page.querySelector('.mnw-pref__icon'));
    assert.include(page.textContent!, 'Storage & cache');
    assert.include(page.textContent!, 'Advanced');
  });

  test('search looks through every page, the app’s own rows too', async () => {
    open('settings', {query: 'removes'});
    await screen().updateComplete;
    const rows = [...root.querySelectorAll('.mnw-pref')];
    assert.lengthOf(rows, 1);
    assert.include(rows[0].textContent!, 'Cleaning');
    host.set({query: 'zzz'});
    assert.include(root.textContent!, 'No settings match your search');
  });

  test('Updates opens the changelog over the screen, and Done closes it', async () => {
    open('home', {drawerOpen: true});
    await screen().updateComplete;
    [
      ...screen().shadowRoot!.querySelectorAll<HTMLElement>(
        'button, md-list-item'
      ),
    ]
      .find((el) => el.textContent!.includes('Updates'))!
      .click();
    await screen().updateComplete;
    assert.equal(host.screen!.id, 'home');
    const sheet = root.querySelector('.mnw-changelog')!;
    assert.include(sheet.textContent!, 'December 24, 2026');
    assert.lengthOf(sheet.querySelectorAll('.mnw-wavy-divider'), 1);
    assert.equal(sheet.querySelector('b')!.textContent, 'Version:');
    await click('Done');
    assert.isNull(root.querySelector('.mnw-changelog'));
  });

  test('Help opens one answer at a time and has a menu of its own', async () => {
    open('help');
    await click('Question 1');
    await click('Question 2');
    assert.deepEqual(
      [...root.querySelectorAll('.mnw-question')].map((q) =>
        q.getAttribute('aria-expanded')
      ),
      ['false', 'true', 'false']
    );
    root.querySelector<HTMLElement>('.mnw-help__more')!.click();
    assert.lengthOf(root.querySelectorAll('.mnw-question'), 4);
    host.set({overflowOpen: true});
    await screen().updateComplete;
    [...screen().shadowRoot!.querySelectorAll<HTMLElement>('.menu__item')]
      .find((el) => el.textContent!.includes('Version info'))!
      .click();
    await screen().updateComplete;
    assert.include(root.textContent!, 'Version 2.0.0');
    assert.isNull(shadow('.menu'));
    assert.include(
      shadow('.topbar')!.parentElement!.parentElement!.textContent!,
      'Help center'
    );
  });

  test('onboarding steps, asks for the privacy choices once, and finishes on the first tab', async () => {
    open('onboarding');
    await screen().updateComplete;
    assert.equal(screen().kind, 'standalone');
    await click('Next');
    await until(() => host.state.step === 1, 'the style page');
    root.querySelectorAll<HTMLElement>('.mnw-theme-card__surface')[1].click();
    await click('Next');
    await until(() => host.state.step === 2, 'the diagnostics page');
    assert.isNotNull(root.querySelector('.mnw-consent'));
    // Back does not leave the choice unanswered.
    screen().dismissTop();
    assert.isNotNull(root.querySelector('.mnw-consent'));
    await click('Allow essentials');
    assert.isNull(root.querySelector('.mnw-consent'));
    const {consent, diagnostics} = settingsOf(host.state);
    assert.isTrue(diagnostics);
    assert.isTrue(consent.analytics);
    assert.isFalse(consent.adPersonalization);
    await click('Next');
    await until(() => host.state.step === 3, 'the last page');
    assert.isNotNull(root.querySelector('mnw-confetti'));
    await click('Done');
    assert.equal(host.screen!.id, 'home');
    assert.equal(settingsOf(host.state).themeMode, 'dark');
  });

  test('a drag turns onboarding’s page', async () => {
    open('onboarding');
    await screen().updateComplete;
    const pager = root.querySelector('mnw-pager')!;
    await pager.updateComplete;
    const {left, width, top} = pager.getBoundingClientRect();
    const send = (type: string, x: number) =>
      pager.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          clientX: left + x,
          clientY: top + 100,
          bubbles: true,
        })
      );
    send('pointerdown', width * 0.9);
    for (let x = 0.8; x > 0.2; x -= 0.1) send('pointermove', width * x);
    send('pointerup', width * 0.2);
    await until(() => host.state.step === 1);
  });
});
