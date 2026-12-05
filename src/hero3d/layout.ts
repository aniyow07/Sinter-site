// The app's jam screen, in the app's own pixels (2000 x 1250 window), with the
// pad grid and mixer cut to the site's 4 stems x 4 songs. The 3D unit is built
// from these numbers so it matches the real app part for part.
export const SCREEN = { w: 2000, h: 1250 } as const;

export const LAYOUT = {
  logo: { x: 85, y: 118, size: 68 },
  lcd: { x: 392, y: 45, w: 733, h: 130 },
  beatLeds: { xs: [1180, 1227, 1275, 1322], y: 108, r: 13 },
  fxKeys: { y0: 60, y1: 145, spans: [[1407, 1568], [1585, 1746], [1763, 1924]] },
  columnHeads: { x0: 489, step: 300, y: 226 },
  volumeTitle: { x: 1776, y: 226 },
  tapes: { x: 52, w: 256, h: 62, y0: 343.5, step: 197 },
  well: { x: 332, y: 238, w: 1215, h: 802 },
  pads: { x0: 347, y0: 253, w: 284, h: 181, stepX: 300, stepY: 197, rows: 4 },
  faders: { x0: 1635, step: 94, top: 250, h: 740, ticks: 10, labelY: 1032, capW: 52, capH: 72 },
  sectionKeys: { y0: 1082, y1: 1160, ledY: 1064, spans: [[347, 537], [553, 743], [760, 950], [966, 1156]] },
  sideKeys: [
    { label: 'Songs', x0: 1250, x1: 1380 },
    { label: 'Export', x0: 1397, x1: 1527 },
    { label: 'Record', x0: 1553, x1: 1709, kind: 'red' },
    { label: 'Stop', x0: 1735, x1: 1943, kind: 'dark' },
  ],
  screws: [[35, 35], [1965, 35], [35, 1215], [1965, 1215]],
} as const;
