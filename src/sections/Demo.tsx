import { JamPanel } from '../demo/JamPanel';
import type { JamStore } from '../demo/jamStore';
import type { Transport } from '../lib/transport';
import { Section } from './Section';
import styles from './content.module.css';

export function Demo({ jam, transport }: { jam: JamStore; transport: Transport }) {
  return (
    <Section id="demo" title="Play it right here"
      lead="Tap pads to bring parts in and out. Every part follows one tempo and one key, like in the app.">
      <div className={`wrap wrap--wide ${styles.demoScroll}`}>
        <JamPanel jam={jam} transport={transport} />
      </div>
      <div className="wrap">
        <p className={styles.hint}>Hold 1, 2 or 3 for effects. The songs here are short sections, split by Sinter.</p>
      </div>
    </Section>
  );
}
