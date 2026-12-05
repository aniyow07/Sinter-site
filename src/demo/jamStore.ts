// State of the demo jam and the actions that change it. Like the app, each
// stem column plays at most one song at a time.
import { createStore, type Store } from '../lib/store';
import { SECTIONS, SONGS, STEMS } from './catalog';

export interface PadRef {
  song: number;
  stem: number;
}

export interface JamState {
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

const STARTING_MIX = [0, 2, 1, 3];

export interface JamStore extends Store<JamState> {
  togglePad(song: number, stem: number): void;
  setSection(section: number): void;
  setVolume(stem: number, value: number): void;
  holdEffect(effect: string): void;
  releaseEffect(effect: string): void;
}

export function createJamStore(): JamStore {
  const store = createStore<JamState>({
    active: STEMS.map((_, stem) => STARTING_MIX[stem] ?? null),
    section: SECTIONS.indexOf('Chorus'),
    volumes: STEMS.map(() => 0.8),
    focus: { song: 0, stem: 0 },
    effect: null,
  });

  return {
    ...store,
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

/** Second LCD line: "Song A / Vocals / Chorus". */
export const lcdPartLine = ({ focus, section }: Pick<JamState, 'focus' | 'section'>): string =>
  `${SONGS[focus.song].title} / ${STEMS[focus.stem].name} / ${SECTIONS[section]}`;
