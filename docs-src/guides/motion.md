---
tags: reference
name: Motion
description: The entrance, the springs and the page transitions every element moves with, for the rest of your page.
category: guides
icon: animation
status: stable
importPath: material-next-web-components/motion.js
order: 303
---

## Overview

Everything in Material-Next moves as App Toolkit does on Android. A component fades in and rises the first time it comes into view, things that move settle on a spring, and one page gives way to another from its own side. The elements do this without any setup. `material-next-web-components/motion.js` is the same motion for your own content, so a product moves as one.

## Live demo

{% demo "motion" "Each view slides in from its side while its rows come in one after another." "demo__stage--column" %}

## What the elements do

| Motion              | Where                                                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Entrance**        | Cards, badges, code blocks, tab bars, navigation items, color pickers, device frames, panels and footers, the first time each is seen.                 |
| **From their side** | What an app bar holds: the menu button, Back and the brand from the start edge, the actions from the end edge. The bar itself is there from the start. |
| **Springs**         | Tab pills, drawers, navigation groups, the panels under app bar buttons, reordered launcher tiles, and changes of color and elevation.                 |
| **Page transition** | The marketing hub between its gallery and a screen, and the two views of `<mnw-home>`.                                                                 |

An element inside another one that enters comes in with it, and so does everything in a panel, a drawer or a dialog.

## Usage

### Entrance

```js
import {html} from 'lit';
import {entrance} from 'material-next-web-components/motion.js';

html`${products.map(
  (product) =>
    html`<article class="card" ${entrance()}>${product.name}</article>`
)}`;
```

What comes into view together enters one after another, 50 ms apart. A state change that keeps an element does not repeat it, and what is further down waits until it is scrolled to. Pass a number to set the place in the order yourself.

`enter(element)` does the same outside a Lit template. For a Lit element of your own, use the decorator, so that it enters wherever it is placed:

```ts
import {componentEntrance} from 'material-next-web-components/motion.js';

@customElement('product-card')
@componentEntrance()
class ProductCard extends LitElement {}
```

Put `data-entrance` on a container to let everything in it enter as soon as the container is seen, and `data-motion="none"` on a part that should keep still.

### Page transitions

```js
import {pageTransition} from 'material-next-web-components/motion.js';

const shell = document.querySelector('mnw-app-shell');

const open = async (url, move) => {
  const page = await loadPage(url);
  await pageTransition(() => outlet.replaceChildren(page), {
    move, // 'open', 'back', 'next' or 'previous'
    keep: () => [shell],
  });
};
```

`open` brings a page in from the end edge and `back` returns to the one under it. `next` and `previous` are for destinations beside each other, such as tabs. `keep` names what stays where it is; an app shell keeps its app bar and its permanent drawer.

`pageTransition()` uses the browser's view transitions, and just changes the page where there are none. The old page stands still while the update runs, so load first, and do not wait for an animation frame in it.

For a view inside a page, call `slidePage(view, move)` once the new view is there. The rest of the page does not move. Give the element around the view `overflow: clip`, so a view that comes in from the side does not widen the page.

### Springs

The springs are Compose's, as `linear()` easings on the document. Each has a curve and a duration:

```css
.card {
  transition:
    translate var(--mnw-spring-default-spatial-ms)
      var(--mnw-spring-default-spatial),
    background-color var(--mnw-spring-default-effects-ms)
      var(--mnw-spring-default-effects);
}
```

| Name                                               | For                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `fast-spatial`, `default-spatial`, `slow-spatial`  | Position and size, with a little overshoot: small things, most things, whole surfaces. |
| `fast-effects`, `default-effects`, `slow-effects`  | Color and opacity, which never overshoot.                                              |
| `medium-low`, `medium-bouncy`, `medium-bouncy-low` | Compose's own springs. `medium-low` suits what moves against an edge.                  |

`installSprings('calm')` or `installSprings('brisk')` changes the tempo of everything that uses them, the elements too.

## API

| Export                                       |                                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `entrance(index?)`                           | The entrance, on an element in a template: `<div ${entrance()}>`.                                     |
| `enter(element, index?)`                     | The entrance of an element that is on the page.                                                       |
| `componentEntrance()`                        | A class decorator for Lit elements that enter as a whole.                                             |
| `pageTransition(update, {move?, keep?})`     | Changes the page. Resolves once the new one is there.                                                 |
| `slidePage(view, move?)`                     | The same motion for one view inside a page.                                                           |
| `installSprings(tempo?)`                     | Writes the springs on the document, in the tempo `calm`, `standard` or `brisk`. The elements call it. |
| `spring(name)`, `TEMPOS`                     | One spring of the tempo in use, and every tempo's springs.                                            |
| `springCurve(spring, seconds?)`              | A spring as an easing and its duration, for `element.animate()`.                                      |
| `stepSpring(spring, state, target, seconds)` | One step of a spring, for motion that a finger can interrupt.                                         |
| `stillMotion()`                              | Whether nothing should move: reduced motion, or a capture.                                            |

## Accessibility

- With reduced motion nothing enters, slides or springs. Pages and elements are just there.
- An element that has not been seen yet is transparent, not hidden: it keeps its place, its focus order and its meaning for assistive technology. Printing shows all of them.

## Limitations

- The app bar and the drawer of an `<mnw-app-shell>` stay in place only when the shell is in the document itself, not in another element's shadow root.
- Captures and videos (`data-motion="frame"`) show the settled page.
