'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ColorInput, Field, SelectInput, TextArea, TextInput, ThemeColorDatalist, Toggle } from '@/components/admin/form/controls';
import { fontFamilyCss } from '@/lib/about-sections';
import { resolveLogoFontCss } from '@/lib/logo-fonts';
import { previewStageBackground, previewStageColor } from '@/components/admin/preview-contrast';
import FontStylePicker from './FontStylePicker';
import {
  compactStyleValue,
  initialStyleLocation,
  loadedStyleEntries,
  pagesForTab,
  stylePageHasValue,
  tabsForProfile,
  type EditStyleField,
  type EditStylePageId,
  type EditStyleProfile,
  type EditStyleTabId,
  type EditStyleValue,
} from './schema';

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function snapshot(value: EditStyleValue, profile: EditStyleProfile) {
  return JSON.stringify(compactStyleValue(value, profile));
}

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
  previewText,
}: EditStylePanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<EditStyleValue>(() => ({ ...value }));
  const [baseline, setBaseline] = useState(() => snapshot(value, profile));
  const tabs = useMemo(() => tabsForProfile(profile, allowHide), [profile, allowHide]);
  const start = useMemo(() => initialStyleLocation(profile, value, allowHide), [profile, value, allowHide]);
  const [tab, setTab] = useState<EditStyleTabId>(start.tab);
  const pages = pagesForTab(profile, tab, allowHide);
  const [page, setPage] = useState<EditStylePageId>(start.page);
  const activePage = pages.some((item) => item.id === page) ? page : pages[0]?.id || 'font';
  const pageMeta = pages.find((item) => item.id === activePage);
  const dirty = snapshot(draft, profile) !== baseline;
  const loaded = loadedStyleEntries(profile, draft);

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
        onApply(compactStyleValue(draft, profile));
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

  const setField = (key: string, next: string | boolean) => {
    setDraft((prev) => ({ ...prev, [key]: next === '' ? undefined : next }));
  };

  const apply = () => {
    const next = compactStyleValue(draft, profile);
    onApply(next);
    setBaseline(snapshot(next, profile));
    setDraft({ ...next });
  };

  const savedColor = typeof draft.color === 'string' ? draft.color : typeof draft.textColor === 'string' ? draft.textColor : undefined;
  const savedBackground =
    typeof draft.background === 'string'
      ? draft.background
      : typeof draft.bgGradient === 'string'
        ? draft.bgGradient
        : undefined;
  const previewCopy = previewText?.trim() || title;
  const previewStyle = {
    color: previewStageColor(savedColor, savedBackground) || savedColor,
    background: savedBackground || previewStageBackground(savedColor, savedBackground),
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
    opacity: typeof draft.opacity === 'string' && Number(draft.opacity) > 0 ? draft.opacity : undefined,
    maxWidth: typeof draft.maxWidth === 'string' ? draft.maxWidth : undefined,
    boxShadow: typeof draft.shadow === 'string' ? draft.shadow : undefined,
  };

  const pageFields = profile.fields.filter((field) => field.tab === tab && field.page === activePage && (allowHide || field.key !== 'hidden'));
  const showFont = activePage === 'font' && profile.fontKeys;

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
              Style Properties
            </h2>
            <p>{title}. Saved values are filled in. Empty fields keep the design default. OK writes this element only.</p>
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

        <div className="es-tabs" role="tablist" aria-label="Style groups">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`${tab === item.id ? 'is-on' : ''}${pagesForTab(profile, item.id, allowHide).some((entry) => stylePageHasValue(profile, entry.id, draft)) ? ' has-value' : ''}`}
              onClick={() => {
                setTab(item.id);
                const ofTab = pagesForTab(profile, item.id, allowHide);
                setPage(ofTab.find((entry) => stylePageHasValue(profile, entry.id, draft))?.id || ofTab[0]?.id || 'font');
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="admin-modal-body es-body">
          <nav className="es-nav" aria-label="Style pages">
            {pages.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${activePage === item.id ? 'is-on' : ''}${stylePageHasValue(profile, item.id, draft) ? ' has-value' : ''}`}
                onClick={() => setPage(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="es-main">
            <div className="ec-page-caption">{pageMeta?.label}</div>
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

        <fieldset className="ec-preview-wrap">
          <legend>Preview</legend>
          <div className="es-preview ec-preview" style={previewStyle}>
            {draft.hidden ? `Hidden · ${previewCopy}` : previewCopy}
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
