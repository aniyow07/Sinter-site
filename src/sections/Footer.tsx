import styles from './content.module.css';
import { VIDEO_URL } from './Video';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <span>Sinter, made by Ani.</span>
        <a href={VIDEO_URL} target="_blank" rel="noopener">Demo video on YouTube</a>
      </div>
    </footer>
  );
}
