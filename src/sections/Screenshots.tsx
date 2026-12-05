import { Section } from './Section';
import styles from './content.module.css';

const base = import.meta.env.BASE_URL;
const SHOTS = [
  { file: 'jam', name: 'Jam.', alt: 'The jam screen: a grid of pads with waveforms, one row per song, effect keys on the right', text: 'Songs down the side, parts across the top, effect keys on the right. Every pad shows its part.' },
  { file: 'library', name: 'Songs.', alt: 'The song list, each song with its tempo and key and a dot for how well it fits', text: 'Every split song, with its tempo and key. A dot shows how well it fits the songs you picked.' },
  { file: 'mix', name: 'Mix.', alt: 'The mix screen with export lengths, a fade out and the effect keys', text: 'Export 8 to 64 bars with a fade out, set up the effect keys, keep every song at the same loudness.' },
];

export function Screenshots() {
  return (
    <Section id="shots" title="The app" lead="Built to feel like a sampler on your desk: big keys, a lit display, everything one press away.">
      <div className="wrap">
        <div className={styles.shots}>
          {SHOTS.map((s) => (
            <figure key={s.file}>
              <img src={`${base}shots/${s.file}.webp`} alt={s.alt} width={2000} height={1215} loading="lazy" decoding="async" />
              <figcaption><b>{s.name}</b> {s.text}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Section>
  );
}
