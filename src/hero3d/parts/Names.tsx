import { useMemo } from 'react';
import { SONGS } from '../../demo/catalog';
import { LAYOUT } from '../layout';
import { useScene } from '../scene';
import { font } from '../style';
import { canvasTexture, seededRandom } from '../textures';
import { L, TOP, X, Z } from '../units';
import { Flat } from './shapes';

/** Song names written on strips of paper tape, one per pad row. */
export function Names() {
  const { style } = useScene();
  const t = LAYOUT.tapes;
  const textures = useMemo(() => SONGS.map((song, i) => canvasTexture(780, 190, (g, w, h) => {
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
    g.fillText(song.title.toUpperCase(), 48, h / 2 + 6, w - 60);
  })), [style]);

  return SONGS.map((song, i) => (
    <Flat key={song.id} size={[L(t.w), L(t.h)]} turn={((i % 3) - 1) * 0.012}
      position={[X(t.x + t.w / 2), TOP + 0.004, Z(t.y0 + i * t.step)]}>
      <meshStandardMaterial map={textures[i]} roughness={0.85} />
    </Flat>
  ));
}
