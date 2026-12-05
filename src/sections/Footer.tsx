import styles from './content.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <span>Sinter, made by Ani.</span>
        <span>Built on Mel-Band RoFormer, HT Demucs, Beat This!, SongFormer, MuQ and MusicFM.</span>
      </div>
    </footer>
  );
}
