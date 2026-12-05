import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { DEMO } from '../../demo/catalog';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { font } from '../style';
import { canvasTexture } from '../textures';
import { L, TOP, X, Z } from '../units';
import { Flat, RoundedBox } from './shapes';

/** The two-line display: mix title and tempo, then song / stem / section and key. */
export function Lcd() {
  const { style, lighting, frameRef } = useScene();
  const screen = useMemo(() => {
    const text = { title: '', part: '' };
    const texture = canvasTexture(1400, 250, (g, w, h) => {
      const c = style.colors;
      g.fillStyle = c.lcd;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,.12)'; // the bezel's shadow on the glass
      g.fillRect(0, 0, w, 14);
      g.fillStyle = c.lcdInk;
      // the left text squeezes rather than run into the right-hand value
      const row = (left: string, right: string, y: number) => {
        g.textAlign = 'right';
        g.fillText(right, w - 40, y);
        g.textAlign = 'left';
        g.fillText(left, 40, y, w - 120 - g.measureText(right).width);
      };
      g.font = font(style, 'lcd', 74);
      row(text.title, `${DEMO.bpm} BPM`, 100);
      g.font = font(style, 'lcd', 62);
      row(text.part, DEMO.key, 200);
    });
    return {
      texture,
      show(title: string, part: string) {
        if (title === text.title && part === text.part) return;
        text.title = title;
        text.part = part;
        texture.redraw();
      },
    };
  }, [style]);

  useFrame(() => screen.show(...frameRef.current.lcd));

  const { x, y, w, h } = LAYOUT.lcd;
  const cx = X(x + w / 2);
  const cz = Z(y + h / 2);
  return (
    <>
      <RoundedBox size={[L(w), 0.07, L(h)]} position={[cx, TOP + 0.035, cz]}>
        <meshStandardMaterial color="#141617" roughness={0.55} />
      </RoundedBox>
      <Flat size={[L(w - 33), L(h - 30)]} position={[cx, TOP + 0.072, cz]}>
        <meshPhysicalMaterial map={screen.texture} emissiveMap={screen.texture} emissive="#ffffff" emissiveIntensity={lighting.lcdGlow}
          roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} />
      </Flat>
    </>
  );
}
