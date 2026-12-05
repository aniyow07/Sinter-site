import { Section } from './Section';
import styles from './content.module.css';

// placeholders until screenshots of the app are taken
export function Screenshots() {
  return (
    <Section id="shots" title="The app">
      <div className="wrap">
        <div className={styles.shots}>
          <figure className={styles.shot}><span className="mono">Jam screen screenshot</span></figure>
          <div className={styles.shotsSide}>
            <figure className={styles.shot}><span className="mono">Library screenshot</span></figure>
            <figure className={styles.shot}><span className="mono">Themes screenshot</span></figure>
          </div>
        </div>
      </div>
    </Section>
  );
}
