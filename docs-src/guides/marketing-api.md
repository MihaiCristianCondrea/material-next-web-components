---
tags: reference
name: Marketing API
description: Every export of material-next-web-components/marketing.js, from the page controllers to the building blocks they are made of.
category: guides
icon: data_object
status: stable
importPath: material-next-web-components/marketing.js
order: 310
---

## Entry point

Everything here is exported from one module, `material-next-web-components/marketing.js`. Importing it also registers the marketing elements. The same files are reachable as `material-next-web-components/marketing/<path>.js` deep imports, but only the entry point is covered by the documentation and compatibility notes.

The code is layered:

- `domain`: products, screens, preview settings and App Toolkit's window rules. No DOM.
- `data`: where settings persist, and how a prototype view travels in a URL.
- `ui`: the elements, plus the Lit templates and constants they share.
- `hub`: the controllers that assemble the rest: gallery, prototype page, embed, `ScreenHost`.

Start with the [guide](../marketing-hub/). Exports marked **Building block** are what the controllers are made of: supported, but most hubs never call them.

## Page controllers

| Export                                                                                     |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mountMarketingGallery(options): GalleryHandle`                                            | Renders the gallery page. Options: `product`, `screens` (an array or a registry), `palettes?`, `defaults?: Partial<PreviewSettings>`, `prototypeUrl?` (`'screen.html'`), `root?` (`document.body`), `store?: PreviewSettingsStore`, `extra?: () => unknown`, `navigationMode?: 'auto' \| 'modal' \| 'permanent' \| 'none'` (default `'modal'`; `none` has no drawer or menu button), `permanentFrom?: number` (900), `navigation?: () => unknown`, `actions?: () => unknown` (top app bar actions, trailing). The handle has `registry`, `settings()`, `update(patch)` and `destroy()`. |
| `mountScreenPrototype(options): PrototypeHandle`                                           | Renders the prototype page, or the bare screen with `panel=none`. Options: `product`, `screens`, `palettes?`, `defaults?: Partial<PrototypeView>`, `galleryUrl?` (`'./'`), `adsToggle?` (`false`), `fillPhone?` (`true`), `root?`. The handle has `hosts()` and `destroy()`. Sets `data-ready` on `<html>` once fonts and icons load.                                                                                                                                                                                                                                                   |
| `mountMarketingHub(options): MarketingHubHandle`                                           | The gallery and the prototype in one page: cards open `?id=<screen>` without a page load, and All screens or Back return to the gallery. Takes the gallery's options except `prototypeUrl`, plus `prototypeDefaults?`, `adsToggle?` and `fillPhone?`. The handle has `page()`, `go(href)` and `destroy()`; types `MarketingHubOptions`, `MarketingHubHandle`.                                                                                                                                                                                                                           |
| `createMarketingEmbed({screens, loadTheme?, parts?})`                                      | For videos and capture scripts. Returns `{registry, setup(options?), mount(el, id, state?, {frame?, palette?, window?, showAds?}), mountPart(el, build, {palette?}), parts}`. `setup` takes `{assetBase?, marketingAssetBase?, palette?, theme?}`.                                                                                                                                                                                                                                                                                                                                      |
| `settle(root): Promise<void>`                                                              | Waits until every Lit and Material Web element under `root` has rendered, inside open shadow roots too. `mount()` and `mountPart()` call it.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `GalleryOptions`, `GalleryHandle`, `PrototypeOptions`, `EmbedOptions`, `EmbedSetupOptions` | The option and return types above.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

## Android preview

The App Toolkit shell around a screen's content, from one declaration per app. See [Android preview](../../examples/android-screen/).

| Export                                                                                                                                                                                                                                                                                                          |                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definePreviewApp(config): PreviewApp`                                                                                                                                                                                                                                                                          | Validates the app's declaration (`name`, `logo?`, `tabs`, `drawer?: {entries?, footer?}`, `overflow?`, `overlays?`, `statusBar?`) and throws on a duplicate id or an entry whose overlay is not declared. `app.tab(id)` finds a tab.                                                                                                                                                                                                |
| `previewScreen(app, state, destination)`                                                                                                                                                                                                                                                                        | Renders a destination (`tab?`, `kind?`, `entry?`, `parent?`, `besideList?`, `title?`, `titleLines?`, `topBar?`, `search?`, `actions?`, `onAction?`, `menu?`, `onBack?`, `content`, `fab?`, `bottom?`, `top?`, `overlay?`, `snackbar?`, `scrolled?`, `collapse?`, `scrollPosition?`, `hideNavigationBar?`, `onScroll?`) inside the shell, wiring its events to `state.set()` and `state.go()`. Interactive only when `set()` exists. |
| `previewChrome(app, {window?, kind?, navType?, navigation?, tab?, besideList?, entry?, menu?}): PreviewChrome`                                                                                                                                                                                                  | **Building block.** The shell's decisions for a window: `mode`, `navButton` (`menu`, `back` or none), `railButton`, `railExpanded`, `drawerOpen`, `railOpen`, `selectedTab`, `selectedEntry`, `titleSource`, `overflow`, `overflowOpen`, `navigationNamesApp`, `bottomBar` and `systemNav` insets.                                                                                                                                  |
| `iconOf(icon): PreviewIcon`                                                                                                                                                                                                                                                                                     | **Building block.** Normalizes an icon given as a name or `{name, rounded}`.                                                                                                                                                                                                                                                                                                                                                        |
| `isPreviewOnly(entry): boolean`                                                                                                                                                                                                                                                                                 | **Building block.** Whether an entry stands for something the preview does not draw: no `screen`, `overlay`, `href` or `onSelect`.                                                                                                                                                                                                                                                                                                  |
| `MaterialNextAndroidScreen`                                                                                                                                                                                                                                                                                     | The `<mnw-android-screen>` element class.                                                                                                                                                                                                                                                                                                                                                                                           |
| `PreviewApp`, `PreviewAppConfig`, `PreviewTab`, `PreviewEntry`, `PreviewIcon`, `PreviewIconInput`, `PreviewChrome`, `PreviewNavigationState`, `PreviewNavButton`, `PreviewRailButton`, `PreviewDestinationKind`, `PreviewDestination`, `PreviewScreenState`, `PreviewAction`, `PreviewOverlay`, `PreviewTopBar` | The types above.                                                                                                                                                                                                                                                                                                                                                                                                                    |

## Product identity

One declaration per app for its name, icons, fonts, palettes, destinations and links. See [Product identity](../../examples/android-screen/#product-identity).

| Export                                                                                                                |                                                                                                                                                                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineProductIdentity(config): ProductIdentity`                                                                      | Validates the identity (an id, a name, a launcher icon, a default palette among its palettes, unique destination ids) and derives from it `app` (a `PreviewApp`), `product` (a `MarketingProduct` at the current asset base), `palettes`, `defaultPalette`, `typefaces` and `asset(path)` / `setAssetBase(base)`. |
| `loadProductFonts(identity): Promise<void>`                                                                           | Applies the typefaces to the document, registers fonts that have `src` from the identity's assets, and waits for the icon fonts.                                                                                                                                                                                  |
| `applyProductTypefaces(identity, el?)`                                                                                | Sets `--md-ref-typeface-brand` and `--md-ref-typeface-plain` on an element, the document by default.                                                                                                                                                                                                              |
| `toolkitFooter({updates?, screens?, overlays?}): PreviewEntry[]`                                                      | App Toolkit's drawer footer (`ToolkitDrawer.kt`): Settings, Help & feedback, Updates, Share.                                                                                                                                                                                                                      |
| `supportUs({screen?}): PreviewEntry`                                                                                  | App Toolkit's overflow entry, Support the app.                                                                                                                                                                                                                                                                    |
| `logoOf(app): string \| undefined`                                                                                    | **Building block.** A `PreviewApp`'s mark, resolved now.                                                                                                                                                                                                                                                          |
| `ProductIdentity`, `ProductIdentityConfig`, `IdentityIcons`, `IdentityFont`, `IdentityColors`, `IdentityDestinations` | The types above.                                                                                                                                                                                                                                                                                                  |

## The look an app sets itself

App Toolkit's theme settings as data, for a screen that lets a person change the app's look. A screen puts a `ScreenAppearance` in `state.session.appearance`, and the host applies it and hands it to the next screen. [App Toolkit screens](../toolkit/) do this for you.

| Export                                                          |                                                                                                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `applyAppearance(el, appearance, {palette?, dark})`             | **Building block.** Puts a wallpaper variant's roles and black surfaces on an element, and takes the last ones back. `ScreenHost` calls it. |
| `isDarkAppearance(appearance, hostDark)`                        | Whether the app draws dark: the chosen mode, or the preview's own while it follows the system.                                              |
| `TOOLKIT_PALETTES`                                              | The palettes App Toolkit ships, in picker order, with their names.                                                                          |
| `paletteOptions({shipped, defaultPalette, selected?, season?})` | The palettes a picker offers: a holiday's only in its season, or while it is chosen.                                                        |
| `seasonOf(date?)`                                               | Whether Christmas and Halloween are on.                                                                                                     |
| `WALLPAPER_VARIANTS`, `wallpaperVariant(scheme, variant)`       | The number of ways a wallpaper's colours are arranged, and one of them.                                                                     |
| `readScheme(palette, dark)`                                     | A palette's accent roles, read from the app's stylesheet.                                                                                   |
| `swatchColors(scheme)`                                          | The three colours a palette's swatch shows.                                                                                                 |
| `ACCENT_ROLES`, `parseColor(value)`                             | **Building blocks.** The roles a variant moves, and a CSS colour as three channels.                                                         |
| `ScreenAppearance`, `AppThemeMode`, `SchemeRoles`, `Season`     | The types above.                                                                                                                            |

## ScreenHost

| Export              |                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `ScreenHost`        | `new ScreenHost(el, options)` hosts one live screen. Options, methods and behaviour are in the [guide](../marketing-hub/#screenhost). |
| `ScreenHostOptions` | `{registry, id, state?, palette?, theme?, frame?, navType?, window?, showAds?, fill?, onGo?, onChange?}`.                             |

## Screens and products

| Export                                             |                                                                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MarketingScreen<S>`                               | A screen: `id`, `title`, `description`, `category?`, `categoryLabel?`, `palette?`, `defaults`, `controls?`, `render(state)`, `tick?(state, dt)`.   |
| `ScreenRenderContext`                              | What `render()` gets besides its state: `set?`, `go?`, `back?`, `dark?`, `session?`, `navType`, `window?`, `showAds`.                              |
| `ScreenState`                                      | `Record<string, unknown>`.                                                                                                                         |
| `ScreenControl`                                    | An inspector control: `presets`, `choice`, `toggle` or a slider. See the [screen inspector](../../examples/screen-inspector/#screen-controls).     |
| `presetPatch({controls?, defaults}, group, patch)` | **Building block.** What a preset sets. In a group with `reset`, the screen returns to its defaults first and keeps what the other controls set.   |
| `createScreenRegistry(screens): ScreenRegistry`    | Indexes screens by id and throws on a duplicate. The registry has `screens`, `byId(id)` and `categories()` (each category once, in catalog order). |
| `ScreenRegistry`                                   | The registry's type.                                                                                                                               |
| `MarketingProduct`                                 | The product config. Fields are on the [marketing shell](../../examples/marketing-shell/#product) page. `identity.product` derives it.              |
| `normalizeProduct(product)`                        | **Building block.** Fills the optional drawer legal links.                                                                                         |

## Preview settings

| Export                                           |                                                                                     |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `PreviewSettings`                                | `{theme, navType, palette, deviceFrame}`.                                           |
| `ThemeChoice`, `ResolvedTheme`, `NavType`        | `'system' \| 'light' \| 'dark'`, `'light' \| 'dark'`, `'gesture' \| 'buttons'`.     |
| `DEFAULT_PREVIEW_SETTINGS`                       | `{theme: 'system', navType: 'gesture', palette: 'captured', deviceFrame: false}`.   |
| `CAPTURED_PALETTE`                               | `'captured'`: each screen in the palette of its reference capture.                  |
| `THEME_CHOICES`, `NAV_TYPES`                     | The allowed values, in order.                                                       |
| `resolveTheme(theme, systemPrefersDark)`         | `'system'` to `'light'` or `'dark'`.                                                |
| `resolvePalette(palette, screenPalette)`         | The palette a screen renders with.                                                  |
| `paletteLabel(palette)`                          | "As captured", or the name in title case (`android-vivid` is "Android Vivid").      |
| `sanitizeSettings(input, {palettes, defaults?})` | **Building block.** Keeps known values and falls back to the defaults for the rest. |
| `settingsEqual(a, b)`                            | **Building block.** Compares two settings.                                          |

## Windows

App Toolkit's window sizes and adaptive shell rules, in dp (1dp = 1 CSS px).

| Export                                                               |                                                                                                                                                                                                                  |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WINDOWS`                                                            | `phone` (430 × 957, Pixel 9 Pro XL), `fold` (852 × 883, Pixel 9 Pro Fold) and `desktop` (1218 × 720, Pixelbook Go, no system bars).                                                                              |
| `WINDOW_NAMES`                                                       | `['phone', 'fold', 'desktop']`.                                                                                                                                                                                  |
| `windowOf(win)`                                                      | A `WindowSpec` from a name or a spec; the phone when empty.                                                                                                                                                      |
| `shellLayout(win): ShellLayout`                                      | The shell for a window: `mode` (`bottomBar`, `rail`, `expandedRail`, `permanentDrawer`), `framed`, `navWidth`, `listDetail`, `allowsLargeTopBar`, `statusBar` and `systemNav` heights, plus the window's fields. |
| `SHELL_POLICY`, `NAV_WIDTHS`, `LIST_DETAIL`                          | The breakpoints (rail from 600, expanded rail from 840, permanent drawer from 1200, list and detail from 600), the rail and drawer widths, and the list pane's 38% with its 24dp separator.                      |
| `WindowSpec`, `WindowName`, `DeviceName`, `ShellLayout`, `ShellMode` | Their types.                                                                                                                                                                                                     |

## The phone

The Pixel 9 Pro XL that `<mnw-device-frame>` draws in 3D, as plain data (no three.js).

| Export               |                                                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `PIXEL_9_PRO_XL`     | Its outside in millimetres: 76.6 × 162.8 × 8.5, the display, the front camera, the camera bar and its cameras, the keys.         |
| `PIXEL_FINISHES`     | Each finish's colours as `0xRRGGBB`: `frame`, the camera bar's top (`bar`) and side walls (`side`), and the back glass (`back`). |
| `PIXEL_FINISH_NAMES` | `['obsidian', 'porcelain', 'hazel', 'rose-quartz']`.                                                                             |
| `PixelFinish`        | Their type.                                                                                                                      |

The three.js model itself is `material-next-web-components/marketing/ui/pixel-model.js`: `createPixelModel({finish, backDecal})` returns the phone as a three.js group in millimetres, display towards +Z, `createStudio()` the light it is tuned under, and `disposePixelModel(phone)` frees it. It is not part of `marketing.js`, so a hub that never draws the phone never loads three.js. See [Device frame](../../examples/device-frame/#the-3d-model).

## Data

| Export                                                                        |                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createPreviewSettingsStore({productId, palettes, defaults?, storage?})`      | **Building block.** Saves settings in `localStorage` under `mnw-marketing:<productId>:preview`, falling back to memory when storage is unavailable. Pass your own `{getItem, setItem}` as `storage`. |
| `PreviewSettingsStore`                                                        | `{load(), save(settings)}`; pass one to `mountMarketingGallery()` to store settings elsewhere.                                                                                                       |
| `parsePrototypeView(params, {palettes, defaults?})`                           | **Building block.** Reads a `PrototypeView` from URL parameters (the table in the [guide](../marketing-hub/#the-prototype-page)), ignoring unknown values and broken JSON.                           |
| `writePrototypeView(url, view, defaults?)`                                    | **Building block.** Writes a view into a URL, leaving out defaults.                                                                                                                                  |
| `prototypeHref(base, id, {theme?, navType?, palette?, deviceFrame?, state?})` | **Building block.** The prototype link a gallery card opens.                                                                                                                                         |
| `PrototypeView`, `PrototypeMode`, `CompareAxis`                               | The view, `'inspect' \| 'compare'`, and `'theme' \| 'nav' \| 'palette' \| 'frame'`.                                                                                                                  |
| `DEFAULT_PROTOTYPE_VIEW`, `COMPARE_AXES`                                      | The defaults and the comparison axes.                                                                                                                                                                |

## Page styles and assets

| Export                             |                                                                                                                                                                                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `installHubStyles(doc?)`           | Adopts the hub's page stylesheet once and marks `<html>` with `data-mnw-hub`: the `--mnw-hub-*` tokens, the body, the light-DOM screen containers and capture mode. Both controllers call it; call it yourself when using the elements alone. |
| `setHubTheme(theme, doc?)`         | Sets the hub chrome to `'light'` or `'dark'`. Screens keep their own theme.                                                                                                                                                                   |
| `configureMarketingAssets({base})` | Where the device frames and the Play badge are served. Default `/material-next/`.                                                                                                                                                             |
| `marketingAsset(path)`             | The URL of one asset under that base.                                                                                                                                                                                                         |

## Elements

Importing the entry point registers these. Each has its own page with a live demo and the generated API.

| Element                                  | Class                                              | Page                                                           |
| ---------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| `<mnw-marketing-shell>`                  | `MaterialNextMarketingShell`                       | [Marketing shell](../../examples/marketing-shell/)             |
| `<mnw-screen-card>`                      | `MaterialNextScreenCard`                           | [Screen card](../../examples/screen-card/)                     |
| `<mnw-preview-controls>`                 | `MaterialNextPreviewControls`                      | [Preview controls](../../examples/preview-controls/)           |
| `<mnw-marketing-top-app-bar>`            | `MaterialNextMarketingTopAppBar`                   | [Marketing top app bar](../../examples/marketing-top-app-bar/) |
| `<mnw-device-frame>`                     | `MaterialNextDeviceFrame`                          | [Device frame](../../examples/device-frame/)                   |
| `<mnw-play-badge>`, `<mnw-github-badge>` | `MaterialNextPlayBadge`, `MaterialNextGithubBadge` | [Store and source badges](../../examples/badges/)              |
| `<mnw-prototype-layout>`                 | `MaterialNextPrototypeLayout`                      | [Prototype layout](../../examples/prototype-layout/)           |
| `<mnw-screen-inspector>`                 | `MaterialNextScreenInspector`                      | [Screen inspector](../../examples/screen-inspector/)           |

Event types: `SettingsChangeEvent` (`CustomEvent<PreviewSettings>`), `CardToggleEvent` (`CustomEvent<{selected}>`).

## Templates and constants

**Building blocks.** The Lit templates and values the elements share, for custom hub pages that should look the same.

| Export                                                        |                                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `segments(items, current, onPick, label)`                     | A Material Web outlined segmented button set for one choice.                       |
| `select(label, items, value, onPick)`                         | A Material Web outlined select with fixed menu positioning.                        |
| `chips(items, current, onPick, label?)`                       | Filter chips for one choice; the caller owns the selection.                        |
| `controlPanel(controls, state, apply, defaults?)`             | A screen's `controls` as Material Web controls.                                    |
| `THEME_OPTIONS`, `NAV_OPTIONS`, `WINDOW_OPTIONS`, `NAV_ICONS` | `[value, label, icon]` options for those choices, and the system navigation icons. |
| `Option<T>`                                                   | The type of those options.                                                         |
| `PLAY_TRADEMARK`                                              | "Google Play and the Google Play logo are trademarks of Google LLC."               |
