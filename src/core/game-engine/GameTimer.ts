type Clock = () => number;
type Cancel = () => void;
interface Task { deadline: number; callback: () => void }

export interface RoundTimer {
  elapsedMs: () => number;
  remainingMs: () => number | null;
  cancel: Cancel;
}

/** Stopwatch and scheduler sharing a single clock of active (unpaused) time. */
export class GameTimer {
  private accumulated = 0;
  private runningSince: number | null = null;
  private tasks = new Map<symbol, Task>();
  private wakeup: ReturnType<typeof setTimeout> | undefined;
  private roundStops = new Set<Cancel>();

  constructor(
    private readonly now: Clock = () => performance.now(),
    private readonly canAdvance: () => boolean = () => true,
  ) {}

  get running() { return this.runningSince !== null; }
  get elapsedMs() {
    return this.accumulated + (this.runningSince === null ? 0 : Math.max(0, this.now() - this.runningSince));
  }

  start() { this.resume(); }

  pause() {
    if (this.runningSince === null) return;
    this.accumulated = this.elapsedMs;
    this.runningSince = null;
    this.clearWakeup();
  }

  resume() {
    if (this.running || !this.canAdvance()) return;
    this.runningSince = this.now();
    this.arm();
  }

  reset() {
    this.cleanup();
    this.accumulated = 0;
  }

  cleanup() {
    this.pause();
    this.clearWakeup();
    this.tasks.clear();
    for (const stop of this.roundStops) stop();
    this.roundStops.clear();
  }

  delay(ms: number, callback: () => void): Cancel {
    if (!Number.isFinite(ms) || ms < 0) throw new RangeError('Invalid delay');
    const id = Symbol();
    this.tasks.set(id, { deadline: this.elapsedMs + ms, callback });
    this.arm();
    return () => {
      if (this.tasks.delete(id)) this.arm();
    };
  }

  countdown(durationMs: number, onExpire: () => void): RoundTimer {
    return this.round(durationMs, onExpire);
  }

  /** A round can be timed or untimed and canceled independently of the session. */
  round(durationMs: number | null = null, onExpire?: () => void): RoundTimer {
    if (durationMs !== null && (!Number.isFinite(durationMs) || durationMs < 0)) {
      throw new RangeError('Invalid round duration');
    }
    const start = this.elapsedMs;
    let stoppedAt: number | undefined;
    const elapsedMs = () => Math.max(0, Math.min(durationMs ?? Infinity, (stoppedAt ?? this.elapsedMs) - start));
    const stop = () => {
      stoppedAt ??= this.elapsedMs;
      this.roundStops.delete(stop);
    };
    this.roundStops.add(stop);
    const cancelDelay = durationMs === null ? () => {} : this.delay(durationMs, () => {
      stoppedAt = start + durationMs;
      this.roundStops.delete(stop);
      onExpire?.();
    });
    return {
      elapsedMs,
      remainingMs: () => durationMs === null ? null : durationMs - elapsedMs(),
      cancel: () => {
        stop();
        cancelDelay();
      },
    };
  }

  private clearWakeup() {
    if (this.wakeup !== undefined) clearTimeout(this.wakeup);
    this.wakeup = undefined;
  }

  private arm() {
    this.clearWakeup();
    if (!this.running || !this.tasks.size) return;
    const next = Math.min(...Array.from(this.tasks.values(), task => task.deadline));
    const remaining = Math.max(0, next - this.elapsedMs);
    this.wakeup = setTimeout(this.flush, Math.min(remaining, 2147483647));
  }

  private flush = () => {
    this.wakeup = undefined;
    if (!this.running) return;
    if (!this.canAdvance()) {
      this.pause();
      return;
    }
    try {
      const due = [...this.tasks.entries()]
        .filter(([, task]) => task.deadline <= this.elapsedMs)
        .sort((a, b) => a[1].deadline - b[1].deadline);
      for (const [id, task] of due) {
        if (!this.running) break;
        if (!this.canAdvance()) {
          this.pause();
          break;
        }
        if (this.tasks.get(id) !== task) continue;
        this.tasks.delete(id);
        task.callback();
      }
    } finally {
      this.arm();
    }
  };
}
