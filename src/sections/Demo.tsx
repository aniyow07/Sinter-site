import type { DemoAudio } from '../demo/audio';
import { JamPanel } from '../demo/JamPanel';
import type { JamStore } from '../demo/jamStore';
import type { Transport } from '../lib/transport';
import { Section } from './Section';
import styles from './content.module.css';

export function Demo({ jam, transport, audio }: { jam: JamStore; transport: Transport; audio: DemoAudio }) {
  return (
    <Section id="demo" title="Play it right here"
      lead="Press Songs to pick 4 of the 10 songs, then Play and tap pads to swap parts between them. Every part is locked to one tempo and one key, and the unit at the top of the page plays along.">
      <div className={`wrap wrap--wide ${styles.demoScroll}`}>
        <JamPanel jam={jam} transport={transport} audio={audio} />
      </div>
      <div className="wrap">
        <p className={styles.hint}><span className={styles.keyHint}>Hold 1, 2 or 3 for effects.</span><span className={styles.touchHint}>Hold an effect key for effects.</span> Each song is a 16-bar clip, split and locked by Sinter. Songs by Daft Punk.</p>
      </div>
    </Section>
  );
}
