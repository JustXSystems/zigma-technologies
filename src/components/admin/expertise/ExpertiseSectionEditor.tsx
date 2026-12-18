'use client';

import HeroHeightPicker from '@/components/admin/HeroHeightPicker';
import MediaPicker from '@/components/admin/MediaPicker';
import {
  BgMediaGroup,
  CardStyleFields,
  ColorInput,
  createSectionFamilyEditor,
  Field,
  Group,
  ListEditor,
  NumberInput,
  SectionBoxGroup,
  SelectInput,
  StyleEditor,
  TextArea,
  TextElementEditor,
  TextInput,
  Toggle,
  type EditorProps,
} from '@/components/admin/section-kit';
import { svgMarkup, type ElementStyle, type SectionBox, type TextEl } from '@/lib/about-sections';
import type { LegacyBgMedia } from '@/lib/legacy-sections';
import {
  EXPERTISE_ICON_PRESETS,
  defaultExpertiseCapabilityCard,
  defaultExpertiseConsultCard,
  defaultExpertiseConsultStep,
  defaultExpertiseHeroSlide,
  defaultExpertiseLevels,
  defaultExpertiseProblemItem,
  defaultExpertiseProcessStep,
  defaultExpertiseStage,
  defaultExpertiseStatItem,
  withExpertiseDefaults,
  type ExpertiseBox,
  type ExpertiseCapabilitiesContent,
  type ExpertiseCapabilitiesStyleKey,
  type ExpertiseCapabilityCard,
  type ExpertiseConsultBand,
  type ExpertiseConsultCard,
  type ExpertiseConsultationContent,
  type ExpertiseConsultationStyleKey,
  type ExpertiseConsultStep,
  type ExpertiseCta,
  type ExpertiseCtaContent,
  type ExpertiseCtaStyleKey,
  type ExpertiseEyebrow,
  type ExpertiseEyebrowTone,
  type ExpertiseFoundationContent,
  type ExpertiseFoundationStyleKey,
  type ExpertiseHead,
  type ExpertiseHeroContent,
  type ExpertiseHeroFact,
  type ExpertiseHeroNote,
  type ExpertiseHeroSeo,
  type ExpertiseHeroSlide,
  type ExpertiseHeroStyleKey,
  type ExpertiseLabel,
  type ExpertiseLevel,
  type ExpertiseOrbit,
  type ExpertiseOrbitChip,
  type ExpertiseOrbitChipPosition,
  type ExpertiseOrbitNode,
  type ExpertisePairLink,
  type ExpertiseProblemItem,
  type ExpertiseProblemsContent,
  type ExpertiseProblemsFooter,
  type ExpertiseProblemsStyleKey,
  type ExpertiseProcessContent,
  type ExpertiseProcessStep,
  type ExpertiseProcessStyleKey,
  type ExpertiseSectionType,
  type ExpertiseStage,
  type ExpertiseStatItem,
  type ExpertiseStatsContent,
  type ExpertiseStatsStyleKey,
  type ExpertiseSurfaceStyle,
  type ExpertiseSystemType,
} from '@/lib/expertise-sections';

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
          {EXPERTISE_ICON_PRESETS.map((p) => (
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

function BoxGroup({ value, onChange }: { value?: ExpertiseBox; onChange: (v: ExpertiseBox) => void }) {
  const b: ExpertiseBox = value || {};
  const set = (p: Partial<ExpertiseBox>) => onChange({ ...b, ...p });
  return (
    <>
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
            label="Secondary accent (--accent cyan-blue)"
            value={b.accentSecondary || ''}
            onChange={(accentSecondary) => set({ accentSecondary })}
          />
          <ColorInput
            label="Highlight accent (--cyan, ghost buttons)"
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
  value?: ExpertiseSurfaceStyle;
  onChange: (v: ExpertiseSurfaceStyle) => void;
}) {
  const s: ExpertiseSurfaceStyle = value || {};
  const set = (p: Partial<ExpertiseSurfaceStyle>) => onChange({ ...s, ...p });
  return (
    <Group title={title} description={description}>
      <CardStyleFields
        value={s}
        onChange={(next) => onChange({ ...s, ...next })}
        placeholders={{
          background: '#ffffff',
          border: '1px solid #E3E8EF',
          radius: '18px',
          padding: '1.5rem',
          shadow: '0 22px 44px -26px rgba(10,22,40,0.35)',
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
          placeholder="e.g. linear-gradient(160deg, #16294D, #0A1628)"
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

const TONE_OPTIONS: Array<{ value: ExpertiseEyebrowTone; label: string }> = [
  { value: 'cyan', label: 'Cyan (design default)' },
  { value: 'orange', label: 'Orange' },
  { value: 'blue', label: 'Blue' },
  { value: 'navy', label: 'Navy / light on dark' },
];

function EyebrowFields({
  value,
  onChange,
  label = 'Eyebrow',
}: {
  value?: ExpertiseEyebrow;
  onChange: (v: ExpertiseEyebrow) => void;
  label?: string;
}) {
  const e: ExpertiseEyebrow = value || { text: '' };
  return (
    <>
      <SelectInput
        label={`${label} color tone`}
        value={e.tone || 'cyan'}
        onChange={(tone) => onChange({ ...e, tone: tone as ExpertiseEyebrowTone })}
        options={TONE_OPTIONS}
      />
      <TextElementEditor label={label} value={e} onChange={(next) => onChange({ ...e, ...(next as TextEl) })} />
    </>
  );
}

function HeadGroup({ value, onChange }: { value?: ExpertiseHead; onChange: (v: ExpertiseHead) => void }) {
  const h = value || {};
  const set = (p: Partial<ExpertiseHead>) => onChange({ ...h, ...p });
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

const VARIANT_OPTIONS = [
  { value: 'primary' as const, label: 'Primary (orange filled)' },
  { value: 'ghost' as const, label: 'Ghost (cyan outline)' },
  { value: 'line' as const, label: 'Line (navy outline / white on dark)' },
];

function CtaFields({ value, onChange }: { value?: ExpertiseCta; onChange: (v: ExpertiseCta) => void }) {
  const c = value || {};
  const set = (p: Partial<ExpertiseCta>) => onChange({ ...c, ...p });
  return (
    <>
      <ShowToggle hidden={c.hidden} onChange={(hidden) => set({ hidden })} label="Show this button" />
      <div className="admin-form-grid">
        <TextInput label="Button label" value={c.label || ''} onChange={(label) => set({ label })} />
        <TextInput
          label="Link (href)"
          value={c.href || ''}
          onChange={(href) => set({ href })}
          placeholder="/?consult=1&consult_subject=… · #section · tel:+91…"
        />
        <SelectInput
          label="Button variant"
          value={c.variant || 'primary'}
          onChange={(variant) => set({ variant })}
          options={VARIANT_OPTIONS}
        />
        <Field label="Target">
          <Toggle label="Open in a new tab" checked={!!c.newTab} onChange={(newTab) => set({ newTab })} />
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

function CtaListEditor({
  label = '',
  value,
  onChange,
}: {
  label?: string;
  value?: ExpertiseCta[];
  onChange: (v: ExpertiseCta[]) => void;
}) {
  return (
    <ListEditor<ExpertiseCta>
      label={label}
      items={value || []}
      onChange={onChange}
      addLabel="Add button"
      create={() => ({ label: 'New button', href: '#contact', variant: 'ghost' })}
      itemTitle={(b) => `${b.label || 'Button'}${b.hidden ? ' (hidden)' : ''}`}
      renderItem={(b, patch) => <CtaFields value={b} onChange={patch} />}
    />
  );
}

function LabelListEditor({
  label,
  value,
  onChange,
  addLabel = 'Add item',
}: {
  label: string;
  value?: ExpertiseLabel[];
  onChange: (v: ExpertiseLabel[]) => void;
  addLabel?: string;
}) {
  return (
    <ListEditor<ExpertiseLabel>
      label={label}
      items={value || []}
      onChange={onChange}
      addLabel={addLabel}
      create={() => ({ label: 'New item' })}
      itemTitle={(it) => `${it.label || 'Item'}${it.hidden ? ' (hidden)' : ''}`}
      renderItem={(it, patch) => (
        <div className="admin-form-grid">
          <TextInput label="Text" value={it.label || ''} onChange={(next) => patch({ ...it, label: next })} />
          <Field label="Visibility">
            <Toggle label="Show" checked={!it.hidden} onChange={(v) => patch({ ...it, hidden: !v })} />
          </Field>
        </div>
      )}
    />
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
      <TextInput
        label="Icon box background"
        value={iconBg || ''}
        onChange={(v) => onChange({ iconBg: v })}
        placeholder="linear-gradient(145deg, #0A1628, #16294D)"
      />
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
/* 1. expertise_hero                                                   */
/* ------------------------------------------------------------------ */

const HERO_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseHeroStyleKey, string]> = [
  ['tag', 'Slide eyebrow / tag'],
  ['title', 'Slide headline'],
  ['lead', 'Slide tagline (accent bar)'],
  ['sub', 'Slide paragraph'],
  ['primaryBtn', 'Primary buttons'],
  ['ghostBtn', 'Ghost / line buttons'],
  ['chip', 'Slide chips'],
  ['note', 'Call note line'],
  ['count', 'Slide counter (01 / 03)'],
  ['orbitChipValue', 'Floating chip numbers'],
  ['orbitChipLabel', 'Floating chip labels'],
  ['factValue', 'Fact numbers'],
  ['factSuffix', 'Fact suffix (+)'],
  ['factLabel', 'Fact labels'],
];

const ORBIT_POSITION_LABELS = ['Top node', 'Right node', 'Bottom node', 'Left node'];

const CHIP_POSITION_OPTIONS: Array<{ value: ExpertiseOrbitChipPosition; label: string }> = [
  { value: 'top-right', label: 'Top right' },
  { value: 'top-left', label: 'Top left' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' },
];

function OrbitGroup({ value, onChange }: { value?: ExpertiseOrbit; onChange: (v: ExpertiseOrbit) => void }) {
  const o: ExpertiseOrbit = value || {};
  const set = (p: Partial<ExpertiseOrbit>) => onChange({ ...o, ...p });
  const nodes = o.nodes || [];
  const setNode = (i: number, p: Partial<ExpertiseOrbitNode>) => {
    const next = [0, 1, 2, 3].map((k) => nodes[k] || {});
    next[i] = { ...next[i], ...p };
    set({ nodes: next });
  };
  return (
    <Group
      title="Orbit diagram (right column)"
      description="Power-ring diagram, node labels and colors, floating chips — or replace with your own SVG / image"
    >
      <ShowToggle hidden={o.hidden} onChange={(hidden) => set({ hidden })} label="Show the diagram column" />
      <div className="admin-form-grid">
        <TextInput label="Core title" value={o.coreTitle || ''} onChange={(coreTitle) => set({ coreTitle })} />
        <TextInput label="Core subtitle" value={o.coreSub || ''} onChange={(coreSub) => set({ coreSub })} />
        <Field label="Animation">
          <Toggle label="Spin, pulse & flow animations" checked={o.animate !== false} onChange={(animate) => set({ animate })} />
        </Field>
        <TextInput
          label="Max width"
          value={o.maxWidth || ''}
          onChange={(maxWidth) => set({ maxWidth })}
          placeholder="600px"
        />
      </div>
      <TextArea
        label="Diagram aria-label (accessibility description)"
        value={o.ariaLabel || ''}
        onChange={(ariaLabel) => set({ ariaLabel })}
        rows={2}
      />

      <Group title="Diagram colors">
        <div className="admin-form-grid">
          <ColorInput label="Ring / glow color" value={o.ringColor || ''} onChange={(ringColor) => set({ ringColor })} />
          <ColorInput label="Core color" value={o.coreColor || ''} onChange={(coreColor) => set({ coreColor })} />
          <ColorInput label="Orbiting dot A" value={o.dotColorA || ''} onChange={(dotColorA) => set({ dotColorA })} />
          <ColorInput label="Orbiting dot B" value={o.dotColorB || ''} onChange={(dotColorB) => set({ dotColorB })} />
          <ColorInput label="Node fill" value={o.nodeFill || ''} onChange={(nodeFill) => set({ nodeFill })} />
          <ColorInput label="Node caption color" value={o.labelColor || ''} onChange={(labelColor) => set({ labelColor })} />
          <TextInput
            label="Highlighted node glow"
            value={o.highlightColor || ''}
            onChange={(highlightColor) => set({ highlightColor })}
            placeholder="rgba(255,138,61,.9)"
          />
        </div>
      </Group>

      <Group title="Diagram nodes" description="Four fixed positions around the ring; slides can highlight one">
        {ORBIT_POSITION_LABELS.map((pos, i) => {
          const n = nodes[i] || {};
          return (
            <Group key={pos} title={`${pos}${n.label ? ` · ${n.label}` : ''}`}>
              <ShowToggle hidden={n.hidden} onChange={(hidden) => setNode(i, { hidden })} label="Show this node" />
              <div className="admin-form-grid">
                <TextInput label="Code (inside circle)" value={n.code || ''} onChange={(code) => setNode(i, { code })} />
                <TextInput label="Caption" value={n.label || ''} onChange={(label) => setNode(i, { label })} />
                <ColorInput label="Ring color" value={n.color || ''} onChange={(color) => setNode(i, { color })} />
              </div>
            </Group>
          );
        })}
      </Group>

      <Group title="Floating chips">
        <ListEditor<ExpertiseOrbitChip>
          label=""
          items={o.chips || []}
          onChange={(chips) => set({ chips })}
          addLabel="Add chip"
          create={() => ({ value: '100+', label: 'new stat', position: 'top-left' })}
          itemTitle={(ch) => `${ch.value || ''} ${ch.label || ''}`.trim() || 'Chip'}
          renderItem={(ch, patch) => (
            <>
              <ShowToggle hidden={ch.hidden} onChange={(hidden) => patch({ ...ch, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Value" value={ch.value || ''} onChange={(v) => patch({ ...ch, value: v })} />
                <TextInput label="Label" value={ch.label || ''} onChange={(label) => patch({ ...ch, label })} />
                <SelectInput
                  label="Position"
                  value={ch.position || 'top-right'}
                  onChange={(position) => patch({ ...ch, position })}
                  options={CHIP_POSITION_OPTIONS}
                />
              </div>
            </>
          )}
        />
        <SurfaceGroup title="Floating chip surface" value={o.chipStyle} onChange={(chipStyle) => set({ chipStyle })} />
      </Group>

      <Group title="Replace the diagram" description="Custom SVG wins over image; leave both empty for the built-in diagram">
        <TextArea
          label="Custom SVG markup (full <svg viewBox=…>…</svg>)"
          value={o.customSvg || ''}
          onChange={(customSvg) => set({ customSvg })}
          rows={5}
        />
        <ImageField label="Diagram image" value={o.image} onChange={(image) => set({ image })} />
        <TextInput label="Image alt text" value={o.imageAlt || ''} onChange={(imageAlt) => set({ imageAlt })} full />
      </Group>
    </Group>
  );
}

function SlideEditor({ slide: s, patch }: { slide: ExpertiseHeroSlide; patch: (next: ExpertiseHeroSlide) => void }) {
  const set = (p: Partial<ExpertiseHeroSlide>) => patch({ ...s, ...p });
  return (
    <>
      <ShowToggle hidden={s.hidden} onChange={(hidden) => set({ hidden })} label="Show this slide" />
      <EyebrowFields value={s.eyebrow} onChange={(eyebrow) => set({ eyebrow })} label="Eyebrow / tag" />
      <TextElementEditor
        label="Headline (wrap accent words in <em>…</em>)"
        multiline
        headingTag
        hint="First slide renders as the page H1, the others as H2 unless you pick a tag"
        value={s.title}
        onChange={(title) => set({ title: title as TextEl })}
      />
      <TextElementEditor
        label="Tagline (display font with accent bar)"
        multiline
        value={s.lead}
        onChange={(lead) => set({ lead: lead as TextEl })}
      />
      <TextElementEditor
        label="Paragraph"
        multiline
        value={s.sub}
        onChange={(sub) => set({ sub: sub as TextEl })}
      />
      <Group title="Slide buttons">
        <CtaListEditor value={s.buttons} onChange={(buttons) => set({ buttons })} />
      </Group>
      <Group title="Slide chips">
        <LabelListEditor label="" value={s.chips} onChange={(chips) => set({ chips })} addLabel="Add chip" />
      </Group>
      <Group title="Background photo & dot">
        <ImageField label="Background photo" value={s.image} onChange={(image) => set({ image })} />
        <VideoField
          label="Background video (optional, overrides photo)"
          value={s.video}
          onChange={(video) => set({ video })}
        />
        <div className="admin-form-grid">
          <TextInput label="Photo alt text" value={s.alt || ''} onChange={(alt) => set({ alt })} />
          <TextInput
            label="Slide dot aria-label"
            value={s.dotLabel || ''}
            onChange={(dotLabel) => set({ dotLabel })}
            placeholder="Slide 1: Expertise"
          />
          <SelectInput
            label="Highlight orbit node"
            value={String(s.highlightNode ?? -1)}
            onChange={(v) => set({ highlightNode: Number(v) })}
            options={[
              { value: '-1', label: 'None' },
              ...ORBIT_POSITION_LABELS.map((label, i) => ({ value: String(i), label })),
            ]}
          />
        </div>
      </Group>
    </>
  );
}

function ExpertiseHeroEditor({ content: c, onChange }: EditorProps<ExpertiseHeroContent>) {
  const set = (p: Partial<ExpertiseHeroContent>) => onChange({ ...c, ...p });
  const note: ExpertiseHeroNote = c.note || {};
  const setNote = (p: Partial<ExpertiseHeroNote>) => set({ note: { ...note, ...p } });
  const seo: ExpertiseHeroSeo = c.seo || {};
  const setSeo = (p: Partial<ExpertiseHeroSeo>) => set({ seo: { ...seo, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Layout & height" description="How tall the hero is on the public page">
        <div className="admin-form-grid">
          <HeroHeightPicker value={c.heroHeight} fallback="full-1" onChange={(heroHeight) => set({ heroHeight })} />
        </div>
      </Group>

      <Group title="Hero slides" description="Each slide has its own copy, buttons, chips and background photo" open>
        <ListEditor<ExpertiseHeroSlide>
          label=""
          items={c.slides || []}
          onChange={(slides) => set({ slides })}
          addLabel="Add slide"
          create={defaultExpertiseHeroSlide}
          itemTitle={(s, i) => `${s.eyebrow?.text || `Slide ${i + 1}`}${s.hidden ? ' (hidden)' : ''}`}
          renderItem={(s, patch) => <SlideEditor slide={s} patch={patch} />}
        />
      </Group>

      <Group title="Slideshow behavior & controls">
        <div className="admin-form-grid">
          <Field label="Autoplay">
            <Toggle label="Advance slides automatically" checked={c.autoplay !== false} onChange={(autoplay) => set({ autoplay })} />
          </Field>
          <NumberInput
            label="Slide interval (ms)"
            value={c.autoplayMs ?? 7000}
            onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? 7000 })}
            min={2500}
            step={500}
          />
          <Field label="Pause">
            <Toggle label="Pause on hover / focus" checked={c.pauseOnHover !== false} onChange={(pauseOnHover) => set({ pauseOnHover })} />
          </Field>
          <Field label="Arrows">
            <Toggle label="Show ← → arrows" checked={c.showArrows !== false} onChange={(showArrows) => set({ showArrows })} />
          </Field>
          <Field label="Progress dots">
            <Toggle label="Show progress dots" checked={c.showDots !== false} onChange={(showDots) => set({ showDots })} />
          </Field>
          <Field label="Counter">
            <Toggle label="Show 01 / 03 counter" checked={c.showCount !== false} onChange={(showCount) => set({ showCount })} />
          </Field>
          <TextInput
            label="Slideshow aria-label"
            value={c.slidesAriaLabel || ''}
            onChange={(slidesAriaLabel) => set({ slidesAriaLabel })}
          />
          <TextInput label="Previous arrow label" value={c.prevLabel || ''} onChange={(prevLabel) => set({ prevLabel })} />
          <TextInput label="Next arrow label" value={c.nextLabel || ''} onChange={(nextLabel) => set({ nextLabel })} />
        </div>
      </Group>

      <Group title="Background photo treatment">
        <div className="admin-form-grid">
          <NumberInput
            label="Photo opacity (0–1)"
            value={c.photoOpacity}
            onChange={(photoOpacity) => set({ photoOpacity })}
            min={0}
            max={1}
            step={0.02}
            placeholder="0.62"
          />
        </div>
        <TextArea
          label="Overlay gradient over photos (empty = design default)"
          value={c.photoOverlay || ''}
          onChange={(photoOverlay) => set({ photoOverlay })}
          rows={2}
          placeholder="linear-gradient(90deg, rgba(6,14,33,.9) 0%, rgba(6,14,33,.68) 42%, rgba(6,14,33,.18) 100%)"
        />
      </Group>

      <Group title="Call note under the slides" description="“Call +91… · Mon–Sat, 9:30–18:30 IST”">
        <ShowToggle hidden={note.hidden} onChange={(hidden) => setNote({ hidden })} label="Show call note" />
        <div className="admin-form-grid">
          <TextInput label="Text before phone" value={note.before || ''} onChange={(before) => setNote({ before })} />
          <TextInput label="Phone label" value={note.phoneLabel || ''} onChange={(phoneLabel) => setNote({ phoneLabel })} />
          <TextInput
            label="Phone link"
            value={note.phoneHref || ''}
            onChange={(phoneHref) => setNote({ phoneHref })}
            placeholder="tel:+91…"
          />
          <TextInput label="Text after phone" value={note.after || ''} onChange={(after) => setNote({ after })} />
        </div>
      </Group>

      <OrbitGroup value={c.orbit} onChange={(orbit) => set({ orbit })} />

      <Group
        title="Facts strip (legacy)"
        description="Off by default — use the Expertise · Stats bar section after the hero for the public layout"
      >
        <ShowToggle hidden={c.showFacts !== true} onChange={(hidden) => set({ showFacts: !hidden })} label="Show embedded facts strip" />
        <ListEditor<ExpertiseHeroFact>
          label=""
          items={c.facts || []}
          onChange={(facts) => set({ facts })}
          addLabel="Add fact"
          create={() => ({ value: '100', suffix: '+', label: 'New fact' })}
          itemTitle={(f) => `${f.value || ''}${f.suffix || ''} — ${f.label || ''}`}
          renderItem={(f, patch) => (
            <>
              <ShowToggle hidden={f.hidden} onChange={(hidden) => patch({ ...f, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Value" value={f.value || ''} onChange={(value) => patch({ ...f, value })} />
                <TextInput label="Suffix (accent)" value={f.suffix || ''} onChange={(suffix) => patch({ ...f, suffix })} />
                <TextInput label="Label" value={f.label || ''} onChange={(label) => patch({ ...f, label })} />
              </div>
            </>
          )}
        />
        <SurfaceGroup title="Facts strip surface" value={c.factsStyle} onChange={(factsStyle) => set({ factsStyle })} />
      </Group>

      <Group title="SEO · Service structured data">
        <Field label="JSON-LD">
          <Toggle
            label="Emit Service JSON-LD"
            checked={!!seo.emitServiceJsonLd}
            onChange={(emitServiceJsonLd) => setSeo({ emitServiceJsonLd })}
          />
        </Field>
        <div className="admin-form-grid">
          <TextInput label="Service name" value={seo.serviceName || ''} onChange={(serviceName) => setSeo({ serviceName })} />
          <TextInput label="Service type" value={seo.serviceType || ''} onChange={(serviceType) => setSeo({ serviceType })} />
          <TextInput label="Area served" value={seo.areaServed || ''} onChange={(areaServed) => setSeo({ areaServed })} />
        </div>
        <TextArea
          label="Service description"
          value={seo.serviceDescription || ''}
          onChange={(serviceDescription) => setSeo({ serviceDescription })}
          rows={2}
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
/* 2. expertise_stats                                                  */
/* ------------------------------------------------------------------ */

const STATS_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseStatsStyleKey, string]> = [
  ['value', 'Number'],
  ['suffix', 'Suffix'],
  ['label', 'Label'],
];

function ExpertiseStatsEditor({ content: c, onChange }: EditorProps<ExpertiseStatsContent>) {
  const set = (p: Partial<ExpertiseStatsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Statistics" open>
        <ListEditor<ExpertiseStatItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add statistic"
          create={defaultExpertiseStatItem}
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
/* 3. expertise_problems                                               */
/* ------------------------------------------------------------------ */

const PROBLEMS_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseProblemsStyleKey, string]> = [
  ['question', 'Question (summary)'],
  ['label', '“Possible causes / Note down” labels'],
  ['text', 'Answer text'],
  ['link', 'Links'],
  ['warning', 'Safety warning'],
  ['footer', 'Footer line'],
];

function ExpertiseProblemsEditor({ content: c, onChange }: EditorProps<ExpertiseProblemsContent>) {
  const set = (p: Partial<ExpertiseProblemsContent>) => onChange({ ...c, ...p });
  const footer: ExpertiseProblemsFooter = c.footer || {};
  const setFooter = (p: Partial<ExpertiseProblemsFooter>) => set({ footer: { ...footer, ...p } });
  const warning = c.warning || { text: '' };

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <Group title="WhatsApp links" description="Items without their own link open WhatsApp with “prefix + question”">
        <div className="admin-form-grid">
          <TextInput
            label="WhatsApp number (country code, digits)"
            value={c.whatsappNumber || ''}
            onChange={(whatsappNumber) => set({ whatsappNumber })}
            placeholder="919590137666"
          />
          <TextInput
            label="Message prefix"
            value={c.whatsappPrefix || ''}
            onChange={(whatsappPrefix) => set({ whatsappPrefix })}
          />
          <Field label="Target">
            <Toggle
              label="Open external links in a new tab"
              checked={c.linksNewTab !== false}
              onChange={(linksNewTab) => set({ linksNewTab })}
            />
          </Field>
          <TextInput
            label="Content max width"
            value={c.maxWidth || ''}
            onChange={(maxWidth) => set({ maxWidth })}
            placeholder="820px"
          />
        </div>
      </Group>

      <Group title="Problems" open>
        <ListEditor<ExpertiseProblemItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Add problem"
          create={defaultExpertiseProblemItem}
          itemTitle={(it, i) => it.question || `Problem ${i + 1}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <Field label="Default state">
                <Toggle label="Open by default" checked={!!it.open} onChange={(open) => patch({ ...it, open })} />
              </Field>
              <TextInput label="Problem (question)" value={it.question || ''} onChange={(question) => patch({ ...it, question })} full />
              <div className="admin-form-grid">
                <TextInput
                  label="Causes label"
                  value={it.causesLabel || ''}
                  onChange={(causesLabel) => patch({ ...it, causesLabel })}
                />
                <TextInput label="Note label" value={it.noteLabel || ''} onChange={(noteLabel) => patch({ ...it, noteLabel })} />
              </div>
              <TextArea label="Possible causes" value={it.causes || ''} onChange={(causes) => patch({ ...it, causes })} rows={2} />
              <TextArea label="What to note down" value={it.note || ''} onChange={(note) => patch({ ...it, note })} rows={2} />
              <div className="admin-form-grid">
                <TextInput label="Link label" value={it.linkLabel || ''} onChange={(linkLabel) => patch({ ...it, linkLabel })} />
                <TextInput
                  label="Link (empty = auto WhatsApp)"
                  value={it.linkHref || ''}
                  onChange={(linkHref) => patch({ ...it, linkHref })}
                  placeholder="https://wa.me/…"
                />
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Safety warning">
        <ShowToggle
          hidden={warning.hidden}
          onChange={(hidden) => set({ warning: { ...warning, hidden } })}
          label="Show safety warning"
        />
        <TextElementEditor
          label="Warning text"
          multiline
          value={warning}
          onChange={(next) => set({ warning: { ...warning, ...(next as TextEl) } })}
        />
        <SurfaceGroup title="Warning box surface" value={c.warningStyle} onChange={(warningStyle) => set({ warningStyle })} />
      </Group>

      <Group title="Footer line" description="“Read about our consultation or call +91…”">
        <ShowToggle hidden={footer.hidden} onChange={(hidden) => setFooter({ hidden })} label="Show footer line" />
        <div className="admin-form-grid">
          <TextInput label="Text before link" value={footer.before || ''} onChange={(before) => setFooter({ before })} />
          <TextInput label="Link label" value={footer.linkLabel || ''} onChange={(linkLabel) => setFooter({ linkLabel })} />
          <TextInput label="Link (href)" value={footer.linkHref || ''} onChange={(linkHref) => setFooter({ linkHref })} />
          <TextInput label="Text between" value={footer.middle || ''} onChange={(middle) => setFooter({ middle })} />
          <TextInput label="Phone label" value={footer.phoneLabel || ''} onChange={(phoneLabel) => setFooter({ phoneLabel })} />
          <TextInput label="Phone link" value={footer.phoneHref || ''} onChange={(phoneHref) => setFooter({ phoneHref })} />
          <TextInput label="Text after" value={footer.after || ''} onChange={(after) => setFooter({ after })} />
        </div>
      </Group>

      <SurfaceGroup title="Problem item surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup
        title="Problems typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={PROBLEMS_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. expertise_capabilities                                           */
/* ------------------------------------------------------------------ */

const CAPABILITIES_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseCapabilitiesStyleKey, string]> = [
  ['title', 'Card title'],
  ['body', 'Card description'],
  ['scope', 'Scope list items'],
  ['number', 'Corner numbers (01, 02…)'],
  ['button', 'Buttons under the cards'],
];

function ExpertiseCapabilitiesEditor({ content: c, onChange }: EditorProps<ExpertiseCapabilitiesContent>) {
  const set = (p: Partial<ExpertiseCapabilitiesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Capability cards" open>
        <ListEditor<ExpertiseCapabilityCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="Add capability"
          create={defaultExpertiseCapabilityCard}
          itemTitle={(card, i) => card.title?.text || `Capability ${i + 1}`}
          renderItem={(card, patch) => (
            <>
              <ShowToggle hidden={card.hidden} onChange={(hidden) => patch({ ...card, hidden })} />
              <ColorInput
                label="Accent color (hover border, scope ticks)"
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
              <LabelListEditor
                label="Scope list"
                value={card.scope}
                onChange={(scope) => patch({ ...card, scope })}
                addLabel="Add scope item"
              />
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
      <Group title="Grid layout, numbering & icons">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="4"
          />
          <Field label="Corner numbers">
            <Toggle label="Show 01, 02… on cards" checked={c.showNumbers !== false} onChange={(showNumbers) => set({ showNumbers })} />
          </Field>
          <TextInput
            label="Scope list marker"
            value={c.scopeMarker || ''}
            onChange={(scopeMarker) => set({ scopeMarker })}
            placeholder="✓"
          />
          <ColorInput
            label="Scope marker color"
            value={c.scopeMarkerColor || ''}
            onChange={(scopeMarkerColor) => set({ scopeMarkerColor })}
          />
          <IconStyleFields iconBg={c.iconBg} iconColor={c.iconColor} iconRadius={c.iconRadius} onChange={(p) => set(p)} />
        </div>
      </Group>
      <SurfaceGroup title="Capability card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <Group title="Buttons under the cards">
        <CtaListEditor value={c.buttons} onChange={(buttons) => set({ buttons })} />
      </Group>
      <StylesGroup
        title="Capability typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={CAPABILITIES_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. expertise_foundation                                             */
/* ------------------------------------------------------------------ */

const FOUNDATION_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseFoundationStyleKey, string]> = [
  ['code', 'Stage code badge'],
  ['title', 'Stage title'],
  ['sub', 'Stage subtitle'],
  ['usedIn', '“Found in…” line'],
  ['chip', 'System chips'],
  ['key', 'Key / legend'],
  ['fine', 'Footnote'],
];

const LEVEL_TITLES = ['Level 0 · not typical', 'Level 1 · in some designs', 'Level 2 · typical'];

function ExpertiseFoundationEditor({ content: c, onChange }: EditorProps<ExpertiseFoundationContent>) {
  const set = (p: Partial<ExpertiseFoundationContent>) => onChange({ ...c, ...p });
  const systems = c.systems || [];
  const defaults = defaultExpertiseLevels();
  const levels: ExpertiseLevel[] = [0, 1, 2].map((i) => ({ ...defaults[i], ...(c.levels?.[i] || {}) }));
  const setLevel = (i: number, p: Partial<ExpertiseLevel>) => {
    const next = levels.map((l, k) => (k === i ? { ...l, ...p } : l));
    set({ levels: next });
  };
  const levelOptions = [0, 1, 2].map((l) => ({ value: String(l), label: `${levels[l].symbol || ''} ${levels[l].label || LEVEL_TITLES[l]}`.trim() }));

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <Group title="System types (chip columns)" description="Shared by every stage; links appear where a stage is used" open>
        <ListEditor<ExpertiseSystemType>
          label=""
          items={systems}
          onChange={(next) => set({ systems: next })}
          addLabel="Add system type"
          create={() => ({ label: 'New system', href: '' })}
          itemTitle={(sys) => sys.label || 'System'}
          renderItem={(sys, patch) => (
            <div className="admin-form-grid">
              <TextInput label="Label" value={sys.label || ''} onChange={(label) => patch({ ...sys, label })} />
              <TextInput
                label="Link (optional)"
                value={sys.href || ''}
                onChange={(href) => patch({ ...sys, href })}
                placeholder="/products?category=…"
              />
            </div>
          )}
        />
      </Group>

      <Group title="Conversion stages" open>
        <ListEditor<ExpertiseStage>
          label=""
          items={c.stages || []}
          onChange={(stages) => set({ stages })}
          addLabel="Add stage"
          create={() => ({ ...defaultExpertiseStage(), levels: systems.map(() => 0) })}
          itemTitle={(s, i) => `${s.code ? `${s.code} · ` : ''}${s.title || `Stage ${i + 1}`}`}
          renderItem={(s, patch) => {
            const lv = s.levels || [];
            return (
              <>
                <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
                <div className="admin-form-grid">
                  <TextInput label="Code badge" value={s.code || ''} onChange={(code) => patch({ ...s, code })} />
                  <TextInput label="Title" value={s.title || ''} onChange={(title) => patch({ ...s, title })} />
                  <TextInput label="Subtitle" value={s.sub || ''} onChange={(sub) => patch({ ...s, sub })} />
                  <TextInput
                    label="“Found in…” override"
                    value={s.usedIn || ''}
                    onChange={(usedIn) => patch({ ...s, usedIn })}
                    placeholder="Empty = computed from levels"
                  />
                </div>
                <div className="admin-form-grid">
                  {systems.map((sys, k) => (
                    <SelectInput
                      key={k}
                      label={sys.label || `System ${k + 1}`}
                      value={String(lv[k] ?? 0)}
                      onChange={(v) => {
                        const next = systems.map((_, j) => lv[j] ?? 0);
                        next[k] = Number(v);
                        patch({ ...s, levels: next });
                      }}
                      options={levelOptions}
                    />
                  ))}
                </div>
              </>
            );
          }}
        />
      </Group>

      <Group title="Usage levels (chips, meter & key)" description="Labels, symbols and colors for each level">
        {levels.map((l, i) => (
          <Group key={i} title={LEVEL_TITLES[i]}>
            <div className="admin-form-grid">
              <TextInput label="Label" value={l.label || ''} onChange={(label) => setLevel(i, { label })} />
              <TextInput label="Symbol" value={l.symbol || ''} onChange={(symbol) => setLevel(i, { symbol })} />
              <ColorInput label="Key symbol color" value={l.keyColor || ''} onChange={(keyColor) => setLevel(i, { keyColor })} />
              <TextInput label="Chip background" value={l.chipBg || ''} onChange={(chipBg) => setLevel(i, { chipBg })} />
              <TextInput
                label="Chip border"
                value={l.chipBorder || ''}
                onChange={(chipBorder) => setLevel(i, { chipBorder })}
                placeholder="1px solid rgba(…)"
              />
              <ColorInput label="Chip text color" value={l.chipColor || ''} onChange={(chipColor) => setLevel(i, { chipColor })} />
              <TextInput label="Meter bar color" value={l.meterColor || ''} onChange={(meterColor) => setLevel(i, { meterColor })} />
            </div>
          </Group>
        ))}
      </Group>

      <Group title="Layout, meter, key & footnote">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="2"
          />
          <Field label="Meter">
            <Toggle label="Show usage meter bars" checked={c.showMeter !== false} onChange={(showMeter) => set({ showMeter })} />
          </Field>
          <Field label="Key">
            <Toggle label="Show key under the cards" checked={c.showKey !== false} onChange={(showKey) => set({ showKey })} />
          </Field>
          <TextInput
            label="Code badge background"
            value={c.codeBg || ''}
            onChange={(codeBg) => set({ codeBg })}
            placeholder="linear-gradient(135deg, #1B3466, #0A1628)"
          />
          <ColorInput label="Code badge text color" value={c.codeColor || ''} onChange={(codeColor) => set({ codeColor })} />
        </div>
        <TextInput
          label="“Found in” template ({n} = used, {total} = system types)"
          value={c.usedInTemplate || ''}
          onChange={(usedInTemplate) => set({ usedInTemplate })}
          full
        />
        <TextArea label="Footnote" value={c.fine || ''} onChange={(fine) => set({ fine })} rows={2} />
      </Group>

      <SurfaceGroup title="Stage card surface" value={c.stageStyle} onChange={(stageStyle) => set({ stageStyle })} />
      <StylesGroup
        title="Foundation typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={FOUNDATION_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6. expertise_process                                                */
/* ------------------------------------------------------------------ */

const PROCESS_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseProcessStyleKey, string]> = [
  ['stepNum', 'Step number circle'],
  ['title', 'Step title'],
  ['body', 'Step description'],
];

function ExpertiseProcessEditor({ content: c, onChange }: EditorProps<ExpertiseProcessContent>) {
  const set = (p: Partial<ExpertiseProcessContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Process steps" open>
        <ListEditor<ExpertiseProcessStep>
          label=""
          items={c.steps || []}
          onChange={(steps) => set({ steps })}
          addLabel="Add step"
          create={defaultExpertiseProcessStep}
          itemTitle={(s, i) => `${i + 1} · ${s.title?.text || 'Step'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <TextElementEditor label="Title" value={s.title} onChange={(title) => patch({ ...s, title: title as TextEl })} />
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
      <Group title="Grid layout & numbers" description="Steps are numbered automatically in order">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="6"
          />
          <TextInput
            label="Number circle background"
            value={c.numberBg || ''}
            onChange={(numberBg) => set({ numberBg })}
            placeholder="linear-gradient(135deg, #2AA7D6, #1F8FBF)"
          />
          <ColorInput label="Number color" value={c.numberColor || ''} onChange={(numberColor) => set({ numberColor })} />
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
/* 7. expertise_consultation                                           */
/* ------------------------------------------------------------------ */

const CONSULTATION_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseConsultationStyleKey, string]> = [
  ['title', 'Card title'],
  ['body', 'Card description'],
  ['tag', 'Card tags'],
  ['number', 'Corner numbers (01, 02…)'],
  ['bandTitle', 'Consult band heading'],
  ['bandBody', 'Consult band text'],
  ['stepTitle', 'Band step titles'],
  ['stepBody', 'Band step text'],
  ['bandNote', 'Band hours note'],
];

function BandGroup({ value, onChange }: { value?: ExpertiseConsultBand; onChange: (v: ExpertiseConsultBand) => void }) {
  const b: ExpertiseConsultBand = value || {};
  const set = (p: Partial<ExpertiseConsultBand>) => onChange({ ...b, ...p });
  return (
    <Group title="“Ask an engineer” band" description="Dark band with numbered steps and action buttons" open>
      <ShowToggle hidden={b.hidden} onChange={(hidden) => set({ hidden })} label="Show the consult band" />
      <TextInput label="Heading" value={b.title || ''} onChange={(title) => set({ title })} full />
      <TextArea label="Text" value={b.body || ''} onChange={(body) => set({ body })} rows={2} />
      <ListEditor<ExpertiseConsultStep>
        label="Steps"
        items={b.steps || []}
        onChange={(steps) => set({ steps })}
        addLabel="Add step"
        create={defaultExpertiseConsultStep}
        itemTitle={(s, i) => `${i + 1} · ${s.title || 'Step'}`}
        renderItem={(s, patch) => (
          <>
            <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
            <TextInput label="Title" value={s.title || ''} onChange={(title) => patch({ ...s, title })} full />
            <TextArea label="Text" value={s.body || ''} onChange={(body) => patch({ ...s, body })} rows={2} />
          </>
        )}
      />
      <Group title="Band buttons">
        <CtaListEditor value={b.buttons} onChange={(buttons) => set({ buttons })} />
      </Group>
      <TextInput label="Hours note" value={b.note || ''} onChange={(note) => set({ note })} full />
      <SurfaceGroup title="Band surface" value={b.surface} onChange={(surface) => set({ surface })} />
    </Group>
  );
}

function ExpertiseConsultationEditor({ content: c, onChange }: EditorProps<ExpertiseConsultationContent>) {
  const set = (p: Partial<ExpertiseConsultationContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Expertise cards" open>
        <ListEditor<ExpertiseConsultCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="Add card"
          create={defaultExpertiseConsultCard}
          itemTitle={(card, i) => card.title?.text || `Card ${i + 1}`}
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
              <LabelListEditor label="Tags" value={card.tags} onChange={(tags) => patch({ ...card, tags })} addLabel="Add tag" />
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
      <Group title="Grid layout, numbering & icons">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            columnsPlaceholder="3"
          />
          <Field label="Corner numbers">
            <Toggle label="Show 01, 02… on cards" checked={c.showNumbers !== false} onChange={(showNumbers) => set({ showNumbers })} />
          </Field>
          <IconStyleFields iconBg={c.iconBg} iconColor={c.iconColor} iconRadius={c.iconRadius} onChange={(p) => set(p)} />
        </div>
      </Group>
      <SurfaceGroup title="Expertise card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <SurfaceGroup title="Card tag surface" value={c.tagStyle} onChange={(tagStyle) => set({ tagStyle })} />
      <BandGroup value={c.band} onChange={(band) => set({ band })} />
      <StylesGroup
        title="Consultation typography & styling"
        styles={c.styles}
        onChange={(styles) => set({ styles })}
        keys={CONSULTATION_STYLE_KEYS}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8. expertise_cta                                                    */
/* ------------------------------------------------------------------ */

const CTA_STYLE_KEYS: ReadonlyArray<readonly [ExpertiseCtaStyleKey, string]> = [
  ['title', 'Heading'],
  ['body', 'Body text'],
  ['pairsHeading', '“Pairs well with” heading'],
  ['pairLink', 'Pair links'],
  ['pairTag', 'Pair tags'],
];

function ExpertiseCtaEditor({ content: c, onChange }: EditorProps<ExpertiseCtaContent>) {
  const set = (p: Partial<ExpertiseCtaContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Heading & copy" open>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Heading (wrap accent words in <em>…</em>)"
          multiline
          headingTag
          value={c.title}
          onChange={(title) => set({ title: title as TextEl })}
        />
        <TextElementEditor label="Body" multiline value={c.body} onChange={(body) => set({ body: body as TextEl })} />
        <ImageField
          label="Background image"
          value={c.bgImage}
          onChange={(bgImage) => set({ bgImage })}
          hint="Decorative image behind the CTA band"
        />
        <Field label="Grid pattern">
          <Toggle label="Show faint grid pattern" checked={c.showGrid !== false} onChange={(showGrid) => set({ showGrid })} />
        </Field>
      </Group>

      <Group title="Action buttons" open>
        <CtaListEditor value={c.buttons} onChange={(buttons) => set({ buttons })} />
      </Group>

      <Group title="Mobile sticky call / quote bar" description="Fixed bar on phones; empty links fall back to the CTA buttons">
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
            label="Call link"
            value={c.stickyCallHref || ''}
            onChange={(stickyCallHref) => set({ stickyCallHref })}
            placeholder="tel:+91…"
          />
          <TextInput
            label="Quote button label"
            value={c.stickyQuoteLabel || ''}
            onChange={(stickyQuoteLabel) => set({ stickyQuoteLabel })}
            placeholder="Get a quote"
          />
          <TextInput
            label="Quote link"
            value={c.stickyQuoteHref || ''}
            onChange={(stickyQuoteHref) => set({ stickyQuoteHref })}
            placeholder="/?consult=1&consult_subject=…"
          />
        </div>
      </Group>

      <Group title="“Pairs well with” panel" open>
        <ShowToggle hidden={c.pairsHidden} onChange={(pairsHidden) => set({ pairsHidden })} label="Show pairs panel" />
        <TextInput label="Panel heading" value={c.pairsHeading || ''} onChange={(pairsHeading) => set({ pairsHeading })} full />
        <ListEditor<ExpertisePairLink>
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

export default createSectionFamilyEditor<ExpertiseSectionType>({
  withDefaults: withExpertiseDefaults,
  editors: {
    expertise_hero: ExpertiseHeroEditor,
    expertise_stats: ExpertiseStatsEditor,
    expertise_problems: ExpertiseProblemsEditor,
    expertise_capabilities: ExpertiseCapabilitiesEditor,
    expertise_foundation: ExpertiseFoundationEditor,
    expertise_process: ExpertiseProcessEditor,
    expertise_consultation: ExpertiseConsultationEditor,
    expertise_cta: ExpertiseCtaEditor,
  },
});
