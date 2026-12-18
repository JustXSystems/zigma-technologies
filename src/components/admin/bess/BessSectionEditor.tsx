'use client';

import { useState } from 'react';
import HeroHeightPicker from '@/components/admin/HeroHeightPicker';
import MediaPicker from '@/components/admin/MediaPicker';
import {
  BgMediaGroup,
  CardStyleFields,
  ColorInput,
  createSectionFamilyEditor,
  CtaListEditor,
  Field,
  Group,
  ListEditor,
  NumberInput,
  SectionBoxGroup,
  SelectInput,
  StringListEditor,
  StyleEditor,
  TextArea,
  TextElementEditor,
  TextInput,
  Toggle,
  type EditorProps,
} from '@/components/admin/section-kit';
import { svgMarkup, type CtaButton, type ElementStyle, type SectionBox, type TextEl } from '@/lib/about-sections';
import type { LegacyBgMedia } from '@/lib/legacy-sections';
import {
  BESS_ARCH_KEYS,
  BESS_ICON_PRESETS,
  defaultBessApplicationItem,
  defaultBessArchComponent,
  defaultBessFaqItem,
  defaultBessFieldItem,
  defaultBessHeroSlide,
  defaultBessProcessStep,
  defaultBessSolutionCard,
  defaultBessStatItem,
  defaultBessWhyItem,
  withBessDefaults,
  type BessApplicationItem,
  type BessApplicationsContent,
  type BessApplicationsStyleKey,
  type BessArchComponent,
  type BessArchitectureContent,
  type BessArchitectureStyleKey,
  type BessArchKey,
  type BessBox,
  type BessChemColumn,
  type BessChemistry,
  type BessChemRow,
  type BessCta,
  type BessCtaContent,
  type BessCtaStyleKey,
  type BessDemoConfig,
  type BessDemoKpi,
  type BessDemoLegendItem,
  type BessEyebrow,
  type BessEyebrowTone,
  type BessFaqContent,
  type BessFaqItem,
  type BessFaqStyleKey,
  type BessFieldContent,
  type BessFieldItem,
  type BessFieldStyleKey,
  type BessHead,
  type BessHeroContent,
  type BessHeroFact,
  type BessHeroNote,
  type BessHeroSlide,
  type BessHeroStyleKey,
  type BessPairLink,
  type BessProcessContent,
  type BessProcessStep,
  type BessProcessStyleKey,
  type BessSectionType,
  type BessSizingContent,
  type BessSizingFieldConfig,
  type BessSizingOutputs,
  type BessSizingParams,
  type BessSizingStyleKey,
  type BessSolutionCard,
  type BessStatItem,
  type BessStatsContent,
  type BessStatsStyleKey,
  type BessSolutionsContent,
  type BessSolutionsStyleKey,
  type BessSurfaceStyle,
  type BessWhyContent,
  type BessWhyItem,
  type BessWhyStyleKey,
} from '@/lib/bess-sections';

const ICON_PREVIEW = 'lz-icon-preview';

/** Fields the BESS CTA renderer reads in addition to `BessCtaContent` (mobile sticky call / quote bar). */
type BessCtaEditorContent = BessCtaContent & {
  stickyCta?: boolean;
  stickyCallLabel?: string;
  stickyQuoteLabel?: string;
};

/* ------------------------------------------------------------------ */
/* Shared controls                                                     */
/* ------------------------------------------------------------------ */

function ShowToggle({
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

function ImageField({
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

function VideoField({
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

function SvgIconField({
  label = 'Icon',
  value,
  onChange,
}: {
  label?: string;
  value?: string;
  onChange: (v: string) => void;
}) {
  const html = svgMarkup(value || '');
  return (
    <Field label={label}>
      <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', marginBottom: '0.45rem' }}>
        {html ? (
          <span
            className={ICON_PREVIEW}
            style={{ width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : null}
        <select
          className="admin-input"
          value=""
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
        >
          <option value="">Choose an icon preset…</option>
          {BESS_ICON_PRESETS.map((p) => (
            <option key={p.label} value={p.svg}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <TextArea
        label="SVG markup (24×24 inner shapes or full <svg>)"
        value={value || ''}
        onChange={onChange}
        rows={2}
      />
    </Field>
  );
}

/** Comma / space / newline separated numbers (e.g. 24 hourly load values). */
function NumberListField({
  label,
  value,
  onChange,
  hint,
  rows = 3,
}: {
  label: string;
  value?: number[];
  onChange: (v: number[]) => void;
  hint?: string;
  rows?: number;
}) {
  const parse = (raw: string) =>
    raw
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));
  const nums = value || [];
  // Keep the raw text while typing; fall back to the stored list if it was changed elsewhere.
  const [raw, setRaw] = useRawText(nums, parse);
  return (
    <TextArea
      label={label}
      value={raw}
      rows={rows}
      hint={hint}
      onChange={(next) => {
        setRaw(next);
        onChange(parse(next));
      }}
    />
  );
}

function useRawText(nums: number[], parse: (raw: string) => number[]): [string, (v: string) => void] {
  const [typed, setTyped] = useState<string | null>(null);
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((n, i) => n === b[i]);
  const text = typed !== null && same(parse(typed), nums) ? typed : nums.join(', ');
  return [text, setTyped];
}

function BoxGroup({ value, onChange }: { value?: BessBox; onChange: (v: BessBox) => void }) {
  const b: BessBox = value || {};
  const set = (p: Partial<BessBox>) => onChange({ ...b, ...p });
  return (
    <>
      <SectionBoxGroup
        value={b as SectionBox}
        onChange={(next) =>
          onChange({
            ...b,
            ...next,
          })
        }
      />
      <BgMediaGroup
        title="Background image / video slideshow"
        value={(b.bgMedia || { items: [] }) as LegacyBgMedia}
        onChange={(bgMedia) => set({ bgMedia })}
        withIndicators
      />
      <Group
        title="Section theme tokens, fonts & glassmorphism"
        description="Override accent colors, display/body/mono fonts, or glass blur for this section"
      >
        <div className="admin-form-grid">
          <ColorInput
            label="Primary accent (--orange)"
            value={b.accentPrimary || ''}
            onChange={(accentPrimary) => set({ accentPrimary })}
          />
          <ColorInput
            label="Secondary accent (--green)"
            value={b.accentSecondary || ''}
            onChange={(accentSecondary) => set({ accentSecondary })}
          />
          <ColorInput
            label="Highlight accent (--cyan)"
            value={b.accentHighlight || ''}
            onChange={(accentHighlight) => set({ accentHighlight })}
          />
          <TextInput
            label="Glass backdrop blur"
            value={b.glassBlur || ''}
            onChange={(glassBlur) => set({ glassBlur })}
            placeholder="e.g. 14px"
          />
          <TextInput
            label="Display font family"
            value={b.fontDisplay || ''}
            onChange={(fontDisplay) => set({ fontDisplay })}
            placeholder="e.g. 'Space Grotesk', sans-serif"
          />
          <TextInput
            label="Body font family"
            value={b.fontBody || ''}
            onChange={(fontBody) => set({ fontBody })}
            placeholder="e.g. 'Inter', sans-serif"
          />
          <TextInput
            label="Mono font family"
            value={b.fontMono || ''}
            onChange={(fontMono) => set({ fontMono })}
            placeholder="e.g. 'IBM Plex Mono', monospace"
          />
          <TextInput
            label="Background shorthand (legacy override)"
            value={b.bg || ''}
            onChange={(bg) => set({ bg })}
            placeholder="Optional raw CSS background"
          />
        </div>
      </Group>
    </>
  );
}

function SurfaceGroup({
  title,
  description = 'Background color, gradient, image/video, border, radius, glass blur & hover',
  value,
  onChange,
}: {
  title: string;
  description?: string;
  value?: BessSurfaceStyle;
  onChange: (v: BessSurfaceStyle) => void;
}) {
  const s: BessSurfaceStyle = value || {};
  const set = (p: Partial<BessSurfaceStyle>) => onChange({ ...s, ...p });
  return (
    <Group title={title} description={description}>
      <CardStyleFields
        value={s}
        onChange={(next) => onChange({ ...s, ...next })}
        placeholders={{
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)',
          radius: '16px',
          padding: '1.5rem',
          shadow: '0 20px 50px rgba(0,0,0,0.25)',
        }}
      />
      <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
        <ColorInput label="Text color" value={s.textColor || ''} onChange={(textColor) => set({ textColor })} />
        <TextInput
          label="Backdrop blur (glassmorphism)"
          value={s.backdropBlur || ''}
          onChange={(backdropBlur) => set({ backdropBlur })}
          placeholder="e.g. 14px"
        />
        <TextArea
          label="Background gradient"
          value={s.bgGradient || ''}
          onChange={(bgGradient) => set({ bgGradient })}
          rows={2}
          placeholder="e.g. linear-gradient(135deg, rgba(15,31,61,0.9), rgba(10,22,40,0.7))"
        />
        <TextArea
          label="Overlay gradient (above image/video)"
          value={s.overlay || ''}
          onChange={(overlay) => set({ overlay })}
          rows={2}
          placeholder="e.g. linear-gradient(180deg, rgba(4,10,20,0.2), rgba(4,10,20,0.75))"
        />
      </div>
      <ImageField label="Surface background image" value={s.bgImage} onChange={(bgImage) => set({ bgImage })} />
      <VideoField label="Surface background video" value={s.bgVideo} onChange={(bgVideo) => set({ bgVideo })} />
    </Group>
  );
}

function EyebrowFields({
  value,
  onChange,
}: {
  value?: BessEyebrow;
  onChange: (v: BessEyebrow) => void;
}) {
  const e: BessEyebrow = value || { text: '' };
  return (
    <>
      <SelectInput
        label="Eyebrow color tone"
        value={e.tone || 'green'}
        onChange={(tone) => onChange({ ...e, tone: tone as BessEyebrowTone })}
        options={[
          { value: 'orange', label: 'Orange' },
          { value: 'green', label: 'Green' },
          { value: 'blue', label: 'Blue' },
          { value: 'cyan', label: 'Cyan' },
        ]}
      />
      <TextElementEditor
        label="Eyebrow"
        value={e}
        onChange={(next) => onChange({ ...e, ...(next as TextEl) })}
      />
    </>
  );
}

function HeadGroup({ value, onChange }: { value?: BessHead; onChange: (v: BessHead) => void }) {
  const h = value || {};
  const set = (p: Partial<BessHead>) => onChange({ ...h, ...p });
  return (
    <Group title="Section heading" open>
      <SelectInput
        label="Alignment"
        value={h.align || 'center'}
        onChange={(align) => set({ align: align === 'left' ? 'left' : 'center' })}
        options={[
          { value: 'center', label: 'Centered' },
          { value: 'left', label: 'Left aligned' },
        ]}
      />
      <EyebrowFields value={h.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
      <TextElementEditor
        label="Heading (wrap accent words in <em>…</em>)"
        multiline
        value={h.title}
        onChange={(title) => set({ title: title as TextEl })}
      />
      <TextElementEditor
        label="Strapline (bold sub-heading)"
        multiline
        value={h.strap}
        onChange={(strap) => set({ strap: strap as TextEl })}
      />
      <TextElementEditor
        label="Lead description"
        multiline
        value={h.body}
        onChange={(body) => set({ body: body as TextEl })}
      />
    </Group>
  );
}

function CtaFields({ value, onChange }: { value?: BessCta; onChange: (v: BessCta) => void }) {
  const c = value || {};
  const set = (p: Partial<BessCta>) => onChange({ ...c, ...p });
  return (
    <>
      <ShowToggle hidden={c.hidden} onChange={(hidden) => set({ hidden })} label="Show this button" />
      <div className="admin-form-grid">
        <TextInput label="Button label" value={c.label || ''} onChange={(label) => set({ label })} />
        <TextInput label="Link (href)" value={c.href || ''} onChange={(href) => set({ href })} placeholder="#sizing" />
        <SelectInput
          label="Button variant"
          value={c.variant || 'primary'}
          onChange={(variant) =>
            set({ variant: variant === 'ghost' || variant === 'line' ? variant : 'primary' })
          }
          options={[
            { value: 'primary', label: 'Primary (filled)' },
            { value: 'ghost', label: 'Ghost' },
            { value: 'line', label: 'Line (outline)' },
          ]}
        />
      </div>
      <StyleEditor
        title="Button typography & style"
        value={c.style}
        onChange={(style: ElementStyle) => set({ style })}
        allowHide={false}
      />
    </>
  );
}

function CtaGroup({
  title = 'Bottom CTA button',
  value,
  onChange,
}: {
  title?: string;
  value?: BessCta;
  onChange: (v: BessCta) => void;
}) {
  return (
    <Group title={title}>
      <CtaFields value={value} onChange={onChange} />
    </Group>
  );
}

/** One `StyleEditor` per element key, writing back into the section `styles` map. */
function StylesGroup<K extends string>({
  title,
  description = 'Font, desktop/mobile size, weight, color, spacing & box overrides for each element',
  styles,
  onChange,
  keys,
}: {
  title: string;
  description?: string;
  styles?: Partial<Record<K, ElementStyle>>;
  onChange: (next: Partial<Record<K, ElementStyle>>) => void;
  keys: ReadonlyArray<readonly [K, string]>;
}) {
  return (
    <Group title={title} description={description}>
      {keys.map(([key, label]) => (
        <StyleEditor
          key={key}
          title={label}
          value={styles?.[key]}
          onChange={(next) => onChange({ ...(styles || {}), [key]: next } as Partial<Record<K, ElementStyle>>)}
        />
      ))}
    </Group>
  );
}

function GridFields({
  columns,
  gap,
  onColumns,
  onGap,
  columnsPlaceholder,
}: {
  columns?: number;
  gap?: string;
  onColumns: (v: number | undefined) => void;
  onGap: (v: string) => void;
  columnsPlaceholder?: string;
}) {
  return (
    <>
      <NumberInput
        label="Desktop columns"
        value={columns}
        onChange={onColumns}
        min={1}
        max={6}
        placeholder={columnsPlaceholder}
      />
      <TextInput label="Grid gap" value={gap || ''} onChange={onGap} placeholder="e.g. 1.2rem" />
    </>
  );
}

function IconStyleFields({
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
    <>
      <ColorInput label="Icon box background" value={iconBg || ''} onChange={(v) => onChange({ iconBg: v })} />
      <ColorInput label="Icon color" value={iconColor || ''} onChange={(v) => onChange({ iconColor: v })} />
      <TextInput
        label="Icon box radius"
        value={iconRadius || ''}
        onChange={(v) => onChange({ iconRadius: v })}
        placeholder="e.g. 14px"
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 1. bess_hero                                                        */
/* ------------------------------------------------------------------ */

const HERO_STYLE_KEYS: ReadonlyArray<readonly [BessHeroStyleKey, string]> = [
  ['tag', 'Eyebrow / tag'],
  ['title', 'Hero headline (H1)'],
  ['lead', 'Lead paragraph'],
  ['sub', 'Supporting paragraph'],
  ['primaryBtn', 'Primary button'],
  ['secondaryBtn', 'Secondary button'],
  ['note', 'Call note line'],
  ['demoTitle', 'Demo title'],
  ['demoToggle', 'Demo with / without toggle'],
  ['demoLegend', 'Demo chart legend'],
  ['demoKpiLabel', 'Demo KPI labels'],
  ['demoKpiValue', 'Demo KPI values'],
  ['demoStatus', 'Demo status message'],
  ['demoFootnote', 'Demo footnote'],
  ['slideCaption', 'Slide caption bar'],
  ['factValue', 'Fact numbers'],
  ['factLabel', 'Fact labels'],
];

function DemoGroup({ value, onChange }: { value?: BessDemoConfig; onChange: (v: BessDemoConfig) => void }) {
  const d: BessDemoConfig = value || {};
  const set = (p: Partial<BessDemoConfig>) => onChange({ ...d, ...p });
  return (
    <Group
      title="Peak-shaving demo (interactive chart)"
      description="Chart labels, 24-hour load, battery parameters, KPIs and status messages"
    >
      <ShowToggle hidden={d.hidden} onChange={(hidden) => set({ hidden })} label="Show the demo card" />
      <div className="admin-form-grid">
        <TextInput label="Demo title" value={d.title || ''} onChange={(title) => set({ title })} />
        <TextInput
          label="Toggle: without battery"
          value={d.withoutLabel || ''}
          onChange={(withoutLabel) => set({ withoutLabel })}
        />
        <TextInput label="Toggle: with battery" value={d.withLabel || ''} onChange={(withLabel) => set({ withLabel })} />
        <Field label="Initial state">
          <Toggle
            label="Battery switched on at load"
            checked={d.defaultOn !== false}
            onChange={(defaultOn) => set({ defaultOn })}
          />
        </Field>
        <TextInput
          label="Toggle group aria-label"
          value={d.groupAriaLabel || ''}
          onChange={(groupAriaLabel) => set({ groupAriaLabel })}
        />
        <TextInput
          label="Demand-cap slider label"
          value={d.capLabel || ''}
          onChange={(capLabel) => set({ capLabel })}
        />
      </div>
      <TextArea
        label="Chart aria-label (accessibility description)"
        value={d.chartAriaLabel || ''}
        onChange={(chartAriaLabel) => set({ chartAriaLabel })}
        rows={2}
      />

      <Group title="Chart axis & marker labels" description="Text drawn on the chart itself">
        <div className="admin-form-grid">
          <TextInput
            label="Hour axis label"
            value={d.hourAxisLabel || ''}
            onChange={(hourAxisLabel) => set({ hourAxisLabel })}
          />
          <TextInput
            label="kW axis label"
            value={d.kwAxisLabel || ''}
            onChange={(kwAxisLabel) => set({ kwAxisLabel })}
          />
          <TextInput
            label="Demand cap line label"
            value={d.capLineLabel || ''}
            onChange={(capLineLabel) => set({ capLineLabel })}
          />
          <TextInput label="Peak marker label" value={d.peakLabel || ''} onChange={(peakLabel) => set({ peakLabel })} />
          <TextInput
            label="Battery charge label"
            value={d.batteryChargeLabel || ''}
            onChange={(batteryChargeLabel) => set({ batteryChargeLabel })}
          />
        </div>
      </Group>

      <Group title="Chart legend">
        <ListEditor<BessDemoLegendItem>
          label=""
          items={d.legend || []}
          onChange={(legend) => set({ legend })}
          addLabel="Add legend item"
          create={() => ({ label: 'New series', color: '#9FB3D1', kind: 'line' })}
          itemTitle={(l) => l.label || 'Legend item'}
          renderItem={(l, patch) => (
            <div className="admin-form-grid">
              <TextInput label="Label" value={l.label || ''} onChange={(label) => patch({ ...l, label })} />
              <ColorInput label="Swatch color" value={l.color || ''} onChange={(color) => patch({ ...l, color })} />
              <SelectInput
                label="Swatch shape"
                value={l.kind || 'line'}
                onChange={(kind) =>
                  patch({ ...l, kind: kind === 'line-dashed' || kind === 'block' ? kind : 'line' })
                }
                options={[
                  { value: 'line', label: 'Solid line' },
                  { value: 'line-dashed', label: 'Dashed line' },
                  { value: 'block', label: 'Filled block' },
                ]}
              />
            </div>
          )}
        />
      </Group>

      <Group title="Load profile & battery parameters" description="Drives the chart simulation">
        <NumberListField
          label="Site load — 24 hourly values (kW)"
          value={d.load}
          onChange={(load) => set({ load })}
          rows={4}
          hint="Comma separated, one value per hour from 00:00 to 23:00"
        />
        <div className="admin-form-grid">
          <NumberInput
            label="Battery power (kW)"
            value={d.powerKw}
            onChange={(powerKw) => set({ powerKw })}
            min={0}
            step={10}
          />
          <NumberInput
            label="Battery energy (kWh)"
            value={d.energyKwh}
            onChange={(energyKwh) => set({ energyKwh })}
            min={0}
            step={50}
          />
          <NumberInput
            label="One-way efficiency (0–1)"
            value={d.efficiency}
            onChange={(efficiency) => set({ efficiency })}
            min={0}
            max={1}
            step={0.01}
          />
          <NumberInput
            label="Reserve fraction of energy (0–1)"
            value={d.reserveFraction}
            onChange={(reserveFraction) => set({ reserveFraction })}
            min={0}
            max={1}
            step={0.01}
          />
          <NumberInput
            label="Initial state of charge (0–1)"
            value={d.initialSoc}
            onChange={(initialSoc) => set({ initialSoc })}
            min={0}
            max={1}
            step={0.05}
          />
          <NumberInput
            label="Demand cap slider · min (kW)"
            value={d.capMin}
            onChange={(capMin) => set({ capMin })}
            step={10}
          />
          <NumberInput
            label="Demand cap slider · max (kW)"
            value={d.capMax}
            onChange={(capMax) => set({ capMax })}
            step={10}
          />
          <NumberInput
            label="Demand cap slider · step (kW)"
            value={d.capStep}
            onChange={(capStep) => set({ capStep })}
            min={1}
          />
          <NumberInput
            label="Demand cap · default (kW)"
            value={d.capDefault}
            onChange={(capDefault) => set({ capDefault })}
            step={10}
          />
        </div>
      </Group>

      <Group title="KPI cards" description="Extra / override KPI labels; the first two compute their own text">
        <div className="admin-form-grid">
          <TextInput
            label="Peak demand label"
            value={d.kpiPeakLabel || ''}
            onChange={(kpiPeakLabel) => set({ kpiPeakLabel })}
          />
          <TextInput
            label="Peak reduced by label"
            value={d.kpiCutLabel || ''}
            onChange={(kpiCutLabel) => set({ kpiCutLabel })}
          />
          <TextInput
            label="Battery energy used label"
            value={d.kpiUsedLabel || ''}
            onChange={(kpiUsedLabel) => set({ kpiUsedLabel })}
          />
          <TextInput
            label="Battery energy used sub-label"
            value={d.kpiUsedSub || ''}
            onChange={(kpiUsedSub) => set({ kpiUsedSub })}
          />
          <TextInput
            label="“No battery” text"
            value={d.kpiNoBatteryText || ''}
            onChange={(kpiNoBatteryText) => set({ kpiNoBatteryText })}
          />
        </div>
        <ListEditor<BessDemoKpi>
          label="Custom KPI overrides"
          items={d.kpis || []}
          onChange={(kpis) => set({ kpis })}
          addLabel="Add KPI"
          create={() => ({ label: 'KPI label', sub: '' })}
          itemTitle={(k) => k.label || 'KPI'}
          renderItem={(k, patch) => (
            <>
              <ShowToggle hidden={k.hidden} onChange={(hidden) => patch({ ...k, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Label" value={k.label || ''} onChange={(label) => patch({ ...k, label })} />
                <TextInput label="Sub-label" value={k.sub || ''} onChange={(sub) => patch({ ...k, sub })} />
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Status messages & footnote">
        <TextArea
          label="Battery off message ({peak} = unshaved peak kW)"
          value={d.statusOffText || ''}
          onChange={(statusOffText) => set({ statusOffText })}
          rows={2}
        />
        <TextArea
          label="Cap too low warning ({hour} = hour the battery runs out)"
          value={d.statusWarnText || ''}
          onChange={(statusWarnText) => set({ statusWarnText })}
          rows={2}
        />
        <TextArea
          label="Cap held message ({cap} = demand cap kW)"
          value={d.statusOkText || ''}
          onChange={(statusOkText) => set({ statusOkText })}
          rows={2}
        />
        <TextArea label="Footnote" value={d.footnote || ''} onChange={(footnote) => set({ footnote })} rows={2} />
      </Group>

      <SurfaceGroup
        title="Demo card surface & glassmorphism"
        value={d.surface}
        onChange={(surface) => set({ surface })}
      />
    </Group>
  );
}

function BessHeroEditor({ content: c, onChange }: EditorProps<BessHeroContent>) {
  const set = (p: Partial<BessHeroContent>) => onChange({ ...c, ...p });
  const note: BessHeroNote = c.note || {};
  const setNote = (p: Partial<BessHeroNote>) => set({ note: { ...note, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Layout & height" description="How tall the hero is on the public page">
        <div className="admin-form-grid">
          <HeroHeightPicker value={c.heroHeight} fallback="full-1" onChange={(heroHeight) => set({ heroHeight })} />
        </div>
      </Group>

      <Group title="Hero copy" open>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Headline (wrap accent words in <em>…</em>)"
          multiline
          headingTag
          siteRole="pageHero"
          value={c.title}
          onChange={(title) => set({ title: title as TextEl })}
        />
        <TextElementEditor
          label="Lead paragraph"
          multiline
          value={c.lead}
          onChange={(lead) => set({ lead: lead as TextEl })}
        />
        <TextElementEditor
          label="Supporting paragraph"
          multiline
          value={c.sub}
          onChange={(sub) => set({ sub: sub as TextEl })}
        />
      </Group>

      <Group title="Hero buttons" open>
        <Group title="Primary button" open>
          <CtaFields value={c.primaryCta} onChange={(primaryCta) => set({ primaryCta })} />
        </Group>
        <Group title="Secondary button" open>
          <CtaFields value={c.secondaryCta} onChange={(secondaryCta) => set({ secondaryCta })} />
        </Group>
      </Group>

      <Group title="Call note under the buttons" description="“Call +91… · Mon–Sat, 9:30–18:30 IST”">
        <ShowToggle hidden={note.hidden} onChange={(hidden) => setNote({ hidden })} label="Show call note" />
        <div className="admin-form-grid">
          <TextInput label="Text before phone" value={note.before || ''} onChange={(before) => setNote({ before })} />
          <TextInput
            label="Phone label"
            value={note.phoneLabel || ''}
            onChange={(phoneLabel) => setNote({ phoneLabel })}
          />
          <TextInput
            label="Phone link"
            value={note.phoneHref || ''}
            onChange={(phoneHref) => setNote({ phoneHref })}
            placeholder="tel:+91…"
          />
          <TextInput label="Text after phone" value={note.after || ''} onChange={(after) => setNote({ after })} />
        </div>
      </Group>

      <Group title="Slideshow behavior">
        <div className="admin-form-grid">
          <NumberInput
            label="Slide interval (ms)"
            value={c.autoplayMs ?? 6500}
            onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? 6500 })}
            min={2500}
            step={500}
          />
          <Field label="Slide dots">
            <Toggle
              label="Show slide dots"
              checked={c.showDots !== false}
              onChange={(showDots) => set({ showDots })}
            />
          </Field>
          <Field label="Play / pause">
            <Toggle
              label="Show play / pause button"
              checked={c.showPlayPause !== false}
              onChange={(showPlayPause) => set({ showPlayPause })}
            />
          </Field>
          <TextInput
            label="Slideshow aria-label"
            value={c.slidesAriaLabel || ''}
            onChange={(slidesAriaLabel) => set({ slidesAriaLabel })}
          />
        </div>
      </Group>

      <Group title="Hero slides" open>
        <ListEditor<BessHeroSlide>
          label=""
          items={c.slides || []}
          onChange={(slides) => set({ slides })}
          addLabel="Add slide"
          create={defaultBessHeroSlide}
          itemTitle={(s, i) => s.caption || s.alt || `Slide ${i + 1}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Caption (slide bar)" value={s.caption || ''} onChange={(caption) => patch({ ...s, caption })} />
                <TextInput label="Alt text" value={s.alt || ''} onChange={(alt) => patch({ ...s, alt })} />
              </div>
              <ImageField label="Slide photo" value={s.image} onChange={(image) => patch({ ...s, image })} />
              <VideoField
                label="Slide video (optional, overrides photo)"
                value={s.video}
                onChange={(video) => patch({ ...s, video })}
              />
            </>
          )}
        />
      </Group>

      <DemoGroup value={c.demo} onChange={(demo) => set({ demo })} />

      <Group
        title="Facts strip (legacy)"
        description="Off by default — use the Bess · Stats bar section after the hero for the public layout"
      >
        <ShowToggle hidden={c.showFacts !== true} onChange={(hidden) => set({ showFacts: !hidden })} label="Show embedded facts strip" />
        <ListEditor<BessHeroFact>
          label=""
          items={c.facts || []}
          onChange={(facts) => set({ facts })}
          addLabel="Add fact"
          create={() => ({ value: '100+', label: 'New fact' })}
          itemTitle={(f) => `${f.value} — ${f.label}`}
          renderItem={(f, patch) => (
            <>
              <ShowToggle hidden={f.hidden} onChange={(hidden) => patch({ ...f, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Value" value={f.value || ''} onChange={(value) => patch({ ...f, value })} />
                <TextInput label="Label" value={f.label || ''} onChange={(label) => patch({ ...f, label })} />
              </div>
            </>
          )}
        />
      </Group>

      <StylesGroup
        title="Hero element typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={HERO_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 2. bess_stats                                                       */
/* ------------------------------------------------------------------ */

const STATS_STYLE_KEYS: ReadonlyArray<readonly [BessStatsStyleKey, string]> = [
  ['value', 'Number'],
  ['suffix', 'Suffix'],
  ['label', 'Label'],
];

function BessStatsEditor({ content: c, onChange }: EditorProps<BessStatsContent>) {
  const set = (p: Partial<BessStatsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Statistics" open>
        <ListEditor<BessStatItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add statistic"
          create={defaultBessStatItem}
          itemTitle={(it, i) => `${i + 1}. ${it.prefix || ''}${it.value ?? ''}${it.suffix || ''} — ${it.label || 'Stat'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <div className="admin-form-grid">
                <TextInput
                  label="Prefix (before number)"
                  value={it.prefix || ''}
                  onChange={(prefix) => patch({ ...it, prefix })}
                />
                <NumberInput
                  label="Number (counter target)"
                  value={it.value}
                  onChange={(value) => patch({ ...it, value })}
                  min={0}
                />
                <TextInput
                  label="Suffix (after number)"
                  value={it.suffix || ''}
                  onChange={(suffix) => patch({ ...it, suffix })}
                  placeholder="+"
                />
                <TextInput label="Label" value={it.label || ''} onChange={(label) => patch({ ...it, label })} />
              </div>
            </>
          )}
        />
      </Group>
      <Group title="Counter animation & layout">
        <div className="admin-form-grid">
          <Field label="Animation">
            <Toggle
              label="Count up from 0 when scrolled into view"
              checked={c.animateCount !== false}
              onChange={(animateCount) => set({ animateCount })}
            />
          </Field>
          <NumberInput
            label="Count-up duration (ms)"
            value={c.durationMs}
            onChange={(durationMs) => set({ durationMs })}
            min={0}
            step={100}
            placeholder="1600"
          />
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="4"
          />
          <ColorInput
            label="Divider color between stats"
            value={c.dividerColor || ''}
            onChange={(dividerColor) => set({ dividerColor })}
          />
        </div>
      </Group>
      <SurfaceGroup title="Stat cell surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup title="Stat typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={STATS_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. bess_field                                                       */
/* ------------------------------------------------------------------ */

const FIELD_STYLE_KEYS: ReadonlyArray<readonly [BessFieldStyleKey, string]> = [
  ['caption', 'Photo caption'],
  ['subCaption', 'Photo sub-caption'],
];

function BessFieldEditor({ content: c, onChange }: EditorProps<BessFieldContent>) {
  const set = (p: Partial<BessFieldContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Gallery photos" open>
        <ListEditor<BessFieldItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add photo"
          create={defaultBessFieldItem}
          itemTitle={(it, i) => it.caption || it.alt || `Photo ${i + 1}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Caption" value={it.caption || ''} onChange={(caption) => patch({ ...it, caption })} />
                <TextInput
                  label="Sub-caption"
                  value={it.subCaption || ''}
                  onChange={(subCaption) => patch({ ...it, subCaption })}
                />
                <TextInput label="Alt text" value={it.alt || ''} onChange={(alt) => patch({ ...it, alt })} />
              </div>
              <ImageField label="Photo" value={it.image} onChange={(image) => patch({ ...it, image })} />
              <VideoField
                label="Video (optional, overrides photo)"
                value={it.video}
                onChange={(video) => patch({ ...it, video })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Gallery layout">
        <div className="admin-form-grid">
          <TextInput label="Grid gap" value={c.gap || ''} onChange={(gap) => set({ gap })} placeholder="e.g. 1rem" />
          <TextInput
            label="Image corner radius"
            value={c.imageRadius || ''}
            onChange={(imageRadius) => set({ imageRadius })}
            placeholder="e.g. 16px"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Photo tile surface (bg, border, blur, hover)"
        value={c.imageStyle}
        onChange={(imageStyle) => set({ imageStyle })}
      />
      <StylesGroup
        title="Gallery typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={FIELD_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. bess_solutions                                                   */
/* ------------------------------------------------------------------ */

const SOLUTIONS_STYLE_KEYS: ReadonlyArray<readonly [BessSolutionsStyleKey, string]> = [
  ['title', 'Card title'],
  ['body', 'Card description'],
  ['fitLabel', '“Good for:” label'],
  ['fit', '“Good for” text'],
];

function BessSolutionsEditor({ content: c, onChange }: EditorProps<BessSolutionsContent>) {
  const set = (p: Partial<BessSolutionsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Solution cards" open>
        <ListEditor<BessSolutionCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="Add solution card"
          create={defaultBessSolutionCard}
          itemTitle={(card, i) => card.title?.text || `Solution ${i + 1}`}
          renderItem={(card, patch) => (
            <>
              <ShowToggle hidden={card.hidden} onChange={(hidden) => patch({ ...card, hidden })} />
              <ColorInput
                label="Accent color"
                value={card.accentColor || ''}
                onChange={(accentColor) => patch({ ...card, accentColor })}
              />
              <TextElementEditor
                label="Title"
                value={card.title}
                onChange={(title) => patch({ ...card, title: title as TextEl })}
              />
              <TextElementEditor
                label="Description"
                multiline
                value={card.body}
                onChange={(body) => patch({ ...card, body: body as TextEl })}
              />
              <div className="admin-form-grid">
                <TextInput
                  label="“Good for” lead-in label"
                  value={card.fitLabel || ''}
                  onChange={(fitLabel) => patch({ ...card, fitLabel })}
                />
                <TextInput
                  label="“Good for” text"
                  value={card.fit || ''}
                  onChange={(fit) => patch({ ...card, fit })}
                />
              </div>
              <SvgIconField value={card.icon} onChange={(icon) => patch({ ...card, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={card.iconImage}
                onChange={(iconImage) => patch({ ...card, iconImage })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Grid layout & icon styling">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="4"
          />
          <IconStyleFields
            iconBg={c.iconBg}
            iconColor={c.iconColor}
            iconRadius={c.iconRadius}
            onChange={(p) => set(p)}
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Solution card surface"
        value={c.cardStyle}
        onChange={(cardStyle) => set({ cardStyle })}
      />
      <StylesGroup
        title="Solution card typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={SOLUTIONS_STYLE_KEYS}
      />
      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. bess_applications                                                */
/* ------------------------------------------------------------------ */

const APPLICATIONS_STYLE_KEYS: ReadonlyArray<readonly [BessApplicationsStyleKey, string]> = [
  ['title', 'Application title'],
  ['body', 'Application description'],
  ['ctaBtn', 'Heading CTA button'],
];

function BessApplicationsEditor({ content: c, onChange }: EditorProps<BessApplicationsContent>) {
  const set = (p: Partial<BessApplicationsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <CtaGroup title="Heading CTA button" value={c.cta} onChange={(cta) => set({ cta })} />
      <Group title="Side image / video">
        <ShowToggle
          hidden={c.sideImageHidden}
          onChange={(sideImageHidden) => set({ sideImageHidden })}
          label="Show side image"
        />
        <ImageField label="Side image" value={c.sideImage} onChange={(sideImage) => set({ sideImage })} />
        <VideoField
          label="Side video (optional, overrides image)"
          value={c.sideVideo}
          onChange={(sideVideo) => set({ sideVideo })}
        />
        <div className="admin-form-grid">
          <TextInput
            label="Alt text"
            value={c.sideImageAlt || ''}
            onChange={(sideImageAlt) => set({ sideImageAlt })}
          />
          <TextInput
            label="Image corner radius"
            value={c.sideImageRadius || ''}
            onChange={(sideImageRadius) => set({ sideImageRadius })}
            placeholder="e.g. 18px"
          />
        </div>
      </Group>
      <Group title="Application items" open>
        <ListEditor<BessApplicationItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add application"
          create={defaultBessApplicationItem}
          itemTitle={(it, i) => it.title?.text || `Application ${i + 1}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <TextElementEditor
                label="Title"
                value={it.title}
                onChange={(title) => patch({ ...it, title: title as TextEl })}
              />
              <TextElementEditor
                label="Description"
                multiline
                value={it.body}
                onChange={(body) => patch({ ...it, body: body as TextEl })}
              />
              <SvgIconField value={it.icon} onChange={(icon) => patch({ ...it, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={it.iconImage}
                onChange={(iconImage) => patch({ ...it, iconImage })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Icon styling">
        <div className="admin-form-grid">
          <IconStyleFields
            iconBg={c.iconBg}
            iconColor={c.iconColor}
            iconRadius={c.iconRadius}
            onChange={(p) => set(p)}
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Application row surface"
        value={c.itemStyle}
        onChange={(itemStyle) => set({ itemStyle })}
      />
      <StylesGroup
        title="Application typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={APPLICATIONS_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. bess_architecture                                                */
/* ------------------------------------------------------------------ */

const ARCH_KEY_LABELS: Record<BessArchKey, string> = {
  batt: 'Battery racks & BMS',
  pcs: 'Power conversion (PCS)',
  sw: 'Switchgear & protection',
  ems: 'Energy Management System',
  scada: 'SCADA & monitoring',
};

const ARCHITECTURE_STYLE_KEYS: ReadonlyArray<readonly [BessArchitectureStyleKey, string]> = [
  ['compTitle', 'Component title'],
  ['compBody', 'Component description'],
  ['diagramLabel', 'Diagram labels'],
  ['chemTitle', 'Chemistry title'],
  ['chemBody', 'Chemistry description'],
  ['chemHeader', 'Chemistry table header cells'],
  ['chemRowLabel', 'Chemistry row labels'],
  ['chemCell', 'Chemistry value cells'],
  ['chemNote', 'Chemistry footnote'],
];

function ChemistryGroup({
  value,
  onChange,
}: {
  value?: BessChemistry;
  onChange: (v: BessChemistry) => void;
}) {
  const ch: BessChemistry = value || {};
  const set = (p: Partial<BessChemistry>) => onChange({ ...ch, ...p });
  const columns = ch.columns || [];
  return (
    <Group title="Battery chemistry comparison table" description="Heading, columns, rows, highlight colors and table surface">
      <ShowToggle hidden={ch.hidden} onChange={(hidden) => set({ hidden })} label="Show chemistry table" />
      <div className="admin-form-grid">
        <TextInput label="Title" value={ch.title || ''} onChange={(title) => set({ title })} />
        <TextInput
          label="Corner (first column header)"
          value={ch.cornerLabel || ''}
          onChange={(cornerLabel) => set({ cornerLabel })}
          placeholder="Empty by default"
        />
        <TextInput
          label="Table aria-label"
          value={ch.tableAriaLabel || ''}
          onChange={(tableAriaLabel) => set({ tableAriaLabel })}
        />
        <ColorInput
          label="Highlighted column text color"
          value={ch.bestColor || ''}
          onChange={(bestColor) => set({ bestColor })}
        />
        <ColorInput
          label="Highlighted column background"
          value={ch.bestBg || ''}
          onChange={(bestBg) => set({ bestBg })}
        />
      </div>
      <TextArea label="Description" value={ch.body || ''} onChange={(body) => set({ body })} rows={3} />

      <ListEditor<BessChemColumn>
        label="Chemistry columns"
        items={columns}
        onChange={(next) => set({ columns: next })}
        addLabel="Add column"
        create={() => ({ label: 'New chemistry' })}
        itemTitle={(col) => `${col.label || 'Column'}${col.best ? ' ★' : ''}`}
        renderItem={(col, patch) => (
          <div className="admin-form-grid">
            <TextInput label="Column heading" value={col.label || ''} onChange={(label) => patch({ ...col, label })} />
            <Field label="Highlight">
              <Toggle
                label="Highlight as the best option"
                checked={!!col.best}
                onChange={(best) => patch({ ...col, best })}
              />
            </Field>
          </div>
        )}
      />

      <ListEditor<BessChemRow>
        label="Comparison rows"
        items={ch.rows || []}
        onChange={(rows) => set({ rows })}
        addLabel="Add row"
        create={() => ({ label: 'New row', values: columns.map(() => '') })}
        itemTitle={(r) => r.label || 'Row'}
        renderItem={(r, patch) => {
          const vals = r.values || [];
          return (
            <>
              <ShowToggle hidden={r.hidden} onChange={(hidden) => patch({ ...r, hidden })} />
              <TextInput label="Row label" value={r.label || ''} onChange={(label) => patch({ ...r, label })} />
              <div className="admin-form-grid">
                {columns.map((col, ci) => (
                  <TextInput
                    key={ci}
                    label={col.label || `Column ${ci + 1}`}
                    value={vals[ci] ?? ''}
                    onChange={(val) => {
                      const next = columns.map((_, k) => vals[k] ?? '');
                      next[ci] = val;
                      patch({ ...r, values: next });
                    }}
                  />
                ))}
              </div>
            </>
          );
        }}
      />

      <TextArea label="Footnote" value={ch.note || ''} onChange={(note) => set({ note })} rows={2} />
      <SurfaceGroup
        title="Chemistry table surface"
        value={ch.tableStyle}
        onChange={(tableStyle) => set({ tableStyle })}
      />
    </Group>
  );
}

function BessArchitectureEditor({ content: c, onChange }: EditorProps<BessArchitectureContent>) {
  const set = (p: Partial<BessArchitectureContent>) => onChange({ ...c, ...p });
  const components = c.components || [];
  const site = c.site || {};
  const usedKeys = new Set(components.map((x) => x.key));
  const nextKey = BESS_ARCH_KEYS.find((k) => !usedKeys.has(k)) || 'batt';

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <Group title="Diagram labels & colors" open>
        <div className="admin-form-grid">
          <TextInput label="DC link label" value={c.dcLabel || ''} onChange={(dcLabel) => set({ dcLabel })} />
          <TextInput label="AC link label" value={c.acLabel || ''} onChange={(acLabel) => set({ acLabel })} />
          <ColorInput
            label="Power flow color"
            value={c.powerColor || ''}
            onChange={(powerColor) => set({ powerColor })}
          />
          <ColorInput
            label="Control line color"
            value={c.controlColor || ''}
            onChange={(controlColor) => set({ controlColor })}
          />
          <SelectInput
            label="Component highlighted on load"
            value={c.defaultKey || 'batt'}
            onChange={(defaultKey) => set({ defaultKey: defaultKey as BessArchKey })}
            options={BESS_ARCH_KEYS.map((k) => ({ value: k, label: ARCH_KEY_LABELS[k] }))}
          />
        </div>
        <TextArea
          label="Diagram aria-label (accessibility description)"
          value={c.diagramAriaLabel || ''}
          onChange={(diagramAriaLabel) => set({ diagramAriaLabel })}
          rows={3}
        />
      </Group>

      <Group title="System components" open>
        <ListEditor<BessArchComponent>
          label=""
          items={components}
          onChange={(next) => set({ components: next })}
          addLabel="Add component"
          create={() => defaultBessArchComponent(nextKey)}
          itemTitle={(comp, i) => comp.title || ARCH_KEY_LABELS[comp.key] || `Component ${i + 1}`}
          renderItem={(comp, patch) => (
            <>
              <ShowToggle hidden={comp.hidden} onChange={(hidden) => patch({ ...comp, hidden })} />
              <SelectInput
                label="Diagram node"
                value={comp.key}
                onChange={(key) => patch({ ...comp, key: key as BessArchKey })}
                options={BESS_ARCH_KEYS.map((k) => ({ value: k, label: ARCH_KEY_LABELS[k] }))}
              />
              <TextInput label="Card title" value={comp.title || ''} onChange={(title) => patch({ ...comp, title })} />
              <TextArea
                label="Card description"
                value={comp.body || ''}
                onChange={(body) => patch({ ...comp, body })}
                rows={3}
              />
              <TextInput
                label="Diagram node title"
                value={comp.diagramTitle || ''}
                onChange={(diagramTitle) => patch({ ...comp, diagramTitle })}
              />
              <StringListEditor
                label="Diagram node lines (1–2)"
                items={comp.diagramLines || []}
                onChange={(diagramLines) => patch({ ...comp, diagramLines })}
              />
            </>
          )}
        />
      </Group>

      <Group title="“Your site” diagram node">
        <TextInput
          label="Node title"
          value={site.title || ''}
          onChange={(title) => set({ site: { ...site, title } })}
        />
        <StringListEditor
          label="Node lines"
          items={site.lines || []}
          onChange={(lines) => set({ site: { ...site, lines } })}
        />
      </Group>

      <SurfaceGroup
        title="Component card surface"
        value={c.compStyle}
        onChange={(compStyle) => set({ compStyle })}
      />
      <SurfaceGroup
        title="Diagram panel surface"
        value={c.diagramStyle}
        onChange={(diagramStyle) => set({ diagramStyle })}
      />

      <ChemistryGroup value={c.chemistry} onChange={(chemistry) => set({ chemistry })} />

      <StylesGroup
        title="Architecture & chemistry typography"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={ARCHITECTURE_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6. bess_sizing                                                      */
/* ------------------------------------------------------------------ */

const SIZING_STYLE_KEYS: ReadonlyArray<readonly [BessSizingStyleKey, string]> = [
  ['fieldLabel', 'Input labels'],
  ['fieldHint', 'Input hints'],
  ['error', 'Error message'],
  ['outLabel', 'Result labels'],
  ['outValue', 'Result values'],
  ['assumptions', 'Assumptions note'],
  ['ctaBtn', 'CTA button'],
];

function SizingFieldGroup({
  title,
  value,
  onChange,
}: {
  title: string;
  value?: BessSizingFieldConfig;
  onChange: (v: BessSizingFieldConfig) => void;
}) {
  const f = value || {};
  const set = (p: Partial<BessSizingFieldConfig>) => onChange({ ...f, ...p });
  return (
    <Group title={title}>
      <div className="admin-form-grid">
        <TextInput label="Label" value={f.label || ''} onChange={(label) => set({ label })} />
        <TextInput label="Hint" value={f.hint || ''} onChange={(hint) => set({ hint })} />
        <NumberInput
          label="Default value"
          value={f.defaultValue}
          onChange={(defaultValue) => set({ defaultValue })}
        />
        <NumberInput label="Minimum" value={f.min} onChange={(min) => set({ min })} />
        <NumberInput label="Step" value={f.step} onChange={(step) => set({ step })} step={0.05} />
      </div>
    </Group>
  );
}

function BessSizingEditor({ content: c, onChange }: EditorProps<BessSizingContent>) {
  const set = (p: Partial<BessSizingContent>) => onChange({ ...c, ...p });
  const params: BessSizingParams = c.params || {};
  const setParams = (p: Partial<BessSizingParams>) => set({ params: { ...params, ...p } });
  const outputs: BessSizingOutputs = c.outputs || {};
  const setOutputs = (p: Partial<BessSizingOutputs>) => set({ outputs: { ...outputs, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <SizingFieldGroup title="Load input (kW)" value={c.loadField} onChange={(loadField) => set({ loadField })} />
      <SizingFieldGroup
        title="Duration input (hours)"
        value={c.durationField}
        onChange={(durationField) => set({ durationField })}
      />

      <Group title="Sizing formula parameters" description="Constants used by the estimator calculation" open>
        <div className="admin-form-grid">
          <NumberInput
            label="Usable depth of discharge (0–1)"
            value={params.dod}
            onChange={(dod) => setParams({ dod })}
            min={0.1}
            max={1}
            step={0.01}
          />
          <NumberInput
            label="Inverter efficiency (0–1)"
            value={params.inverterEff}
            onChange={(inverterEff) => setParams({ inverterEff })}
            min={0.1}
            max={1}
            step={0.01}
          />
          <NumberInput
            label="Ageing allowance multiplier"
            value={params.ageing}
            onChange={(ageing) => setParams({ ageing })}
            min={1}
            step={0.01}
            hint="1.1 = +10% extra capacity"
          />
          <NumberInput
            label="PCS oversize multiplier"
            value={params.pcsOversize}
            onChange={(pcsOversize) => setParams({ pcsOversize })}
            min={1}
            step={0.01}
          />
          <NumberInput
            label="Round results to nearest N"
            value={params.roundTo}
            onChange={(roundTo) => setParams({ roundTo })}
            min={1}
            step={1}
            hint="Also the minimum result shown"
          />
        </div>
      </Group>

      <Group title="Results & messages" open>
        <div className="admin-form-grid">
          <TextInput
            label="Battery result label"
            value={outputs.batteryLabel || ''}
            onChange={(batteryLabel) => setOutputs({ batteryLabel })}
          />
          <TextInput
            label="Inverter (PCS) result label"
            value={outputs.pcsLabel || ''}
            onChange={(pcsLabel) => setOutputs({ pcsLabel })}
          />
          <TextInput
            label="Usable energy result label"
            value={outputs.usableLabel || ''}
            onChange={(usableLabel) => setOutputs({ usableLabel })}
          />
          <TextInput
            label="Discharge rate (C-rate) label"
            value={outputs.cRateLabel || ''}
            onChange={(cRateLabel) => setOutputs({ cRateLabel })}
          />
        </div>
        <TextInput
          label="Validation error text"
          value={c.errorText || ''}
          onChange={(errorText) => set({ errorText })}
          full
        />
        <TextArea
          label="Assumptions note"
          value={c.assumptions || ''}
          onChange={(assumptions) => set({ assumptions })}
          rows={3}
        />
      </Group>

      <CtaGroup title="“Ask for exact sizing” button" value={c.cta} onChange={(cta) => set({ cta })} />
      <SurfaceGroup
        title="Estimator panel surface"
        value={c.panelStyle}
        onChange={(panelStyle) => set({ panelStyle })}
      />
      <StylesGroup
        title="Estimator typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={SIZING_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 7. bess_why                                                         */
/* ------------------------------------------------------------------ */

const WHY_STYLE_KEYS: ReadonlyArray<readonly [BessWhyStyleKey, string]> = [
  ['num', 'Card number'],
  ['title', 'Card title'],
  ['body', 'Card description'],
];

function BessWhyEditor({ content: c, onChange }: EditorProps<BessWhyContent>) {
  const set = (p: Partial<BessWhyContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Reasons" open>
        <ListEditor<BessWhyItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add reason"
          create={defaultBessWhyItem}
          itemTitle={(it, i) => `${it.num || i + 1} · ${it.title?.text || 'Reason'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <TextInput label="Number" value={it.num || ''} onChange={(num) => patch({ ...it, num })} />
              <TextElementEditor
                label="Title"
                value={it.title}
                onChange={(title) => patch({ ...it, title: title as TextEl })}
              />
              <TextElementEditor
                label="Description"
                multiline
                value={it.body}
                onChange={(body) => patch({ ...it, body: body as TextEl })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Grid layout">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="3"
          />
        </div>
      </Group>
      <SurfaceGroup title="Reason card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <StylesGroup
        title="Reason card typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={WHY_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8. bess_process                                                     */
/* ------------------------------------------------------------------ */

const PROCESS_STYLE_KEYS: ReadonlyArray<readonly [BessProcessStyleKey, string]> = [
  ['stepNum', 'Step number'],
  ['title', 'Step title'],
  ['body', 'Step description'],
];

function BessProcessEditor({ content: c, onChange }: EditorProps<BessProcessContent>) {
  const set = (p: Partial<BessProcessContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Process steps" open>
        <ListEditor<BessProcessStep>
          label=""
          items={c.steps || []}
          onChange={(steps) => set({ steps })}
          addLabel="Add step"
          create={defaultBessProcessStep}
          itemTitle={(s, i) => `${i + 1} · ${s.title?.text || 'Step'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <TextElementEditor
                label="Title"
                value={s.title}
                onChange={(title) => patch({ ...s, title: title as TextEl })}
              />
              <TextElementEditor
                label="Description"
                multiline
                value={s.body}
                onChange={(body) => patch({ ...s, body: body as TextEl })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Grid layout" description="Steps are numbered automatically in order">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="3"
          />
        </div>
      </Group>
      <SurfaceGroup title="Step card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <StylesGroup
        title="Step typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={PROCESS_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 9. bess_faq                                                         */
/* ------------------------------------------------------------------ */

const FAQ_STYLE_KEYS: ReadonlyArray<readonly [BessFaqStyleKey, string]> = [
  ['question', 'Question'],
  ['answer', 'Answer'],
];

function BessFaqEditor({ content: c, onChange }: EditorProps<BessFaqContent>) {
  const set = (p: Partial<BessFaqContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Questions & answers" open>
        <ListEditor<BessFaqItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add question"
          create={defaultBessFaqItem}
          itemTitle={(it, i) => it.question || `Question ${i + 1}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <Field label="Default state">
                <Toggle
                  label="Open by default"
                  checked={!!it.open}
                  onChange={(open) => patch({ ...it, open })}
                />
              </Field>
              <TextInput label="Question" value={it.question || ''} onChange={(question) => patch({ ...it, question })} full />
              <TextArea
                label="Answer"
                value={it.answer || ''}
                onChange={(answer) => patch({ ...it, answer })}
                rows={4}
              />
            </>
          )}
        />
      </Group>
      <Group title="SEO">
        <Field label="Structured data">
          <Toggle
            label="Emit FAQPage JSON-LD from these questions"
            checked={c.emitJsonLd !== false}
            onChange={(emitJsonLd) => set({ emitJsonLd })}
          />
        </Field>
      </Group>
      <SurfaceGroup title="FAQ item surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup
        title="FAQ typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={FAQ_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 10. bess_cta                                                        */
/* ------------------------------------------------------------------ */

const CTA_STYLE_KEYS: ReadonlyArray<readonly [BessCtaStyleKey, string]> = [
  ['title', 'Heading'],
  ['body', 'Body text'],
  ['pairsHeading', '“Pairs well with” heading'],
  ['pairLink', 'Pair links'],
  ['pairTag', 'Pair tags'],
];

function BessCtaEditor({ content: c, onChange }: EditorProps<BessCtaEditorContent>) {
  const set = (p: Partial<BessCtaEditorContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Heading & copy" open>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Heading (wrap accent words in <em>…</em>)"
          multiline
          value={c.title}
          onChange={(title) => set({ title: title as TextEl })}
        />
        <TextElementEditor
          label="Body"
          multiline
          value={c.body}
          onChange={(body) => set({ body: body as TextEl })}
        />
        <ImageField
          label="Background image"
          value={c.bgImage}
          onChange={(bgImage) => set({ bgImage })}
          hint="Decorative image behind the CTA band"
        />
      </Group>

      <Group title="Action buttons" open>
        <CtaListEditor value={(c.buttons || []) as CtaButton[]} onChange={(buttons) => set({ buttons })} />
      </Group>

      <Group
        title="Mobile sticky call / quote bar"
        description="Fixed bar on phones, built from the first tel: button (call) and first other button (quote)"
      >
        <Field label="Sticky bar">
          <Toggle
            label="Show sticky call / quote bar on phones"
            checked={c.stickyCta !== false}
            onChange={(stickyCta) => set({ stickyCta })}
          />
        </Field>
        <div className="admin-form-grid">
          <TextInput
            label="Call button label"
            value={c.stickyCallLabel || ''}
            onChange={(stickyCallLabel) => set({ stickyCallLabel })}
            placeholder="Call now"
          />
          <TextInput
            label="Quote button label"
            value={c.stickyQuoteLabel || ''}
            onChange={(stickyQuoteLabel) => set({ stickyQuoteLabel })}
            placeholder="Get a quote"
          />
        </div>
      </Group>

      <Group title="“Pairs well with” panel" open>
        <ShowToggle
          hidden={c.pairsHidden}
          onChange={(pairsHidden) => set({ pairsHidden })}
          label="Show pairs panel"
        />
        <TextInput
          label="Panel heading"
          value={c.pairsHeading || ''}
          onChange={(pairsHeading) => set({ pairsHeading })}
          full
        />
        <ListEditor<BessPairLink>
          label=""
          items={c.pairs || []}
          onChange={(pairs) => set({ pairs })}
          addLabel="Add pair link"
          create={() => ({ label: 'New offering', tag: 'Explore', href: '/' })}
          itemTitle={(p) => p.label || 'Pair link'}
          renderItem={(p, patch) => (
            <>
              <ShowToggle hidden={p.hidden} onChange={(hidden) => patch({ ...p, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Label" value={p.label || ''} onChange={(label) => patch({ ...p, label })} />
                <TextInput label="Tag" value={p.tag || ''} onChange={(tag) => patch({ ...p, tag })} />
                <TextInput
                  label="Link (href)"
                  value={p.href || ''}
                  onChange={(href) => patch({ ...p, href })}
                  placeholder="/solar_solution"
                />
              </div>
            </>
          )}
        />
      </Group>
      <SurfaceGroup title="Pairs panel surface" value={c.pairsStyle} onChange={(pairsStyle) => set({ pairsStyle })} />

      <StylesGroup
        title="CTA typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={CTA_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */

export default createSectionFamilyEditor<BessSectionType>({
  withDefaults: withBessDefaults,
  editors: {
    bess_hero: BessHeroEditor,
    bess_stats: BessStatsEditor,
    bess_field: BessFieldEditor,
    bess_solutions: BessSolutionsEditor,
    bess_applications: BessApplicationsEditor,
    bess_architecture: BessArchitectureEditor,
    bess_sizing: BessSizingEditor,
    bess_why: BessWhyEditor,
    bess_process: BessProcessEditor,
    bess_faq: BessFaqEditor,
    bess_cta: BessCtaEditor,
  },
});
