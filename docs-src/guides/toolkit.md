---
tags: reference
name: App Toolkit screens
description: Onboarding, settings, help, support and the changelog for an app's marketing previews, from one call, with the parts and the motion they are built from.
category: guides
icon: settings
status: stable
tagName: [mnw-pager, mnw-page-indicator, mnw-confetti]
importPath: material-next-web-components/toolkit.js
order: 305
---

## Overview

Apps built on App Toolkit share more than a shell: onboarding, settings, help, the support page and the changelog are the library's, and an app changes their words and adds its own rows. `material-next-web-components/toolkit.js` does the same for a [marketing hub](../marketing-hub/). `defineToolkit()` returns those screens ready to register, and the same templates, dialogs and springs are exported for the app's own screens.

The screens work: a theme or palette picked in Settings recolours the preview and stays on the next screen, onboarding turns with a finger, and Back returns to where a page was opened.

## Live demo

{% demo "toolkit" "Three screens of a sample app. Everything is App Toolkit's except the questions, the changelog, two settings rows and the welcome page." "demo__stage--center" %}

## Usage

Declare the toolkit beside the app's identity, give the shell its entries, and add its screens to the app's:

```js
import {CHANGELOG, QUESTIONS} from './android-content.js';
import {defineProductIdentity} from 'material-next-web-components/marketing.js';
import {defineToolkit} from 'material-next-web-components/toolkit.js';

export const TOOLKIT = defineToolkit({
  app: () => IDENTITY.app,
  version: '1.4.0',
  palettes: {
    defaultPalette: 'green',
    wallpaperPalette: 'android',
    shipped: ['green', 'blue', 'christmas'],
  },
  changelog: CHANGELOG,
  questions: QUESTIONS,
  permissions: [{title: 'Normal', rows: ['INTERNET', 'AD_ID']}],
});

export const IDENTITY = defineProductIdentity({
  id: 'sample',
  name: 'Sample',
  icons: {app: '/logos/icon.svg'},
  colors: {palettes: ['green', 'blue', 'christmas', 'android']},
  destinations: {
    tabs: [{id: 'home', label: 'Home', icon: 'home'}],
    drawer: {footer: TOOLKIT.footer},
    overflow: TOOLKIT.overflow,
  },
  overlays: TOOLKIT.overlays,
});

mountMarketingHub({
  product: IDENTITY.product,
  screens: [home, ...TOOLKIT.screens],
});
```

`app` is a function because the identity needs the toolkit's entries and the toolkit's screens draw themselves in the identity's app: it is read when a screen renders.

Importing the module adds its stylesheet to the page, in the cascade layer `mnw-toolkit`, so any rule of the app's own wins without `!important`. The colours are the Material roles the app's palettes already set. Include `secondary`, `tertiary`, `surface-container-lowest` and the error roles, which the previews, the switches and the error state use.

### Words from the Android app

The questions and the changelog are already in the app. `mnw-android-content` writes them as a module, so the preview says what the app says:

```json
"content": "mnw-android-content --out src/config/android-content.js --changelog ../../CHANGELOG.md --questions ../../feature/faq/src/main/res/values/strings.xml"
```

It exports `CHANGELOG` and `QUESTIONS`, read from the app's `question_<n>` and `summary_preference_faq_<n>` strings. `--strings <strings.xml>`, as often as needed, adds `STRINGS` with every string by name, for permission rows and the app's own settings. With `--check` it writes nothing and fails when the module is out of date.

## What an app sets

Only `app`, `version` and `palettes` are required. The rest has App Toolkit's own default.

| Option             |                                                                                                                                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app`              | Returns the `PreviewApp` the screens draw themselves in.                                                                                                                                                                |
| `version`          | The app's version name, in About and Version info. `versionCode` follows it in About, and `fullName` is the name About starts with. The release with this version is marked Current in the changelog.                   |
| `palettes`         | `defaultPalette` is used when dynamic colours are off, `wallpaperPalette` stands for the wallpaper's colours, `shipped` lists the palettes to pick from.                                                                |
| `questions`        | Help's `[question, answer]` pairs. Three show until Show more.                                                                                                                                                          |
| `changelog`        | The text of the app's `CHANGELOG.md`, or `ChangelogRelease[]`. Without it, Updates is not in the drawer.                                                                                                                |
| `settings`         | The settings list, in groups: `{title?, rows}`. See [The settings list](#the-settings-list).                                                                                                                            |
| `preferenceStyles` | The icon and colours of the list's rows, by key.                                                                                                                                                                        |
| `settingsSearch`   | Rows of the app's own settings pages the search finds: `{title, section, summary?, screen}`.                                                                                                                            |
| `onboarding`       | The pages in order: `'style'`, `'diagnostics'` and `'ready'` are App Toolkit's, `{name, icon, title, text}` is a page with an icon and a sentence, `{name, render(page)}` draws its own. `false` leaves onboarding out. |
| `permissions`      | What the manifest requests, in groups: `[{title, rows}]`. A row is `[label, what it is for, page]`, or the name of a permission App Toolkit explains itself, such as `'INTERNET'`. A row with a page opens it.          |
| `strings`          | The words to replace, by page: `{help: {title: 'Help center'}}`. `TOOLKIT_STRINGS` lists them all.                                                                                                                      |
| `links`            | Web pages the rows open: `privacy`, `terms`, `conduct`, `notices`, `license`, `issues`, `store`, `beta`, `request`, `consent`, `provider`, `ads`. A row without a page is marked as not part of the preview.            |
| `omit`             | Ids of screens the app draws itself. Register your own under the same id and the entries open it.                                                                                                                       |
| `tempo`            | How the springs move: `'calm'`, `'standard'` or `'brisk'`, App Toolkit's three motion schemes.                                                                                                                          |
| Everything else    | `donations` (prices), `languages` (names), `device` (the `[name, value]` lines of About's device report), `toolkitVersion`, `playServicesVersion` (`''` leaves its row out).                                            |

The result has `screens`, and the shell's `footer`, `overflow` and `overlays`.

## Screens

| Id                     | Page                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `onboarding`           | Pages turned by a drag or Next, with Skip and Back                                                                         |
| `settings`             | The list, with a search over every page's rows                                                                             |
| `settings-display`     | Theme, dynamic colours, navigation labels, language                                                                        |
| `settings-theme`       | Light, dark or system, the palettes, AMOLED black, the weather effect                                                      |
| `settings-privacy`     | Legal pages, and the way to permissions, ads and diagnostics                                                               |
| `settings-permissions` | What the app may do, by protection level                                                                                   |
| `settings-ads`         | Personalised ads                                                                                                           |
| `settings-diagnostics` | Usage and diagnostics, with each consent on its own                                                                        |
| `settings-advanced`    | Bug report and cache                                                                                                       |
| `settings-about`       | The app, its versions, licenses and the device. Five taps on the version unlock the holiday palettes and developer options |
| `help`                 | Questions, contact, feedback and Version info                                                                              |
| `support`              | Donations and ads                                                                                                          |

The changelog is an overlay of the app, not a screen: Updates opens it over whatever is showing, as the app does.

## The settings list

An app sets up the list as it does on Android, with a catalogue and a map of styles:

```js
defineToolkit({
  // …
  settings: [
    {rows: ['notifications', 'display']},
    {
      title: 'Notes',
      rows: [{key: 'notes', title: 'Notes', screen: 'notes-settings'}],
    },
    {rows: ['privacy', {key: 'about', summary: 'Version and licences'}]},
  ],
  preferenceStyles: {
    notes: {
      icon: 'sticky_note_2',
      useIconContainer: true,
      iconColor: '#0b5723',
      iconContainerColor: '#c4efc9',
    },
  },
});
```

- A row is one of App Toolkit's by key (`notifications`, `display`, `privacy`, `advanced`, `about`), that row with something changed, or your own: `{key?, title, summary?, screen?, action?}`. An `action` runs first, and the screen opens only when it returns `false`.
- Groups with only your own rows go between Display and Security & privacy, so an app that adds one row lists nothing else. Once a group names one of App Toolkit's rows, your groups are the whole list.
- App Toolkit's rows have their icons already. A style replaces the whole style of its row, so `{}` takes the icon away. Without `iconColor`, the icon is a darker shade of its circle.

## Settings and the preview's look

Settings live in `state.session`, which the hub hands to every screen that opens:

- `settingsOf(state, defaults?)` reads them. Pass your own defaults to read your own: `settingsOf(state, {reminders: true}).reminders`.
- `saveSettings(state, toolkit, patch, screenPatch?)` stores them and recolours the preview when the theme or palette changes.

A choice nobody made leaves the preview as the reviewer set it.

## Building your own screens

The parts are templates in light DOM, so an app styles them like its own markup.

```js
import {
  entrance,
  phasePresets,
  prefSection,
  screenState,
  switchPref,
} from 'material-next-web-components/toolkit.js';

const reminders = {
  id: 'reminders',
  title: 'Reminders',
  description: 'When the app reminds you.',
  defaults: {phase: 'ready', on: true},
  controls: [
    phasePresets([
      ['ready', 'Ready'],
      ['error', 'Failed'],
    ]),
  ],
  render: (s) =>
    previewScreen(IDENTITY.app, s, {
      kind: 'page',
      title: 'Reminders',
      content: screenState(s.phase, {
        content: () =>
          html`<div ${entrance()}>
            ${prefSection('Reminders', [
              switchPref({
                title: 'Remind me',
                checked: s.on,
                onToggle: (on) => s.set?.({on}),
              }),
            ])}
          </div>`,
        error: {text: 'Could not load the reminders'},
      }),
    }),
};
```

### Motion

The screens move with the library's [motion](../motion/): `entrance()` is App Toolkit's `componentEntrance()`, and the springs are Compose's, in the `tempo` you set. `toolkit.js` exports all of `motion.js`, so an app needs one import.

## Exports

### Screens and settings

| Export                                                       |                                                                                                   |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `defineToolkit(options): DefinedToolkit`                     | The screens and the shell's entries, as above.                                                    |
| `resolveToolkit(config, app): Toolkit`                       | **Building block.** The options with the defaults filled in, which the parts below take.          |
| `toolkitPage(page)`                                          | **Building block.** One more page in the settings' style: a large title that collapses, and Back. |
| `settingsCatalog(toolkit)`, `searchSettings(toolkit, query)` | **Building block.** The settings list's groups with their styles, and the rows a search finds.    |
| `TOOLKIT_SETTINGS`                                           | The keys of App Toolkit's own settings rows.                                                      |
| `TOOLKIT_SCREENS`                                            | The screens' ids.                                                                                 |
| `TOOLKIT_STRINGS`, `toolkitStrings(overrides?)`              | Every word, by page, and a copy with some replaced.                                               |
| `PERMISSION_LINKS`                                           | The web page each permission App Toolkit explains itself opens.                                   |
| `parseChangelog(markdown): ChangelogRelease[]`               | A changelog's releases. A heading without a version, such as Unreleased, is left out.             |
| `settingsOf`, `saveSettings`, `sessionOf(state)`             | The settings, as above, and the session they are kept in.                                         |
| `DEFAULT_SETTINGS`, `CONSENTS`                               | What a new install has, and the consent types in their order.                                     |
| `appearanceOf(settings, palettes)`                           | **Building block.** The look the settings ask for.                                                |
| `setter(state, patch)`, `goer(state, screen, patch?)`        | Listeners that set state or open a screen.                                                        |
| `toggled(list, value)`                                       | The list without the value, or with it.                                                           |

### Templates

| Export                                                                             |                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `symbol(name, options?)`                                                           | A Material Symbol by name, or an icon with its own paths and colour, as a tab takes.                                                                                                                |
| `generalButton(label, options?)`                                                   | A Material button: `filled`, `tonal`, `outlined` or `text`, with an icon before or after the label.                                                                                                 |
| `customSwitch(options)`                                                            | A switch whose thumb carries an icon.                                                                                                                                                               |
| `segmentedButtons(options)`                                                        | Outlined segments for one choice.                                                                                                                                                                   |
| `radioKeys(event)`                                                                 | The arrow keys of a `radiogroup`, as its `keydown` listener.                                                                                                                                        |
| `radioMark(selected)`, `checkboxMark(checked)`                                     | The marks alone, for a row that is itself the control.                                                                                                                                              |
| `groupedList(rows)`                                                                | Rows close together, with large corners at the ends of the group.                                                                                                                                   |
| `wavyDivider()`                                                                    | A wavy line between sections.                                                                                                                                                                       |
| `settingsList(sections)`, `prefSection(title, rows)`                               | A page of preferences, and one titled group.                                                                                                                                                        |
| `linkPref`, `switchPref`, `switchLinkPref`, `infoPref`, `choicePref`, `sliderPref` | The preference rows. Each takes `title`, `summary?` and its own value and listener. `linkPref` also takes an icon with its style: `icon`, `useIconContainer`, `iconColor` and `iconContainerColor`. |
| `switchCard(options)`, `infoMessage(text, options?)`, `radioRows(options)`         | A page's main switch, its explanation, and a list to pick one value from.                                                                                                                           |
| `loadingState(text?)`, `messageState(options)`                                     | Loading, and nothing to show or an error with its action.                                                                                                                                           |
| `screenState(phase, options)`, `phasePresets(phases)`                              | Draws `ready`, `loading`, `empty` or `error`, and the inspector's presets for them.                                                                                                                 |
| `loadingIndicator(options?)`                                                       | [`<mnw-loading-indicator>`](../../examples/loading-indicator/), at a `size` in dp.                                                                                                                  |
| `alertDialog(options)`, `choiceDialog(options)`                                    | Overlays for `previewScreen()`: a dialog, and one with a list to pick from.                                                                                                                         |
| `consentDialog(state, toolkit, options?)`, `changelogSheet(state, toolkit, close)` | The privacy choices and the changelog, as overlays.                                                                                                                                                 |
| `themeModePicker(state, toolkit)`, `palettePicker(state, toolkit)`                 | The theme page's pickers.                                                                                                                                                                           |
| `themeCard(options)`, `paletteSwatch(options)`, `paletteIllustration()`            | **Building blocks.** What the pickers are made of.                                                                                                                                                  |
| `installToolkitStyles()`                                                           | **Building block.** Adds the stylesheet; importing the module calls it.                                                                                                                             |

### Motion

| Export                                                                                                                                                    |                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `entrance`, `enter`, `componentEntrance`, `pageTransition`, `slidePage`, `installSprings`, `spring`, `springCurve`, `stepSpring`, `TEMPOS`, `stillMotion` | The library's [motion](../motion/).       |
| `PagerController`, `followFinger(el, controller)`                                                                                                         | Compose's pager state, and what drags it. |

### Elements

| Element                | Class                       |                                                           |
| ---------------------- | --------------------------- | --------------------------------------------------------- |
| `<mnw-pager>`          | `MaterialNextPager`         | Pages side by side, moved by a drag or its controller     |
| `<mnw-page-indicator>` | `MaterialNextPageIndicator` | A dot per page and a capsule that stretches between them  |
| `<mnw-confetti>`       | `MaterialNextConfetti`      | One burst when it appears; it fills its positioned parent |

## API

{% api "mnw-pager" %}

{% api "mnw-page-indicator" %}

{% api "mnw-confetti" %}

## Accessibility

- Rows are buttons or links, and a row that is a switch has `role="switch"` with its state. Single choices are radio groups, moved through with Tab or the arrow keys.
- Dialogs and sheets are the shell's: focus moves in and returns, and Escape closes the topmost one.
- The question that is open reports `aria-expanded`. Onboarding pages that are off screen are `inert`.
- With reduced motion nothing enters, slides or falls.

## Limitations

- Settings are kept while the page is open, not saved.
- On a wide window settings open as pages; App Toolkit's list and detail side by side is not drawn.
- The words are English, as the preview is.
