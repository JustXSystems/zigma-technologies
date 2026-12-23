'use client';

import type { ReactNode } from 'react';
import MediaPicker from '@/components/admin/MediaPicker';
import EditControlButton from '@/components/admin/edit-control/EditControlButton';
import { svgMarkup, type ElementStyle } from '@/lib/about-sections';
import { Field, NumberInput, SelectInput, StyleEditor, TextArea, TextInput, Toggle, stylePreviewFrom } from './controls';
import { Group, type SheetTabId } from './groups';

export function ShowToggle({
  hidden,
  onChange,
  label = 'Show this item',
}: {
  hidden?: boolean;
  onChange: (hidden: boolean) => void;
  label?: string;
}) {
  return (
    <Field label="Visibility">
      <Toggle label={label} checked={!hidden} onChange={(v) => onChange(!v)} />
    </Field>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  return <MediaPicker label={label} value={value || ''} onChange={onChange} kinds={['image']} allowUpload hint={hint} />;
}

export function VideoField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  return (
    <MediaPicker
      label={label}
      value={value || ''}
      onChange={onChange}
      kinds={['video']}
      allowUpload
      hint={hint || 'MP4 / WebM video — plays muted & looped automatically'}
    />
  );
}

export function SvgIconField({
  label = 'Icon',
  value,
  onChange,
  presets,
  previewClassName,
}: {
  label?: string;
  value?: string;
  onChange: (v: string) => void;
  presets: Array<{ key?: string; label: string; svg: string }>;
  previewClassName?: string;
}) {
  const preview = svgMarkup(value || '');
  const presetKey = presets.find((p) => p.svg === (value || '').trim())?.key || presets.find((p) => p.svg === (value || '').trim())?.label || '';
  return (
    <div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.6rem' }}>
        <div
          className={`az-admin-icon-preview${previewClassName ? ` ${previewClassName}` : ''}`}
          style={{ color: '#FF6B1A' }}
          dangerouslySetInnerHTML={{ __html: preview }}
        />
        <div className="admin-form-grid" style={{ flex: 1 }}>
          <SelectInput
            label={`${label} preset`}
            value={presetKey}
            options={[
              { value: '', label: presetKey ? 'Custom' : 'Custom SVG…' },
              ...presets.map((p) => ({ value: p.key || p.label, label: p.label })),
            ]}
            onChange={(key) => {
              const preset = presets.find((p) => (p.key || p.label) === key);
              if (preset) onChange(preset.svg);
            }}
          />
        </div>
      </div>
      <TextArea
        label={`${label} SVG markup`}
        rows={3}
        value={value}
        onChange={onChange}
        placeholder='<svg viewBox="0 0 24 24">…</svg> or inner <path d="…"/>'
        hint="Paste a full <svg> or just the shapes for a 24×24 box."
      />
    </div>
  );
}

type StyleKey<K extends string> =
  | readonly [K, string]
  | { key: K; label: string; allowHide?: boolean; fontSizePlaceholder?: string };

function styleKeyMeta<K extends string>(item: StyleKey<K>): {
  key: K;
  label: string;
  allowHide?: boolean;
  fontSizePlaceholder?: string;
} {
  if (Array.isArray(item)) {
    const pair = item as readonly [K, string];
    return { key: pair[0], label: pair[1] };
  }
  return item as { key: K; label: string; allowHide?: boolean; fontSizePlaceholder?: string };
}

export function StylesGroup<K extends string>({
  title = 'Element typography & styling',
  description = 'Font, desktop/mobile size, weight, color, spacing & box overrides for each element',
  styles,
  value,
  onChange,
  keys,
  content,
  previews,
  allowHide,
  fontSizePlaceholder,
  tab = 'style',
  bare = false,
}: {
  title?: string;
  description?: string;
  styles?: Partial<Record<K, ElementStyle>>;
  value?: Partial<Record<K, ElementStyle>>;
  onChange: (next: Partial<Record<K, ElementStyle>>) => void;
  keys: ReadonlyArray<StyleKey<K>>;
  content?: unknown;
  previews?: Partial<Record<K, unknown>>;
  allowHide?: boolean;
  fontSizePlaceholder?: string;
  tab?: SheetTabId;
  /** Render the style rows without wrapping them in their own Group. */
  bare?: boolean;
}) {
  const current = styles || value;
  const rows = keys.map((item) => {
    const meta = styleKeyMeta(item);
    return (
      <StyleEditor
        key={meta.key}
        title={meta.label}
        value={current?.[meta.key]}
        onChange={(next) => onChange({ ...(current || {}), [meta.key]: next } as Partial<Record<K, ElementStyle>>)}
        allowHide={meta.allowHide ?? allowHide}
        fontSizePlaceholder={meta.fontSizePlaceholder ?? fontSizePlaceholder}
        previewFrom={content}
        previewKey={meta.key}
        previewText={stylePreviewFrom(previews?.[meta.key] ?? content, meta.key, meta.label)}
      />
    );
  });
  if (bare) return <>{rows}</>;
  return (
    <Group title={title} description={description} tab={tab}>
      {rows}
    </Group>
  );
}

export type FieldStyleRow = {
  title: string;
  value?: ElementStyle;
  onChange: (next: ElementStyle) => void;
  allowHide?: boolean;
  fontSizePlaceholder?: string;
  previewFrom?: unknown;
  previewKey?: string;
  previewText?: string;
};

/** Style rows stored as separate content fields (`titleStyle`, `bodyStyle`, …) rather than a styles map. */
export function FieldStylesGroup({
  title = 'Text styles',
  description,
  lead,
  rows,
  children,
  tab = 'style',
  bare = false,
}: {
  title?: string;
  description?: string;
  lead?: ReactNode;
  rows: FieldStyleRow[];
  children?: ReactNode;
  tab?: SheetTabId;
  bare?: boolean;
}) {
  const editors = rows.map((row) => (
    <StyleEditor
      key={row.title}
      title={row.title}
      value={row.value}
      onChange={row.onChange}
      allowHide={row.allowHide}
      fontSizePlaceholder={row.fontSizePlaceholder}
      previewFrom={row.previewFrom}
      previewKey={row.previewKey}
      previewText={row.previewText ?? stylePreviewFrom(row.previewFrom, row.previewKey, row.title)}
    />
  ));
  if (bare) {
    return (
      <>
        {lead}
        {editors}
        {children}
      </>
    );
  }
  return (
    <Group title={title} description={description} tab={tab}>
      {lead}
      {editors}
      {children}
    </Group>
  );
}

export function GridFields({
  columns,
  gap,
  onColumns,
  onGap,
  columnsPlaceholder,
  placeholderColumns,
  columnsLabel = 'Desktop columns',
}: {
  columns?: number;
  gap?: string;
  onColumns: (v: number | undefined) => void;
  onGap?: (v: string) => void;
  columnsPlaceholder?: string;
  placeholderColumns?: string;
  columnsLabel?: string;
}) {
  return (
    <>
      <NumberInput
        label={columnsLabel}
        value={columns}
        onChange={onColumns}
        min={1}
        max={6}
        placeholder={columnsPlaceholder || placeholderColumns}
      />
      {onGap ? <TextInput label="Grid gap" value={gap || ''} onChange={onGap} placeholder="e.g. 1.2rem" /> : null}
    </>
  );
}

type ProductCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: string;
  newTab?: boolean;
  style?: ElementStyle;
};

export function ProductCtaFields<T extends ProductCta>({
  value,
  onChange,
}: {
  value?: T;
  onChange: (next: T) => void;
}) {
  const c = (value || {}) as T;
  return (
    <EditControlButton
      title={c.label || 'Button'}
      profile="productButton"
      value={c}
      onChange={onChange}
    />
  );
}

export function IconStyleFields<T extends object>({
  title = 'Icon style',
  value,
  onChange,
  placeholders,
}: {
  title?: string;
  value?: T;
  onChange: (next: T) => void;
  placeholders?: { box?: string; size?: string; radius?: string; background?: string; color?: string; strokeWidth?: string };
}) {
  return (
    <EditControlButton
      title={title}
      profile="iconStyle"
      value={value || ({} as T)}
      onChange={onChange}
      placeholders={{
        ...(placeholders?.box ? { boxSize: placeholders.box } : {}),
        ...(placeholders?.size ? { size: placeholders.size } : {}),
        ...(placeholders?.radius ? { radius: placeholders.radius } : {}),
        ...(placeholders?.background ? { background: placeholders.background } : {}),
        ...(placeholders?.color ? { color: placeholders.color } : {}),
        ...(placeholders?.strokeWidth ? { strokeWidth: placeholders.strokeWidth } : {}),
      }}
    />
  );
}

export function ProductIconStyleFields({
  iconBg,
  iconColor,
  iconRadius,
  onChange,
}: {
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  onChange: (p: { iconBg?: string; iconColor?: string; iconRadius?: string }) => void;
}) {
  return (
    <EditControlButton
      title="Icon style"
      profile="iconStyle"
      value={{ color: iconColor, background: iconBg, radius: iconRadius }}
      onChange={(next) =>
        onChange({
          iconColor: next.color,
          iconBg: next.background,
          iconRadius: next.radius,
        })
      }
      placeholders={{ background: 'Color or linear-gradient(...)', radius: 'e.g. 14px' }}
    />
  );
}
