import { useMemo } from 'react';
import { LAYOUT, SCREEN } from '../layout';
import { useScene } from '../scene';
import { font } from '../style';
import { canvasTexture, paintBrushed } from '../textures';
import { CHASSIS, D, L, TOP, W, X, Z } from '../units';
import { STEMS } from '../../demo/catalog';
import { Flat, RoundedBox } from './shapes';

const TEXEL = 1.6; // texture pixels per app pixel

/** Chassis, the printed faceplate (logo, column heads, fader scales) and corner screws. */
export function Body() {
  const { style } = useScene();
  const face = useMemo(() => canvasTexture(SCREEN.w * TEXEL, SCREEN.h * TEXEL, (g, w, h) => {
    const c = style.colors;
    paintBrushed(g, w, h, c.face);
    g.save();
    g.scale(TEXEL, TEXEL);
    g.fillStyle = c.ink;
    g.font = font(style, 'logo', LAYOUT.logo.size);
    g.fillText('sinter', LAYOUT.logo.x, LAYOUT.logo.y, 270);
    g.font = font(style, 'ui', 30);
    g.textAlign = 'center';
    STEMS.forEach((s, i) => g.fillText(s.name, LAYOUT.columnHeads.x0 + i * LAYOUT.columnHeads.step, LAYOUT.columnHeads.y));
    g.fillText('Volume', LAYOUT.volumeTitle.x, LAYOUT.volumeTitle.y);
    const f = LAYOUT.faders;
    g.font = font(style, 'ui', 24);
    STEMS.forEach((s, i) => {
      const x = f.x0 + i * f.step;
      g.fillText(s.short, x, f.labelY);
      for (let t = 0; t <= f.ticks; t++) { // scale marks on both sides of the slot
        const y = f.top + 12 + t * (f.h / f.ticks);
        g.fillRect(x - 30, y, 10, 2);
        g.fillRect(x + 20, y, 10, 2);
      }
    });
    g.restore();
  }), [style]);

  return (
    <>
      <RoundedBox size={[CHASSIS.w, CHASSIS.h, CHASSIS.d]} radius={0.12}>
        <meshStandardMaterial color={style.colors.chassis} metalness={0.7} roughness={0.32} />
      </RoundedBox>
      <Flat size={[W, D]} position={[0, TOP + 0.002, 0]}>
        <meshStandardMaterial map={face} metalness={0.6} roughness={0.36} />
      </Flat>
      {LAYOUT.screws.map(([px, py], i) => (
        <group key={i} position={[X(px), TOP, Z(py)]}>
          <mesh position={[0, 0.012, 0]}>
            <cylinderGeometry args={[L(15), L(16), 0.03, 32]} />
            <meshStandardMaterial color="#9a9e9d" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.028, 0]} rotation={[0, [0.6, -0.9, 1.3, 0.2][i], 0]}>
            <boxGeometry args={[L(26), 0.01, L(4)]} />
            <meshStandardMaterial color="#2a2c2d" />
          </mesh>
        </group>
      ))}
    </>
  );
}
