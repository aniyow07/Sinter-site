import styles from './content.module.css';

export function Download() {
  return (
    <section className={`section ${styles.download}`} id="download">
      <div className="wrap">
        <div>
          <h2>Get Sinter</h2>
          <p className="lead">Free for Windows 10 and 11, 64-bit. An NVIDIA graphics card is best; it also runs on the CPU, slower.</p>
        </div>
        <div>
          <span className="key key--big" aria-disabled="true">Download for Windows</span>
          <p className={styles.note}>The download opens soon.</p>
        </div>
      </div>
    </section>
  );
}
