'use client';

import type { SiteSettings } from '@/lib/site-settings';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import EditStyleButton from '@/components/admin/edit-style/EditStyleButton';

export type LogoTypeScope = 'header' | 'footer';

type Props = {
  settings: SiteSettings;
  onChange: (patch: Partial<SiteSettings>) => void;
  /** header = Logo chip & word type; footer = Footer brand custom type (same UI). */
  scope?: LogoTypeScope;
};

type FieldMap = {
  chipHeight: keyof SiteSettings;
  chipHeightMobile: keyof SiteSettings;
  wordFont: keyof SiteSettings;
  wordSize: keyof SiteSettings;
  wordSizeMobile: keyof SiteSettings;
  wordWeight: keyof SiteSettings;
  wordStyle: keyof SiteSettings;
  wordLetterSpacing: keyof SiteSettings;
  taglineFont: keyof SiteSettings;
  taglineSize: keyof SiteSettings;
  taglineSizeMobile: keyof SiteSettings;
  taglineWeight: keyof SiteSettings;
  taglineStyle: keyof SiteSettings;
  taglineLetterSpacing: keyof SiteSettings;
};

const HEADER_FIELDS: FieldMap = {
  chipHeight: 'logoChipHeight',
  chipHeightMobile: 'logoChipHeightMobile',
  wordFont: 'logoWordFont',
  wordSize: 'logoWordSize',
  wordSizeMobile: 'logoWordSizeMobile',
  wordWeight: 'logoWordWeight',
  wordStyle: 'logoWordStyle',
  wordLetterSpacing: 'logoWordLetterSpacing',
  taglineFont: 'logoTaglineFont',
  taglineSize: 'logoTaglineSize',
  taglineSizeMobile: 'logoTaglineSizeMobile',
  taglineWeight: 'logoTaglineWeight',
  taglineStyle: 'logoTaglineStyle',
  taglineLetterSpacing: 'logoTaglineLetterSpacing',
};

const FOOTER_FIELDS: FieldMap = {
  chipHeight: 'footerLogoChipHeight',
  chipHeightMobile: 'footerLogoChipHeightMobile',
  wordFont: 'footerLogoWordFont',
  wordSize: 'footerLogoWordSize',
  wordSizeMobile: 'footerLogoWordSizeMobile',
  wordWeight: 'footerLogoWordWeight',
  wordStyle: 'footerLogoWordStyle',
  wordLetterSpacing: 'footerLogoWordLetterSpacing',
  taglineFont: 'footerLogoTaglineFont',
  taglineSize: 'footerLogoTaglineSize',
  taglineSizeMobile: 'footerLogoTaglineSizeMobile',
  taglineWeight: 'footerLogoTaglineWeight',
  taglineStyle: 'footerLogoTaglineStyle',
  taglineLetterSpacing: 'footerLogoTaglineLetterSpacing',
};

type LogoStyleValue = {
  fontFamily?: string;
  fontSize?: string;
  fontSizeMobile?: string;
  fontWeight?: string;
  fontStyle?: string;
  letterSpacing?: string;
};

function SizeField({
  id,
  label,
  hint,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="admin-input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? (
        <small style={{ color: 'var(--admin-muted)' }}>
          {hint} · default {placeholder}
        </small>
      ) : (
        <small style={{ color: 'var(--admin-muted)' }}>Default: {placeholder}</small>
      )}
    </div>
  );
}

function logoValue(
  settings: SiteSettings,
  font: keyof SiteSettings,
  size: keyof SiteSettings,
  sizeMobile: keyof SiteSettings,
  weight: keyof SiteSettings,
  style: keyof SiteSettings,
  tracking: keyof SiteSettings
): LogoStyleValue {
  return {
    fontFamily: String(settings[font] ?? ''),
    fontSize: String(settings[size] ?? ''),
    fontSizeMobile: String(settings[sizeMobile] ?? ''),
    fontWeight: String(settings[weight] ?? ''),
    fontStyle: String(settings[style] ?? ''),
    letterSpacing: String(settings[tracking] ?? ''),
  };
}

export default function LogoTypeEditor({ settings, onChange, scope = 'header' }: Props) {
  const fields = scope === 'footer' ? FOOTER_FIELDS : HEADER_FIELDS;
  const idPrefix = scope === 'footer' ? 'footer-' : '';
  const set = (key: keyof SiteSettings, value: string) => onChange({ [key]: value });
  const val = (key: keyof SiteSettings) => String(settings[key] ?? '');
  const ph = (key: keyof SiteSettings) => DEFAULT_SITE_SETTINGS[key] || '';

  const applyLogo = (
    next: LogoStyleValue,
    font: keyof SiteSettings,
    size: keyof SiteSettings,
    sizeMobile: keyof SiteSettings,
    weight: keyof SiteSettings,
    style: keyof SiteSettings,
    tracking: keyof SiteSettings
  ) => {
    onChange({
      [font]: next.fontFamily || '',
      [size]: next.fontSize || '',
      [sizeMobile]: next.fontSizeMobile || '',
      [weight]: next.fontWeight || '',
      [style]: next.fontStyle || '',
      [tracking]: next.letterSpacing || '',
    });
  };

  return (
    <div className="admin-page-stack logo-type-editor">
      <div className="admin-form-grid">
        <SizeField
          id={`${idPrefix}logoChipHeight`}
          label="Logo chip height (desktop)"
          hint="Image height inside .logo-chip"
          value={val(fields.chipHeight)}
          placeholder={ph(fields.chipHeight)}
          onChange={(v) => set(fields.chipHeight, v)}
        />
        <SizeField
          id={`${idPrefix}logoChipHeightMobile`}
          label="Logo chip height (mobile)"
          hint="Applied at max-width 760px"
          value={val(fields.chipHeightMobile)}
          placeholder={ph(fields.chipHeightMobile)}
          onChange={(v) => set(fields.chipHeightMobile, v)}
        />
      </div>

      <div className="logo-type-block">
        <h3 className="logo-type-block-title">Company name</h3>
        <p className="az-admin-hint">Font, size, weight, style and letter spacing. Empty keeps the design default.</p>
        <EditStyleButton
          title="Company name"
          profile="logo"
          allowHide={false}
          previewText={scope === 'footer' ? 'Footer company name' : 'Company name'}
          value={logoValue(
            settings,
            fields.wordFont,
            fields.wordSize,
            fields.wordSizeMobile,
            fields.wordWeight,
            fields.wordStyle,
            fields.wordLetterSpacing
          )}
          onChange={(next) =>
            applyLogo(
              next,
              fields.wordFont,
              fields.wordSize,
              fields.wordSizeMobile,
              fields.wordWeight,
              fields.wordStyle,
              fields.wordLetterSpacing
            )
          }
        />
      </div>

      <div className="logo-type-block">
        <h3 className="logo-type-block-title">Tagline</h3>
        <p className="az-admin-hint">Same Edit Style panel as the company name. This screen still saves these settings.</p>
        <EditStyleButton
          title="Tagline"
          profile="logo"
          allowHide={false}
          previewText="Tagline"
          value={logoValue(
            settings,
            fields.taglineFont,
            fields.taglineSize,
            fields.taglineSizeMobile,
            fields.taglineWeight,
            fields.taglineStyle,
            fields.taglineLetterSpacing
          )}
          onChange={(next) =>
            applyLogo(
              next,
              fields.taglineFont,
              fields.taglineSize,
              fields.taglineSizeMobile,
              fields.taglineWeight,
              fields.taglineStyle,
              fields.taglineLetterSpacing
            )
          }
        />
      </div>
    </div>
  );
}

/** Keys reset by “Reset footer logo type”. */
export const FOOTER_LOGO_TYPE_KEYS = Object.values(FOOTER_FIELDS);
