import type { ReactNode } from 'react';
import { JamDrawing, LockDrawing, SplitDrawing } from './chain/diagrams';
import styles from './content.module.css';

const STAGES: { title: string; text: string; drawing: ReactNode }[] = [
  { title: 'Split', drawing: <SplitDrawing />, text: 'Two AI models pull out vocals, drums, bass and the rest, on your own GPU in about three minutes.' },
  { title: 'Lock', drawing: <LockDrawing />, text: 'It finds every beat and bar 1, the key and the verses and choruses, then stretches each part to one tempo.' },
  { title: 'Jam', drawing: <JamDrawing />, text: 'Each pad is one part of one song. Press them in and out, add effects, record what you play.' },
];

/** One dark panel, read left to right: split, lock, jam. */
export function HowItWorks() {
  return (
    <section className="section" id="how">
      <div className="wrap">
        <div className={styles.split}>
          <h2>One song in.<br />Four parts out.</h2>
          <p className="lead">Sinter takes a song apart, works out where its beats and bars are, and lines it up with every other song in your jam.</p>
        </div>
        <div className={styles.chain}>
          {STAGES.map((s) => (
            <div key={s.title} className={styles.stage}>
              {s.drawing}
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
