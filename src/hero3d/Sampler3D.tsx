// The 3D Sinter unit in the hero: the app's jam screen as a dark-metal
// sampler, set at an angle under a spotlight and tilted by the mouse. While
// the demo plays it mirrors the demo's pads and beat; otherwise it plays a
// short idle routine. The unit looks the same in both page looks; the look
// only changes the light and the floor.
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import * as THREE from 'three';
import type { JamStore } from '../demo/jamStore';
import type { Transport } from '../lib/transport';
import { useLook } from '../look/look';
import { computeFrame, type FrameState } from './frame';
import { Framing } from './Framing';
import { LIGHTING } from './lighting';
import { BeatLeds } from './parts/BeatLeds';
import { Body } from './parts/Body';
import { Faders } from './parts/Faders';
import { ContactShadow, Floor } from './parts/Floor';
import { Keys } from './parts/Keys';
import { Lcd } from './parts/Lcd';
import { Lights } from './parts/Lights';
import { Names } from './parts/Names';
import { Pads } from './parts/Pads';
import { SceneContext } from './scene';
import { loadSamplerStyle, type SamplerStyle } from './style';
import { BASE_TILT } from './units';

export interface Sampler3DProps {
  jam: JamStore;
  transport: Transport;
  /** the hero text, so the unit can sit beside it */
  textRef: RefObject<HTMLElement | null>;
}

// phones and tablets draw at 1.5x at most: sharp enough, and light on small GPUs and batteries
const DPR: [number, number] = matchMedia('(pointer: coarse)').matches ? [1, 1.5] : [1, 2];

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Works out this frame's state before any part draws (negative priority runs first). */
function FrameClock({ jam, transport, frameRef }: { jam: JamStore; transport: Transport; frameRef: RefObject<FrameState> }) {
  useFrame(({ clock }) => {
    frameRef.current = computeFrame(jam, transport, clock.elapsedTime, reducedMotion());
  }, -1);
  return null;
}

/** The unit's parts, tilted a little toward the mouse. */
function Unit({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  useFrame(() => {
    const unit = group.current;
    if (!unit) return;
    const { x, y } = reducedMotion() ? { x: 0, y: 0 } : pointer.current;
    unit.rotation.y += (BASE_TILT.y + x * 0.1 - unit.rotation.y) * 0.05;
    unit.rotation.x += (BASE_TILT.x + y * 0.04 - unit.rotation.x) * 0.05;
  });
  return <group ref={group} rotation={[BASE_TILT.x, BASE_TILT.y, 0]}>{children}</group>;
}

export default function Sampler3D({ jam, transport, textRef }: Sampler3DProps) {
  const look = useLook();
  const [style, setStyle] = useState<SamplerStyle | null>(null);
  const [visible, setVisible] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const frameRef = useRef<FrameState>(computeFrame(jam, transport, 0, true));

  // the labels are drawn into textures, so wait for their fonts
  useEffect(() => {
    let live = true;
    loadSamplerStyle().then((s) => live && setStyle(s));
    return () => { live = false; };
  }, []);

  // only animate while the hero is on screen
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={host} style={{ width: '100%', height: '100%' }}>
      {style && (
        <Canvas
          frameloop={visible ? 'always' : 'never'}
          shadows="percentage"
          dpr={DPR}
          camera={{ fov: 22, near: 0.1, far: 200, position: [0.8, 13.5, 17.5] }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; }}
        >
          <SceneContext value={{ style, lighting: LIGHTING[look], frameRef }}>
            <FrameClock jam={jam} transport={transport} frameRef={frameRef} />
            <Framing textRef={textRef} />
            <Lights />
            <Floor />
            <Unit>
              <Body />
              <Lcd />
              <BeatLeds />
              <Keys />
              <Names jam={jam} />
              <Pads />
              <Faders />
              <ContactShadow />
            </Unit>
          </SceneContext>
        </Canvas>
      )}
    </div>
  );
}
