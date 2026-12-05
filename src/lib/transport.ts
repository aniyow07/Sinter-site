import { useSyncExternalStore } from 'react';

/** Where the transport is, in beats since Play. */
export interface Position {
  beats: number;
  beat: number;
  /** 0..1 through the current beat */
  phase: number;
  bar: number;
}

export type Clock = () => number; // seconds

/**
 * Musical clock shared by the demo panel and the 3D hero. The time source is
 * injectable: today it is performance.now(); once the demo plays audio it
 * becomes the AudioContext's currentTime, so lights follow the sound exactly.
 */
export class Transport {
  readonly bpm: number;
  readonly beatsPerBar: number;
  private now: Clock;
  private startedAt: number | null = null;
  private readonly listeners = new Set<() => void>();

  constructor({ bpm, beatsPerBar = 4, clock = () => performance.now() / 1000 }: { bpm: number; beatsPerBar?: number; clock?: Clock }) {
    this.bpm = bpm;
    this.beatsPerBar = beatsPerBar;
    this.now = clock;
  }

  get playing(): boolean {
    return this.startedAt !== null;
  }

  play(): void {
    if (this.startedAt !== null) return;
    this.startedAt = this.now();
    this.emit();
  }

  /** Start counting from a given clock time (the audio engine starts on a scheduled beat). */
  playAt(time: number): void {
    if (this.startedAt !== null) return;
    this.startedAt = time;
    this.emit();
  }

  stop(): void {
    if (this.startedAt === null) return;
    this.startedAt = null;
    this.emit();
  }

  toggle(): void {
    if (this.playing) this.stop();
    else this.play();
  }

  /** The current position while playing, else null. */
  position(): Position | null {
    if (this.startedAt === null) return null;
    const beats = Math.max(0, ((this.now() - this.startedAt) * this.bpm) / 60);
    const beat = Math.floor(beats);
    return { beats, beat, phase: beats - beat, bar: Math.floor(beat / this.beatsPerBar) };
  }

  setClock(clock: Clock): void {
    this.now = clock;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}

/** Re-renders on play/stop (not on every beat: animate beats in a frame loop). */
export function usePlaying(transport: Transport): boolean {
  return useSyncExternalStore(transport.subscribe, () => transport.playing);
}
