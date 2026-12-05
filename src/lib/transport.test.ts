import { describe, expect, it } from 'vitest';
import { Transport } from './transport';

describe('transport', () => {
  it('counts beats from Play at its tempo', () => {
    let now = 10;
    const transport = new Transport({ bpm: 120, clock: () => now });
    expect(transport.position()).toBeNull();
    transport.play();
    now = 11.25; // 1.25 s at 120 BPM = 2.5 beats
    expect(transport.position()).toEqual({ beats: 2.5, beat: 2, phase: 0.5, bar: 0 });
    now = 12; // beat 4 starts bar 1
    expect(transport.position()?.bar).toBe(1);
  });

  it('emits on play and stop only', () => {
    const transport = new Transport({ bpm: 100, clock: () => 0 });
    let calls = 0;
    transport.subscribe(() => calls++);
    transport.play();
    transport.play();
    transport.toggle();
    expect(calls).toBe(2);
    expect(transport.playing).toBe(false);
  });

  it('can switch to another clock', () => {
    const transport = new Transport({ bpm: 60, clock: () => 0 });
    transport.play();
    transport.setClock(() => 3);
    expect(transport.position()?.beat).toBe(3);
  });
});
