---
layout: docs.11ty.cjs
sidebar: false
title: Roadmap
heading: Roadmap and status
description: What is stable, what is experimental, and what comes next.
---

## Status of each part

| Part                 | Import path                                          | Status             | Notes                                                                                            |
| -------------------- | ---------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------ |
| Code block           | `material-next-web-components/code-block.js`         | Stable             | Breaking changes only in a major version, from the first release.                                |
| Expressive tab bar   | `material-next-web-components/expressive-tab-bar.js` | Stable             | One sliding selection pill; links or JavaScript routing through `navigate`.                      |
| App showcase         | `material-next-web-components/app-showcase.js`       | Stable             | Reads any endpoint in the documented shapes.                                                     |
| Home view            | `material-next-web-components/material-next-home.js` | Stable             | Material-Next's own landing view; most copy is fixed.                                            |
| Marketing hub        | `material-next-web-components/marketing.js`          | Stable             | Elements, controllers, embed API, the 3D phone, from Android Insider's and Smart Cleaner's hubs. |
| App Toolkit screens  | `material-next-web-components/toolkit.js`            | Stable             | Onboarding, settings, help, support and the changelog, with the parts they are built from.       |
| App shell            | `material-next-web-components/app-shell.js`          | Stable             | Modal and permanent drawers; the app owns routing.                                               |
| Product launcher     | `material-next-web-components/launcher.js`           | Stable             | Editable favorites in local storage, admin redirects, a neutral default catalog.                 |
| Theme controls       | `material-next-web-components/theme.js`              | Stable             | A source color, a color mode and the Material roles they generate.                               |
| Documentation layout | `material-next-web-components/docs-*.js`             | Internal candidate | Used by this site; may change before 1.0.                                                        |

## Maturity levels

- **Stable**: documented for production use; breaking changes only in a major version.
- **Experimental**: usable in apps, but names and behaviour can change in a minor version before 1.0. Changes are listed in the changelog.
- **Internal candidate**: exported because this site uses it; review before depending on it.
- **Compatibility alias**: an older name kept working while documentation uses the new one.

## Next

1. Move the settings, help and onboarding that each hub draws for itself onto `toolkit.js`.
2. Review the documentation layout elements for public use.
