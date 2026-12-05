import { Section } from './Section';
import styles from './content.module.css';

const STEPS = [
  { title: 'Split', text: 'Any song becomes 4 stems (vocals, drums, bass, other) with two AI models, on your own GPU in about 3 minutes.' },
  { title: 'Lock', text: 'Sinter finds every beat, bar 1, the key and the sections, then stretches each part to the song that leads.' },
  { title: 'Jam', text: 'Pads, scenes, effects and key shift. Record what you play and export it.' },
];

export function HowItWorks() {
  return (
    <Section id="how" title="How it works">
      <div className="wrap">
        <div className={styles.steps}>
          {STEPS.map((step, i) => (
            <article key={step.title} className={styles.card}>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
