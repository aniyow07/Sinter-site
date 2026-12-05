import { LOOKS, setLook, useLook } from './look';
import styles from './LookSwitch.module.css';

/** Light/dark switch in the nav. */
export function LookSwitch() {
  const look = useLook();
  return (
    <div className={styles.switch} role="group" aria-label="Page look">
      {LOOKS.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={look === id} onClick={() => setLook(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}
