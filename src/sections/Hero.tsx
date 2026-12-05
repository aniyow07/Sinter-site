import { lazy, Suspense, useRef } from 'react';
import type { JamStore } from '../demo/jamStore';
import type { Transport } from '../lib/transport';
import { ErrorBoundary } from '../lib/ErrorBoundary';
import styles from './Hero.module.css';

// three.js is the heaviest part of the page: load it after the text is up
const Sampler3D = lazy(() => import('../hero3d/Sampler3D'));

const SPECS = [
  { label: 'Stems', value: '4' },
  { label: 'Split time', value: '~3 min' },
  { label: 'Runs on', value: 'your PC' },
  { label: 'Price', value: 'Free' },
];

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
            <a className="btn" href="#demo">Try it in your browser</a>
            <a className="btn btn--alt" href="#download">Download for Windows</a>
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
        <dl className={styles.specs}>
          {SPECS.map((s) => (
            <div key={s.label}><dt className="mono">{s.label}</dt><dd>{s.value}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}
