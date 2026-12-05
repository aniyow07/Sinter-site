import { useEffect, useMemo } from 'react';
import { ROWS, SONGS } from '../../demo/catalog';
import type { JamStore } from '../../demo/jamStore';
import { useStore } from '../../lib/store';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { font } from '../style';
import { canvasTexture, seededRandom } from '../textures';
import { L, TOP, X, Z } from '../units';
import { Flat } from './shapes';

/** Song names written on strips of paper tape, one per pad row: the songs chosen in the demo. */
export function Names({ jam }: { jam: JamStore }) {
  const { style } = useScene();
  const { songs } = useStore(jam);
  const t = LAYOUT.tapes;
  const titles = Array.from({ length: ROWS }, (_, i) => (songs[i] === undefined ? '' : SONGS[songs[i]].title));
  const titleKey = titles.join('\n');
  const textures = useMemo(() => titleKey.split('\n').map((title, i) => canvasTexture(780, 190, (g, w, h) => {
    const random = seededRandom(i + 1);
    g.fillStyle = style.colors.tape;
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 400; k++) { // paper grain
      g.fillStyle = `rgba(120,100,60,${random() * 0.04})`;
      g.fillRect(random() * w, random() * h, 3, 3);
    }
    g.fillStyle = style.colors.tapeInk;
    g.font = font(style, 'tape', 84);
    g.textBaseline = 'middle';
    g.fillText(title.toUpperCase(), 48, h / 2 + 6, w - 60);
  })), [style, titleKey]);
  useEffect(() => () => textures.forEach((texture) => texture.dispose()), [textures]);

  return textures.map((texture, i) => (
    <Flat key={i} size={[L(t.w), L(t.h)]} turn={((i % 3) - 1) * 0.012}
      position={[X(t.x + t.w / 2), TOP + 0.004, Z(t.y0 + i * t.step)]}>
      <meshStandardMaterial map={texture} roughness={0.85} />
    </Flat>
  ));
}
