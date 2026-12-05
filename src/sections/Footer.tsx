import styles from './content.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <span>Sinter, made by Ani.</span>
        <span>Free, no account.</span>
      </div>
    </footer>
  );
}
