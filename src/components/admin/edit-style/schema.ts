/** Schema for the master Edit Style panel — any element opens the same dialog with a profile. */

export type EditStylePrimitive = string | boolean | undefined;
export type EditStyleValue = Record<string, EditStylePrimitive>;

export type EditStyleTabId = 'style' | 'layout' | 'effects';
export type EditStylePageId =
  | 'font'
  | 'text'
  | 'color'
  | 'fill'
  | 'size'
  | 'spacing'
  | 'border'
  | 'media'
  | 'opacity'
  | 'hover'
  | 'visibility';

export type EditStyleProfileId =
  | 'text'
  | 'button'
  | 'pill'
  | 'card'
  | 'surface'
  | 'image'
  | 'icon'
  | 'logo'
  | 'nav';

export type EditStyleFieldKind =
  | 'text'
  | 'textarea'
  | 'color'
  | 'select'
  | 'toggle'
  | 'align';

export type EditStyleField = {
  key: string;
  label: string;
  tab: EditStyleTabId;
  page: EditStylePageId;
  kind: EditStyleFieldKind;
  placeholder?: string;
  hint?: string;
  options?: ReadonlyArray<{ value: string; label: string }>;
  alignOptions?: string[];
};

export type EditStyleFontKeys = {
  family: string;
  size: string;
  sizeMobile?: string;
  weight: string;
  style: string;
};

export type EditStyleProfile = {
  id: EditStyleProfileId;
  pages: Array<{ id: EditStylePageId; tab: EditStyleTabId; label: string }>;
  fields: EditStyleField[];
  fontKeys?: EditStyleFontKeys;
  /** Site-token shorthand (display / body / mono) vs raw CSS stacks. */
  fontStorage: 'token' | 'css';
  keys: string[];
};

export const EDIT_STYLE_TABS: Array<{ id: EditStyleTabId; label: string }> = [
  { id: 'style', label: 'Style' },
  { id: 'layout', label: 'Layout' },
  { id: 'effects', label: 'Effects' },
];

export const FONT_SIZE_PRESETS = [
  '0.68rem',
  '0.72rem',
  '0.78rem',
  '0.86rem',
  '0.92rem',
  '1rem',
  '1.05rem',
  '1.15rem',
  '1.3rem',
  '1.5rem',
  '1.8rem',
  '2.2rem',
  '12px',
  '14px',
  '16px',
  '18px',
  '20px',
  '24px',
  '32px',
] as const;

export const FONT_WEIGHT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: '300', label: '300 Light' },
  { value: '400', label: '400 Regular' },
  { value: '500', label: '500 Medium' },
  { value: '600', label: '600 Semi-bold' },
  { value: '700', label: '700 Bold' },
  { value: '800', label: '800 Extra-bold' },
] as const;

export const FONT_FACE_STYLES = [
  { value: 'default', label: 'Default', weight: '', style: '' },
  { value: 'regular', label: 'Regular', weight: '400', style: 'normal' },
  { value: 'italic', label: 'Italic', weight: '400', style: 'italic' },
  { value: 'bold', label: 'Bold', weight: '700', style: 'normal' },
  { value: 'bold-italic', label: 'Bold Italic', weight: '700', style: 'italic' },
] as const;

const TRANSFORM_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'none', label: 'None' },
  { value: 'uppercase', label: 'UPPERCASE' },
  { value: 'lowercase', label: 'lowercase' },
  { value: 'capitalize', label: 'Capitalize' },
] as const;

const TEXT_FONT_KEYS: EditStyleFontKeys = {
  family: 'fontFamily',
  size: 'fontSize',
  sizeMobile: 'fontSizeMobile',
  weight: 'fontWeight',
  style: 'fontStyle',
};

const NAV_FONT_KEYS: EditStyleFontKeys = {
  family: 'font',
  size: 'size',
  sizeMobile: 'sizeMobile',
  weight: 'weight',
  style: 'style',
};

const TEXT_PAGES: EditStyleProfile['pages'] = [
  { id: 'font', tab: 'style', label: 'Font' },
  { id: 'text', tab: 'style', label: 'Text' },
  { id: 'color', tab: 'style', label: 'Color' },
  { id: 'size', tab: 'layout', label: 'Size' },
  { id: 'spacing', tab: 'layout', label: 'Spacing' },
  { id: 'border', tab: 'layout', label: 'Border' },
  { id: 'opacity', tab: 'effects', label: 'Opacity' },
  { id: 'visibility', tab: 'effects', label: 'Visibility' },
];

const TEXT_FIELDS: EditStyleField[] = [
  { key: 'textTransform', label: 'Text transform', tab: 'style', page: 'text', kind: 'select', options: TRANSFORM_OPTIONS },
  { key: 'letterSpacing', label: 'Letter spacing', tab: 'style', page: 'text', kind: 'text', placeholder: 'e.g. 0.12em' },
  { key: 'lineHeight', label: 'Line height', tab: 'style', page: 'text', kind: 'text', placeholder: 'e.g. 1.4' },
  { key: 'textAlign', label: 'Text align', tab: 'style', page: 'text', kind: 'align', alignOptions: ['left', 'center', 'right', 'justify'] },
  { key: 'textAlignMobile', label: 'Text align (phone)', tab: 'style', page: 'text', kind: 'align', alignOptions: ['left', 'center', 'right'] },
  { key: 'color', label: 'Text color', tab: 'style', page: 'color', kind: 'color' },
  { key: 'background', label: 'Background', tab: 'style', page: 'color', kind: 'color', hint: 'Color, rgba() or gradient' },
  { key: 'maxWidth', label: 'Max width', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 680px, none' },
  { key: 'marginTop', label: 'Margin top', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'e.g. 1rem' },
  { key: 'marginBottom', label: 'Margin bottom', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'e.g. 1rem' },
  { key: 'padding', label: 'Padding', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'e.g. 0.5rem 1rem' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text', placeholder: 'e.g. 1px solid #FF6B1A' },
  { key: 'borderRadius', label: 'Border radius', tab: 'layout', page: 'border', kind: 'text', placeholder: 'e.g. 8px' },
  { key: 'opacity', label: 'Opacity', tab: 'effects', page: 'opacity', kind: 'text', placeholder: '0 – 1' },
  { key: 'hidden', label: 'Hide this element', tab: 'effects', page: 'visibility', kind: 'toggle' },
];

const CARD_PAGES: EditStyleProfile['pages'] = [
  { id: 'fill', tab: 'style', label: 'Fill' },
  { id: 'spacing', tab: 'layout', label: 'Spacing' },
  { id: 'border', tab: 'layout', label: 'Border' },
  { id: 'hover', tab: 'effects', label: 'Hover' },
];

const CARD_FIELDS: EditStyleField[] = [
  { key: 'background', label: 'Background', tab: 'style', page: 'fill', kind: 'color', hint: 'Color, rgba() or gradient' },
  { key: 'shadow', label: 'Shadow', tab: 'style', page: 'fill', kind: 'text', placeholder: 'none' },
  { key: 'padding', label: 'Padding', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'radius', label: 'Radius', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'hoverBackground', label: 'Hover background', tab: 'effects', page: 'hover', kind: 'color' },
  { key: 'hoverLift', label: 'Lift on hover', tab: 'effects', page: 'hover', kind: 'toggle' },
];

function keysOf(fields: EditStyleField[], extra: string[] = []): string[] {
  return [...new Set([...extra, ...fields.map((f) => f.key)])];
}

const TEXT_PROFILE: EditStyleProfile = {
  id: 'text',
  pages: TEXT_PAGES,
  fields: TEXT_FIELDS,
  fontKeys: TEXT_FONT_KEYS,
  fontStorage: 'token',
  keys: keysOf(TEXT_FIELDS, ['fontFamily', 'fontSize', 'fontSizeMobile', 'fontWeight', 'fontStyle']),
};

export const EDIT_STYLE_PROFILES: Record<EditStyleProfileId, EditStyleProfile> = {
  text: TEXT_PROFILE,
  button: { ...TEXT_PROFILE, id: 'button' },
  pill: { ...TEXT_PROFILE, id: 'pill' },
  card: {
    id: 'card',
    pages: CARD_PAGES,
    fields: CARD_FIELDS,
    fontStorage: 'css',
    keys: keysOf(CARD_FIELDS),
  },
  surface: {
    id: 'surface',
    pages: [
      ...CARD_PAGES,
      { id: 'color', tab: 'style', label: 'Text' },
      { id: 'media', tab: 'layout', label: 'Surface' },
      { id: 'opacity', tab: 'effects', label: 'Glass' },
    ],
    fields: [
      ...CARD_FIELDS,
      { key: 'textColor', label: 'Text color', tab: 'style', page: 'color', kind: 'color' },
      { key: 'bgGradient', label: 'Background gradient', tab: 'layout', page: 'media', kind: 'textarea', placeholder: 'linear-gradient(...)' },
      { key: 'overlay', label: 'Overlay gradient', tab: 'layout', page: 'media', kind: 'textarea', placeholder: 'linear-gradient(...)' },
      { key: 'backdropBlur', label: 'Backdrop blur', tab: 'effects', page: 'opacity', kind: 'text', placeholder: 'e.g. 14px' },
    ],
    fontStorage: 'css',
    keys: [...keysOf(CARD_FIELDS), 'textColor', 'bgGradient', 'overlay', 'backdropBlur'],
  },
  image: {
    id: 'image',
    pages: [
      { id: 'fill', tab: 'style', label: 'Frame' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'opacity', tab: 'effects', label: 'Overlay' },
    ],
    fields: [
      {
        key: 'fit',
        label: 'Fit',
        tab: 'style',
        page: 'fill',
        kind: 'select',
        options: [
          { value: '', label: 'Default (cover)' },
          { value: 'cover', label: 'Cover (crop to fill)' },
          { value: 'contain', label: 'Contain (show whole)' },
          { value: 'fill', label: 'Stretch' },
          { value: 'none', label: 'Original size' },
        ],
      },
      { key: 'position', label: 'Focus position', tab: 'style', page: 'fill', kind: 'text', placeholder: 'center, center top, 50% 30%' },
      { key: 'background', label: 'Frame background', tab: 'style', page: 'fill', kind: 'color' },
      { key: 'width', label: 'Width', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 100%, 260px' },
      { key: 'maxWidth', label: 'Max width', tab: 'layout', page: 'size', kind: 'text' },
      { key: 'minHeight', label: 'Min height', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 420px' },
      { key: 'aspectRatio', label: 'Aspect ratio', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 4/5, 16/9, auto' },
      { key: 'radius', label: 'Corner radius', tab: 'layout', page: 'border', kind: 'text', placeholder: 'e.g. 16px' },
      { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text', placeholder: '1px solid rgba(255,255,255,0.12)' },
      { key: 'shadow', label: 'Shadow', tab: 'effects', page: 'opacity', kind: 'text', placeholder: '0 30px 60px -25px rgba(0,0,0,0.3)' },
      {
        key: 'overlay',
        label: 'Overlay gradient',
        tab: 'effects',
        page: 'opacity',
        kind: 'textarea',
        placeholder: 'linear-gradient(180deg, transparent 40%, rgba(10,22,40,0.55))',
      },
    ],
    fontStorage: 'css',
    keys: ['fit', 'position', 'background', 'width', 'maxWidth', 'minHeight', 'aspectRatio', 'radius', 'border', 'shadow', 'overlay'],
  },
  icon: {
    id: 'icon',
    pages: [
      { id: 'color', tab: 'style', label: 'Color' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'border', tab: 'layout', label: 'Border' },
    ],
    fields: [
      { key: 'color', label: 'Icon color', tab: 'style', page: 'color', kind: 'color' },
      { key: 'background', label: 'Icon background', tab: 'style', page: 'color', kind: 'color' },
      { key: 'size', label: 'Icon size', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 28px' },
      { key: 'boxSize', label: 'Box size', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 58px' },
      { key: 'strokeWidth', label: 'Stroke width', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 1.6' },
      { key: 'radius', label: 'Box radius', tab: 'layout', page: 'border', kind: 'text', placeholder: 'e.g. 14px, 50%' },
      { key: 'border', label: 'Box border', tab: 'layout', page: 'border', kind: 'text', placeholder: '1px solid …' },
    ],
    fontStorage: 'css',
    keys: ['color', 'background', 'size', 'boxSize', 'strokeWidth', 'radius', 'border'],
  },
  logo: {
    id: 'logo',
    pages: [
      { id: 'font', tab: 'style', label: 'Font' },
      { id: 'text', tab: 'style', label: 'Text' },
    ],
    fields: [{ key: 'letterSpacing', label: 'Letter spacing', tab: 'style', page: 'text', kind: 'text', placeholder: 'e.g. 0.02em' }],
    fontKeys: TEXT_FONT_KEYS,
    fontStorage: 'css',
    keys: ['fontFamily', 'fontSize', 'fontSizeMobile', 'fontWeight', 'fontStyle', 'letterSpacing'],
  },
  nav: {
    id: 'nav',
    pages: [
      { id: 'font', tab: 'style', label: 'Font' },
      { id: 'text', tab: 'style', label: 'Text' },
    ],
    fields: [
      { key: 'transform', label: 'Letter case', tab: 'style', page: 'text', kind: 'select', options: TRANSFORM_OPTIONS },
      { key: 'letterSpacing', label: 'Letter spacing', tab: 'style', page: 'text', kind: 'text', placeholder: 'e.g. 0.05em' },
    ],
    fontKeys: NAV_FONT_KEYS,
    fontStorage: 'css',
    keys: ['font', 'size', 'sizeMobile', 'weight', 'style', 'letterSpacing', 'transform'],
  },
};

export function asStyleValue(input?: object | null): EditStyleValue {
  const out: EditStyleValue = {};
  if (!input) return out;
  for (const [key, value] of Object.entries(input)) {
    if (typeof value === 'string' || typeof value === 'boolean') out[key] = value;
    else if (typeof value === 'number' && Number.isFinite(value)) out[key] = String(value);
  }
  return out;
}

function isSetOverride(key: string, value: EditStylePrimitive): boolean {
  if (value === undefined || value === '') return false;
  if (value === false) return key === 'hoverLift';
  return true;
}

export function countStyleOverrides(value?: object | null, keys?: string[]): number {
  const src = asStyleValue(value);
  const list = keys ?? Object.keys(src);
  return list.filter((key) => isSetOverride(key, src[key])).length;
}

export function pickProfileValue(value: EditStyleValue, profile: EditStyleProfile): EditStyleValue {
  const out: EditStyleValue = {};
  for (const key of profile.keys) {
    if (key in value) out[key] = value[key];
  }
  return out;
}

export function compactStyleValue(value: EditStyleValue, profile: EditStyleProfile): EditStyleValue {
  const out: EditStyleValue = {};
  for (const key of profile.keys) {
    const v = value[key];
    if (isSetOverride(key, v)) out[key] = v;
  }
  return out;
}

export function mergeProfileResult<T extends object>(
  current: T | undefined,
  result: EditStyleValue,
  profile: EditStyleProfile
): T {
  const next = { ...(current || {}) } as Record<string, unknown>;
  for (const key of profile.keys) {
    const v = result[key];
    if (v === undefined || v === '') delete next[key];
    else if (v === false && key !== 'hoverLift') delete next[key];
    else next[key] = v;
  }
  return next as T;
}

export function tokenFromFontCss(css: string): string {
  const v = css.trim();
  if (v === 'var(--font-display)' || v === 'display') return 'display';
  if (v === 'var(--font-body)' || v === 'body') return 'body';
  if (v === 'var(--font-mono)' || v === 'mono') return 'mono';
  return v;
}

export function cssFromStoredFont(value: string | undefined): string {
  const v = (value || '').trim();
  if (v === 'display') return 'var(--font-display)';
  if (v === 'body') return 'var(--font-body)';
  if (v === 'mono') return 'var(--font-mono)';
  return v;
}

export function faceStyleFromWeight(weight?: string, style?: string): string {
  const w = (weight || '').trim();
  const s = (style || '').trim();
  if (!w && !s) return 'default';
  const italic = s === 'italic' || s === 'oblique';
  if ((w === '700' || w === 'bold' || w === '800') && italic) return 'bold-italic';
  if (w === '700' || w === 'bold' || w === '800') return 'bold';
  if (italic) return 'italic';
  if (w === '400' || w === 'normal' || (!w && s === 'normal')) return 'regular';
  return '';
}

export function pagesForTab(profile: EditStyleProfile, tab: EditStyleTabId, allowHide: boolean) {
  return profile.pages.filter((page) => {
    if (page.tab !== tab) return false;
    if (page.id === 'visibility' && !allowHide) return false;
    return true;
  });
}

export function tabsForProfile(profile: EditStyleProfile, allowHide: boolean) {
  return EDIT_STYLE_TABS.filter((tab) => pagesForTab(profile, tab.id, allowHide).length > 0);
}

function isStyleFilled(key: string, value: EditStylePrimitive): boolean {
  if (value === undefined || value === '') return false;
  if (value === false) return key === 'hidden' || key === 'hoverLift';
  return true;
}

export function stylePageHasValue(profile: EditStyleProfile, pageId: EditStylePageId, value: EditStyleValue): boolean {
  if (pageId === 'font' && profile.fontKeys) {
    const keys = profile.fontKeys;
    return [keys.family, keys.size, keys.sizeMobile, keys.weight, keys.style]
      .filter((key): key is string => Boolean(key))
      .some((key) => isStyleFilled(key, value[key]));
  }
  return profile.fields.some((field) => field.page === pageId && isStyleFilled(field.key, value[field.key]));
}

/** Open Style Properties on the first page that already holds saved overrides. */
export function initialStyleLocation(
  profile: EditStyleProfile,
  value: EditStyleValue,
  allowHide: boolean
): { tab: EditStyleTabId; page: EditStylePageId } {
  for (const tab of tabsForProfile(profile, allowHide)) {
    for (const page of pagesForTab(profile, tab.id, allowHide)) {
      if (stylePageHasValue(profile, page.id, value)) return { tab: tab.id, page: page.id };
    }
  }
  const tab = tabsForProfile(profile, allowHide)[0]?.id || 'style';
  return { tab, page: pagesForTab(profile, tab, allowHide)[0]?.id || 'font' };
}

export function loadedStyleEntries(profile: EditStyleProfile, value: EditStyleValue): Array<{ label: string; value: string }> {
  const labels = new Map(profile.fields.map((field) => [field.key, field.label]));
  if (profile.fontKeys) {
    labels.set(profile.fontKeys.family, 'Font');
    labels.set(profile.fontKeys.size, 'Font size');
    if (profile.fontKeys.sizeMobile) labels.set(profile.fontKeys.sizeMobile, 'Font size (phone)');
    labels.set(profile.fontKeys.weight, 'Font weight');
    labels.set(profile.fontKeys.style, 'Font style');
  }
  const out: Array<{ label: string; value: string }> = [];
  for (const key of profile.keys) {
    const raw = value[key];
    if (!isStyleFilled(key, raw)) continue;
    out.push({
      label: labels.get(key) || key,
      value: typeof raw === 'boolean' ? (raw ? 'On' : 'Off') : String(raw),
    });
  }
  return out;
}
