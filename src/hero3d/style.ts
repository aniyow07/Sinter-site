// The sampler's fonts and colours, read from css/tokens.css so the 3D unit
// and the flat demo panel always match.

export interface SamplerStyle {
  /** canvas font strings with a {px} placeholder for the size */
  fonts: Record<'logo' | 'ui' | 'lcd' | 'tape', string>;
  colors: Record<
    | 'face' | 'chassis' | 'ink' | 'well' | 'keyFace' | 'keyText' | 'keyDark' | 'keyRed'
    | 'padFace' | 'padOn' | 'padQueued' | 'tape' | 'tapeInk' | 'lcd' | 'lcdInk' | 'ledOn' | 'ledOff' | 'faderCap',
    string
  >;
}

export function readSamplerStyle(): SamplerStyle {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string) => css.getPropertyValue(name).trim();
  return {
    fonts: {
      logo: `${get('--logo-weight') || '700'} {px}px ${get('--font-logo')}`,
      ui: `600 {px}px ${get('--font-ui')}`,
      lcd: `{px}px ${get('--font-lcd')}`,
      tape: `{px}px ${get('--font-tape')}`,
    },
    colors: {
      face: get('--plate'), chassis: get('--chassis'), ink: get('--ink'), well: get('--well'),
      keyFace: get('--key-face'), keyText: get('--key-text'), keyDark: get('--key-dark'), keyRed: get('--key-red'),
      padFace: get('--pad-face'), padOn: get('--pad-on'), padQueued: get('--pad-queued'),
      tape: get('--tape'), tapeInk: get('--tape-ink'), lcd: get('--lcd'), lcdInk: get('--lcd-ink'),
      ledOn: get('--led-on'), ledOff: get('--led-off'), faderCap: get('--fader-cap'),
    },
  };
}

/** Resolves once the fonts the textures draw with are loaded. */
export async function loadSamplerStyle(): Promise<SamplerStyle> {
  const style = readSamplerStyle();
  await Promise.all(Object.values(style.fonts).map((f) => document.fonts.load(f.replace('{px}', '40'))));
  return style;
}

export const font = (style: SamplerStyle, role: keyof SamplerStyle['fonts'], px: number) =>
  style.fonts[role].replace('{px}', String(Math.round(px)));
