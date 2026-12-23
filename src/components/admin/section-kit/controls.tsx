'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import EditStyleButton from '@/components/admin/edit-style/EditStyleButton';
import EditControlButton from '@/components/admin/edit-control/EditControlButton';
import { GroupProvider } from './groups';
import {
  ColorInput,
  Field,
  SelectInput,
  TextArea,
  TextInput,
  ThemeColorDatalist,
  Toggle,
} from '@/components/admin/form/controls';
import { DEFAULT_SITE_SETTINGS, headingTagForRole, type SiteSettings } from '@/lib/site-settings';
import {
  ABOUT_ICON_PRESETS,
  svgMarkup,
  type AboutHeadingRole,
  type CtaButton,
  type ElementStyle,
  type EyebrowEl,
  type EyebrowScale,
  type HeadingTag,
  type IconEl,
  type ImageEl,
  type LinkItem,
  type PillsEl,
  type SectionBox,
  type TextEl,
} from '@/lib/about-sections';
import type { LifeColumns, LifeHighlight, LifeSectionHeader } from '@/lib/life-sections';

/** Theme Studio → Typography values shown as the inherited defaults in every section editor. */
export const SectionSiteSettingsContext = createContext<SiteSettings>(DEFAULT_SITE_SETTINGS);

const ROLE_LABEL: Record<AboutHeadingRole, string> = { pageHero: 'Page hero', section: 'Section' };

const EYEBROW_SCALES: Array<{ value: EyebrowScale; label: string; key: 'eyebrowSize' | 'eyebrowSizeMd' | 'eyebrowSizeLg' }> = [
  { value: 'base', label: 'Base', key: 'eyebrowSize' },
  { value: 'md', label: 'Medium', key: 'eyebrowSizeMd' },
  { value: 'lg', label: 'Large', key: 'eyebrowSizeLg' },
];

const SITE_TYPOGRAPHY_LINK = 'Theme Studio → Typography';

export { Field, TextInput, TextArea, SelectInput, Toggle, ColorInput, ThemeColorDatalist };

export function AlignButtons({
  label = 'Align',
  value,
  onChange,
  options = ['left', 'center', 'right'],
}: {
  label?: string;
  value?: string;
  onChange: (v: string) => void;
  options?: string[];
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

/** Collapsible panel used for nested element groups. */
export function Panel({
  title,
  children,
  defaultOpen = false,
  actions,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  actions?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`az-admin-panel${open ? ' is-open' : ''}`}>
      <div className="az-admin-panel-head">
        <button type="button" className="az-admin-panel-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="az-admin-chevron" aria-hidden="true">
            {open ? '▾' : '▸'}
          </span>
          {title}
        </button>
        {actions ? <div className="az-admin-panel-actions">{actions}</div> : null}
      </div>
      {open ? (
        <div className="az-admin-panel-body">
          <GroupProvider>{children}</GroupProvider>
        </div>
      ) : null}
    </div>
  );
}

/** Every typography / box property for one element. Empty = design default. Opens the master Edit Style panel. */
export function StyleEditor({
  value,
  onChange,
  title = 'Style',
  allowHide = true,
  fontSizePlaceholder = 'e.g. 1.2rem, 18px, clamp(...)',
}: {
  value?: ElementStyle;
  onChange: (next: ElementStyle) => void;
  title?: string;
  allowHide?: boolean;
  fontSizePlaceholder?: string;
}) {
  return (
    <EditStyleButton
      title={title}
      profile={allowHide ? 'text' : 'button'}
      value={value}
      onChange={onChange}
      allowHide={allowHide}
      fontSizePlaceholder={fontSizePlaceholder}
    />
  );
}

const HEADING_TAGS: Array<{ value: HeadingTag | ''; label: string }> = [
  { value: '', label: 'Default' },
  { value: 'h1', label: 'H1' },
  { value: 'h2', label: 'H2' },
  { value: 'h3', label: 'H3' },
  { value: 'h4', label: 'H4' },
  { value: 'h5', label: 'H5' },
  { value: 'p', label: 'Paragraph' },
  { value: 'div', label: 'Div' },
];

export function TextElementEditor({
  label,
  value,
  onChange,
  multiline,
  headingTag,
  eyebrow,
  hint,
  siteRole,
  siteScale,
}: {
  label: string;
  value?: TextEl | EyebrowEl;
  onChange: (next: EyebrowEl) => void;
  multiline?: boolean;
  headingTag?: boolean;
  eyebrow?: boolean;
  hint?: string;
  /** Heading tag + size default to Theme Studio → Typography for this role. */
  siteRole?: AboutHeadingRole;
  /** Eyebrow placement default scale (Theme Studio → Typography eyebrow sizes). */
  siteScale?: EyebrowScale;
}) {
  const site = useContext(SectionSiteSettingsContext);
  const v = (value || { text: '' }) as EyebrowEl;
  const level = siteRole ? headingTagForRole(site, siteRole) : null;
  const tagOptions =
    siteRole && level
      ? [
          {
            value: '' as const,
            label: siteRole === 'pageHero' ? 'Default (H1 · one per page)' : `Site setting (${level.toUpperCase()})`,
          },
          ...HEADING_TAGS.slice(1),
        ]
      : HEADING_TAGS;
  const scaleSize = (scale: EyebrowScale) => site[EYEBROW_SCALES.find((s) => s.value === scale)!.key];
  const activeScale = v.size || siteScale;

  let fontSizePlaceholder: string | undefined;
  let siteHint: string | undefined;
  if (siteRole && level) {
    fontSizePlaceholder = `Site ${ROLE_LABEL[siteRole]} level (${level.toUpperCase()} size)`;
    siteHint = `${ROLE_LABEL[siteRole]} heading level ${level.toUpperCase()} from ${SITE_TYPOGRAPHY_LINK} sets the default size${
      siteRole === 'section' ? ' and tag' : ''
    }. Pick a tag or set a font size under style to override.`;
  } else if (eyebrow && activeScale) {
    fontSizePlaceholder = `Site eyebrow scale (${scaleSize(activeScale)})`;
  }

  return (
    <div className="az-admin-el">
      <div className="admin-form-grid">
        {multiline ? (
          <TextArea label={label} value={v.text} onChange={(text) => onChange({ ...v, text })} hint={hint || 'New line = line break'} />
        ) : (
          <TextInput label={label} value={v.text} onChange={(text) => onChange({ ...v, text })} full={!headingTag && !eyebrow} hint={hint} />
        )}
        {headingTag ? (
          <SelectInput
            label="HTML tag (SEO)"
            value={v.tag || ''}
            options={tagOptions}
            onChange={(tag) => onChange({ ...v, tag: (tag || undefined) as HeadingTag | undefined })}
          />
        ) : null}
        {eyebrow ? (
          <Field label="Accent line">
            <Toggle label="Show line before label" checked={v.line !== false} onChange={(line) => onChange({ ...v, line })} />
          </Field>
        ) : null}
        {eyebrow && siteScale ? (
          <SelectInput
            label="Eyebrow size (site scale)"
            value={v.size || ''}
            options={[
              {
                value: '',
                label: `Site default · ${EYEBROW_SCALES.find((s) => s.value === siteScale)!.label} (${scaleSize(siteScale)})`,
              },
              ...EYEBROW_SCALES.map((s) => ({ value: s.value, label: `${s.label} (${site[s.key]})` })),
            ]}
            onChange={(size) => onChange({ ...v, size: (size || undefined) as EyebrowScale | undefined })}
          />
        ) : null}
        {siteHint ? (
          <p className="az-admin-hint" style={{ gridColumn: '1 / -1' }}>
            {siteHint}
          </p>
        ) : eyebrow && siteScale ? (
          <p className="az-admin-hint" style={{ gridColumn: '1 / -1' }}>
            Sizes come from {SITE_TYPOGRAPHY_LINK} → eyebrow sizes. On phones, Medium / Large step down to the base
            size (min 1rem) so eyebrows never outgrow headings. A font size set under style overrides the scale.
          </p>
        ) : null}
      </div>
      <StyleEditor
        value={v.style}
        onChange={(style) => onChange({ ...v, style })}
        title={`${label} style`}
        fontSizePlaceholder={fontSizePlaceholder}
      />
    </div>
  );
}

let listKeySeq = 0;
const nextListKey = () => `li-${++listKeySeq}`;

/** Generic reorderable list wrapper. Rows keep a stable key so open/closed state follows the item. */
export function ListEditor<T>({
  label,
  items,
  onChange,
  create,
  renderItem,
  itemTitle,
  addLabel = 'Add',
}: {
  label: string;
  items: T[];
  onChange: (next: T[]) => void;
  create: () => T;
  renderItem: (item: T, patch: (next: T) => void, index: number) => ReactNode;
  itemTitle: (item: T, index: number) => string;
  addLabel?: string;
}) {
  const [keys, setKeys] = useState<string[]>(() => items.map(() => nextListKey()));
  const [fresh, setFresh] = useState<string | null>(null);
  let rowKeys = keys;
  if (keys.length !== items.length) {
    rowKeys = items.map((_, i) => keys[i] ?? nextListKey());
    setKeys(rowKeys);
  }
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const nextKeys = [...rowKeys];
    [nextKeys[i], nextKeys[j]] = [nextKeys[j], nextKeys[i]];
    setKeys(nextKeys);
    onChange(next);
  };
  const insertAt = (at: number, item: T) => {
    const key = nextListKey();
    setKeys([...rowKeys.slice(0, at), key, ...rowKeys.slice(at)]);
    setFresh(key);
    onChange([...items.slice(0, at), item, ...items.slice(at)]);
  };
  const removeAt = (i: number) => {
    setKeys(rowKeys.filter((_, k) => k !== i));
    onChange(items.filter((_, k) => k !== i));
  };
  return (
    <div className="az-admin-list">
      <div className="az-admin-list-head">
        <strong>{label}</strong>
        <button type="button" className="admin-btn admin-btn-secondary az-admin-mini" onClick={() => insertAt(items.length, create())}>
          + {addLabel}
        </button>
      </div>
      {items.length === 0 ? <p className="az-admin-hint">Nothing here yet.</p> : null}
      {items.map((item, i) => (
        <Panel
          key={rowKeys[i]}
          defaultOpen={rowKeys[i] === fresh}
          title={`#${i + 1} · ${itemTitle(item, i) || 'Untitled'}`}
          actions={
            <>
              <button type="button" className="admin-btn admin-btn-secondary az-admin-mini" disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-secondary az-admin-mini"
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
              >
                ↓
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-secondary az-admin-mini"
                onClick={() => insertAt(i + 1, structuredClone(item))}
              >
                Copy
              </button>
              <button type="button" className="admin-btn admin-btn-danger az-admin-mini" onClick={() => removeAt(i)}>
                ✕
              </button>
            </>
          }
        >
          {renderItem(item, (next) => onChange(items.map((it, k) => (k === i ? next : it))), i)}
        </Panel>
      ))}
    </div>
  );
}

/** Quick list of label (+ optional link) rows, with bulk paste. */
export function LinkListEditor({
  label,
  items,
  onChange,
  withHref = true,
}: {
  label: string;
  items: LinkItem[];
  onChange: (next: LinkItem[]) => void;
  withHref?: boolean;
}) {
  const [bulk, setBulk] = useState(false);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="az-admin-list">
      <div className="az-admin-list-head">
        <strong>{label}</strong>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button type="button" className="admin-btn admin-btn-secondary az-admin-mini" onClick={() => setBulk(!bulk)}>
            {bulk ? 'Row editor' : 'Bulk edit'}
          </button>
          {!bulk ? (
            <button type="button" className="admin-btn admin-btn-secondary az-admin-mini" onClick={() => onChange([...items, { label: 'New item' }])}>
              + Add
            </button>
          ) : null}
        </div>
      </div>
      {bulk ? (
        <textarea
          className="admin-textarea"
          style={{ minHeight: 160, width: '100%' }}
          value={items.map((it) => (it.href ? `${it.label} | ${it.href}` : it.label)).join('\n')}
          onChange={(e) =>
            onChange(
              e.target.value
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line) => {
                  const [l, h] = line.split('|').map((p) => p.trim());
                  return h ? { label: l, href: h } : { label: l };
                })
            )
          }
        />
      ) : (
        items.map((item, i) => (
          <div className="az-admin-row" key={i}>
            <input
              className="admin-input"
              value={item.label}
              placeholder="Label"
              onChange={(e) => onChange(items.map((it, k) => (k === i ? { ...it, label: e.target.value } : it)))}
            />
            {withHref ? (
              <input
                className="admin-input"
                value={item.href || ''}
                placeholder="Link (optional)"
                onChange={(e) =>
                  onChange(items.map((it, k) => (k === i ? { ...it, href: e.target.value || undefined } : it)))
                }
              />
            ) : null}
            <button type="button" className="admin-btn admin-btn-secondary az-admin-mini" disabled={i === 0} onClick={() => move(i, -1)}>
              ↑
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-secondary az-admin-mini"
              disabled={i === items.length - 1}
              onClick={() => move(i, 1)}
            >
              ↓
            </button>
            <button type="button" className="admin-btn admin-btn-danger az-admin-mini" onClick={() => onChange(items.filter((_, k) => k !== i))}>
              ✕
            </button>
          </div>
        ))
      )}
      {bulk ? <p className="az-admin-hint">One per line. Optional link: Label | /path</p> : null}
    </div>
  );
}

/** Plain list of short strings (chips, checklist lines…) with row editor and bulk paste. */
export function StringListEditor({ label, items, onChange }: { label: string; items: string[]; onChange: (next: string[]) => void }) {
  return (
    <LinkListEditor
      label={label}
      items={(items || []).map((text) => ({ label: text }))}
      onChange={(next) => onChange(next.map((it) => it.label))}
      withHref={false}
    />
  );
}

export function PillsEditor({ value, onChange, label = 'Pills' }: { value: PillsEl; onChange: (next: PillsEl) => void; label?: string }) {
  const p = value || { items: [] };
  const set = (patch: Partial<PillsEl>) => onChange({ ...p, ...patch });
  return (
    <div>
      <div style={{ marginBottom: '0.6rem', display: 'flex', gap: '1.2rem', flexWrap: 'wrap' }}>
        <Toggle label={`Show ${label.toLowerCase()}`} checked={!p.hidden} onChange={(v) => set({ hidden: !v })} />
        <Toggle label="Keep on one line" checked={Boolean(p.nowrap)} onChange={(v) => set({ nowrap: v })} />
      </div>
      <LinkListEditor label={label} items={p.items || []} onChange={(items) => set({ items })} />
      <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
        <SelectInput
          label="Position (row alignment)"
          value={p.justify || ''}
          options={[
            { value: '', label: 'Default (left)' },
            { value: 'flex-start', label: 'Left' },
            { value: 'center', label: 'Center' },
            { value: 'flex-end', label: 'Right' },
          ]}
          onChange={(v) => set({ justify: (v || undefined) as PillsEl['justify'] })}
        />
        <TextInput label="Gap between pills" value={p.gap} onChange={(v) => set({ gap: v })} placeholder="0.7rem" />
        <TextInput label="Space above row" value={p.marginTop} onChange={(v) => set({ marginTop: v })} placeholder="2.2rem" />
        <ColorInput label="Hover text color" value={p.hoverColor} onChange={(v) => set({ hoverColor: v })} fallback="#FF6B1A" />
        <ColorInput label="Hover background" value={p.hoverBackground} onChange={(v) => set({ hoverBackground: v })} fallback="" />
        <ColorInput label="Hover border color" value={p.hoverBorderColor} onChange={(v) => set({ hoverBorderColor: v })} fallback="" />
      </div>
      <EditStyleButton
        title="Pill style (color, background, border, font, radius…)"
        profile="pill"
        value={p.style}
        onChange={(style) => set({ style })}
        allowHide={false}
      />
    </div>
  );
}

export function CtaListEditor({ value, onChange }: { value: CtaButton[]; onChange: (next: CtaButton[]) => void }) {
  return (
    <ListEditor<CtaButton>
      label="Buttons"
      items={value || []}
      onChange={onChange}
      addLabel="Button"
      create={() => ({ label: 'Send an Inquiry →', href: '/contact', variant: 'primary' })}
      itemTitle={(b) => b.label}
      renderItem={(b, patch) => <EditControlButton title={b.label || 'Button'} profile="button" value={b} onChange={patch} />}
    />
  );
}

export function ImageEditor({ value, onChange, label = 'Image' }: { value: ImageEl; onChange: (next: ImageEl) => void; label?: string }) {
  const img = value || { src: '' };
  return <EditControlButton title={label} profile="image" value={img} onChange={onChange} />;
}

export function IconEditor({
  value,
  onChange,
  label = 'Icon',
  presets = ABOUT_ICON_PRESETS,
  previewClassName,
}: {
  value: IconEl;
  onChange: (next: IconEl) => void;
  label?: string;
  presets?: Array<{ key: string; label: string; svg: string }>;
  previewClassName?: string;
}) {
  const icon = value || {};
  const preview = svgMarkup(icon.svg);
  return (
    <div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
        <div
          className={`az-admin-icon-preview${previewClassName ? ` ${previewClassName}` : ''}`}
          style={{ color: icon.color || '#FF6B1A', background: icon.background || undefined }}
          dangerouslySetInnerHTML={{ __html: preview }}
        />
      </div>
      <EditControlButton title={label} profile="icon" value={icon} onChange={onChange} iconPresets={presets} />
    </div>
  );
}

export function SectionBoxEditor({ value, onChange }: { value: SectionBox; onChange: (next: SectionBox) => void }) {
  return <EditControlButton title="Section background & spacing" profile="box" value={value || {}} onChange={onChange} />;
}

/** Eyebrow + heading + subtitle block shared by every section; `highlight` adds the gradient-word editor. */
export function SectionHeaderEditor<H extends LifeSectionHeader>({
  value,
  onChange,
  highlight,
  eyebrowScale = 'lg',
  multilineTitle,
  emptyHidden,
  defaultsPlaceholder,
}: {
  value: H;
  onChange: (next: H) => void;
  highlight?: boolean;
  eyebrowScale?: EyebrowScale;
  multilineTitle?: boolean;
  /** Note that an empty eyebrow / subtitle is hidden on the page. */
  emptyHidden?: boolean;
  /** Placeholders for max width / space below; omit for the classic section defaults. */
  defaultsPlaceholder?: string;
}) {
  const h = value || ({ eyebrow: { text: '' }, title: { text: '' }, subtitle: { text: '' } } as H);
  const set = (patch: Partial<LifeSectionHeader>) => onChange({ ...h, ...patch });
  const emptyHint = emptyHidden ? 'Empty = hidden' : undefined;
  return (
    <div>
      <div style={{ marginBottom: '0.6rem' }}>
        <Toggle label="Show section header" checked={!h.hidden} onChange={(v) => set({ hidden: !v })} />
      </div>
      <div className="admin-form-grid">
        <AlignButtons label="Header position" value={h.align} onChange={(align) => set({ align: (align || undefined) as H['align'] })} />
        <TextInput label="Header max width" value={h.maxWidth} onChange={(maxWidth) => set({ maxWidth })} placeholder={defaultsPlaceholder ?? '680px'} />
        <TextInput
          label="Space below header"
          value={h.marginBottom}
          onChange={(marginBottom) => set({ marginBottom })}
          placeholder={defaultsPlaceholder ?? '4rem'}
        />
      </div>
      <TextElementEditor label="Eyebrow" eyebrow siteScale={eyebrowScale} value={h.eyebrow} onChange={(eyebrow) => set({ eyebrow })} hint={emptyHint} />
      <TextElementEditor
        label="Heading"
        multiline={multilineTitle}
        headingTag
        siteRole="section"
        value={h.title}
        onChange={(title) => set({ title })}
      />
      {highlight ? <HighlightEditor value={h.highlight} onChange={(next) => set({ highlight: next })} /> : null}
      <TextElementEditor label="Subtitle" multiline value={h.subtitle} onChange={(subtitle) => set({ subtitle })} hint={emptyHint} />
    </div>
  );
}

export function NumberInput({
  label,
  value,
  onChange,
  placeholder,
  min,
  max,
  step,
  hint,
}: {
  label: string;
  value?: number;
  onChange: (v: number | undefined) => void;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | 'any';
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input
        className="admin-input"
        type="number"
        min={min}
        max={max}
        step={step ?? 'any'}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          const n = Number(raw);
          onChange(raw === '' || !Number.isFinite(n) ? undefined : n);
        }}
      />
    </Field>
  );
}

/** Desktop / tablet / phone column counts; empty uses `defaults`. */
export function ColumnsEditor({
  label = 'Columns',
  value,
  onChange,
  defaults,
}: {
  label?: string;
  value?: LifeColumns;
  onChange: (next: LifeColumns) => void;
  defaults: Required<LifeColumns>;
}) {
  const v = value || {};
  const set = (patch: Partial<LifeColumns>) => onChange({ ...v, ...patch });
  return (
    <>
      <NumberInput
        label={`${label} · desktop`}
        value={v.desktop}
        min={1}
        max={8}
        placeholder={String(defaults.desktop)}
        onChange={(desktop) => set({ desktop })}
      />
      <NumberInput
        label={`${label} · tablet (≤1000px)`}
        value={v.tablet}
        min={1}
        max={8}
        placeholder={String(defaults.tablet)}
        onChange={(tablet) => set({ tablet })}
      />
      <NumberInput
        label={`${label} · phone (≤640px)`}
        value={v.mobile}
        min={1}
        max={4}
        placeholder={String(defaults.mobile)}
        onChange={(mobile) => set({ mobile })}
      />
    </>
  );
}

export function HighlightEditor({
  value,
  onChange,
  title = 'Heading highlight (gradient word)',
}: {
  value?: LifeHighlight;
  onChange: (next: LifeHighlight) => void;
  title?: string;
}) {
  const h = value || {};
  const set = (patch: Partial<LifeHighlight>) => onChange({ ...h, ...patch });
  return (
    <Panel title={`${title}${h.text?.trim() ? ` · “${h.text.trim()}”` : ''}`}>
      <div className="admin-form-grid">
        <TextInput
          label="Word / phrase to highlight"
          value={h.text}
          onChange={(text) => set({ text })}
          placeholder="e.g. beyond"
          hint="Must appear in the heading text exactly (case-sensitive). Empty = no highlight."
        />
        <Field label="Animation">
          <Toggle label="Animate gradient" checked={h.animate !== false} onChange={(animate) => set({ animate })} />
        </Field>
        <TextInput
          label="Gradient"
          value={h.gradient}
          onChange={(gradient) => set({ gradient })}
          placeholder="linear-gradient(90deg, var(--orange), var(--yellow), var(--cyan), var(--orange))"
          full
        />
        <ColorInput
          label="…or solid color"
          value={h.color}
          onChange={(color) => set({ color })}
          fallback=""
          hint="A solid color replaces the gradient."
        />
      </div>
    </Panel>
  );
}

export function NapHint() {
  return (
    <p className="az-admin-hint">
      Company details come from Site Settings: use <code>{'{{emergencyPhone}}'}</code>, <code>{'{{phone}}'}</code>,{' '}
      <code>{'{{email}}'}</code> or <code>{'{{companyName}}'}</code> in labels, and <code>{'tel:{{emergencyPhone}}'}</code> /{' '}
      <code>{'mailto:{{email}}'}</code> in links. Typing a literal value overrides the site setting.
    </p>
  );
}
