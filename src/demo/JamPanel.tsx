// The playable jam panel: the app's jam screen, cut down for the browser.
// The panel drives the jam state; DemoAudio listens to it and plays.
import { useRef, useState, type KeyboardEvent } from 'react';
import { useStore } from '../lib/store';
import { usePlaying, type Transport } from '../lib/transport';
import { DEMO, EFFECTS, ROWS, SECTIONS, SONGS, STEMS, type Effect } from './catalog';
import type { DemoAudio } from './audio';
import { lcdPartLine, type JamStore } from './jamStore';
import { useBeat } from './useBeat';
import styles from './JamPanel.module.css';

interface Props {
  jam: JamStore;
  transport: Transport;
  audio: DemoAudio;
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
      onContextMenu={(e) => e.preventDefault()} // a long press on a phone would open the menu
      onKeyDown={(e) => onKey(e, true)} onKeyUp={(e) => onKey(e, false)}
    >
      {effect.key} {effect.name}
    </button>
  );
}

export function JamPanel({ jam, transport, audio }: Props) {
  const state = useStore(jam);
  const playing = usePlaying(transport);
  const { beat, hit } = useBeat(transport, playing);
  const held = useRef<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const onPlay = () => {
    if (status === 'loading') return;
    if (!playing) setStatus('loading');
    audio.toggle().then(() => setStatus('idle'), () => setStatus('error'));
  };
  // the song picker takes the place of the pads, like the app's Songs screen
  const [picking, setPicking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const chosen = state.songs.length;
  const closePicker = () => {
    if (chosen === 0) return;
    setPicking(false);
    setNotice(null);
  };
  const onChoose = (song: number) => {
    setNotice(jam.chooseSong(song) ? null : `${ROWS} songs at most: take one out first`);
  };

  const title = status === 'loading' ? 'Loading parts...' : status === 'error' ? 'No sound: try again'
    : picking ? `Choose ${ROWS} songs` : DEMO.title;
  const line = picking ? notice ?? `${chosen} of ${ROWS} chosen` : lcdPartLine(state);

  // number keys 1-3 hold effects while focus is inside the panel
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && picking) closePicker();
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
          <div className="lcd__row"><span>{title}</span><span>{DEMO.bpm} BPM</span></div>
          <div className="lcd__row"><span>{line}</span><span>{DEMO.key}</span></div>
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

      {picking ? (
        <div className={styles.picker}>
          <div className={styles.pickerHead}>Each song you choose becomes a row of pads, up there on the unit too.</div>
          <div className={styles.list}>
            {SONGS.map((song, s) => {
              const row = state.songs.indexOf(s);
              return (
                <button key={song.id} type="button" className={styles.song} aria-pressed={row >= 0} onClick={() => onChoose(s)}>
                  <span>{song.title}</span>
                  {row >= 0 && <span className={styles.row} aria-label={`row ${row + 1}`}>{row + 1}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <ol className={styles.songs}>
            {Array.from({ length: ROWS }, (_, row) => (
              <li key={row} className="tape">{state.songs[row] === undefined ? '' : SONGS[state.songs[row]].title}</li>
            ))}
          </ol>

          <div>
            <div className={styles.heads} aria-hidden="true">
              {STEMS.map((stem) => <span key={stem.id}>{stem.name}</span>)}
            </div>
            <div className={styles.grid}>
              {Array.from({ length: ROWS }, (_, row) => [
                // the row's song on a strip of tape above its pads; shown only when the panel stacks on small screens
                <span key={`tape-${row}`} className={`tape ${styles.rowTape}`} aria-hidden="true">
                  {state.songs[row] === undefined ? 'Empty' : SONGS[state.songs[row]].title}
                </span>,
                ...STEMS.map((stem, c) => {
                  const s = state.songs[row];
                  if (s === undefined) return <button key={`${row}-${stem.id}`} type="button" className={styles.pad} disabled aria-label="Empty row" />;
                  const on = state.active[c] === s;
                  return (
                    <button
                      key={`${SONGS[s].id}-${stem.id}`} type="button" aria-pressed={on} aria-label={`${SONGS[s].title} ${stem.name}`}
                      className={`${styles.pad}${on && hit ? ` ${styles.hit}` : ''}`}
                      onClick={() => jam.togglePad(s, c)}
                    />
                  );
                }),
              ])}
            </div>
          </div>
        </>
      )}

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
          {SECTIONS.map(({ name }, i) => (
            <div key={name} className={styles.section}>
              <span className={`led led--bar${i === state.section ? ' is-on' : ''}`} />
              <button type="button" className="key" aria-pressed={i === state.section} onClick={() => jam.setSection(i)}>
                {name}
              </button>
            </div>
          ))}
        </div>
        <div className={styles.transport}>
          <button
            type="button" className="key key--big" aria-pressed={picking} disabled={picking && chosen === 0}
            onClick={() => (picking ? closePicker() : setPicking(true))}
          >
            {picking ? 'Done' : 'Songs'}
          </button>
          <button type="button" className="key key--dark key--big" onClick={onPlay}>
            {playing ? 'Stop' : 'Play'}
          </button>
        </div>
      </div>
    </div>
  );
}
