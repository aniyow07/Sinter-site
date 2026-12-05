import { LookSwitch } from '../look/LookSwitch';
import styles from './Nav.module.css';

const LINKS = [
  { href: '#demo', label: 'Demo' },
  { href: '#shots', label: 'The app' },
  { href: '#how', label: 'How it works' },
  { href: '#tech', label: 'Under the hood' },
  { href: '#download', label: 'Download' },
];

export function Nav() {
  return (
    <header className={styles.nav}>
      <div className="wrap">
        <a className={styles.logo} href="#top" aria-label="Sinter home">sinter</a>
        <nav className={styles.links} aria-label="Sections">
          {LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <LookSwitch />
      </div>
    </header>
  );
}
