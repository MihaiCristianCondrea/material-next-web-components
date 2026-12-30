/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * Compose's `spring()` on the web: unit mass, `damping` as the damping ratio and `stiffness` in N/m, as
 * `androidx.compose.animation.core.spring` takes them. The stylesheet moves with the same springs, through
 * custom properties that `installSprings()` writes.
 */

import {prefersReducedMotion} from '../internal/environment.js';

export interface Spring {
  damping: number;
  stiffness: number;
}

export interface SpringState {
  value: number;
  velocity: number;
}

/** App Toolkit's motion tempos (`MotionSchemeMappers.kt`). Standard is Material's expressive scheme. */
export type MotionTempo = 'calm' | 'standard' | 'brisk';

/** The springs every tempo shares: what AnimatedVisibility, AnimatedContent and the pager fall back to. */
const COMMON = {
  /** `Spring.StiffnessMediumLow` without bounce. */
  mediumLow: {damping: 1, stiffness: 400},
  /** `Spring.DampingRatioMediumBouncy` at the default stiffness. */
  mediumBouncy: {damping: 0.5, stiffness: 1500},
  /** `Spring.DampingRatioMediumBouncy` at `Spring.StiffnessMediumLow`. */
  mediumBouncyLow: {damping: 0.5, stiffness: 400},
};

const scheme = (
  damping: number,
  [fast, normal, slow]: number[],
  [fastEffects, defaultEffects, slowEffects]: number[],
  fastDamping = damping
) => ({
  fastSpatial: {damping: fastDamping, stiffness: fast},
  defaultSpatial: {damping, stiffness: normal},
  slowSpatial: {damping, stiffness: slow},
  fastEffects: {damping: 1, stiffness: fastEffects},
  defaultEffects: {damping: 1, stiffness: defaultEffects},
  slowEffects: {damping: 1, stiffness: slowEffects},
  ...COMMON,
});

export const TEMPOS = {
  calm: scheme(0.8, [380, 200, 120], [1600, 800, 300]),
  standard: scheme(0.8, [800, 380, 200], [3800, 1600, 800], 0.6),
  brisk: scheme(0.8, [1400, 800, 380], [3800, 2400, 1600]),
} satisfies Record<MotionTempo, Record<string, Spring>>;

export type SpringName = keyof (typeof TEMPOS)['standard'];

let tempo: MotionTempo = 'standard';

/** A spring of the tempo in use. */
export const spring = (name: SpringName): Spring => TEMPOS[tempo][name];

/** One integration step of a spring towards `target`: semi-implicit Euler in 4 ms substeps. */
export const stepSpring = (
  {damping, stiffness}: Spring,
  {value, velocity}: SpringState,
  target: number,
  seconds: number
): SpringState => {
  const friction = 2 * damping * Math.sqrt(stiffness);
  for (let rest = seconds; rest > 0; rest -= 0.004) {
    const h = Math.min(0.004, rest);
    velocity += (-stiffness * (value - target) - friction * velocity) * h;
    value += velocity * h;
  }
  return {value, velocity};
};

const curves = new Map<string, {easing: string; duration: number}>();

/** Material's emphasized curve, for browsers that cannot draw a spring. */
const EMPHASIZED = 'cubic-bezier(0.2, 0, 0, 1)';
const drawsSprings =
  globalThis.CSS?.supports?.('transition-timing-function', 'linear(0, 1)') ??
  true;

/**
 * A spring from 0 to 1 as a CSS `linear()` easing and its length in milliseconds: until it rests, or for `seconds` when
 * the motion around it has its own length.
 */
export const springCurve = (spec: Spring, seconds?: number) => {
  const key = `${spec.damping}/${spec.stiffness}/${seconds}`;
  const known = curves.get(key);
  if (known) return known;
  const dt = 1 / 120;
  const points = [0];
  let state: SpringState = {value: 0, velocity: 0};
  for (let t = 0; t < (seconds ?? 3) - dt / 2; t += dt) {
    state = stepSpring(spec, state, 1, dt);
    points.push(state.value);
    if (
      !seconds &&
      Math.abs(1 - state.value) < 0.0015 &&
      Math.abs(state.velocity) < 0.02
    )
      break;
  }
  points[points.length - 1] = 1;
  const curve = {
    easing: drawsSprings
      ? `linear(${points.map((p) => +p.toFixed(4)).join(', ')})`
      : EMPHASIZED,
    duration: Math.round((points.length - 1) * dt * 1000),
  };
  curves.set(key, curve);
  return curve;
};

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * Sets the tempo and writes its springs on the document as `--mnw-spring-<name>` (the easing) and
 * `--mnw-spring-<name>-ms` (the duration), for the transitions of the library and of the app's own screens.
 */
export const installSprings = (next: MotionTempo = tempo) => {
  tempo = next;
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (root.dataset.mnwTempo === tempo) return;
  root.dataset.mnwTempo = tempo;
  for (const [name, spec] of Object.entries(TEMPOS[tempo])) {
    const {easing, duration} = springCurve(spec);
    root.style.setProperty(`--mnw-spring-${kebab(name)}`, easing);
    root.style.setProperty(`--mnw-spring-${kebab(name)}-ms`, `${duration}ms`);
  }
};

/** Nothing should move: reduced motion, or an embed drawing frames from state (`data-motion="frame"`). */
export const stillMotion = () =>
  prefersReducedMotion() ||
  (typeof document !== 'undefined' &&
    document.documentElement.dataset.motion === 'frame');
