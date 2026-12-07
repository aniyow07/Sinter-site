// Plays the demo with Web Audio. The clips are already at one tempo and key,
// so playing parts together only needs one clock: every part starts at the
// same point of the loop, and every change lands on the next beat.
//
// Graph: part sources -> part gain (pad on/off, 10 ms ramps) -> column gain
// (fader) -> master -> gate -> limiter -> speakers.
import type { Transport } from '../lib/transport';
import { clipUrl, DEMO, SECTIONS, SONGS, STEMS } from './catalog';
import type { JamState, JamStore } from './jamStore';

const RAMP = 0.01; // seconds, for every gain change
const LOOKAHEAD = 0.03; // seconds between "now" and the earliest scheduled change
const SECONDS_PER_BEAT = 60 / DEMO.bpm;
const SECONDS_PER_BAR = 4 * SECONDS_PER_BEAT;

interface Voice {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/** Fader position to gain: a gentle curve so the bottom of the fader is usable. */
const faderGain = (v: number): number => v * v;

export class DemoAudio {
  private ctx: AudioContext | null = null;
  private columns: GainNode[] = [];
  private master!: GainNode;
  private gate!: GainNode;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  /** what is sounding (or about to) per stem column */
  private voices: (Voice & { song: number } | null)[] = STEMS.map(() => null);
  /** when bar 1 of the loop started, in AudioContext time */
  private origin = 0;
  private section = 0;
  private stopped = false; // tape stop held
  private rolling = false; // stutter held
  private gateTimer = 0;
  private last: JamState;
  private readonly unsubscribe: () => void;

  private readonly jam: JamStore;
  private readonly transport: Transport;

  constructor(jam: JamStore, transport: Transport) {
    this.jam = jam;
    this.transport = transport;
    this.last = jam.get();
    this.unsubscribe = jam.subscribe(() => this.onJam());
  }

  get playing(): boolean {
    return this.transport.playing;
  }

  /** Start or stop. Call from a click: browsers only allow audio after one. */
  async toggle(): Promise<void> {
    if (this.transport.playing) {
      this.stopAll();
      this.transport.stop();
      return;
    }
    const ctx = this.ensureContext();
    await ctx.resume();
    const state = this.jam.get();
    // load what the mix needs before starting, so everything comes in together
    await Promise.all(state.active.map((song, stem) => (song === null ? null : this.load(song, stem))));
    this.origin = ctx.currentTime + 0.1;
    this.section = state.section;
    this.transport.setClock(() => ctx.currentTime);
    this.transport.playAt(this.origin);
    state.active.forEach((song, stem) => song !== null && this.startVoice(song, stem, this.origin));
    this.applyEffect(state.effect);
    this.last = state;
  }

  dispose(): void {
    this.unsubscribe();
    this.stopAll();
    void this.ctx?.close();
  }

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    // iPhones mute web audio when the ring switch is on silent unless the page says it plays media
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    this.master = new GainNode(ctx, { gain: 0.55 });
    this.gate = new GainNode(ctx, { gain: 1 });
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -6, knee: 0, ratio: 20, attack: 0.002, release: 0.12 });
    this.master.connect(this.gate).connect(limiter).connect(ctx.destination);
    this.columns = STEMS.map((_, c) => {
      const g = new GainNode(ctx, { gain: faderGain(this.jam.get().volumes[c]) });
      g.connect(this.master);
      return g;
    });
    this.ctx = ctx;
    return ctx;
  }

  private load(song: number, stem: number): Promise<AudioBuffer> {
    const url = clipUrl(SONGS[song], STEMS[stem]);
    let buffer = this.buffers.get(url);
    if (!buffer) {
      const ctx = this.ensureContext();
      buffer = fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`${url}: ${r.status}`);
          return r.arrayBuffer();
        })
        .then((data) => ctx.decodeAudioData(data));
      buffer.catch(() => this.buffers.delete(url)); // try again next press
      this.buffers.set(url, buffer);
    }
    return buffer;
  }

  /** The next beat line at least LOOKAHEAD from now. */
  private nextBeat(): number {
    const now = this.ctx!.currentTime + LOOKAHEAD;
    return this.origin + Math.ceil((now - this.origin) / SECONDS_PER_BEAT) * SECONDS_PER_BEAT;
  }

  /** Where in the clip a part started at `when` must play from, for the current loop region. */
  private offsetAt(when: number): number {
    const { from, to } = SECTIONS[this.section];
    const length = (to - from) * SECONDS_PER_BAR;
    const t = (((when - this.origin) % length) + length) % length;
    return from * SECONDS_PER_BAR + t;
  }

  private startVoice(song: number, stem: number, when: number): void {
    const ctx = this.ctx!;
    const url = clipUrl(SONGS[song], STEMS[stem]);
    const pending = this.buffers.get(url);
    if (!pending) return;
    const gain = new GainNode(ctx, { gain: 0 });
    gain.connect(this.columns[stem]);
    const voice = { song, gain, source: null as unknown as AudioBufferSourceNode };
    this.voices[stem] = voice;
    void pending.then((buffer) => {
      if (this.voices[stem] !== voice || !this.transport.playing) return;
      // a clip that loaded late comes in on the next beat after it arrived
      const at = Math.max(when, ctx.currentTime + LOOKAHEAD) === when ? when : this.nextBeat();
      const { from, to } = SECTIONS[this.section];
      const source = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: from * SECONDS_PER_BAR, loopEnd: to * SECONDS_PER_BAR });
      source.connect(gain);
      source.start(at, this.offsetAt(at));
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(1, at + RAMP);
      voice.source = source;
      if (this.stopped) source.playbackRate.value = 0.0001;
    }, () => {
      if (this.voices[stem] === voice) this.voices[stem] = null;
    });
  }

  private stopVoice(stem: number, when: number): void {
    const voice = this.voices[stem];
    if (!voice) return;
    this.voices[stem] = null;
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, when);
    voice.gain.gain.linearRampToValueAtTime(0, when + RAMP);
    voice.source?.stop(when + RAMP + 0.005);
  }

  private stopAll(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    STEMS.forEach((_, stem) => this.stopVoice(stem, now));
    this.applyEffect(null);
  }

  private onJam(): void {
    const state = this.jam.get();
    const before = this.last;
    this.last = state;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    state.volumes.forEach((v, c) => {
      if (v === before.volumes[c]) return;
      const g = this.columns[c].gain;
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(faderGain(v), now + RAMP);
    });

    if (state.effect !== before.effect) this.applyEffect(state.effect);

    // preload a pressed part even while stopped, so Play starts quickly
    state.active.forEach((song, stem) => song !== null && void this.load(song, stem).catch(() => {}));
    if (!this.transport.playing) return;

    if (state.section !== before.section) {
      // a new loop region: every part restarts in it on the next bar line
      const bar = this.origin + Math.ceil((now + LOOKAHEAD - this.origin) / SECONDS_PER_BAR) * SECONDS_PER_BAR;
      this.voices.forEach((_, stem) => this.stopVoice(stem, bar));
      this.origin = bar; // the region starts on that bar
      this.section = state.section;
      state.active.forEach((song, stem) => song !== null && this.startVoice(song, stem, bar));
      return;
    }

    state.active.forEach((song, stem) => {
      if (song === before.active[stem]) return;
      const at = this.nextBeat();
      this.stopVoice(stem, at);
      if (song !== null) this.startVoice(song, stem, at);
    });
  }

  private applyEffect(effect: string | null): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const sixteenth = SECONDS_PER_BEAT / 4;
    // the next 1/16 line from now, on the loop's grid
    const nextSixteenth = () => this.origin + Math.ceil((this.ctx!.currentTime + LOOKAHEAD - this.origin) / sixteenth) * sixteenth;

    // gate: chop the mix into 1/16 notes, on the grid
    window.clearInterval(this.gateTimer);
    const g = this.gate.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(1, now + RAMP);
    if (effect === 'gate') {
      let t = nextSixteenth();
      const schedule = () => {
        const until = this.ctx!.currentTime + 0.3;
        for (; t < until; t += sixteenth) {
          g.setValueAtTime(1, t);
          g.linearRampToValueAtTime(0, t + sixteenth * 0.55);
          g.setValueAtTime(0, t + sixteenth * 0.9);
          g.linearRampToValueAtTime(1, t + sixteenth);
        }
      };
      schedule();
      this.gateTimer = window.setInterval(schedule, 100);
    }

    // stutter: a beat roll. Every part repeats the 1/8 note that starts on
    // the next 1/16 line until released, then rejoins the song in time.
    const wasRolling = this.rolling;
    this.rolling = effect === 'stutter';
    if (this.rolling && !wasRolling && this.transport.playing) {
      const at = nextSixteenth();
      const from = this.offsetAt(at);
      this.voices.forEach((v) => {
        if (!v?.source) return;
        v.source.loopStart = from;
        v.source.loopEnd = from + 2 * sixteenth;
      });
    } else if (!this.rolling && wasRolling && this.transport.playing) {
      const at = this.nextBeat();
      this.voices.forEach((v, stem) => {
        if (!v) return;
        this.stopVoice(stem, at);
        this.startVoice(v.song, stem, at);
      });
    }

    // tape stop: slow every part to a halt; on release they come back in time
    const wasStopped = this.stopped;
    this.stopped = effect === 'tapestop';
    if (this.stopped && !wasStopped) {
      this.voices.forEach((v) => {
        if (!v?.source) return;
        const r = v.source.playbackRate;
        r.setValueAtTime(1, now);
        r.exponentialRampToValueAtTime(0.0001, now + 2 * SECONDS_PER_BEAT);
      });
      this.master.gain.setValueAtTime(this.master.gain.value, now + 1.5 * SECONDS_PER_BEAT);
      this.master.gain.linearRampToValueAtTime(0, now + 2 * SECONDS_PER_BEAT);
    } else if (!this.stopped && wasStopped && this.transport.playing) {
      const at = this.nextBeat();
      this.voices.forEach((v, stem) => {
        if (!v) return;
        this.stopVoice(stem, now);
        this.startVoice(v.song, stem, at);
      });
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(0, at);
      this.master.gain.linearRampToValueAtTime(0.55, at + RAMP);
    }
  }
}
