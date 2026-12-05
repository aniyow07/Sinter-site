// What the demo can play. Songs are placeholders until the real ones are
// chosen; each will get short pre-split stem clips under public/audio/<id>/.

export const DEMO = { title: 'Web demo', bpm: 112, key: 'A minor' } as const;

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
  { id: 'song-a', title: 'Song A' },
  { id: 'song-b', title: 'Song B' },
  { id: 'song-c', title: 'Song C' },
  { id: 'song-d', title: 'Song D' },
];

export const SECTIONS = ['Whole song', 'Verse', 'Chorus', 'Bridge'] as const;

export interface Effect {
  id: string;
  name: string;
  /** keyboard key that holds the effect */
  key: string;
}

export const EFFECTS: readonly Effect[] = [
  { id: 'stutter', name: 'Stutter', key: '1' },
  { id: 'filter', name: 'Filter', key: '2' },
  { id: 'tapestop', name: 'Tape stop', key: '3' },
];
