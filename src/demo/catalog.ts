// What the demo can play: 16-bar clips of each song, split by Sinter and
// locked offline to one tempo and key, under public/audio/<id>/<stem>.mp3.

export const DEMO = { title: 'Daft Punk jam', bpm: 120, key: 'F# minor', bars: 16 } as const;

export interface Stem {
  id: string;
  name: string;
  short: string;
}

export const STEMS: readonly Stem[] = [
  { id: 'vocals', name: 'Vocals', short: 'Voc' },
  { id: 'drums', name: 'Drums', short: 'Dru' },
  { id: 'bass', name: 'Bass', short: 'Bas' },
  { id: 'other', name: 'Other', short: 'Oth' },
];

export interface Song {
  id: string;
  title: string;
}

export const SONGS: readonly Song[] = [
  { id: 'hbfs', title: 'Harder Better Faster Stronger' },
  { id: 'digital-love', title: 'Digital Love' },
  { id: 'crescendolls', title: 'Crescendolls' },
  { id: 'high-life', title: 'High Life' },
  { id: 'aerodynamic', title: 'Aerodynamic' },
  { id: 'too-long', title: 'Too Long' },
  { id: 'voyager', title: 'Voyager' },
  { id: 'face-to-face', title: 'Face to Face' },
  { id: 'get-lucky', title: 'Get Lucky' },
  { id: 'short-circuit', title: 'Short Circuit' },
];

/** How many songs the jam holds at once: the 3D unit in the hero has four rows. */
export const ROWS = 4;

/** Where a stem clip lives on the site. */
export const clipUrl = (song: Song, stem: Stem): string => `${import.meta.env.BASE_URL}audio/${song.id}/${stem.id}.mp3`;

/** Loop regions of the clip, in bars: the section keys of the demo. */
export const SECTIONS = [
  { name: 'Whole clip', from: 0, to: 16 },
  { name: 'First half', from: 0, to: 8 },
  { name: 'Second half', from: 8, to: 16 },
  { name: 'Last 4 bars', from: 12, to: 16 },
] as const;

export interface Effect {
  id: string;
  name: string;
  /** keyboard key that holds the effect */
  key: string;
}

export const EFFECTS: readonly Effect[] = [
  { id: 'stutter', name: 'Stutter', key: '1' },
  { id: 'gate', name: 'Gate', key: '2' },
  { id: 'tapestop', name: 'Tape stop', key: '3' },
];
