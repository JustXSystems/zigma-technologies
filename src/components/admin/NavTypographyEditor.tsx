'use client';

import { useMemo, type CSSProperties } from 'react';
import type { SiteSettings } from '@/lib/site-settings';
import { resolveLogoFontCss } from '@/lib/logo-fonts';
import {
  NAV_TYPE_GROUPS,
  NAV_TYPE_PRESET_HINTS,
  parseNavTypography,
  resolveNavTypeFields,
  serializeNavTypography,
  type NavTypeFields,
  type NavTypeGroupId,
} from '@/lib/nav-typography';
import EditStyleButton from '@/components/admin/edit-style/EditStyleButton';

type Props = {
  settings: SiteSettings;
  onChange: (patch: Partial<SiteSettings>) => void;
};

function previewStyle(group: NavTypeGroupId, fields: NavTypeFields): CSSProperties {
  const t = resolveNavTypeFields(fields);
  const d = NAV_TYPE_PRESET_HINTS[group];
  return {
    fontFamily: resolveLogoFontCss(t.font || d.font, d.font),
    fontSize: t.size || d.size,
    fontWeight: t.weight || d.weight,
    fontStyle: t.style || d.style,
    letterSpacing: t.letterSpacing || d.letterSpacing,
    textTransform: (t.transform || d.transform) as CSSProperties['textTransform'],
  };
}

export default function NavTypographyEditor({ settings, onChange }: Props) {
  const value = useMemo(() => parseNavTypography(settings.navTypographyJson), [settings.navTypographyJson]);

  const setGroup = (group: NavTypeGroupId, next: NavTypeFields) => {
    const updated = { ...value, [group]: next };
    onChange({ navTypographyJson: serializeNavTypography(updated) });
  };

  const resetGroup = (group: NavTypeGroupId) => {
    setGroup(group, { font: '', size: '', sizeMobile: '', weight: '', style: '', letterSpacing: '', transform: '' });
  };

  const top = previewStyle('top', value.top);
  const heading = previewStyle('heading', value.heading);
  const link = previewStyle('link', value.link);

  return (
    <div className="admin-page-stack nav-type-editor">
      <p className="admin-muted" style={{ marginTop: 0, maxWidth: 680 }}>
        Override header navigation fonts. Leave a field blank to keep the look of the selected navigation menu style.
        Sizes accept <code>px</code>, <code>rem</code> or <code>em</code>; mobile sizes apply to the drawer menu (1199px
        and below).
      </p>

      <div className="nav-type-preview" aria-hidden>
        <div className="nav-type-preview-bar">
          <span style={top}>Who We Are ▾</span>
          <span style={top}>What We Do ▾</span>
          <span style={top}>Projects</span>
          <span style={top}>Contact</span>
        </div>
        <div className="nav-type-preview-panel">
          {[
            ['About Us', 'About Zigma', '20+ Years Legacy'],
            ['Generate', 'Solar EPC Solutions', 'Solar AMC - O&M'],
          ].map(([h, a, b]) => (
            <div key={h}>
              <div className="nav-type-preview-heading" style={heading}>
                {h}
              </div>
              <div style={link}>{a}</div>
              <div style={link}>{b}</div>
            </div>
          ))}
        </div>
      </div>

      {NAV_TYPE_GROUPS.map((group) => {
        const fields = value[group.id];
        return (
          <div key={group.id} className="logo-type-block">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'start' }}>
              <div>
                <h3 className="logo-type-block-title">{group.label}</h3>
                <small className="admin-muted">{group.description}</small>
              </div>
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => resetGroup(group.id)}>
                Reset
              </button>
            </div>
            <EditStyleButton
              title={group.label}
              profile="nav"
              allowHide={false}
              previewText={group.label}
              value={fields}
              onChange={(next) =>
                setGroup(group.id, {
                  font: next.font || '',
                  size: next.size || '',
                  sizeMobile: next.sizeMobile || '',
                  weight: next.weight || '',
                  style: next.style || '',
                  letterSpacing: next.letterSpacing || '',
                  transform: next.transform || '',
                })
              }
            />
          </div>
        );
      })}
    </div>
  );
}
