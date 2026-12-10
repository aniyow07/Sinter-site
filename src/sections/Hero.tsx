import { lazy, Suspense, useRef } from 'react';
import type { JamStore } from '../demo/jamStore';
import type { Transport } from '../lib/transport';
import { ErrorBoundary } from '../lib/ErrorBoundary';
import styles from './Hero.module.css';

// three.js is the heaviest part of the page: load it after the text is up
const Sampler3D = lazy(() => import('../hero3d/Sampler3D'));


export function Hero({ jam, transport }: { jam: JamStore; transport: Transport }) {
  const text = useRef<HTMLDivElement>(null);
  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.body}`}>
        <div className={styles.text} ref={text}>
          <h1>Split any song.<br />Jam with the parts.</h1>
          <p className="lead">
            Sinter splits songs into vocals, drums, bass and other on your own GPU, then locks them to one tempo and key so you can mash them up live.
          </p>
          <div className={styles.actions}>
            <a className="btn" href="#video">Watch the demo</a>
            <a className="btn btn--alt" href="#demo">Try it in your browser</a>
          </div>
        </div>
      </div>
      <div className={styles.stage} aria-hidden="true">
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Sampler3D jam={jam} transport={transport} textRef={text} />
          </Suspense>
        </ErrorBoundary>
      </div>
      <div className={`wrap ${styles.foot}`}>
        <p className={styles.note}><b>A Windows desktop app.</b> Runs on your own graphics card. No account, nothing uploaded.</p>
      </div>
    </section>
  );
}
