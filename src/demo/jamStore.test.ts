import { describe, expect, it } from 'vitest';
import { createJamStore, lcdPartLine } from './jamStore';

describe('jam store', () => {
  it('starts with one song per stem and the whole clip', () => {
    const jam = createJamStore();
    expect(jam.get().active).toEqual([0, 2, 8, 1]);
    expect(lcdPartLine(jam.get())).toBe('Harder Better Faster Stronger / Vocals / Whole clip');
  });

  it('plays at most one song per stem column', () => {
    const jam = createJamStore();
    jam.togglePad(3, 0); // High Life vocals replace Harder Better Faster Stronger vocals
    expect(jam.get().active[0]).toBe(3);
    expect(jam.get().focus).toEqual({ song: 3, stem: 0 });
    jam.togglePad(3, 0); // pressing it again silences the column
    expect(jam.get().active[0]).toBeNull();
  });

  it('holds at most four songs, one row each', () => {
    const jam = createJamStore();
    expect(jam.get().songs).toEqual([0, 1, 2, 8]);
    expect(jam.chooseSong(6)).toBe(false); // full: Voyager does not fit
    expect(jam.get().songs).toEqual([0, 1, 2, 8]);
  });

  it('taking a song out silences its parts and frees its row', () => {
    const jam = createJamStore();
    jam.chooseSong(0); // Harder Better Faster Stronger out
    expect(jam.get().songs).toEqual([1, 2, 8]);
    expect(jam.get().active).toEqual([null, 2, 8, 1]);
    expect(jam.get().focus).toEqual({ song: 1, stem: 0 }); // the LCD moves to a song still in the jam
    expect(jam.chooseSong(6)).toBe(true); // Voyager takes the free row, at the bottom
    expect(jam.get().songs).toEqual([1, 2, 8, 6]);
  });

  it('clamps volumes and only releases the effect that is held', () => {
    const jam = createJamStore();
    jam.setVolume(1, 1.5);
    expect(jam.get().volumes[1]).toBe(1);
    jam.holdEffect('stutter');
    jam.releaseEffect('gate');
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
