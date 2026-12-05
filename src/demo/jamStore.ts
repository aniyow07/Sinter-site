// State of the demo jam and the actions that change it. Like the app, each
// stem column plays at most one song at a time, and the jam holds a few
// chosen songs, one pad row each.
import { createStore, type Store } from '../lib/store';
import { ROWS, SECTIONS, SONGS, STEMS } from './catalog';

export interface PadRef {
  song: number;
  stem: number;
}

export interface JamState {
  /** the chosen songs (indices into SONGS), one pad row each, top to bottom */
  songs: number[];
  /** song index per stem column, null = silent */
  active: (number | null)[];
  section: number;
  /** 0..1 per stem */
  volumes: number[];
  /** last pad touched, shown on the LCD */
  focus: PadRef;
  /** id of the effect key being held */
  effect: string | null;
}

// Harder Better Faster Stronger, Digital Love, Crescendolls, Get Lucky
const STARTING_SONGS = [0, 1, 2, 8];
// vocals: Harder Better Faster Stronger, drums: Crescendolls, bass: Get Lucky, other: Digital Love
const STARTING_MIX = [0, 2, 8, 1];

export interface JamStore extends Store<JamState> {
  /** Adds or removes a song. Returns false when the jam is already full. */
  chooseSong(song: number): boolean;
  togglePad(song: number, stem: number): void;
  setSection(section: number): void;
  setVolume(stem: number, value: number): void;
  holdEffect(effect: string): void;
  releaseEffect(effect: string): void;
}

export function createJamStore(): JamStore {
  const store = createStore<JamState>({
    songs: STARTING_SONGS,
    active: STEMS.map((_, stem) => STARTING_MIX[stem] ?? null),
    section: 0,
    volumes: STEMS.map(() => 0.8),
    focus: { song: 0, stem: 0 },
    effect: null,
  });

  return {
    ...store,
    chooseSong(song) {
      const { songs, active, focus } = store.get();
      if (!songs.includes(song)) {
        if (songs.length >= ROWS) return false;
        store.set({ songs: [...songs, song] });
        return true;
      }
      // taking a song out silences its parts
      const left = songs.filter((s) => s !== song);
      store.set({
        songs: left,
        active: active.map((s) => (s === song ? null : s)),
        focus: focus.song === song && left.length > 0 ? { song: left[0], stem: focus.stem } : focus,
      });
      return true;
    },
    togglePad(song, stem) {
      store.set(({ active }) => ({
        active: active.map((s, i) => (i !== stem ? s : s === song ? null : song)),
        focus: { song, stem },
      }));
    },
    setSection(section) {
      store.set({ section });
    },
    setVolume(stem, value) {
      const v = Math.min(1, Math.max(0, value));
      store.set(({ volumes }) => ({ volumes: volumes.map((old, i) => (i === stem ? v : old)) }));
    },
    holdEffect(effect) {
      store.set({ effect });
    },
    releaseEffect(effect) {
      if (store.get().effect === effect) store.set({ effect: null });
    },
  };
}

/** Second LCD line: "Get Lucky / Bass / Whole clip". */
export const lcdPartLine = ({ focus, section }: Pick<JamState, 'focus' | 'section'>): string =>
  `${SONGS[focus.song].title} / ${STEMS[focus.stem].name} / ${SECTIONS[section].name}`;
