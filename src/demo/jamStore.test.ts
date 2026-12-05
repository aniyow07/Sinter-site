import { describe, expect, it } from 'vitest';
import { createJamStore, lcdPartLine } from './jamStore';

describe('jam store', () => {
  it('starts with one song per stem and the chorus', () => {
    const jam = createJamStore();
    expect(jam.get().active).toEqual([0, 2, 1, 3]);
    expect(lcdPartLine(jam.get())).toBe('Song A / Vocals / Chorus');
  });

  it('plays at most one song per stem column', () => {
    const jam = createJamStore();
    jam.togglePad(3, 0); // Song D vocals replaces Song A vocals
    expect(jam.get().active[0]).toBe(3);
    expect(jam.get().focus).toEqual({ song: 3, stem: 0 });
    jam.togglePad(3, 0); // pressing it again silences the column
    expect(jam.get().active[0]).toBeNull();
  });

  it('clamps volumes and only releases the effect that is held', () => {
    const jam = createJamStore();
    jam.setVolume(1, 1.5);
    expect(jam.get().volumes[1]).toBe(1);
    jam.holdEffect('stutter');
    jam.releaseEffect('filter');
    expect(jam.get().effect).toBe('stutter');
    jam.releaseEffect('stutter');
    expect(jam.get().effect).toBeNull();
  });

  it('notifies subscribers on change', () => {
    const jam = createJamStore();
    let calls = 0;
    const unsubscribe = jam.subscribe(() => calls++);
    jam.setSection(1);
    unsubscribe();
    jam.setSection(2);
    expect(calls).toBe(1);
  });
});
