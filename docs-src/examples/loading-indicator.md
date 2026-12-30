---
tags: reference
name: Loading indicator
description: Material 3 Expressive's loading indicator, one shape that turns while it springs through seven.
category: components
icon: progress_activity
status: stable
tagName: mnw-loading-indicator
importPath: material-next-web-components/loading-indicator.js
order: 15
---

## Overview

Use `<mnw-loading-indicator>` for a short wait of unknown length, up to about five seconds: a list that is being fetched, a screen that is opening. The shapes, their order, the spring between them and the turn are the ones Jetpack Compose draws, so a page and an Android app wait the same way.

Use Material Web's `<md-linear-progress>` or `<md-circular-progress>` when the progress is known or the wait is long.

## Live demo

{% demo "loading-indicator" "On its own, contained, and in the size and colors of the page around it." "demo__stage--center" %}

## Usage

```html
<mnw-loading-indicator label="Loading apps"></mnw-loading-indicator>

<!-- On a circle, over other content. -->
<mnw-loading-indicator contained label="Refreshing"></mnw-loading-indicator>

<!-- The text beside it already says what happens, so it has no label. -->
<p><mnw-loading-indicator></mnw-loading-indicator> Loading apps…</p>
```

Remove the element when the wait is over. It has no value and no end state.

## API

{% api "mnw-loading-indicator" %}

## Accessibility

- With a `label` it is a `progressbar` with that name and no value. Without one it is hidden from assistive technology, for use beside a text that says what is loading.
- With reduced motion it neither turns nor bounces: the shapes change in place.
- In forced colors it takes the text color.

## Limitations

- The first shape stands still in a capture or a video (`data-motion="frame"`).
