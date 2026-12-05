import { useEffect, useState } from 'react';
import type { Transport } from '../lib/transport';

const HIT_LENGTH = 0.12; // share of a beat an active pad flashes for

/**
 * The current beat and whether we are in the short flash at its start.
 * Re-renders only when either changes (about twice a beat), not every frame.
 */
const STOPPED = { beat: null, hit: false } as const;

export function useBeat(transport: Transport, playing: boolean): { beat: number | null; hit: boolean } {
  const [beat, setBeat] = useState<{ beat: number | null; hit: boolean }>(STOPPED);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const pos = transport.position();
      if (pos) {
        const next = { beat: pos.beat, hit: pos.phase < HIT_LENGTH };
        setBeat((old) => (old.beat === next.beat && old.hit === next.hit ? old : next));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setBeat(STOPPED);
    };
  }, [transport, playing]);
  return playing ? beat : STOPPED;
}
