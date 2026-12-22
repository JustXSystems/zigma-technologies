'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ColorInput, Field, SelectInput, TextArea, TextInput, ThemeColorDatalist, Toggle } from '@/components/admin/form/controls';
import { fontFamilyCss } from '@/lib/about-sections';
import { resolveLogoFontCss } from '@/lib/logo-fonts';
import FontStylePicker from './FontStylePicker';
import {
  compactStyleValue,
  pagesForTab,
  tabsForProfile,
  type EditStyleField,
  type EditStylePageId,
  type EditStyleProfile,
  type EditStyleTabId,
  type EditStyleValue,
} from './schema';

export type EditStylePanelProps = {
  title: string;
  profile: EditStyleProfile;
  value: EditStyleValue;
  onApply: (next: EditStyleValue) => void;
  onClose: () => void;
  allowHide?: boolean;
  fontSizePlaceholder?: string;
  placeholders?: Record<string, string>;
  previewText?: string;
};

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
  field: EditStyleField;
  value: EditStyleValue;
  placeholder?: string;
  onChange: (key: string, next: string | boolean) => void;
}) {
  const current = value[field.key];
  if (field.kind === 'toggle') {
    return <Toggle label={field.label} checked={Boolean(current)} onChange={(v) => onChange(field.key, v)} />;
  }
  if (field.kind === 'color') {
    return (
      <ColorInput
        label={field.label}
        value={typeof current === 'string' ? current : ''}
        onChange={(v) => onChange(field.key, v)}
        fallback=""
        hint={field.hint}
      />
    );
  }
  if (field.kind === 'select') {
    return (
      <SelectInput
        label={field.label}
        value={typeof current === 'string' ? current : ''}
        options={field.options || [{ value: '', label: 'Default' }]}
        onChange={(v) => onChange(field.key, v)}
      />
    );
  }
  if (field.kind === 'align') {
    return (
      <AlignButtons
        label={field.label}
        value={typeof current === 'string' ? current : ''}
        onChange={(v) => onChange(field.key, v)}
        options={field.alignOptions || ['left', 'center', 'right']}
      />
    );
  }
  if (field.kind === 'textarea') {
    return (
      <TextArea
        label={field.label}
        value={typeof current === 'string' ? current : ''}
        onChange={(v) => onChange(field.key, v)}
        placeholder={placeholder || field.placeholder}
        hint={field.hint}
      />
    );
  }
  return (
    <TextInput
      label={field.label}
      value={typeof current === 'string' ? current : ''}
      onChange={(v) => onChange(field.key, v)}
      placeholder={placeholder || field.placeholder}
      hint={field.hint}
    />
  );
}

export default function EditStylePanel({
  title,
  profile,
  value,
  onApply,
  onClose,
  allowHide = true,
  fontSizePlaceholder,
  placeholders,
  previewText = 'The quick brown fox jumps over the lazy dog',
}: EditStylePanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<EditStyleValue>(() => ({ ...value }));
  const tabs = useMemo(() => tabsForProfile(profile, allowHide), [profile, allowHide]);
  const [tab, setTab] = useState<EditStyleTabId>(tabs[0]?.id || 'style');
  const pages = pagesForTab(profile, tab, allowHide);
  const [page, setPage] = useState<EditStylePageId>(pages[0]?.id || 'font');
  const activePage = pages.some((item) => item.id === page) ? page : pages[0]?.id || 'font';

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const setField = (key: string, next: string | boolean) => {
    setDraft((prev) => ({ ...prev, [key]: next === '' ? undefined : next }));
  };

  const apply = () => onApply(compactStyleValue(draft, profile));

  const previewStyle = {
    color: typeof draft.color === 'string' ? draft.color : typeof draft.textColor === 'string' ? draft.textColor : undefined,
    background: typeof draft.background === 'string' ? draft.background : undefined,
    fontFamily: profile.fontKeys
      ? resolveLogoFontCss(fontFamilyCss(String(draft[profile.fontKeys.family] || '')) || String(draft[profile.fontKeys.family] || ''), 'var(--font-body)')
      : undefined,
    fontSize: profile.fontKeys ? String(draft[profile.fontKeys.size] || '') || undefined : undefined,
    fontWeight: profile.fontKeys ? String(draft[profile.fontKeys.weight] || '') || undefined : undefined,
    fontStyle: profile.fontKeys ? String(draft[profile.fontKeys.style] || '') || undefined : undefined,
    letterSpacing: typeof draft.letterSpacing === 'string' ? draft.letterSpacing : undefined,
    lineHeight: typeof draft.lineHeight === 'string' ? draft.lineHeight : undefined,
    textAlign: typeof draft.textAlign === 'string' ? (draft.textAlign as 'left' | 'center' | 'right' | 'justify') : undefined,
    textTransform: typeof draft.textTransform === 'string' ? (draft.textTransform as 'none' | 'uppercase' | 'lowercase' | 'capitalize') : typeof draft.transform === 'string' ? (draft.transform as 'none' | 'uppercase' | 'lowercase' | 'capitalize') : undefined,
    padding: typeof draft.padding === 'string' ? draft.padding : undefined,
    border: typeof draft.border === 'string' ? draft.border : undefined,
    borderRadius: typeof draft.borderRadius === 'string' ? draft.borderRadius : typeof draft.radius === 'string' ? draft.radius : undefined,
    opacity: typeof draft.opacity === 'string' ? draft.opacity : undefined,
    maxWidth: typeof draft.maxWidth === 'string' ? draft.maxWidth : undefined,
  };

  const pageFields = profile.fields.filter((field) => field.tab === tab && field.page === activePage && (allowHide || field.key !== 'hidden'));
  const showFont = activePage === 'font' && profile.fontKeys;

  const dialog = (
    <div className="admin-modal-backdrop es-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <ThemeColorDatalist />
      <div ref={panelRef} className="admin-modal admin-modal--wide es-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="admin-modal-header">
          <div className="admin-modal-header-text">
            <h2 id={titleId}>Edit Style — {title}</h2>
            <p>Empty fields keep the design default. OK writes this element only.</p>
          </div>
          <button type="button" className="admin-modal-close" aria-label="Close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="es-tabs" role="tablist" aria-label="Style groups">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={tab === item.id ? 'is-on' : ''}
              onClick={() => {
                setTab(item.id);
                setPage(pagesForTab(profile, item.id, allowHide)[0]?.id || 'font');
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="admin-modal-body es-body">
          <nav className="es-nav" aria-label="Style pages">
            {pages.map((item) => (
              <button key={item.id} type="button" className={activePage === item.id ? 'is-on' : ''} onClick={() => setPage(item.id)}>
                {item.label}
              </button>
            ))}
          </nav>
          <div className="es-main">
            {showFont ? (
              <FontStylePicker
                keys={profile.fontKeys!}
                value={draft}
                fontStorage={profile.fontStorage}
                fontSizePlaceholder={fontSizePlaceholder}
                onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
              />
            ) : (
              <div className="admin-form-grid">
                {pageFields.map((field) => (
                  <div key={field.key} className={field.kind === 'textarea' || field.kind === 'align' || field.kind === 'toggle' ? 'full' : undefined}>
                    <FieldControl field={field} value={draft} placeholder={placeholders?.[field.key]} onChange={setField} />
                  </div>
                ))}
                {!pageFields.length ? <p className="az-admin-hint">Nothing to set on this page for this element.</p> : null}
              </div>
            )}
          </div>
        </div>

        <div className="es-preview" style={previewStyle}>
          {previewText}
        </div>

        <div className="admin-modal-footer es-footer">
          <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setDraft({})}>
            Reset
          </button>
          <span className="es-footer-spacer" />
          <button type="button" className="admin-btn admin-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            onClick={() => {
              apply();
            }}
          >
            Apply
          </button>
          <button
            type="button"
            className="admin-btn"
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
