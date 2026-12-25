'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  detectAvailableFonts,
  findFontEntry,
  resolveLogoFontCss,
  type LogoFontEntry,
} from '@/lib/logo-fonts';
import {
  FONT_FACE_STYLES,
  FONT_SIZE_PRESETS,
  FONT_WEIGHT_OPTIONS,
  cssFromStoredFont,
  faceStyleFromWeight,
  tokenFromFontCss,
  type EditStyleFontKeys,
  type EditStyleValue,
} from './schema';

type Props = {
  keys: EditStyleFontKeys;
  value: EditStyleValue;
  onChange: (patch: EditStyleValue) => void;
  fontStorage: 'token' | 'css';
  fontSizePlaceholder?: string;
};

export default function FontStylePicker({ keys, value, onChange, fontStorage, fontSizePlaceholder }: Props) {
  const [fonts, setFonts] = useState<LogoFontEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [customOverride, setCustomOverride] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    void detectAvailableFonts().then((result) => {
      if (cancelled) return;
      setFonts(result.fonts);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const family = String(value[keys.family] || '');
  const size = String(value[keys.size] || '');
  const sizeMobile = keys.sizeMobile ? String(value[keys.sizeMobile] || '') : '';
  const weight = String(value[keys.weight] || '');
  const style = String(value[keys.style] || '');
  const pickerCss = cssFromStoredFont(family);
  const matched = findFontEntry(pickerCss, fonts);
  const face = faceStyleFromWeight(weight, style);
  const customMode = customOverride ?? Boolean(family.trim() && fonts.length && !matched);

  const sizeOptions = useMemo(() => {
    const extra = [size, sizeMobile].filter((v) => v && !FONT_SIZE_PRESETS.includes(v as (typeof FONT_SIZE_PRESETS)[number]));
    return [...extra, ...FONT_SIZE_PRESETS];
  }, [size, sizeMobile]);

  const setFamily = (css: string) => {
    onChange({ [keys.family]: fontStorage === 'token' ? tokenFromFontCss(css) : css });
  };

  const previewFamily = resolveLogoFontCss(pickerCss, 'var(--font-body)');

  return (
    <div className="es-font">
      <div className="es-font-cols">
        <div className="es-font-col">
          <div className="es-font-col-head">
            <label>Font</label>
            <div className="es-font-mode">
              <button type="button" className={`admin-btn admin-btn-secondary az-admin-mini${customMode ? '' : ' is-active'}`} onClick={() => setCustomOverride(false)}>
                Font list
              </button>
              <button type="button" className={`admin-btn admin-btn-secondary az-admin-mini${customMode ? ' is-active' : ''}`} onClick={() => setCustomOverride(true)}>
                Custom CSS
              </button>
            </div>
          </div>
          {customMode ? (
            <input
              className="admin-input"
              value={family}
              placeholder="e.g. Georgia, serif or var(--font-display)"
              onChange={(e) => onChange({ [keys.family]: e.target.value })}
            />
          ) : (
            <select
              className="es-list"
              size={9}
              disabled={loading}
              value={matched?.css || (family.trim() ? pickerCss || family : '')}
              onChange={(e) => setFamily(e.target.value)}
            >
              <option value="">Default</option>
              {loading ? <option disabled>Loading fonts…</option> : null}
              {!loading && !matched && family.trim() ? (
                <option value={pickerCss || family}>Current: {family}</option>
              ) : null}
              {fonts.map((font) => (
                <option
                  key={`${font.siteToken ? 'token' : 'face'}-${font.family}-${font.css}`}
                  value={font.css}
                  style={{ fontFamily: font.siteToken ? resolveLogoFontCss(font.css, font.css) : font.css }}
                >
                  {font.family}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="es-font-col">
          <label>Font style</label>
          <select
            className="es-list"
            size={9}
            value={face}
            onChange={(e) => {
              const next = FONT_FACE_STYLES.find((item) => item.value === e.target.value);
              if (!next) return;
              onChange({ [keys.weight]: next.weight, [keys.style]: next.style });
            }}
          >
            {FONT_FACE_STYLES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
            {face === '' && (weight || style) ? (
              <option value="">
                Custom · {weight || 'default'} {style || ''}
              </option>
            ) : null}
          </select>
          <label className="es-font-sub">Weight</label>
          <select className="admin-select" value={weight} onChange={(e) => onChange({ [keys.weight]: e.target.value })}>
            {FONT_WEIGHT_OPTIONS.map((item) => (
              <option key={item.value || 'default'} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <label className="es-font-sub">Italic</label>
          <select className="admin-select" value={style} onChange={(e) => onChange({ [keys.style]: e.target.value })}>
            <option value="">Default</option>
            <option value="normal">Normal</option>
            <option value="italic">Italic</option>
            <option value="oblique">Oblique</option>
          </select>
        </div>

        <div className="es-font-col">
          <label>Size</label>
          <select
            className="es-list"
            size={9}
            value={FONT_SIZE_PRESETS.includes(size as (typeof FONT_SIZE_PRESETS)[number]) || sizeOptions.includes(size) ? size : ''}
            onChange={(e) => onChange({ [keys.size]: e.target.value })}
          >
            <option value="">Default</option>
            {sizeOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <input
            className="admin-input"
            value={size}
            placeholder={fontSizePlaceholder || 'e.g. 1.2rem, 18px, clamp(...)'}
            onChange={(e) => onChange({ [keys.size]: e.target.value })}
          />
          {keys.sizeMobile ? (
            <>
              <label className="es-font-sub">Size (phone)</label>
              <input
                className="admin-input"
                value={sizeMobile}
                placeholder="≤760px, e.g. 1.6rem"
                onChange={(e) => onChange({ [keys.sizeMobile!]: e.target.value })}
              />
            </>
          ) : null}
        </div>
      </div>
      <p className="az-admin-hint" style={{ margin: '0.55rem 0 0', fontFamily: previewFamily }}>
        Sample · {matched?.family || family || 'Design default'} · {weight || 'weight default'} · {style || 'style default'} · {size || 'size default'}
      </p>
    </div>
  );
}
