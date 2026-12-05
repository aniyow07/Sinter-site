// The playable jam panel: the app's jam screen, cut down for the browser.
// No audio yet: the panel only drives the jam state; an audio engine will
// subscribe to the same state later.
import { useRef, type KeyboardEvent } from 'react';
import { useStore } from '../lib/store';
import { usePlaying, type Transport } from '../lib/transport';
import { DEMO, EFFECTS, SECTIONS, SONGS, STEMS, type Effect } from './catalog';
import { lcdPartLine, type JamStore } from './jamStore';
import { useBeat } from './useBeat';
import styles from './JamPanel.module.css';

interface Props {
  jam: JamStore;
  transport: Transport;
}

/** An effect key that applies its effect while held, by pointer or keyboard. */
function EffectKey({ effect, held, jam }: { effect: Effect; held: boolean; jam: JamStore }) {
  const press = () => jam.holdEffect(effect.id);
  const release = () => jam.releaseEffect(effect.id);
  const onKey = (e: KeyboardEvent, down: boolean) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (down) press();
    else release();
  };
  return (
    <button
      type="button" className="key" aria-pressed={held} title={`Hold to apply (or hold ${effect.key})`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(); }}
      onPointerUp={release} onPointerCancel={release} onBlur={release}
      onKeyDown={(e) => onKey(e, true)} onKeyUp={(e) => onKey(e, false)}
    >
      {effect.key} {effect.name}
    </button>
  );
}

export function JamPanel({ jam, transport }: Props) {
  const state = useStore(jam);
  const playing = usePlaying(transport);
  const { beat, hit } = useBeat(transport, playing);
  const held = useRef<string | null>(null);

  // number keys 1-3 hold effects while focus is inside the panel
  const onKeyDown = (e: KeyboardEvent) => {
    const fx = EFFECTS.find((f) => f.key === e.key);
    if (!fx || e.repeat) return;
    held.current = fx.id;
    jam.holdEffect(fx.id);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const fx = EFFECTS.find((f) => f.key === e.key);
    if (fx) jam.releaseEffect(fx.id);
  };

  return (
    <div className={styles.jam} role="group" aria-label="Sinter web demo" onKeyDown={onKeyDown} onKeyUp={onKeyUp}>
      <div className={styles.brand} aria-hidden="true">sinter</div>

      <div className={styles.top}>
        <div className="lcd" aria-live="polite">
          <div className="lcd__row"><span>{DEMO.title}</span><span>{DEMO.bpm} BPM</span></div>
          <div className="lcd__row"><span>{lcdPartLine(state)}</span><span>{DEMO.key}</span></div>
        </div>
        <div className={styles.leds} aria-hidden="true">
          {Array.from({ length: transport.beatsPerBar }, (_, i) => (
            <span key={i} className={`led${beat !== null && beat % transport.beatsPerBar === i ? ' is-on' : ''}`} />
          ))}
        </div>
        <div className={styles.fx}>
          {EFFECTS.map((fx) => <EffectKey key={fx.id} effect={fx} held={state.effect === fx.id} jam={jam} />)}
        </div>
      </div>

      <ol className={styles.songs}>
        {SONGS.map((song) => <li key={song.id} className="tape">{song.title}</li>)}
      </ol>

      <div>
        <div className={styles.heads} aria-hidden="true">
          {STEMS.map((stem) => <span key={stem.id}>{stem.name}</span>)}
        </div>
        <div className={styles.grid}>
          {SONGS.map((song, s) => STEMS.map((stem, c) => {
            const on = state.active[c] === s;
            return (
              <button
                key={`${song.id}-${stem.id}`} type="button" aria-pressed={on} aria-label={`${song.title} ${stem.name}`}
                className={`${styles.pad}${on && hit ? ` ${styles.hit}` : ''}`}
                onClick={() => jam.togglePad(s, c)}
              />
            );
          }))}
        </div>
      </div>

      <div className={styles.mixer}>
        <div className={styles.mixerTitle}>Volume</div>
        <div className={styles.faders}>
          {STEMS.map((stem, c) => (
            <label key={stem.id} className={styles.fader}>
              <input
                type="range" min={0} max={100} step={1} aria-label={`${stem.name} volume`}
                value={Math.round(state.volumes[c] * 100)}
                onChange={(e) => jam.setVolume(c, Number(e.target.value) / 100)}
              />
              <span>{stem.short}</span>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={styles.sections}>
          {SECTIONS.map((name, i) => (
            <div key={name} className={styles.section}>
              <span className={`led led--bar${i === state.section ? ' is-on' : ''}`} />
              <button type="button" className="key" aria-pressed={i === state.section} onClick={() => jam.setSection(i)}>
                {name}
              </button>
            </div>
          ))}
        </div>
        <div className={styles.transport}>
          <button type="button" className="key key--dark key--big" onClick={() => transport.toggle()}>
            {playing ? 'Stop' : 'Play'}
          </button>
        </div>
      </div>
    </div>
  );
}
