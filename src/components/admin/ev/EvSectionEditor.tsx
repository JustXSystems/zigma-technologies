'use client';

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
  EV_ICON_PRESETS,
  defaultEvAmcFeature,
  defaultEvDeliverable,
  defaultEvHeroSlide,
  defaultEvPlannerCharger,
  defaultEvProcessStep,
  defaultEvStatItem,
  defaultEvTypeCard,
  defaultEvVehicleFact,
  defaultEvVehicleTab,
  defaultEvWhereItem,
  withEvDefaults,
  type EvAmcContent,
  type EvAmcFeature,
  type EvAmcStyleKey,
  type EvBox,
  type EvCta,
  type EvCtaContent,
  type EvCtaStyleKey,
  type EvDeliverable,
  type EvEmailLink,
  type EvEnergyContent,
  type EvEnergyNodeKey,
  type EvEnergySim,
  type EvEnergyStyleKey,
  type EvEyebrow,
  type EvEyebrowTone,
  type EvHead,
  type EvHeroContent,
  type EvHeroSlide,
  type EvHeroStat,
  type EvHeroStyleKey,
  type EvLegendItem,
  type EvLiveKpi,
  type EvLiveMixItem,
  type EvLivePanel,
  type EvPillar,
  type EvPlannerCharger,
  type EvPlannerContent,
  type EvPlannerStyleKey,
  type EvProcessContent,
  type EvProcessStep,
  type EvProcessStyleKey,
  type EvScopeItem,
  type EvSectionType,
  type EvSectionVariant,
  type EvStationContent,
  type EvStationDiagram,
  type EvStationStyleKey,
  type EvStatItem,
  type EvStatsContent,
  type EvStatsStyleKey,
  type EvSurfaceStyle,
  type EvTable,
  type EvTableRow,
  type EvTypeCard,
  type EvTypesContent,
  type EvTypesStyleKey,
  type EvVehicleClass,
  type EvVehicleFact,
  type EvVehicleTab,
  type EvVehiclesContent,
  type EvVehiclesStyleKey,
  type EvWhatsapp,
  type EvWhereContent,
  type EvWhereItem,
  type EvWhereStyleKey,
} from '@/lib/ev-sections';

const ICON_PREVIEW = 'lz-icon-preview';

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
          {EV_ICON_PRESETS.map((p) => (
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

function BoxGroup({ value, onChange }: { value?: EvBox; onChange: (v: EvBox) => void }) {
  const b: EvBox = value || {};
  const set = (p: Partial<EvBox>) => onChange({ ...b, ...p });
  return (
    <>
      <Group title="Section background preset" description="White, ice-blue or dark navy band (matches the design)">
        <SelectInput
          label="Background preset"
          value={b.variant || ''}
          onChange={(variant) => set({ variant: (variant || undefined) as EvSectionVariant | undefined })}
          options={[
            { value: '', label: 'Design default' },
            { value: 'white', label: 'White' },
            { value: 'ice', label: 'Ice blue' },
            { value: 'dark', label: 'Dark navy' },
          ]}
        />
      </Group>
      <SectionBoxGroup value={b as SectionBox} onChange={(next) => onChange({ ...b, ...next })} />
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
            placeholder="e.g. 12px"
          />
          <TextInput
            label="Display font family"
            value={b.fontDisplay || ''}
            onChange={(fontDisplay) => set({ fontDisplay })}
            placeholder="Defaults to the site display font"
          />
          <TextInput
            label="Body font family"
            value={b.fontBody || ''}
            onChange={(fontBody) => set({ fontBody })}
            placeholder="Defaults to the site body font"
          />
          <TextInput
            label="Mono font family"
            value={b.fontMono || ''}
            onChange={(fontMono) => set({ fontMono })}
            placeholder="Defaults to the site mono font"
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
  value?: EvSurfaceStyle;
  onChange: (v: EvSurfaceStyle) => void;
}) {
  const s: EvSurfaceStyle = value || {};
  const set = (p: Partial<EvSurfaceStyle>) => onChange({ ...s, ...p });
  return (
    <Group title={title} description={description}>
      <CardStyleFields
        value={s}
        onChange={(next) => onChange({ ...s, ...next })}
        placeholders={{
          background: '#ffffff',
          border: '1px solid #DCE4EF',
          radius: '12px',
          padding: '1.2rem',
          shadow: '0 18px 50px rgba(10,22,40,0.07)',
        }}
      />
      <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
        <ColorInput label="Text color" value={s.textColor || ''} onChange={(textColor) => set({ textColor })} />
        <TextInput
          label="Backdrop blur (glassmorphism)"
          value={s.backdropBlur || ''}
          onChange={(backdropBlur) => set({ backdropBlur })}
          placeholder="e.g. 12px"
        />
        <TextArea
          label="Background gradient"
          value={s.bgGradient || ''}
          onChange={(bgGradient) => set({ bgGradient })}
          rows={2}
          placeholder="e.g. linear-gradient(135deg, #0F2140, #0A1628)"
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

function EyebrowFields({ value, onChange }: { value?: EvEyebrow; onChange: (v: EvEyebrow) => void }) {
  const e: EvEyebrow = value || { text: '' };
  return (
    <>
      <SelectInput
        label="Eyebrow color tone"
        value={e.tone || ''}
        onChange={(tone) => onChange({ ...e, tone: (tone || undefined) as EvEyebrowTone | undefined })}
        options={[
          { value: '', label: 'Design default' },
          { value: 'orange', label: 'Orange' },
          { value: 'green', label: 'Green' },
          { value: 'blue', label: 'Blue' },
          { value: 'cyan', label: 'Cyan' },
        ]}
      />
      <TextElementEditor label="Eyebrow" value={e} onChange={(next) => onChange({ ...e, ...(next as TextEl) })} />
    </>
  );
}

function HeadGroup({ value, onChange }: { value?: EvHead; onChange: (v: EvHead) => void }) {
  const h = value || {};
  const set = (p: Partial<EvHead>) => onChange({ ...h, ...p });
  return (
    <Group title="Section heading" open>
      <SelectInput
        label="Alignment"
        value={h.align || 'left'}
        onChange={(align) => set({ align: align === 'center' ? 'center' : 'left' })}
        options={[
          { value: 'left', label: 'Left aligned' },
          { value: 'center', label: 'Centered' },
        ]}
      />
      <EyebrowFields value={h.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
      <TextElementEditor
        label="Heading (wrap accent words in <em>…</em>)"
        multiline
        headingTag
        siteRole="section"
        value={h.title}
        onChange={(title) => set({ title: title as TextEl })}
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

function CtaFields({ value, onChange }: { value?: EvCta; onChange: (v: EvCta) => void }) {
  const c = value || {};
  const set = (p: Partial<EvCta>) => onChange({ ...c, ...p });
  return (
    <>
      <ShowToggle hidden={c.hidden} onChange={(hidden) => set({ hidden })} label="Show this button" />
      <div className="admin-form-grid">
        <TextInput label="Button label" value={c.label || ''} onChange={(label) => set({ label })} />
        <TextInput label="Link (href)" value={c.href || ''} onChange={(href) => set({ href })} placeholder="#planner" />
        <SelectInput
          label="Button variant"
          value={c.variant || 'primary'}
          onChange={(variant) => set({ variant: variant === 'ghost' || variant === 'line' ? variant : 'primary' })}
          options={[
            { value: 'primary', label: 'Primary (filled)' },
            { value: 'ghost', label: 'Ghost (light outline)' },
            { value: 'line', label: 'Line (outline)' },
          ]}
        />
        <Field label="New tab">
          <Toggle
            label="Open in a new tab (auto for http links)"
            checked={!!c.newTab}
            onChange={(newTab) => set({ newTab })}
          />
        </Field>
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
  columnsLabel = 'Desktop columns',
}: {
  columns?: number;
  gap?: string;
  onColumns: (v: number | undefined) => void;
  onGap?: (v: string) => void;
  columnsPlaceholder?: string;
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
        placeholder={columnsPlaceholder}
      />
      {onGap ? <TextInput label="Grid gap" value={gap || ''} onChange={onGap} placeholder="e.g. 1.2rem" /> : null}
    </>
  );
}

function IconStyleFields({
  iconBg,
  iconColor,
  onChange,
}: {
  iconBg?: string;
  iconColor?: string;
  onChange: (p: { iconBg?: string; iconColor?: string }) => void;
}) {
  return (
    <>
      <ColorInput label="Icon box background" value={iconBg || ''} onChange={(v) => onChange({ iconBg: v })} />
      <ColorInput label="Icon color" value={iconColor || ''} onChange={(v) => onChange({ iconColor: v })} />
    </>
  );
}

/** Title + body rows (scope boxes, deliverables, energy pillars). */
function TitleBodyList<T extends { title?: string; body?: string; hidden?: boolean }>({
  items,
  onChange,
  create,
  addLabel,
  fallback,
}: {
  items?: T[];
  onChange: (next: T[]) => void;
  create: () => T;
  addLabel: string;
  fallback: string;
}) {
  return (
    <ListEditor<T>
      label=""
      items={items || []}
      onChange={onChange}
      addLabel={addLabel}
      create={create}
      itemTitle={(it, i) => it.title || `${fallback} ${i + 1}`}
      renderItem={(it, patch) => (
        <>
          <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
          <TextInput label="Title" value={it.title || ''} onChange={(title) => patch({ ...it, title })} full />
          <TextArea label="Text" value={it.body || ''} onChange={(body) => patch({ ...it, body })} rows={2} />
        </>
      )}
    />
  );
}

/* ------------------------------------------------------------------ */
/* 1. ev_hero                                                          */
/* ------------------------------------------------------------------ */

const HERO_STYLE_KEYS: ReadonlyArray<readonly [EvHeroStyleKey, string]> = [
  ['eyebrow', 'Slide eyebrow'],
  ['title', 'Slide headline'],
  ['body', 'Slide paragraph'],
  ['chip', 'Slide chips'],
  ['cta', 'Slide button'],
  ['liveTop', 'Live panel · top label'],
  ['liveStatus', 'Live panel · status'],
  ['liveSoc', 'Live panel · battery %'],
  ['liveSocLabel', 'Live panel · battery label'],
  ['liveMix', 'Live panel · source mix rows'],
  ['kpiValue', 'Live panel · KPI values'],
  ['kpiLabel', 'Live panel · KPI labels'],
  ['statValue', 'Legacy stats · numbers'],
  ['statLabel', 'Legacy stats · labels'],
];

function LivePanelGroup({ value, onChange }: { value?: EvLivePanel; onChange: (v: EvLivePanel) => void }) {
  const l: EvLivePanel = value || {};
  const set = (p: Partial<EvLivePanel>) => onChange({ ...l, ...p });
  return (
    <Group title="Live charging panel" description="Animated battery ring, source mix bars and KPI row beside the slides">
      <ShowToggle hidden={l.hidden} onChange={(hidden) => set({ hidden })} label="Show the live panel" />
      <div className="admin-form-grid">
        <TextInput label="Top label" value={l.topLabel || ''} onChange={(topLabel) => set({ topLabel })} />
        <TextInput label="Status label" value={l.statusLabel || ''} onChange={(statusLabel) => set({ statusLabel })} />
        <NumberInput
          label="Battery % the ring fills to"
          value={l.targetSoc}
          onChange={(targetSoc) => set({ targetSoc })}
          min={0}
          max={100}
        />
        <TextInput label="Battery label" value={l.socLabel || ''} onChange={(socLabel) => set({ socLabel })} />
        <ColorInput label="Ring gradient start" value={l.ringFrom || ''} onChange={(ringFrom) => set({ ringFrom })} />
        <ColorInput label="Ring gradient end" value={l.ringTo || ''} onChange={(ringTo) => set({ ringTo })} />
        <TextInput label="Panel aria-label" value={l.ariaLabel || ''} onChange={(ariaLabel) => set({ ariaLabel })} />
      </div>
      <ListEditor<EvLiveMixItem>
        label="Source mix bars"
        items={l.mix || []}
        onChange={(mix) => set({ mix })}
        addLabel="Add source"
        create={() => ({ label: 'Source', value: 20, color: '#4CC9F0' })}
        itemTitle={(m) => `${m.label} — ${m.value ?? 0}%`}
        renderItem={(m, patch) => (
          <>
            <ShowToggle hidden={m.hidden} onChange={(hidden) => patch({ ...m, hidden })} />
            <div className="admin-form-grid">
              <TextInput label="Label" value={m.label || ''} onChange={(label) => patch({ ...m, label })} />
              <NumberInput label="Percent" value={m.value} onChange={(value) => patch({ ...m, value })} min={0} max={100} />
              <ColorInput label="Bar color" value={m.color || ''} onChange={(color) => patch({ ...m, color })} />
            </div>
          </>
        )}
      />
      <ListEditor<EvLiveKpi>
        label="KPI row"
        items={l.kpis || []}
        onChange={(kpis) => set({ kpis })}
        addLabel="Add KPI"
        create={() => ({ value: '22 kW', label: 'Label' })}
        itemTitle={(k) => `${k.value} — ${k.label}`}
        renderItem={(k, patch) => (
          <>
            <ShowToggle hidden={k.hidden} onChange={(hidden) => patch({ ...k, hidden })} />
            <div className="admin-form-grid">
              <TextInput label="Value" value={k.value || ''} onChange={(value) => patch({ ...k, value })} />
              <TextInput label="Label" value={k.label || ''} onChange={(label) => patch({ ...k, label })} />
            </div>
          </>
        )}
      />
      <SurfaceGroup title="Live panel surface & glassmorphism" value={l.surface} onChange={(surface) => set({ surface })} />
    </Group>
  );
}

function EvHeroEditor({ content: c, onChange }: EditorProps<EvHeroContent>) {
  const set = (p: Partial<EvHeroContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Layout & height" description="How tall the hero is on the public page">
        <div className="admin-form-grid">
          <HeroHeightPicker value={c.heroHeight} fallback="full-1" onChange={(heroHeight) => set({ heroHeight })} />
        </div>
      </Group>

      <Group title="Slideshow behavior">
        <div className="admin-form-grid">
          <Field label="Autoplay">
            <Toggle label="Rotate slides automatically" checked={c.autoplay !== false} onChange={(autoplay) => set({ autoplay })} />
          </Field>
          <NumberInput
            label="Slide interval (ms)"
            value={c.autoplayMs ?? 6500}
            onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? 6500 })}
            min={2500}
            step={500}
          />
          <Field label="Pause">
            <Toggle
              label="Pause while hovered / focused"
              checked={c.pauseOnHover !== false}
              onChange={(pauseOnHover) => set({ pauseOnHover })}
            />
          </Field>
          <Field label="Slide dots">
            <Toggle label="Show slide dots" checked={c.showDots !== false} onChange={(showDots) => set({ showDots })} />
          </Field>
          <TextInput
            label="Slideshow aria-label"
            value={c.slidesAriaLabel || ''}
            onChange={(slidesAriaLabel) => set({ slidesAriaLabel })}
          />
        </div>
      </Group>

      <Group title="Background photos" description="Opacity of slide photos over the glow grid, and the darkening scrim">
        <div className="admin-form-grid">
          <NumberInput
            label="Photo opacity (0–1)"
            value={c.photoOpacity}
            onChange={(photoOpacity) => set({ photoOpacity })}
            min={0}
            max={1}
            step={0.05}
            placeholder="0.62"
          />
        </div>
        <TextArea
          label="Scrim override (CSS background)"
          value={c.photoOverlay || ''}
          onChange={(photoOverlay) => set({ photoOverlay })}
          rows={2}
          placeholder="linear-gradient(90deg, rgba(6,14,33,.93), rgba(6,14,33,.2))"
        />
      </Group>

      <Group title="Hero slides" open>
        <ListEditor<EvHeroSlide>
          label=""
          items={c.slides || []}
          onChange={(slides) => set({ slides })}
          addLabel="Add slide"
          create={defaultEvHeroSlide}
          itemTitle={(s, i) => (s.title?.text || '').replace(/<[^>]+>/g, '') || `Slide ${i + 1}`}
          renderItem={(s, patch, i) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <EyebrowFields value={s.eyebrow} onChange={(eyebrow) => patch({ ...s, eyebrow })} />
              <TextElementEditor
                label={`Headline (wrap accent words in <em>…</em>)${i === 0 ? ' — first slide renders as the page H1' : ''}`}
                multiline
                headingTag
                siteRole="pageHero"
                value={s.title}
                onChange={(title) => patch({ ...s, title: title as TextEl })}
              />
              <TextElementEditor
                label="Paragraph"
                multiline
                value={s.body}
                onChange={(body) => patch({ ...s, body: body as TextEl })}
              />
              <StringListEditor label="Chips" items={s.chips || []} onChange={(chips) => patch({ ...s, chips })} />
              <Group title="Slide button">
                <CtaFields value={s.cta} onChange={(cta) => patch({ ...s, cta })} />
              </Group>
              <ImageField label="Background photo" value={s.image} onChange={(image) => patch({ ...s, image })} />
              <VideoField
                label="Background video (optional, overrides photo)"
                value={s.video}
                onChange={(video) => patch({ ...s, video })}
              />
              <div className="admin-form-grid">
                <TextInput label="Alt text" value={s.alt || ''} onChange={(alt) => patch({ ...s, alt })} />
                <TextInput label="Dot aria-label" value={s.dotLabel || ''} onChange={(dotLabel) => patch({ ...s, dotLabel })} />
                <ColorInput label="Glow color (right)" value={s.glow1 || ''} onChange={(glow1) => patch({ ...s, glow1 })} />
                <ColorInput label="Glow color (bottom-left)" value={s.glow2 || ''} onChange={(glow2) => patch({ ...s, glow2 })} />
              </div>
            </>
          )}
        />
      </Group>

      <LivePanelGroup value={c.live} onChange={(live) => set({ live })} />

      <Group
        title="Stats strip (legacy)"
        description="Off by default — use the EV · Stats bar section after the hero for the public layout"
      >
        <ShowToggle
          hidden={c.showStats !== true}
          onChange={(hidden) => set({ showStats: !hidden })}
          label="Show embedded stats strip"
        />
        <ListEditor<EvHeroStat>
          label=""
          items={c.stats || []}
          onChange={(stats) => set({ stats })}
          addLabel="Add stat"
          create={() => ({ value: '100+', label: 'New stat' })}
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
/* 2. ev_stats                                                         */
/* ------------------------------------------------------------------ */

const STATS_STYLE_KEYS: ReadonlyArray<readonly [EvStatsStyleKey, string]> = [
  ['value', 'Number'],
  ['suffix', 'Suffix'],
  ['label', 'Label'],
];

function EvStatsEditor({ content: c, onChange }: EditorProps<EvStatsContent>) {
  const set = (p: Partial<EvStatsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Statistics" open>
        <ListEditor<EvStatItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add statistic"
          create={defaultEvStatItem}
          itemTitle={(it, i) => `${i + 1}. ${it.prefix || ''}${it.value ?? ''}${it.suffix || ''} — ${it.label || 'Stat'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Prefix (before number)" value={it.prefix || ''} onChange={(prefix) => patch({ ...it, prefix })} />
                <NumberInput label="Number (counter target)" value={it.value} onChange={(value) => patch({ ...it, value })} min={0} />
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
/* 3. ev_vehicles                                                      */
/* ------------------------------------------------------------------ */

const VEHICLES_STYLE_KEYS: ReadonlyArray<readonly [EvVehiclesStyleKey, string]> = [
  ['tab', 'Tab buttons'],
  ['panelEyebrow', 'Panel eyebrow'],
  ['panelTitle', 'Panel title'],
  ['panelBody', 'Panel paragraph'],
  ['bullet', 'Panel bullets'],
  ['factLabel', 'Fact labels'],
  ['factValue', 'Fact values'],
  ['factNote', 'Fact notes'],
];

function EvVehiclesEditor({ content: c, onChange }: EditorProps<EvVehiclesContent>) {
  const set = (p: Partial<EvVehiclesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Tabs behavior">
        <div className="admin-form-grid">
          <NumberInput
            label="Tab open on load (1 = first)"
            value={(c.defaultTab ?? 0) + 1}
            onChange={(v) => set({ defaultTab: Math.max(0, (v ?? 1) - 1) })}
            min={1}
          />
          <TextInput label="Tab list aria-label" value={c.tabsAriaLabel || ''} onChange={(tabsAriaLabel) => set({ tabsAriaLabel })} />
        </div>
      </Group>
      <Group title="Vehicle tabs" open>
        <ListEditor<EvVehicleTab>
          label=""
          items={c.tabs || []}
          onChange={(tabs) => set({ tabs })}
          addLabel="Add tab"
          create={defaultEvVehicleTab}
          itemTitle={(t, i) => t.label || `Tab ${i + 1}`}
          renderItem={(t, patch) => (
            <>
              <ShowToggle hidden={t.hidden} onChange={(hidden) => patch({ ...t, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Tab label" value={t.label || ''} onChange={(label) => patch({ ...t, label })} />
                <TextInput label="Panel eyebrow" value={t.eyebrow || ''} onChange={(eyebrow) => patch({ ...t, eyebrow })} />
              </div>
              <TextElementEditor label="Panel title" value={t.title} onChange={(title) => patch({ ...t, title: title as TextEl })} />
              <TextElementEditor
                label="Panel paragraph"
                multiline
                value={t.body}
                onChange={(body) => patch({ ...t, body: body as TextEl })}
              />
              <StringListEditor label="Bullets" items={t.bullets || []} onChange={(bullets) => patch({ ...t, bullets })} />
              <ListEditor<EvVehicleFact>
                label="Fact cards"
                items={t.facts || []}
                onChange={(facts) => patch({ ...t, facts })}
                addLabel="Add fact"
                create={defaultEvVehicleFact}
                itemTitle={(f) => `${f.label || 'Fact'} — ${f.value || ''}`}
                renderItem={(f, fp) => (
                  <>
                    <ShowToggle hidden={f.hidden} onChange={(hidden) => fp({ ...f, hidden })} />
                    <div className="admin-form-grid">
                      <TextInput label="Label" value={f.label || ''} onChange={(label) => fp({ ...f, label })} />
                      <TextInput label="Value" value={f.value || ''} onChange={(value) => fp({ ...f, value })} />
                      <TextInput label="Note" value={f.note || ''} onChange={(note) => fp({ ...f, note })} />
                    </div>
                  </>
                )}
              />
            </>
          )}
        />
      </Group>
      <SurfaceGroup title="Main panel surface" value={c.panelStyle} onChange={(panelStyle) => set({ panelStyle })} />
      <SurfaceGroup title="Fact card surface" value={c.factStyle} onChange={(factStyle) => set({ factStyle })} />
      <StylesGroup title="Vehicles typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={VEHICLES_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. ev_types                                                         */
/* ------------------------------------------------------------------ */

const TYPES_STYLE_KEYS: ReadonlyArray<readonly [EvTypesStyleKey, string]> = [
  ['cardEyebrow', 'Card eyebrow'],
  ['cardTitle', 'Card title'],
  ['cardBody', 'Card text'],
  ['cardBullet', 'Card bullets'],
  ['tableHead', 'Table header cells'],
  ['tableCell', 'Table body cells'],
  ['note', 'Footnote'],
];

function TableGroup({ value, onChange }: { value?: EvTable; onChange: (v: EvTable) => void }) {
  const t: EvTable = value || {};
  const set = (p: Partial<EvTable>) => onChange({ ...t, ...p });
  const colCount = (t.columns || []).length;
  return (
    <Group title="Comparison table" description="Header columns, rows (first cell is bold) and table surface">
      <ShowToggle hidden={t.hidden} onChange={(hidden) => set({ hidden })} label="Show the table" />
      <TextInput label="Table aria-label" value={t.ariaLabel || ''} onChange={(ariaLabel) => set({ ariaLabel })} full />
      <StringListEditor label="Header columns" items={t.columns || []} onChange={(columns) => set({ columns })} />
      <ListEditor<EvTableRow>
        label="Rows"
        items={t.rows || []}
        onChange={(rows) => set({ rows })}
        addLabel="Add row"
        create={() => ({ cells: Array.from({ length: colCount || 1 }, () => '') })}
        itemTitle={(r, i) => r.cells?.[0] || `Row ${i + 1}`}
        renderItem={(r, patch) => (
          <>
            <ShowToggle hidden={r.hidden} onChange={(hidden) => patch({ ...r, hidden })} />
            <StringListEditor
              label={`Cells (one per column${colCount ? `, ${colCount} columns` : ''})`}
              items={r.cells || []}
              onChange={(cells) => patch({ ...r, cells })}
            />
          </>
        )}
      />
      <SurfaceGroup title="Table surface" value={t.surface} onChange={(surface) => set({ surface })} />
    </Group>
  );
}

function EvTypesEditor({ content: c, onChange }: EditorProps<EvTypesContent>) {
  const set = (p: Partial<EvTypesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Charger type cards" open>
        <ListEditor<EvTypeCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="Add card"
          create={defaultEvTypeCard}
          itemTitle={(t, i) => t.title?.text || `Card ${i + 1}`}
          renderItem={(t, patch) => (
            <>
              <ShowToggle hidden={t.hidden} onChange={(hidden) => patch({ ...t, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Eyebrow" value={t.eyebrow || ''} onChange={(eyebrow) => patch({ ...t, eyebrow })} />
                <TextInput
                  label="Bottom accent (color or gradient)"
                  value={t.accentColor || ''}
                  onChange={(accentColor) => patch({ ...t, accentColor })}
                  placeholder="linear-gradient(90deg,#34D58E,#4CC9F0)"
                />
              </div>
              <TextElementEditor label="Title" value={t.title} onChange={(title) => patch({ ...t, title: title as TextEl })} />
              <TextElementEditor label="Text" multiline value={t.body} onChange={(body) => patch({ ...t, body: body as TextEl })} />
              <StringListEditor label="Bullets" items={t.bullets || []} onChange={(bullets) => patch({ ...t, bullets })} />
            </>
          )}
        />
        <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="3"
          />
        </div>
      </Group>
      <SurfaceGroup title="Card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <TableGroup value={c.table} onChange={(table) => set({ table })} />
      <Group title="Footnote">
        <TextArea label="Note under the table" value={c.note || ''} onChange={(note) => set({ note })} rows={2} />
      </Group>
      <StylesGroup title="Types typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={TYPES_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. ev_station                                                       */
/* ------------------------------------------------------------------ */

const STATION_STYLE_KEYS: ReadonlyArray<readonly [EvStationStyleKey, string]> = [
  ['chip', 'Brand chips'],
  ['scopeTitle', 'Scope box titles'],
  ['scopeBody', 'Scope box text'],
  ['legend', 'Diagram legend'],
];

function DiagramGroup({ value, onChange }: { value?: EvStationDiagram; onChange: (v: EvStationDiagram) => void }) {
  const d: EvStationDiagram = value || {};
  const set = (p: Partial<EvStationDiagram>) => onChange({ ...d, ...p });
  return (
    <Group
      title="Station drawing"
      description="Built-in animated top-view drawing; optionally replace with your own image or SVG"
    >
      <ShowToggle hidden={d.hidden} onChange={(hidden) => set({ hidden })} label="Show the drawing" />
      <TextArea label="Accessible description" value={d.ariaLabel || ''} onChange={(ariaLabel) => set({ ariaLabel })} rows={2} />
      <ImageField
        label="Replacement image (optional)"
        value={d.image}
        onChange={(image) => set({ image })}
        hint="Leave empty to keep the built-in station drawing"
      />
      <TextArea
        label="Custom SVG markup (optional, used when no image is set)"
        value={d.svg || ''}
        onChange={(svg) => set({ svg })}
        rows={3}
      />
      <ListEditor<EvLegendItem>
        label="Legend"
        items={d.legend || []}
        onChange={(legend) => set({ legend })}
        addLabel="Add legend item"
        create={() => ({ label: 'Legend item', color: '#4CC9F0' })}
        itemTitle={(l) => l.label || 'Legend item'}
        renderItem={(l, patch) => (
          <>
            <ShowToggle hidden={l.hidden} onChange={(hidden) => patch({ ...l, hidden })} />
            <div className="admin-form-grid">
              <TextInput label="Label" value={l.label || ''} onChange={(label) => patch({ ...l, label })} />
              <ColorInput label="Swatch color" value={l.color || ''} onChange={(color) => patch({ ...l, color })} />
            </div>
          </>
        )}
      />
      <SurfaceGroup title="Drawing frame surface" value={d.surface} onChange={(surface) => set({ surface })} />
    </Group>
  );
}

function EvStationEditor({ content: c, onChange }: EditorProps<EvStationContent>) {
  const set = (p: Partial<EvStationContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Layout">
        <div className="admin-form-grid">
          <Field label="Drawing position">
            <Toggle
              label="Put the drawing on the left (desktop)"
              checked={!!c.diagramFirst}
              onChange={(diagramFirst) => set({ diagramFirst })}
            />
          </Field>
          <GridFields
            columnsLabel="Scope box columns"
            columns={c.scopeColumns}
            onColumns={(scopeColumns) => set({ scopeColumns })}
            columnsPlaceholder="2"
          />
        </div>
      </Group>
      <Group title="Brand chips" open>
        <StringListEditor label="Chips" items={c.chips || []} onChange={(chips) => set({ chips })} />
      </Group>
      <SurfaceGroup title="Chip surface" value={c.chipStyle} onChange={(chipStyle) => set({ chipStyle })} />
      <Group title="Scope of work boxes" open>
        <TitleBodyList<EvScopeItem>
          items={c.scope}
          onChange={(scope) => set({ scope })}
          create={() => ({ title: 'New scope item', body: 'Describe what is included.' })}
          addLabel="Add scope box"
          fallback="Scope"
        />
      </Group>
      <SurfaceGroup title="Scope box surface" value={c.scopeStyle} onChange={(scopeStyle) => set({ scopeStyle })} />
      <DiagramGroup value={c.diagram} onChange={(diagram) => set({ diagram })} />
      <StylesGroup title="Station typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={STATION_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6. ev_planner                                                       */
/* ------------------------------------------------------------------ */

const PLANNER_STYLE_KEYS: ReadonlyArray<readonly [EvPlannerStyleKey, string]> = [
  ['fieldLabel', 'Field labels'],
  ['option', 'Vehicle option pills'],
  ['resultEyebrow', 'Result eyebrow'],
  ['resultLabel', 'Result labels'],
  ['resultValue', 'Result values'],
  ['resultNote', 'Result note'],
  ['button', 'Send button'],
  ['delivTitle', 'Deliverable titles'],
  ['delivBody', 'Deliverable text'],
];

const VEHICLE_CLASSES: ReadonlyArray<readonly [EvVehicleClass, string]> = [
  ['2W', 'Two-wheeler'],
  ['4W', 'Four-wheeler'],
  ['Both', 'Both'],
];

function EvPlannerEditor({ content: c, onChange }: EditorProps<EvPlannerContent>) {
  const set = (p: Partial<EvPlannerContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Vehicle choice" open>
        <div className="admin-form-grid">
          <TextInput label="Field label" value={c.vehicleLabel || ''} onChange={(vehicleLabel) => set({ vehicleLabel })} />
          <TextInput label="Two-wheeler option" value={c.vehicle2WLabel || ''} onChange={(vehicle2WLabel) => set({ vehicle2WLabel })} />
          <TextInput label="Four-wheeler option" value={c.vehicle4WLabel || ''} onChange={(vehicle4WLabel) => set({ vehicle4WLabel })} />
          <TextInput label="Both option" value={c.vehicleBothLabel || ''} onChange={(vehicleBothLabel) => set({ vehicleBothLabel })} />
          <SelectInput
            label="Selected on load"
            value={c.defaultVehicle || '4W'}
            onChange={(v) => set({ defaultVehicle: v as EvVehicleClass })}
            options={VEHICLE_CLASSES.map(([value, label]) => ({ value, label }))}
          />
        </div>
      </Group>
      <Group title="Charger options" description="Each charger lists under the vehicle choices ticked below">
        <TextInput label="Field label" value={c.chargerLabel || ''} onChange={(chargerLabel) => set({ chargerLabel })} full />
        <ListEditor<EvPlannerCharger>
          label=""
          items={c.chargers || []}
          onChange={(chargers) => set({ chargers })}
          addLabel="Add charger"
          create={defaultEvPlannerCharger}
          itemTitle={(ch) => `${ch.label} — ${ch.kw} kW`}
          renderItem={(ch, patch) => (
            <>
              <ShowToggle hidden={ch.hidden} onChange={(hidden) => patch({ ...ch, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Option label" value={ch.label || ''} onChange={(label) => patch({ ...ch, label })} />
                <NumberInput
                  label="Power per charger (kW)"
                  value={ch.kw}
                  onChange={(kw) => patch({ ...ch, kw: kw ?? 0 })}
                  min={0}
                  step={0.1}
                />
                <TextInput label="Internal id (unique)" value={ch.id || ''} onChange={(id) => patch({ ...ch, id })} />
              </div>
              <Field label="Show for vehicle choices">
                <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap' }}>
                  {VEHICLE_CLASSES.map(([v, label]) => {
                    const list = ch.vehicles || [];
                    return (
                      <Toggle
                        key={v}
                        label={label}
                        checked={list.includes(v)}
                        onChange={(on) =>
                          patch({ ...ch, vehicles: on ? [...list.filter((x) => x !== v), v] : list.filter((x) => x !== v) })
                        }
                      />
                    );
                  })}
                </div>
              </Field>
            </>
          )}
        />
      </Group>
      <Group title="Quantity, brand & Solar + BESS fields">
        <div className="admin-form-grid">
          <TextInput label="Quantity label" value={c.qtyLabel || ''} onChange={(qtyLabel) => set({ qtyLabel })} />
          <NumberInput label="Default quantity" value={c.defaultQty} onChange={(defaultQty) => set({ defaultQty })} min={1} />
          <NumberInput label="Minimum quantity" value={c.minQty} onChange={(minQty) => set({ minQty })} min={1} />
          <NumberInput label="Maximum quantity" value={c.maxQty} onChange={(maxQty) => set({ maxQty })} min={1} />
          <TextInput label="Brand label" value={c.brandLabel || ''} onChange={(brandLabel) => set({ brandLabel })} />
          <TextInput
            label="Brand placeholder"
            value={c.brandPlaceholder || ''}
            onChange={(brandPlaceholder) => set({ brandPlaceholder })}
          />
          <TextInput
            label="Solar + BESS checkbox label (empty hides it)"
            value={c.solarLabel || ''}
            onChange={(solarLabel) => set({ solarLabel })}
          />
          <NumberInput
            label="Power factor (kVA = kW ÷ PF)"
            value={c.powerFactor}
            onChange={(powerFactor) => set({ powerFactor })}
            min={0.1}
            max={1}
            step={0.01}
          />
        </div>
      </Group>
      <Group title="Result panel">
        <div className="admin-form-grid">
          <TextInput label="Eyebrow" value={c.resultEyebrow || ''} onChange={(resultEyebrow) => set({ resultEyebrow })} />
          <TextInput label="Load label" value={c.loadLabel || ''} onChange={(loadLabel) => set({ loadLabel })} />
          <TextInput label="Supply label" value={c.supplyLabel || ''} onChange={(supplyLabel) => set({ supplyLabel })} />
          <TextInput label="Button label (empty hides it)" value={c.buttonLabel || ''} onChange={(buttonLabel) => set({ buttonLabel })} />
        </div>
        <TextArea label="Note" value={c.resultNote || ''} onChange={(resultNote) => set({ resultNote })} rows={2} />
        <TextArea
          label="Extra note when Solar + BESS is ticked"
          value={c.solarNote || ''}
          onChange={(solarNote) => set({ solarNote })}
          rows={2}
        />
      </Group>
      <Group title="WhatsApp message" description="The plan is sent as a WhatsApp message to this number">
        <div className="admin-form-grid">
          <TextInput
            label="WhatsApp number (with country code)"
            value={c.whatsappNumber || ''}
            onChange={(whatsappNumber) => set({ whatsappNumber })}
            placeholder="919590137666"
          />
          <TextInput label="Message title" value={c.messageTitle || ''} onChange={(messageTitle) => set({ messageTitle })} />
          <TextInput
            label="Brand text when left blank"
            value={c.brandFallback || ''}
            onChange={(brandFallback) => set({ brandFallback })}
          />
        </div>
      </Group>
      <Group title="Design deliverables" open>
        <TitleBodyList<EvDeliverable>
          items={c.deliverables}
          onChange={(deliverables) => set({ deliverables })}
          create={defaultEvDeliverable}
          addLabel="Add deliverable"
          fallback="Deliverable"
        />
        <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
          <GridFields
            columns={c.deliverableColumns}
            onColumns={(deliverableColumns) => set({ deliverableColumns })}
            columnsPlaceholder="3"
          />
        </div>
      </Group>
      <SurfaceGroup title="Form card surface" value={c.formStyle} onChange={(formStyle) => set({ formStyle })} />
      <SurfaceGroup title="Result panel surface" value={c.resultStyle} onChange={(resultStyle) => set({ resultStyle })} />
      <SurfaceGroup
        title="Deliverable card surface"
        value={c.deliverableStyle}
        onChange={(deliverableStyle) => set({ deliverableStyle })}
      />
      <StylesGroup title="Planner typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={PLANNER_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 7. ev_energy                                                        */
/* ------------------------------------------------------------------ */

const ENERGY_STYLE_KEYS: ReadonlyArray<readonly [EvEnergyStyleKey, string]> = [
  ['pillarTitle', 'Pillar titles'],
  ['pillarBody', 'Pillar text'],
  ['caption', 'Simulation caption'],
  ['statLabel', 'Simulation stat labels'],
  ['statValue', 'Simulation stat values'],
  ['note', 'Simulation footnote'],
];

const NODE_INFO: ReadonlyArray<readonly [EvEnergyNodeKey, string]> = [
  ['solar', 'Solar PV node'],
  ['bess', 'Battery node'],
  ['grid', 'Grid node'],
  ['ems', 'Smart EMS node'],
  ['chg', 'EV charger node'],
  ['car', 'Vehicles'],
];

function SimGroup({ value, onChange }: { value?: EvEnergySim; onChange: (v: EvEnergySim) => void }) {
  const s: EvEnergySim = value || {};
  const set = (p: Partial<EvEnergySim>) => onChange({ ...s, ...p });
  const nums: ReadonlyArray<readonly [keyof EvEnergySim, string, number?]> = [
    ['solarKwp', 'Solar array (kWp)'],
    ['bessKw', 'Battery power (kW)'],
    ['gridKw', 'Grid import limit (kW)'],
    ['chargerKw', 'Power per vehicle (kW)'],
    ['defaultVehicles', 'Vehicles plugged in on load'],
    ['maxVehicles', 'Maximum vehicles (1–8)'],
    ['defaultTime', 'Start hour (6–22)', 0.25],
    ['cloudFactor', 'Cloudy solar factor (0–1)', 0.05],
    ['co2Factor', 'kg CO₂ per kWh avoided', 0.01],
  ];
  const tariff: ReadonlyArray<readonly [keyof EvEnergySim, string, number?]> = [
    ['offPeakUntil', 'Off-peak ends (hour)', 0.5],
    ['standardUntil', 'Standard ends (hour)', 0.5],
    ['offPeakPrice', 'Off-peak price', 0.1],
    ['standardPrice', 'Standard price', 0.1],
    ['peakPrice', 'Peak price', 0.1],
  ];
  const labels: ReadonlyArray<readonly [keyof EvEnergySim, string]> = [
    ['liveLabel', 'Header label'],
    ['solarLabel', 'Solar node'],
    ['bessLabel', 'Battery node'],
    ['gridLabel', 'Grid node'],
    ['emsLabel', 'EMS node'],
    ['emsSub', 'EMS sub-label'],
    ['chargerLabel', 'Charger node'],
    ['vehicleSingular', 'Vehicle (singular)'],
    ['vehiclePlural', 'Vehicles (plural)'],
    ['idleLabel', 'Battery idle text'],
    ['offPeakLabel', 'Off-peak tariff label'],
    ['standardLabel', 'Standard tariff label'],
    ['peakLabel', 'Peak tariff label'],
    ['currency', 'Currency symbol'],
    ['loadStatLabel', 'Stat · charging load'],
    ['costStatLabel', 'Stat · energy cost'],
    ['co2StatLabel', 'Stat · CO₂ avoided'],
    ['timeLabel', 'Control · time of day'],
    ['weatherLabel', 'Control · weather'],
    ['sunnyLabel', 'Control · sunny'],
    ['cloudyLabel', 'Control · cloudy'],
    ['vehiclesLabel', 'Control · vehicles'],
    ['playLabel', 'Play button'],
    ['pauseLabel', 'Pause button'],
  ];
  return (
    <Group title="Energy flow simulation" description="Interactive dispatch widget: sizing, tariffs, labels and node info">
      <ShowToggle hidden={s.hidden} onChange={(hidden) => set({ hidden })} label="Show the simulation" />
      <Field label="Autoplay">
        <Toggle
          label="Play a day cycle when scrolled into view"
          checked={s.autoplayOnView !== false}
          onChange={(autoplayOnView) => set({ autoplayOnView })}
        />
      </Field>
      <Group title="Site sizing">
        <div className="admin-form-grid">
          {nums.map(([k, label, step]) => (
            <NumberInput
              key={k}
              label={label}
              value={s[k] as number | undefined}
              onChange={(v) => set({ [k]: v } as Partial<EvEnergySim>)}
              min={0}
              step={step ?? 1}
            />
          ))}
        </div>
      </Group>
      <Group title="Time-of-use tariff">
        <div className="admin-form-grid">
          {tariff.map(([k, label, step]) => (
            <NumberInput
              key={k}
              label={label}
              value={s[k] as number | undefined}
              onChange={(v) => set({ [k]: v } as Partial<EvEnergySim>)}
              min={0}
              step={step ?? 1}
            />
          ))}
        </div>
      </Group>
      <Group title="Labels">
        <div className="admin-form-grid">
          {labels.map(([k, label]) => (
            <TextInput
              key={k}
              label={label}
              value={(s[k] as string | undefined) || ''}
              onChange={(v) => set({ [k]: v } as Partial<EvEnergySim>)}
            />
          ))}
        </div>
        <TextArea label="Widget aria-label" value={s.ariaLabel || ''} onChange={(ariaLabel) => set({ ariaLabel })} rows={2} />
      </Group>
      <Group title="Node hover / tap captions">
        {NODE_INFO.map(([k, label]) => (
          <TextArea
            key={k}
            label={label}
            value={s.info?.[k] || ''}
            onChange={(v) => set({ info: { ...(s.info || {}), [k]: v } })}
            rows={2}
          />
        ))}
      </Group>
      <TextArea label="Footnote" value={s.note || ''} onChange={(note) => set({ note })} rows={2} />
      <SurfaceGroup title="Simulation card surface" value={s.surface} onChange={(surface) => set({ surface })} />
    </Group>
  );
}

function EvEnergyEditor({ content: c, onChange }: EditorProps<EvEnergyContent>) {
  const set = (p: Partial<EvEnergyContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Expertise pillars" open>
        <TitleBodyList<EvPillar>
          items={c.pillars}
          onChange={(pillars) => set({ pillars })}
          create={() => ({ title: 'Pillar', body: 'Short description' })}
          addLabel="Add pillar"
          fallback="Pillar"
        />
      </Group>
      <SurfaceGroup title="Pillar card surface" value={c.pillarStyle} onChange={(pillarStyle) => set({ pillarStyle })} />
      <SimGroup value={c.sim} onChange={(sim) => set({ sim })} />
      <StylesGroup title="Energy typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={ENERGY_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8. ev_where                                                         */
/* ------------------------------------------------------------------ */

const WHERE_STYLE_KEYS: ReadonlyArray<readonly [EvWhereStyleKey, string]> = [['title', 'Site titles']];

function EvWhereEditor({ content: c, onChange }: EditorProps<EvWhereContent>) {
  const set = (p: Partial<EvWhereContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Marquee behavior">
        <div className="admin-form-grid">
          <NumberInput
            label="Seconds per loop"
            value={c.speedSec}
            onChange={(speedSec) => set({ speedSec })}
            min={5}
            step={5}
            placeholder="60"
          />
          <SelectInput
            label="Direction"
            value={c.direction || 'right'}
            onChange={(direction) => set({ direction: direction === 'left' ? 'left' : 'right' })}
            options={[
              { value: 'right', label: 'Left → right' },
              { value: 'left', label: 'Right → left' },
            ]}
          />
          <Field label="Pause">
            <Toggle label="Pause on hover / focus" checked={c.pauseOnHover !== false} onChange={(pauseOnHover) => set({ pauseOnHover })} />
          </Field>
          <TextInput label="Marquee aria-label" value={c.ariaLabel || ''} onChange={(ariaLabel) => set({ ariaLabel })} />
          <IconStyleFields iconBg={c.iconBg} iconColor={c.iconColor} onChange={(p) => set(p)} />
        </div>
      </Group>
      <Group title="Site types" open>
        <ListEditor<EvWhereItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add site type"
          create={defaultEvWhereItem}
          itemTitle={(it, i) => it.title || `Site ${i + 1}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <TextInput label="Title" value={it.title || ''} onChange={(title) => patch({ ...it, title })} full />
              <SvgIconField value={it.icon} onChange={(icon) => patch({ ...it, icon })} />
              <ImageField
                label="Icon image (optional, overrides SVG)"
                value={it.iconImage}
                onChange={(iconImage) => patch({ ...it, iconImage })}
              />
            </>
          )}
        />
      </Group>
      <SurfaceGroup title="Site pill surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup title="Marquee typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={WHERE_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 9. ev_amc                                                           */
/* ------------------------------------------------------------------ */

const AMC_STYLE_KEYS: ReadonlyArray<readonly [EvAmcStyleKey, string]> = [
  ['featTitle', 'Feature titles'],
  ['featBody', 'Feature text'],
];

function EvAmcEditor({ content: c, onChange }: EditorProps<EvAmcContent>) {
  const set = (p: Partial<EvAmcContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Photo" open>
        <ShowToggle hidden={c.imageHidden} onChange={(imageHidden) => set({ imageHidden })} label="Show the photo" />
        <ImageField label="Photo" value={c.image} onChange={(image) => set({ image })} />
        <VideoField label="Video (optional, overrides photo)" value={c.video} onChange={(video) => set({ video })} />
        <div className="admin-form-grid">
          <TextInput label="Alt text" value={c.imageAlt || ''} onChange={(imageAlt) => set({ imageAlt })} />
          <TextInput
            label="Corner radius"
            value={c.imageRadius || ''}
            onChange={(imageRadius) => set({ imageRadius })}
            placeholder="0 40px 0 40px"
          />
          <SelectInput
            label="Photo side (desktop)"
            value={c.imageSide || 'left'}
            onChange={(imageSide) => set({ imageSide: imageSide === 'right' ? 'right' : 'left' })}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'right', label: 'Right' },
            ]}
          />
        </div>
      </Group>
      <Group title="Features" open>
        <ListEditor<EvAmcFeature>
          label=""
          items={c.features || []}
          onChange={(features) => set({ features })}
          addLabel="Add feature"
          create={defaultEvAmcFeature}
          itemTitle={(f, i) => f.title || `Feature ${i + 1}`}
          renderItem={(f, patch) => (
            <>
              <ShowToggle hidden={f.hidden} onChange={(hidden) => patch({ ...f, hidden })} />
              <TextInput label="Title" value={f.title || ''} onChange={(title) => patch({ ...f, title })} full />
              <TextArea label="Text" value={f.body || ''} onChange={(body) => patch({ ...f, body })} rows={2} />
              <SvgIconField value={f.icon} onChange={(icon) => patch({ ...f, icon })} />
              <ImageField
                label="Icon image (optional, overrides SVG)"
                value={f.iconImage}
                onChange={(iconImage) => patch({ ...f, iconImage })}
              />
            </>
          )}
        />
        <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
          <IconStyleFields iconBg={c.iconBg} iconColor={c.iconColor} onChange={(p) => set(p)} />
        </div>
      </Group>
      <SurfaceGroup title="Feature row surface" value={c.featureStyle} onChange={(featureStyle) => set({ featureStyle })} />
      <Group title="Button under the features">
        <CtaFields value={c.cta} onChange={(cta) => set({ cta })} />
      </Group>
      <StylesGroup title="AMC typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={AMC_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 10. ev_process                                                      */
/* ------------------------------------------------------------------ */

const PROCESS_STYLE_KEYS: ReadonlyArray<readonly [EvProcessStyleKey, string]> = [
  ['stepNum', 'Step numbers'],
  ['title', 'Step titles'],
  ['body', 'Step text'],
];

function EvProcessEditor({ content: c, onChange }: EditorProps<EvProcessContent>) {
  const set = (p: Partial<EvProcessContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Steps" open>
        <ListEditor<EvProcessStep>
          label=""
          items={c.steps || []}
          onChange={(steps) => set({ steps })}
          addLabel="Add step"
          create={defaultEvProcessStep}
          itemTitle={(s, i) => s.title?.text || `Step ${i + 1}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <TextElementEditor label="Title" value={s.title} onChange={(title) => patch({ ...s, title: title as TextEl })} />
              <TextElementEditor label="Text" multiline value={s.body} onChange={(body) => patch({ ...s, body: body as TextEl })} />
            </>
          )}
        />
      </Group>
      <Group title="Layout">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="5"
          />
          <Field label="Numbers">
            <Toggle label="Show 01, 02… numbers" checked={c.showNumbers !== false} onChange={(showNumbers) => set({ showNumbers })} />
          </Field>
        </div>
      </Group>
      <SurfaceGroup title="Step card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <StylesGroup title="Process typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={PROCESS_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 11. ev_cta                                                          */
/* ------------------------------------------------------------------ */

const CTA_STYLE_KEYS: ReadonlyArray<readonly [EvCtaStyleKey, string]> = [
  ['title', 'Heading'],
  ['body', 'Body text'],
  ['emailNote', 'Email line'],
  ['emailLink', 'Email link'],
];

function EvCtaEditor({ content: c, onChange }: EditorProps<EvCtaContent>) {
  const set = (p: Partial<EvCtaContent>) => onChange({ ...c, ...p });
  const wa: EvWhatsapp = c.whatsapp || {};
  const setWa = (p: Partial<EvWhatsapp>) => set({ whatsapp: { ...wa, ...p } });
  const em: EvEmailLink = c.email || {};
  const setEm = (p: Partial<EvEmailLink>) => set({ email: { ...em, ...p } });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Heading & copy" open>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Heading (wrap accent words in <em>…</em>)"
          multiline
          headingTag
          siteRole="section"
          value={c.title}
          onChange={(title) => set({ title: title as TextEl })}
        />
        <TextElementEditor label="Body" multiline value={c.body} onChange={(body) => set({ body: body as TextEl })} />
      </Group>
      <Group title="WhatsApp button" open>
        <ShowToggle hidden={wa.hidden} onChange={(hidden) => setWa({ hidden })} label="Show WhatsApp button" />
        <div className="admin-form-grid">
          <TextInput label="Button label" value={wa.label || ''} onChange={(label) => setWa({ label })} />
          <TextInput
            label="WhatsApp number (with country code)"
            value={wa.number || ''}
            onChange={(number) => setWa({ number })}
            placeholder="919590137666"
          />
        </div>
        <TextArea label="Pre-filled message" value={wa.message || ''} onChange={(message) => setWa({ message })} rows={3} />
        <StyleEditor title="Button style" value={wa.style} onChange={(style) => setWa({ style })} allowHide={false} />
      </Group>
      <Group title="Email line" open>
        <ShowToggle hidden={em.hidden} onChange={(hidden) => setEm({ hidden })} label="Show email line" />
        <div className="admin-form-grid">
          <TextInput label="Text before link" value={em.before || ''} onChange={(before) => setEm({ before })} />
          <TextInput label="Link label" value={em.label || ''} onChange={(label) => setEm({ label })} />
          <TextInput label="Email address" value={em.address || ''} onChange={(address) => setEm({ address })} />
          <TextInput label="Subject" value={em.subject || ''} onChange={(subject) => setEm({ subject })} />
        </div>
      </Group>
      <Group title="Extra buttons" description="Optional buttons under the WhatsApp button">
        <CtaListEditor value={(c.buttons || []) as CtaButton[]} onChange={(buttons) => set({ buttons })} />
      </Group>
      <StylesGroup title="CTA typography & styling" styles={c.styles} onChange={(styles) => set({ styles })} keys={CTA_STYLE_KEYS} />
    </>
  );
}

/* ------------------------------------------------------------------ */

export default createSectionFamilyEditor<EvSectionType>({
  withDefaults: withEvDefaults,
  editors: {
    ev_hero: EvHeroEditor,
    ev_stats: EvStatsEditor,
    ev_vehicles: EvVehiclesEditor,
    ev_types: EvTypesEditor,
    ev_station: EvStationEditor,
    ev_planner: EvPlannerEditor,
    ev_energy: EvEnergyEditor,
    ev_where: EvWhereEditor,
    ev_amc: EvAmcEditor,
    ev_process: EvProcessEditor,
    ev_cta: EvCtaEditor,
  },
});
