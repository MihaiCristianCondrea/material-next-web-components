/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {
  ACCENT_ROLES,
  wallpaperVariant,
  type SchemeRoles,
  type ScreenAppearance,
} from '../domain/appearance.js';

const schemes = new Map<string, SchemeRoles>();

/** A palette's accent roles, read once from the app's stylesheet through a hidden element. */
export const readScheme = (palette: string, dark: boolean): SchemeRoles => {
  if (typeof document === 'undefined') return {};
  const key = `${palette}/${dark}`;
  const known = schemes.get(key);
  if (known) return known;
  const probe = document.createElement('div');
  probe.hidden = true;
  probe.dataset.palette = palette;
  if (dark) probe.dataset.theme = 'dark';
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const scheme = Object.fromEntries(
    ACCENT_ROLES.map((role) => [
      role,
      style.getPropertyValue(`--md-sys-color-${role}`).trim(),
    ])
  );
  probe.remove();
  schemes.set(key, scheme);
  return scheme;
};

/** What each element's appearance set on it, so the next one can take it back. */
const applied = new WeakMap<HTMLElement, string[]>();

/** Puts the parts of an appearance a palette cannot carry on an element: a wallpaper variant's roles and black surfaces. */
export const applyAppearance = (
  el: HTMLElement,
  appearance: ScreenAppearance | undefined,
  {palette, dark}: {palette?: string; dark: boolean}
) => {
  for (const name of applied.get(el) ?? []) el.style.removeProperty(name);
  const roles: SchemeRoles = {};
  if (appearance?.variant && palette) {
    Object.assign(
      roles,
      wallpaperVariant(readScheme(palette, dark), appearance.variant)
    );
    roles['surface-tint'] = roles.primary;
  }
  if (appearance?.amoled && dark) {
    roles.surface = '#000';
    roles.background = '#000';
  }
  const names = Object.entries(roles)
    .filter(([, value]) => value)
    .map(([role, value]) => {
      const name = `--md-sys-color-${role}`;
      el.style.setProperty(name, value);
      return name;
    });
  applied.set(el, names);
};
