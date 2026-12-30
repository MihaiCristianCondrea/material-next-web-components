/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {LitElement, css, html} from 'lit';
import {customElement} from 'lit/decorators.js';
import {stillMotion} from '../../motion/springs.js';

const COLORS = ['#fce18a', '#ff726d', '#f4306d', '#b48def'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Speed left after one frame. */
  drag: number;
  delay: number;
  life: number;
  size: number;
  color: string;
  round: boolean;
  turn: number;
  spin: number;
  frames: number;
}

/**
 * App Toolkit's `CelebrationConfetti`: one burst from a third of the way down and three seconds of rain, once, when
 * the element appears. It fills its positioned parent, takes no input, and stays empty with reduced motion.
 */
@customElement('mnw-confetti')
export class MaterialNextConfetti extends LitElement {
  static override styles = css`
    :host {
      position: absolute;
      inset: 0;
      display: block;
      overflow: hidden;
      pointer-events: none;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `;

  private frame = 0;

  override render() {
    return html`<canvas aria-hidden="true"></canvas>`;
  }

  protected override firstUpdated() {
    this.ariaHidden = 'true';
    if (!stillMotion()) this.play();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    cancelAnimationFrame(this.frame);
  }

  private play() {
    const canvas = this.renderRoot.querySelector('canvas')!;
    const context = canvas.getContext('2d');
    const {clientWidth: width, clientHeight: height} = this;
    if (!context || !width || !height) return;
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = width * scale;
    canvas.height = height * scale;

    const random = Math.random;
    const pick = <T>(from: readonly T[]) =>
      from[Math.floor(random() * from.length)];
    const particle = (
      x: number,
      y: number,
      angle: number,
      speed: number,
      rest: Pick<Particle, 'drag' | 'delay' | 'life'>
    ): Particle => ({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      ...rest,
      size: pick([6, 10, 12]),
      color: pick(COLORS),
      round: random() < 0.5,
      turn: random() * Math.PI,
      spin: 2 + random() * 6,
      frames: 0,
    });
    const particles = [
      ...Array.from({length: 100}, () =>
        particle(
          width / 2,
          height * 0.3,
          random() * Math.PI * 2,
          random() * 30,
          {drag: 0.9, delay: random() * 0.2, life: 2}
        )
      ),
      ...Array.from({length: 180}, () =>
        particle(
          random() * width,
          -10,
          Math.PI / 2 + (random() - 0.5) * 0.6,
          5 + random() * 10,
          {drag: 0.99, delay: random() * 3, life: 3}
        )
      ),
    ];

    const start = performance.now() + 300;
    const draw = (now: number) => {
      const time = (now - start) / 1000;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      let alive = false;
      for (const p of particles) {
        const age = time - p.delay;
        if (age > p.life) continue;
        alive = true;
        if (age < 0) continue;
        // Speeds are per frame at 60 a second, whatever the display's rate.
        for (; p.frames < age * 60; p.frames++) {
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + 0.12;
          p.x += p.vx;
          p.y += p.vy;
        }
        context.save();
        context.globalAlpha = Math.min(1, (p.life - age) / 0.5);
        context.fillStyle = p.color;
        context.translate(p.x, p.y);
        context.rotate(p.turn + age);
        context.scale(
          1,
          Math.max(0.15, Math.abs(Math.cos(p.turn + age * p.spin)))
        );
        const half = p.size / 2;
        if (p.round) {
          context.beginPath();
          context.arc(0, 0, half, 0, Math.PI * 2);
          context.fill();
        } else context.fillRect(-half, -half, p.size, p.size);
        context.restore();
      }
      if (alive) this.frame = requestAnimationFrame(draw);
      else context.clearRect(0, 0, width, height);
    };
    this.frame = requestAnimationFrame(draw);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mnw-confetti': MaterialNextConfetti;
  }
}
