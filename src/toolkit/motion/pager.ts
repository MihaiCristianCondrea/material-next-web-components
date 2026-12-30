/**
 * @license
 * SPDX-License-Identifier: BSD-3-Clause
 */

import {spring, stepSpring, stillMotion} from '../motion/springs.js';

/** `PagerDefaults`: a release faster than this turns the page (400 dp/s). */
const FLING = 400;

/** How far a finger moves before it drags. */
const TOUCH_SLOP = 8;

/**
 * Compose's `PagerState`: the position between pages, moved by a finger or by the pager's spring. The pager and
 * whatever else follows it (the page indicator) draw from it every frame, without rendering the screen again; the
 * screen hears about whole pages through `onPage`.
 */
export class PagerController {
  position: number;
  /** Pages that have been in sight: their components have played their entrance. */
  readonly entered = new Set<number>();
  /** Pages that have been the current one. */
  readonly visited = new Set<number>();
  onPage?: (page: number) => void;

  private velocity = 0;
  private target: number;
  private frame = 0;
  private last = 0;
  private dragging = false;
  private reported: number;
  private readonly views = new Set<(position: number) => void>();

  constructor(
    readonly count: number,
    page = 0
  ) {
    this.position = this.target = this.reported = this.clamp(page);
    this.entered.add(this.position);
    this.visited.add(this.position);
  }

  get page() {
    return Math.round(this.position);
  }

  /** Calls `view` with every position from now on. Returns what stops it. */
  watch(view: (position: number) => void) {
    this.views.add(view);
    view(this.position);
    return () => this.views.delete(view);
  }

  /** Follows a page chosen elsewhere: glides to a neighbour, jumps farther. */
  sync(page: number) {
    if (this.dragging || page === this.page || page === this.target) return;
    if (Math.abs(page - this.page) === 1) this.animateTo(page);
    else this.jumpTo(page);
  }

  jumpTo(page: number) {
    cancelAnimationFrame(this.frame);
    this.frame = this.velocity = 0;
    this.position = this.target = this.clamp(page);
    this.emit();
  }

  /** `animateScrollToPage()`, which keeps the speed it already has. */
  animateTo(page: number, velocity = this.velocity) {
    if (stillMotion()) return this.jumpTo(page);
    this.target = this.clamp(page);
    this.velocity = velocity;
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  beginDrag() {
    cancelAnimationFrame(this.frame);
    this.frame = this.velocity = 0;
    this.dragging = true;
  }

  dragTo(position: number) {
    this.position = Math.min(this.count - 1, Math.max(0, position));
    this.target = this.page;
    this.emit();
  }

  /** Lets go at `velocity` pages a second. A fling turns one page at most; otherwise the nearest page wins. */
  release(velocity: number, {from, fling}: {from: number; fling: boolean}) {
    this.dragging = false;
    const page = fling
      ? Math.min(
          from + 1,
          Math.max(
            from - 1,
            velocity > 0 ? Math.ceil(this.position) : Math.floor(this.position)
          )
        )
      : this.page;
    this.animateTo(page, velocity);
  }

  private readonly tick = (now: number) => {
    // A dropped frame is integrated through, so the movement keeps its time.
    const dt = Math.min(0.25, (now - this.last) / 1000);
    this.last = now;
    const next = stepSpring(
      spring('mediumLow'),
      {value: this.position, velocity: this.velocity},
      this.target,
      dt
    );
    this.position = Math.min(this.count - 1, Math.max(0, next.value));
    this.velocity = next.velocity;
    const settled =
      Math.abs(this.position - this.target) < 0.0005 &&
      Math.abs(this.velocity) < 0.01;
    if (settled) {
      this.position = this.target;
      this.velocity = 0;
    }
    this.frame = settled ? 0 : requestAnimationFrame(this.tick);
    this.emit();
  };

  private clamp(page: number) {
    return Math.min(this.count - 1, Math.max(0, Math.round(page)));
  }

  private emit() {
    const {page} = this;
    for (let i = 0; i < this.count; i++)
      if (Math.abs(i - this.position) < 1) this.entered.add(i);
    this.visited.add(page);
    for (const view of this.views) view(this.position);
    if (page !== this.reported) {
      this.reported = page;
      this.onPage?.(page);
    }
  }
}

/** Turns a horizontal drag on `el` into the controller's. Returns what stops it. */
export const followFinger = (
  el: HTMLElement,
  controller: () => PagerController | undefined
) => {
  let drag:
    | {
        id: number;
        x: number;
        y: number;
        active?: {
          pager: PagerController;
          start: number;
          from: number;
          width: number;
          sign: number;
        };
        samples: Array<[time: number, x: number]>;
      }
    | undefined;

  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    if ((event.target as Element).closest('[data-pager-ignore]')) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      samples: [],
    };
  };

  const move = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.active) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) < TOUCH_SLOP) return;
      const pager = controller();
      if (!pager || Math.abs(dy) > Math.abs(dx)) {
        drag = undefined;
        return;
      }
      drag.x = event.clientX;
      drag.active = {
        pager,
        start: pager.position,
        from: pager.page,
        // On screen, so a scaled preview drags at the finger's speed.
        width: el.getBoundingClientRect().width || 1,
        sign: getComputedStyle(el).direction === 'rtl' ? -1 : 1,
      };
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        // A synthetic pointer has no capture.
      }
      el.toggleAttribute('data-dragging', true);
      pager.beginDrag();
    }
    const {pager, start, width, sign} = drag.active!;
    pager.dragTo(start - (sign * (event.clientX - drag.x)) / width);
    drag.samples.push([event.timeStamp, event.clientX]);
    while (
      drag.samples.length > 2 &&
      event.timeStamp - drag.samples[0][0] > 100
    )
      drag.samples.shift();
  };

  const up = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    const {active, samples} = drag;
    drag = undefined;
    if (!active) return;
    el.removeAttribute('data-dragging');
    const [first, last] = [samples[0], samples[samples.length - 1]];
    const seconds = first ? (last[0] - first[0]) / 1000 : 0;
    const speed =
      seconds > 0 && event.timeStamp - last[0] < 100
        ? (last[1] - first[1]) / seconds
        : 0;
    const cancelled = event.type === 'pointercancel';
    active.pager.release(
      cancelled ? 0 : (-active.sign * speed) / active.width,
      {
        from: active.from,
        fling: !cancelled && Math.abs(speed) > FLING,
      }
    );
    // The drag was not a tap on what it started over.
    const swallow = (e: Event) => {
      e.stopPropagation();
      e.preventDefault();
    };
    el.addEventListener('click', swallow, {capture: true, once: true});
    setTimeout(() => el.removeEventListener('click', swallow, {capture: true}));
  };

  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
};
