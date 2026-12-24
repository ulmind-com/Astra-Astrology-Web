/**
 * The three-second hold before a face or palm scan is captured.
 *
 * Pure timing, no camera and no DOM, so both scanners share one set of rules
 * and the rules can be tested. The App keeps a copy in
 * `src/lib/steady-hold.ts`: change both together.
 */

export const HOLD_LOCK_MS = 3000;
/** A flicker shorter than this (a few bad frames) does not restart the hold. */
export const HOLD_GRACE_MS = 600;
/**
 * Longest silence between two good readings that still counts as holding. A
 * tab in the background stops sending frames; without this, coming back would
 * look like a finished hold and capture at once.
 */
export const HOLD_MAX_GAP_MS = 1000;
/** Good readings needed, whatever the clock says. */
export const HOLD_MIN_SAMPLES = 6;

export type HoldState = {
  /** A hold is under way. */
  active: boolean;
  /** 0–100. */
  progress: number;
  /** Whole seconds left to show, or null when nothing is being held. */
  secondsLeft: number | null;
  /** True once, on the reading that completes the hold. */
  done: boolean;
};

const IDLE: HoldState = { active: false, progress: 0, secondsLeft: null, done: false };

export class SteadyHold {
  private startedAt: number | null = null;
  private lastGoodAt = 0;
  private samples = 0;

  constructor(
    private readonly holdMs = HOLD_LOCK_MS,
    private readonly graceMs = HOLD_GRACE_MS,
    private readonly minSamples = HOLD_MIN_SAMPLES,
  ) {}

  reset(): void {
    this.startedAt = null;
    this.lastGoodAt = 0;
    this.samples = 0;
  }

  /**
   * Feed one reading. `ready` means every check passed on this frame.
   * `canFinish` lets a caller keep holding at the end until it has all it needs.
   */
  update(ready: boolean, now: number, canFinish = true): HoldState {
    if (!ready) {
      if (this.startedAt === null) return IDLE;
      if (now - this.lastGoodAt > this.graceMs) {
        this.reset();
        return IDLE;
      }
      return this.snapshot(now, false);
    }

    if (this.startedAt === null || now - this.lastGoodAt > HOLD_MAX_GAP_MS) {
      this.startedAt = now;
      this.samples = 0;
    }
    this.lastGoodAt = now;
    this.samples += 1;

    // Never completes on a bad frame: the frame about to be captured is this one.
    const done =
      canFinish && now - this.startedAt >= this.holdMs && this.samples >= this.minSamples;
    const state = this.snapshot(now, done);
    if (done) this.reset();
    return state;
  }

  private snapshot(now: number, done: boolean): HoldState {
    const elapsed = now - (this.startedAt ?? now);
    return {
      active: true,
      progress: Math.min(100, Math.max(0, Math.round((elapsed / this.holdMs) * 100))),
      secondsLeft: Math.max(1, Math.ceil((this.holdMs - elapsed) / 1000)),
      done,
    };
  }
}
