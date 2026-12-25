'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MediaPicker from '@/components/admin/MediaPicker';
import { ColorInput, Field, SelectInput, TextArea, TextInput, ThemeColorDatalist, Toggle } from '@/components/admin/form/controls';
import { ABOUT_ICON_PRESETS, svgMarkup, type Orb } from '@/lib/about-sections';
import { publicMediaUrl } from '@/lib/media-url';
import { previewStageBackground, previewStageColor } from '@/components/admin/preview-contrast';
import {
  compactControlValue,
  controlPageHasValue,
  initialControlLocation,
  loadedControlEntries,
  pagesForTab,
  tabsForProfile,
  type EditControlField,
  type EditControlPageId,
  type EditControlProfile,
  type EditControlTabId,
  type EditControlValue,
} from './schema';

export type EditControlPanelProps = {
  title: string;
  profile: EditControlProfile;
  value: EditControlValue;
  onApply: (next: EditControlValue) => void;
  onClose: () => void;
  placeholders?: Record<string, string>;
  iconPresets?: Array<{ key: string; label: string; svg: string }>;
};

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function snapshot(value: EditControlValue, profile: EditControlProfile) {
  return JSON.stringify(compactControlValue(value, profile));
}

function AlignButtons({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <Field label={label}>
      <div className="az-admin-seg">
        <button type="button" className={!value ? 'is-on' : ''} onClick={() => onChange('')}>
          Default
        </button>
        {options.map((o) => (
          <button key={o} type="button" className={value === o ? 'is-on' : ''} onClick={() => onChange(o)}>
            {o}
          </button>
        ))}
      </div>
    </Field>
  );
}

function FieldControl({
  field,
  value,
  placeholder,
  onChange,
}: {
  field: EditControlField;
  value: EditControlValue;
  placeholder?: string;
  onChange: (key: string, next: unknown) => void;
}) {
  const current = value[field.key];
  const text = typeof current === 'string' ? current : current == null ? '' : String(current);
  if (field.kind === 'toggle') {
    const checked = field.defaultOn ? current !== false : Boolean(current);
    return (
      <Toggle
        label={field.label}
        checked={checked}
        onChange={(v) => onChange(field.key, field.defaultOn ? (v ? undefined : false) : v)}
      />
    );
  }
  if (field.kind === 'color') {
    return <ColorInput label={field.label} value={text} onChange={(v) => onChange(field.key, v)} fallback="" hint={field.hint} />;
  }
  if (field.kind === 'select') {
    return (
      <SelectInput
        label={field.label}
        value={text}
        options={field.options || [{ value: '', label: 'Default' }]}
        onChange={(v) => onChange(field.key, v)}
      />
    );
  }
  if (field.kind === 'align') {
    return (
      <AlignButtons
        label={field.label}
        value={text}
        onChange={(v) => onChange(field.key, v)}
        options={field.alignOptions || ['left', 'center', 'right']}
      />
    );
  }
  if (field.kind === 'textarea') {
    return (
      <TextArea
        label={field.label}
        value={text}
        onChange={(v) => onChange(field.key, v)}
        placeholder={placeholder || field.placeholder}
        hint={field.hint}
      />
    );
  }
  if (field.kind === 'media') {
    return (
      <MediaPicker
        label={field.label}
        value={text}
        onChange={(v) => onChange(field.key, v)}
        kinds={field.mediaKinds || ['image']}
        allowUpload
        hint={field.hint}
      />
    );
  }
  if (field.kind === 'number') {
    const numeric =
      typeof current === 'number' && Number.isFinite(current)
        ? current
        : typeof current === 'string' && current.trim() !== '' && Number.isFinite(Number(current))
          ? Number(current)
          : '';
    return (
      <Field label={field.label} hint={field.hint}>
        <input
          className="admin-input"
          type="number"
          min={field.min}
          max={field.max}
          value={numeric}
          placeholder={placeholder || field.placeholder}
          onChange={(e) => {
            const raw = e.target.value;
            const n = Number(raw);
            onChange(field.key, raw === '' || !Number.isFinite(n) ? undefined : n);
          }}
        />
      </Field>
    );
  }
  return (
    <TextInput
      label={field.label}
      value={text}
      onChange={(v) => onChange(field.key, v)}
      placeholder={placeholder || field.placeholder}
      hint={field.hint}
    />
  );
}

function IconSourceFields({
  value,
  presets,
  onChange,
}: {
  value: EditControlValue;
  presets: Array<{ key: string; label: string; svg: string }>;
  onChange: (key: string, next: unknown) => void;
}) {
  const svg = typeof value.svg === 'string' ? value.svg : '';
  const src = typeof value.src === 'string' ? value.src : '';
  const preview = svgMarkup(svg);
  const presetKey = presets.find((p) => p.svg === svg.trim())?.key || '';
  return (
    <div className="admin-form-grid">
      <div className="full" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div
          className="az-admin-icon-preview"
          style={{
            color: typeof value.color === 'string' ? value.color : '#FF6B1A',
            background: typeof value.background === 'string' ? value.background : undefined,
          }}
          dangerouslySetInnerHTML={{ __html: preview }}
        />
        <SelectInput
          label="Preset icon"
          value={presetKey}
          options={[{ value: '', label: presetKey ? 'Custom' : 'Custom SVG…' }, ...presets.map((p) => ({ value: p.key, label: p.label }))]}
          onChange={(key) => {
            const preset = presets.find((p) => p.key === key);
            if (preset) onChange('svg', preset.svg);
          }}
        />
      </div>
      <SelectInput
        label="Drawing mode"
        value={typeof value.mode === 'string' ? value.mode : ''}
        options={[
          { value: '', label: 'Outline (stroke)' },
          { value: 'fill', label: 'Solid (fill)' },
        ]}
        onChange={(mode) => onChange('mode', mode)}
      />
      <TextArea
        label="SVG markup"
        rows={3}
        value={svg}
        onChange={(next) => onChange('svg', next)}
        placeholder='<svg viewBox="0 0 24 24">…</svg> or inner <path d="…"/>'
        hint="Paste a full <svg> or just shapes for a 24×24 box. Leave empty to use an uploaded file below."
      />
      <div className="full">
        <MediaPicker label="…or SVG / image file" value={src} onChange={(next) => onChange('src', next)} kinds={['svg', 'image']} allowUpload compact />
      </div>
    </div>
  );
}

function OrbsFields({ value, onChange }: { value: EditControlValue; onChange: (next: Orb[]) => void }) {
  const orbs = Array.isArray(value.orbs) ? (value.orbs as Orb[]) : [];
  const patchAt = (index: number, patch: Partial<Orb>) => onChange(orbs.map((orb, i) => (i === index ? { ...orb, ...patch } : orb)));
  return (
    <div className="ec-orbs">
      <div className="ec-orbs-head">
        <strong>Glow orbs</strong>
        <button
          type="button"
          className="admin-btn admin-btn-secondary az-admin-mini"
          onClick={() => onChange([...orbs, { color: '#FF6B1A', size: '400px', top: '-160px', right: '-100px', opacity: '0.22' }])}
        >
          + Orb
        </button>
      </div>
      {!orbs.length ? <p className="az-admin-hint">No glow orbs. Add one to light the section background.</p> : null}
      {orbs.map((orb, index) => (
        <div key={`${orb.color}-${index}`} className="admin-form-grid ec-orb">
          <ColorInput label="Color" value={orb.color} onChange={(color) => patchAt(index, { color })} />
          <TextInput label="Size" value={orb.size} onChange={(size) => patchAt(index, { size })} placeholder="400px" />
          <TextInput label="Top" value={orb.top} onChange={(top) => patchAt(index, { top })} placeholder="-160px" />
          <TextInput label="Right" value={orb.right} onChange={(right) => patchAt(index, { right })} />
          <TextInput label="Bottom" value={orb.bottom} onChange={(bottom) => patchAt(index, { bottom })} />
          <TextInput label="Left" value={orb.left} onChange={(left) => patchAt(index, { left })} placeholder="8%" />
          <TextInput label="Opacity" value={orb.opacity} onChange={(opacity) => patchAt(index, { opacity })} placeholder="0.28" />
          <TextInput label="Blur" value={orb.blur} onChange={(blur) => patchAt(index, { blur })} placeholder="90px" />
          <Field label="Motion">
            <Toggle label="Slow drift animation" checked={Boolean(orb.drift)} onChange={(drift) => patchAt(index, { drift: drift || undefined })} />
          </Field>
          <button type="button" className="admin-btn admin-btn-danger az-admin-mini" onClick={() => onChange(orbs.filter((_, i) => i !== index))}>
            Remove orb
          </button>
        </div>
      ))}
    </div>
  );
}

function str(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function mediaSrc(value: unknown) {
  const raw = str(value);
  return raw ? publicMediaUrl(raw) || raw : '';
}

function ControlPreview({ profile, draft, title }: { profile: EditControlProfile; draft: EditControlValue; title: string }) {
  if (profile.id === 'icon') {
    const svg = svgMarkup(typeof draft.svg === 'string' ? draft.svg : '');
    const src = mediaSrc(draft.src);
    if (src && !svg) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ec-preview-img" src={src} alt={title} />
      );
    }
    return (
      <span
        className="az-admin-icon-preview"
        style={{
          color: str(draft.color) || '#FF6B1A',
          background: str(draft.background) || '#0a1628',
        }}
        {...(svg ? { dangerouslySetInnerHTML: { __html: svg } } : { children: '◆' })}
      />
    );
  }
  if (profile.id === 'iconStyle') {
    const box = str(draft.boxSize) || '48px';
    return (
      <span
        className="ec-preview-iconbox"
        style={{
          width: box,
          height: box,
          borderRadius: str(draft.radius) || '14px',
          background: str(draft.background) || '#EEF4FB',
          color: str(draft.color) || '#FF6B1A',
          border: str(draft.border) || '1px solid rgba(60,110,170,0.18)',
        }}
      >
        ◆
      </span>
    );
  }
  if (profile.id === 'image' || profile.id === 'mediaItem') {
    const src = mediaSrc(draft.src);
    const caption = str(draft.alt) || str(draft.title) || str(draft.label) || title;
    if (src) {
      const video = profile.id === 'mediaItem' && (draft.type === 'video' || /\.(mp4|webm|ogg)$/i.test(src));
      if (video) {
        return <video className="ec-preview-img" src={src} muted playsInline />;
      }
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="ec-preview-img" src={src} alt={caption} />
      );
    }
    return <span>No image selected</span>;
  }
  if (profile.id === 'button' || profile.id === 'productButton' || profile.id === 'homeButton') {
    const ghost = draft.variant === 'ghost' || draft.variant === 'ghost-dark' || draft.variant === 'line';
    const color = str(draft.color) || (ghost ? '#0F1F3D' : '#fff');
    const background = str(draft.background) || (draft.variant === 'primary' || !draft.variant ? '#FF6B1A' : 'transparent');
    return (
      <span
        className="ec-preview-btn"
        style={{
          color: previewStageColor(color, background === 'transparent' ? undefined : background) || color,
          background: background === 'transparent' ? previewStageBackground(color) || 'transparent' : background,
          border: str(draft.border) || (draft.variant === 'primary' || !draft.variant ? '0' : '1px solid currentColor'),
          borderRadius: str(draft.borderRadius) || '8px',
          padding: str(draft.padding) || '0.45rem 0.9rem',
          fontSize: str(draft.fontSize) || '0.9rem',
          fontWeight: str(draft.fontWeight) || 600,
        }}
      >
        {draft.hidden ? `Hidden · ${str(draft.label) || title}` : str(draft.label) || title}
      </span>
    );
  }
  if (profile.id === 'card' || profile.id === 'surface') {
    const image = mediaSrc(draft.bgImage);
    const video = mediaSrc(draft.bgVideo);
    const background = str(draft.background) || str(draft.bgGradient) || '#fff';
    const color = str(draft.textColor) || previewStageColor(undefined, background) || '#0F1F3D';
    const copy = str(draft.title) || str(draft.label) || str(draft.text) || str(draft.background) || str(draft.bgColor) || 'Design default';
    return (
      <span
        className="ec-preview-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background,
          color,
          border: str(draft.border) || '1px solid rgba(15,31,61,0.12)',
          borderRadius: str(draft.radius) || '14px',
          padding: str(draft.padding) || '0.7rem 0.9rem',
          boxShadow: str(draft.shadow),
          minWidth: image || video ? '12rem' : undefined,
          minHeight: image || video ? '3.4rem' : undefined,
        }}
      >
        {video ? (
          <video src={video} muted playsInline autoPlay loop style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : null}
        <span style={{ position: 'relative' }}>{copy}</span>
      </span>
    );
  }
  if (profile.id === 'box') {
    const image = mediaSrc(draft.bgImage);
    const video = mediaSrc(draft.bgVideo);
    const caption =
      str(draft.bgColor) ||
      str(draft.bgGradient) ||
      str(draft.textColor) ||
      str(draft.paddingTop) ||
      (image || video ? 'Background media' : 'Design default');
    return (
      <span
        className="ec-preview-card"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background: str(draft.bgColor) || str(draft.bgGradient) || '#0F1F3D',
          color: previewStageColor(str(draft.textColor), str(draft.bgColor) || '#0F1F3D') || str(draft.textColor) || '#fff',
          padding: '0.7rem 0.9rem',
          minWidth: '12rem',
          minHeight: '3.4rem',
        }}
      >
        {video ? (
          <video
            src={video}
            muted
            playsInline
            autoPlay
            loop
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : null}
        <span style={{ position: 'relative' }}>{caption}</span>
      </span>
    );
  }
  if (profile.id === 'orb' || profile.id === 'solarOrb') {
    const tone = str(draft.tone);
    const toneColor =
      tone === 'green' ? '#12B76A' : tone === 'cyan' ? '#00D4FF' : tone === 'purple' ? '#7C5CFF' : '#FF6B1A';
    return (
      <span
        className="ec-preview-orb"
        style={{
          background: str(draft.color) || toneColor,
          opacity: typeof draft.opacity === 'number' ? draft.opacity : Number(str(draft.opacity) || 0.45),
        }}
      />
    );
  }
  if (profile.id === 'theme') {
    return (
      <span
        className="ec-preview-card"
        style={{
          background: '#0F1F3D',
          color: '#fff',
          padding: '0.7rem 0.9rem',
          borderBottom: `3px solid ${str(draft.accentPrimary) || '#FF6B1A'}`,
          fontFamily: str(draft.fontDisplay) || undefined,
        }}
      >
        {str(draft.fontDisplay) || str(draft.fontBody) || title}
      </span>
    );
  }
  if (profile.id === 'accentBar') {
    return (
      <span
        className="ec-preview-bar"
        style={{
          display: 'block',
          width: str(draft.width) || '56px',
          height: str(draft.height) || '4px',
          background: str(draft.color) || '#FF6B1A',
          borderRadius: 999,
          opacity: draft.hidden ? 0.35 : 1,
        }}
      />
    );
  }
  if (profile.id === 'link' || profile.id === 'action') {
    return (
      <span className="ec-preview-link">
        {str(draft.label) || str(draft.linkLabel) || str(draft.title) || str(draft.subject) || str(draft.href) || 'Design default'}
        {str(draft.href) ? <small>{String(draft.href)}</small> : str(draft.subject) ? <small>{String(draft.subject)}</small> : null}
      </span>
    );
  }
  return <span>{str(draft.label) || str(draft.linkLabel) || str(draft.alt) || str(draft.title) || str(draft.text) || str(draft.href) || 'Design default'}</span>;
}

export default function EditControlPanel({
  title,
  profile,
  value,
  onApply,
  onClose,
  placeholders,
  iconPresets = ABOUT_ICON_PRESETS,
}: EditControlPanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<EditControlValue>(() => ({ ...value }));
  const [baseline, setBaseline] = useState(() => snapshot(value, profile));
  const tabs = useMemo(() => tabsForProfile(profile), [profile]);
  const start = useMemo(() => initialControlLocation(profile, value), [profile, value]);
  const [tab, setTab] = useState<EditControlTabId>(start.tab);
  const pages = pagesForTab(profile, tab);
  const [page, setPage] = useState<EditControlPageId>(start.page);
  const activePage = pages.some((item) => item.id === page) ? page : pages[0]?.id || 'main';
  const pageMeta = pages.find((item) => item.id === activePage);
  const dirty = snapshot(draft, profile) !== baseline;
  const loaded = loadedControlEntries(profile, draft);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = panelRef.current?.querySelector<HTMLElement>('.es-main input, .es-main textarea, .es-main select, .es-main button');
    (first || okRef.current || panelRef.current)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.mp-backdrop')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Enter') {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === 'TEXTAREA' || tag === 'BUTTON' || target?.isContentEditable) return;
        e.preventDefault();
        onApply(compactControlValue(draft, profile));
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((node) => node.offsetParent !== null || node === panelRef.current);
      if (!nodes.length) return;
      const firstNode = nodes[0];
      const lastNode = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === firstNode) {
        e.preventDefault();
        lastNode.focus();
      } else if (!e.shiftKey && document.activeElement === lastNode) {
        e.preventDefault();
        firstNode.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, [draft, onApply, onClose, profile]);

  const setField = (key: string, next: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: next === '' ? undefined : next }));
  };

  const apply = () => {
    const next = compactControlValue(draft, profile);
    onApply(next);
    setBaseline(snapshot(next, profile));
    setDraft({ ...next });
  };

  const pageFields = profile.fields.filter((field) => field.tab === tab && field.page === activePage && field.key !== 'mode');

  const dialog = (
    <div className="admin-modal-backdrop es-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <ThemeColorDatalist />
      <div
        ref={panelRef}
        className="admin-modal admin-modal--wide es-dialog ec-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="admin-modal-header ec-titlebar">
          <div className="admin-modal-header-text">
            <h2 id={titleId}>
              <span className="ec-appicon" aria-hidden="true" />
              {profile.title} Properties
            </h2>
            <p>
              {title}. Saved values are filled in. Empty fields keep the design default. OK writes this component only.
            </p>
          </div>
          <button type="button" className="admin-modal-close" aria-label="Close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {loaded.length ? (
          <div className="ec-loaded" aria-label="Saved values">
            {loaded.slice(0, 8).map((item) => (
              <span key={item.label}>
                <strong>{item.label}</strong> {item.value}
              </span>
            ))}
          </div>
        ) : null}

        <div className="es-tabs" role="tablist" aria-label="Property groups">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`${tab === item.id ? 'is-on' : ''}${pagesForTab(profile, item.id).some((entry) => controlPageHasValue(profile, entry, draft)) ? ' has-value' : ''}`}
              onClick={() => {
                setTab(item.id);
                const ofTab = pagesForTab(profile, item.id);
                setPage(ofTab.find((entry) => controlPageHasValue(profile, entry, draft))?.id || ofTab[0]?.id || 'main');
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="admin-modal-body es-body">
          <nav className="es-nav" aria-label="Property pages">
            {pages.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${activePage === item.id ? 'is-on' : ''}${controlPageHasValue(profile, item, draft) ? ' has-value' : ''}`}
                onClick={() => setPage(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="es-main">
            <div className="ec-page-caption">{pageMeta?.label}</div>
            {pageMeta?.custom === 'iconSource' ? (
              <IconSourceFields value={draft} presets={iconPresets} onChange={setField} />
            ) : pageMeta?.custom === 'orbs' ? (
              <OrbsFields value={draft} onChange={(orbs) => setField('orbs', orbs)} />
            ) : (
              <div className="admin-form-grid">
                {pageFields.map((field) => (
                  <div key={field.key} className={field.kind === 'textarea' || field.kind === 'align' || field.kind === 'toggle' || field.kind === 'media' ? 'full' : undefined}>
                    <FieldControl field={field} value={draft} placeholder={placeholders?.[field.key]} onChange={setField} />
                  </div>
                ))}
                {!pageFields.length ? <p className="az-admin-hint">Nothing to set on this page for this component.</p> : null}
              </div>
            )}
          </div>
        </div>

        <fieldset className="ec-preview-wrap">
          <legend>Preview</legend>
          <div className="es-preview ec-preview">
            <ControlPreview profile={profile} draft={draft} title={title} />
          </div>
        </fieldset>

        <div className="admin-modal-footer es-footer">
          <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setDraft({})}>
            Restore Defaults
          </button>
          <span className="es-footer-spacer" />
          <button type="button" className="admin-btn admin-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="admin-btn admin-btn-secondary" disabled={!dirty} onClick={apply}>
            Apply
          </button>
          <button
            ref={okRef}
            type="button"
            className="admin-btn es-ok"
            onClick={() => {
              apply();
              onClose();
            }}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(dialog, document.body);
}
