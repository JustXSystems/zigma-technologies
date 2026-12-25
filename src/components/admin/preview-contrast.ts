/** Keep admin Style / Control previews readable against saved colors. */

function hexLuma(hex: string): number | null {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const n = Number.parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function rgbLuma(value: string): number | null {
  const m = value.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (!m) return null;
  return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255;
}

/** True when a CSS color is light enough to disappear on a white preview stage. */
export function isLightCssColor(value?: string): boolean {
  const v = (value || '').trim().toLowerCase();
  if (!v) return false;
  if (v === 'white' || v === '#fff' || v === '#ffffff' || v === 'transparent') return v !== 'transparent';
  if (/var\(\s*--(white|gray-50|gray-100|off-white)/.test(v)) return true;
  if (v.includes('255,255,255') || v.includes('255, 255, 255')) return true;
  const luma = v.startsWith('#') ? hexLuma(v) : rgbLuma(v);
  return luma != null && luma >= 0.72;
}

/** True when a CSS color is dark enough to hide dark preview text. */
export function isDarkCssColor(value?: string): boolean {
  const v = (value || '').trim().toLowerCase();
  if (!v) return false;
  if (v === 'black' || v === '#000' || v === '#000000') return true;
  if (/var\(\s*--(navy|graphite|ink|dark)/.test(v)) return true;
  const luma = v.startsWith('#') ? hexLuma(v) : rgbLuma(v);
  return luma != null && luma <= 0.38;
}

/** Preview stage background so saved text stays visible. */
export function previewStageBackground(color?: string, background?: string): string | undefined {
  if (background) return undefined;
  if (isLightCssColor(color)) return '#0F1F3D';
  return undefined;
}

/** Preview text color so saved backgrounds stay readable. */
export function previewStageColor(color?: string, background?: string): string | undefined {
  if (color) return color;
  if (isDarkCssColor(background)) return '#fff';
  return undefined;
}
