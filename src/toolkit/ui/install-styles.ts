/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {styles} from './toolkit-styles.js';
import {installSprings} from '../../motion/springs.js';

let installed = false;

/**
 * Adopts the module's stylesheet on the document, once. Its rules sit in the cascade layer `mnw-toolkit`, so any
 * rule of the app's own stylesheets wins over them without extra specificity. Importing the module calls it.
 */
export const installToolkitStyles = () => {
  if (installed || typeof document === 'undefined' || !styles.styleSheet)
    return;
  document.adoptedStyleSheets = [
    ...document.adoptedStyleSheets,
    styles.styleSheet,
  ];
  installSprings();
  installed = true;
};

installToolkitStyles();
