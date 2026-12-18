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
  MAINTAIN_ICON_PRESETS,
  defaultMaintainAssetItem,
  defaultMaintainFaqItem,
  defaultMaintainFieldItem,
  defaultMaintainPillar,
  defaultMaintainProcessCheck,
  defaultMaintainProcessStep,
  defaultMaintainServiceCard,
  defaultMaintainStatItem,
  defaultMaintainTicketItem,
  defaultMaintainVisitItem,
  defaultMaintainWhyItem,
  withMaintainDefaults,
  type MaintainAssetItem,
  type MaintainAssetsContent,
  type MaintainBox,
  type MaintainCta,
  type MaintainCtaContent,
  type MaintainEyebrow,
  type MaintainEyebrowTone,
  type MaintainFaqContent,
  type MaintainFaqItem,
  type MaintainFaultConfig,
  type MaintainFieldContent,
  type MaintainFieldItem,
  type MaintainHead,
  type MaintainHeroContent,
  type MaintainHeroFact,
  type MaintainHeroNote,
  type MaintainHeroPhoto,
  type MaintainPairLink,
  type MaintainPillar,
  type MaintainProcessCheck,
  type MaintainProcessContent,
  type MaintainProcessExtra,
  type MaintainProcessStep,
  type MaintainSectionType,
  type MaintainServiceCard,
  type MaintainServiceSchema,
  type MaintainServicesContent,
  type MaintainStatItem,
  type MaintainStatsContent,
  type MaintainStatsStyleKey,
  type MaintainStyles,
  type MaintainSurfaceStyle,
  type MaintainTestimonialContent,
  type MaintainTicket,
  type MaintainTicketItem,
  type MaintainVisitItem,
  type MaintainVisitsConfig,
  type MaintainWhyContent,
  type MaintainWhyItem,
} from '@/lib/maintain-sections';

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
          {MAINTAIN_ICON_PRESETS.map((p) => (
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

function BoxGroup({ value, onChange }: { value?: MaintainBox; onChange: (v: MaintainBox) => void }) {
  const b: MaintainBox = value || {};
  const set = (p: Partial<MaintainBox>) => onChange({ ...b, ...p });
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
            label="Primary accent"
            value={b.accentPrimary || ''}
            onChange={(accentPrimary) => set({ accentPrimary })}
          />
          <ColorInput
            label="Secondary accent"
            value={b.accentSecondary || ''}
            onChange={(accentSecondary) => set({ accentSecondary })}
          />
          <ColorInput
            label="Highlight accent"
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
  value?: MaintainSurfaceStyle;
  onChange: (v: MaintainSurfaceStyle) => void;
}) {
  const s: MaintainSurfaceStyle = value || {};
  const set = (p: Partial<MaintainSurfaceStyle>) => onChange({ ...s, ...p });
  return (
    <Group title={title} description={description}>
      <CardStyleFields
        value={s}
        onChange={(next) => onChange({ ...s, ...next })}
        placeholders={{
          background: '#FFFFFF',
          border: '1px solid rgba(10,22,40,0.12)',
          radius: '16px',
          padding: '1.5rem',
          shadow: '0 20px 50px rgba(0,0,0,0.12)',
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
  value?: MaintainEyebrow;
  onChange: (v: MaintainEyebrow) => void;
}) {
  const e: MaintainEyebrow = value || { text: '' };
  return (
    <>
      <SelectInput
        label="Eyebrow color tone"
        value={e.tone || 'orange'}
        onChange={(tone) => onChange({ ...e, tone: tone as MaintainEyebrowTone })}
        options={[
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

function HeadGroup({
  value,
  onChange,
  includeStrap = false,
}: {
  value?: MaintainHead;
  onChange: (v: MaintainHead) => void;
  includeStrap?: boolean;
}) {
  const h = value || {};
  const set = (p: Partial<MaintainHead>) => onChange({ ...h, ...p });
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
      {includeStrap ? (
        <TextElementEditor
          label="Strapline (bold sub-heading)"
          multiline
          value={h.strap}
          onChange={(strap) => set({ strap: strap as TextEl })}
        />
      ) : null}
      <TextElementEditor
        label="Lead description"
        multiline
        value={h.body}
        onChange={(body) => set({ body: body as TextEl })}
      />
    </Group>
  );
}

function CtaGroup({
  title = 'Button',
  value,
  onChange,
}: {
  title?: string;
  value?: MaintainCta;
  onChange: (v: MaintainCta) => void;
}) {
  const c = value || {};
  const set = (p: Partial<MaintainCta>) => onChange({ ...c, ...p });
  return (
    <Group title={title}>
      <ShowToggle hidden={c.hidden} onChange={(hidden) => set({ hidden })} label="Show this button" />
      <CtaFields value={c} onChange={onChange} />
    </Group>
  );
}

function CtaFields({ value, onChange }: { value: MaintainCta; onChange: (v: MaintainCta) => void }) {
  const set = (p: Partial<MaintainCta>) => onChange({ ...value, ...p });
  return (
    <>
      <div className="admin-form-grid">
        <TextInput label="Button label" value={value.label || ''} onChange={(label) => set({ label })} />
        <TextInput
          label="Link (href)"
          value={value.href || ''}
          onChange={(href) => set({ href })}
          placeholder="/?consult=1 or tel:+91…"
        />
        <SelectInput
          label="Button variant"
          value={value.variant || 'primary'}
          onChange={(variant) =>
            set({ variant: variant === 'ghost' || variant === 'line' ? variant : 'primary' })
          }
          options={[
            { value: 'primary', label: 'Primary (filled)' },
            { value: 'ghost', label: 'Ghost (outline)' },
            { value: 'line', label: 'Line (underlined)' },
          ]}
        />
      </div>
      <StyleEditor
        title="Button typography & style"
        value={value.style}
        onChange={(style: ElementStyle) => set({ style })}
        allowHide={false}
      />
    </>
  );
}

function CtaButtonsGroup({
  title = 'Action buttons',
  value,
  onChange,
}: {
  title?: string;
  value?: MaintainCta[];
  onChange: (v: MaintainCta[]) => void;
}) {
  return (
    <Group title={title} open>
      <ListEditor<MaintainCta>
        label=""
        items={value || []}
        onChange={onChange}
        addLabel="+ Add button"
        create={() => ({ label: 'New button', href: '/contact', variant: 'primary' })}
        itemTitle={(b, i) => `${i + 1}. ${b.label || 'Button'}`}
        renderItem={(b, patch) => (
          <>
            <ShowToggle hidden={b.hidden} onChange={(hidden) => patch({ ...b, hidden })} />
            <CtaFields value={b} onChange={patch} />
          </>
        )}
      />
    </Group>
  );
}

type StyleKeyDef<K extends string> = { key: K; label: string };

function StylesGroup<K extends string>({
  title = 'Element typography & styling',
  description = 'Font, desktop/mobile size, weight, color, spacing & box overrides for each element',
  keys,
  value,
  onChange,
}: {
  title?: string;
  description?: string;
  keys: ReadonlyArray<StyleKeyDef<K>>;
  value?: MaintainStyles<K>;
  onChange: (v: MaintainStyles<K>) => void;
}) {
  const styles = (value || {}) as MaintainStyles<K>;
  return (
    <Group title={title} description={description}>
      {keys.map(({ key, label }) => (
        <StyleEditor
          key={key}
          title={label}
          value={styles[key]}
          onChange={(next) => onChange({ ...styles, [key]: next } as MaintainStyles<K>)}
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
  placeholderColumns = '3',
  placeholderGap = 'e.g. 1.6rem',
}: {
  columns?: number;
  gap?: string;
  onColumns: (v: number | undefined) => void;
  onGap: (v: string) => void;
  placeholderColumns?: string;
  placeholderGap?: string;
}) {
  return (
    <>
      <NumberInput
        label="Desktop columns"
        value={columns}
        onChange={onColumns}
        min={1}
        max={6}
        placeholder={placeholderColumns}
      />
      <TextInput label="Grid gap" value={gap || ''} onChange={onGap} placeholder={placeholderGap} />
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
/* 1. maintain_hero                                                    */
/* ------------------------------------------------------------------ */

const HERO_STYLE_KEYS = [
  { key: 'eyebrow', label: 'Eyebrow' },
  { key: 'title', label: 'Hero headline (H1)' },
  { key: 'lead', label: 'Lead paragraph' },
  { key: 'sub', label: 'Sub paragraph' },
  { key: 'pillar', label: 'Service pillars' },
  { key: 'primaryBtn', label: 'Primary button' },
  { key: 'secondaryBtn', label: 'Secondary button' },
  { key: 'note', label: 'Phone note' },
  { key: 'ticketTitle', label: 'Ticket title' },
  { key: 'ticketTime', label: 'Ticket time' },
  { key: 'ticketText', label: 'Ticket event text' },
  { key: 'ticketFootnote', label: 'Ticket footnote' },
  { key: 'factValue', label: 'Fact values' },
  { key: 'factLabel', label: 'Fact labels' },
] as const;

function TicketGroup({ value, onChange }: { value?: MaintainTicket; onChange: (v: MaintainTicket) => void }) {
  const t: MaintainTicket = value || {};
  const set = (p: Partial<MaintainTicket>) => onChange({ ...t, ...p });
  return (
    <>
      <Group title="Service ticket overlay (on the hero photo)">
        <ShowToggle hidden={t.hidden} onChange={(hidden) => set({ hidden })} label="Show ticket overlay" />
        <div className="admin-form-grid">
          <TextInput label="Title" value={t.title || ''} onChange={(title) => set({ title })} />
          <TextInput
            label="Accessible label (aria-label)"
            value={t.ariaLabel || ''}
            onChange={(ariaLabel) => set({ ariaLabel })}
          />
          <TextInput label="Footnote" value={t.footnote || ''} onChange={(footnote) => set({ footnote })} />
          <Field label="Animation">
            <Toggle
              label="Animate items in sequence"
              checked={t.animate !== false}
              onChange={(animate) => set({ animate })}
            />
          </Field>
          <NumberInput
            label="Start delay (ms)"
            value={t.startDelayMs}
            onChange={(startDelayMs) => set({ startDelayMs })}
            min={0}
            step={50}
            placeholder="400"
          />
          <NumberInput
            label="Step delay (ms)"
            value={t.stepDelayMs}
            onChange={(stepDelayMs) => set({ stepDelayMs })}
            min={0}
            step={50}
            placeholder="500"
          />
        </div>
        <ListEditor<MaintainTicketItem>
          label=""
          items={t.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add ticket event"
          create={defaultMaintainTicketItem}
          itemTitle={(it, i) => `${i + 1}. ${it.time || ''} ${it.text || 'Event'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <div className="admin-form-grid">
                <TextInput
                  label="Time"
                  value={it.time || ''}
                  onChange={(time) => patch({ ...it, time })}
                  placeholder="02:04"
                />
                <TextInput label="Event text" value={it.text || ''} onChange={(text) => patch({ ...it, text })} />
              </div>
            </>
          )}
        />
      </Group>
      <SurfaceGroup
        title="Ticket overlay surface & glassmorphism"
        value={t.surface}
        onChange={(surface) => set({ surface })}
      />
    </>
  );
}

function MaintainHeroEditor({ content: c, onChange }: EditorProps<MaintainHeroContent>) {
  const set = (p: Partial<MaintainHeroContent>) => onChange({ ...c, ...p });
  const note: MaintainHeroNote = c.note || {};
  const setNote = (p: Partial<MaintainHeroNote>) => set({ note: { ...note, ...p } });
  const photo: MaintainHeroPhoto = c.photo || {};
  const setPhoto = (p: Partial<MaintainHeroPhoto>) => set({ photo: { ...photo, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Layout & height" description="How tall the hero is on the public page">
        <div className="admin-form-grid">
          <HeroHeightPicker value={c.heroHeight} fallback="full-1" onChange={(heroHeight) => set({ heroHeight })} />
        </div>
      </Group>

      <Group title="Headline & copy" open>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Headline (HTML allowed, use <em> for accent)"
          multiline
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
          label="Sub paragraph"
          multiline
          value={c.sub}
          onChange={(sub) => set({ sub: sub as TextEl })}
        />
      </Group>

      <Group title="Service pillars" open>
        <ShowToggle
          hidden={c.pillarsHidden}
          onChange={(pillarsHidden) => set({ pillarsHidden })}
          label="Show service pillars"
        />
        <ListEditor<MaintainPillar>
          label=""
          items={c.pillars || []}
          onChange={(pillars) => set({ pillars })}
          addLabel="+ Add pillar"
          create={defaultMaintainPillar}
          itemTitle={(p, i) => `${i + 1}. ${p.label || 'Pillar'}`}
          renderItem={(p, patch) => (
            <>
              <ShowToggle hidden={p.hidden} onChange={(hidden) => patch({ ...p, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Label" value={p.label || ''} onChange={(label) => patch({ ...p, label })} />
                <TextInput
                  label="Link (anchor or URL)"
                  value={p.href || ''}
                  onChange={(href) => patch({ ...p, href })}
                  placeholder="#om"
                />
              </div>
              <SvgIconField value={p.icon} onChange={(icon) => patch({ ...p, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={p.iconImage}
                onChange={(iconImage) => patch({ ...p, iconImage })}
              />
            </>
          )}
        />
      </Group>
      <SurfaceGroup
        title="Pillar chip surface"
        value={c.pillarStyle}
        onChange={(pillarStyle) => set({ pillarStyle })}
      />

      <CtaGroup title="Primary button" value={c.primaryCta} onChange={(primaryCta) => set({ primaryCta })} />
      <CtaGroup title="Secondary button" value={c.secondaryCta} onChange={(secondaryCta) => set({ secondaryCta })} />

      <Group title="Phone note (below buttons)">
        <ShowToggle hidden={note.hidden} onChange={(hidden) => setNote({ hidden })} label="Show phone note" />
        <div className="admin-form-grid">
          <TextInput label="Text before phone" value={note.before || ''} onChange={(before) => setNote({ before })} />
          <TextInput
            label="Phone label"
            value={note.phoneLabel || ''}
            onChange={(phoneLabel) => setNote({ phoneLabel })}
          />
          <TextInput
            label="Phone link (href)"
            value={note.phoneHref || ''}
            onChange={(phoneHref) => setNote({ phoneHref })}
            placeholder="tel:+91…"
          />
          <TextInput label="Text after phone" value={note.after || ''} onChange={(after) => setNote({ after })} />
        </div>
      </Group>

      <Group title="Hero photo" open>
        <ShowToggle hidden={photo.hidden} onChange={(hidden) => setPhoto({ hidden })} label="Show hero photo" />
        <ImageField label="Photo" value={photo.image} onChange={(image) => setPhoto({ image })} />
        <VideoField
          label="Video (optional, overrides photo)"
          value={photo.video}
          onChange={(video) => setPhoto({ video })}
        />
        <div className="admin-form-grid">
          <TextInput label="Alt text" value={photo.alt || ''} onChange={(alt) => setPhoto({ alt })} />
          <ColorInput
            label="Offset block color"
            value={photo.offsetColor || ''}
            onChange={(offsetColor) => setPhoto({ offsetColor })}
          />
          <TextInput
            label="Aspect ratio"
            value={photo.aspectRatio || ''}
            onChange={(aspectRatio) => setPhoto({ aspectRatio })}
            placeholder="759/643"
          />
        </div>
      </Group>

      <TicketGroup value={c.ticket} onChange={(ticket) => set({ ticket })} />

      <Group
        title="Facts strip (legacy)"
        description="Off by default — use the Maintain · Stats bar section after the hero for the public layout"
        open
      >
        <ShowToggle hidden={c.showFacts !== true} onChange={(hidden) => set({ showFacts: !hidden })} label="Show embedded facts strip" />
        <ListEditor<MaintainHeroFact>
          label=""
          items={c.facts || []}
          onChange={(facts) => set({ facts })}
          addLabel="+ Add fact"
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
      <SurfaceGroup title="Facts strip surface" value={c.factsStyle} onChange={(factsStyle) => set({ factsStyle })} />

      <StylesGroup
        title="Hero element typography & styling"
        keys={HERO_STYLE_KEYS}
        value={c.styles}
        onChange={(styles) => set({ styles })}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 2. maintain_stats                                                   */
/* ------------------------------------------------------------------ */

const STATS_STYLE_KEYS = [
  { key: 'value' as const, label: 'Number' },
  { key: 'suffix' as const, label: 'Suffix' },
  { key: 'label' as const, label: 'Label' },
] satisfies ReadonlyArray<{ key: MaintainStatsStyleKey; label: string }>;

function MaintainStatsEditor({ content: c, onChange }: EditorProps<MaintainStatsContent>) {
  const set = (p: Partial<MaintainStatsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Statistics" open>
        <ListEditor<MaintainStatItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add statistic"
          create={defaultMaintainStatItem}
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
            placeholderColumns="4"
          />
          <ColorInput
            label="Divider color between stats"
            value={c.dividerColor || ''}
            onChange={(dividerColor) => set({ dividerColor })}
          />
        </div>
      </Group>
      <SurfaceGroup title="Stat cell surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup keys={STATS_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. maintain_services                                                */
/* ------------------------------------------------------------------ */

const SERVICES_STYLE_KEYS = [
  { key: 'no', label: 'Card number badge' },
  { key: 'title', label: 'Card title' },
  { key: 'body', label: 'Card body' },
  { key: 'tag', label: 'Service tags' },
  { key: 'ask', label: 'Enquire link' },
  { key: 'primaryBtn', label: 'Primary bottom button' },
  { key: 'secondaryBtn', label: 'Secondary bottom button' },
] as const;

function MaintainServicesEditor({ content: c, onChange }: EditorProps<MaintainServicesContent>) {
  const set = (p: Partial<MaintainServicesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Service cards" open>
        <ListEditor<MaintainServiceCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="+ Add service"
          create={defaultMaintainServiceCard}
          itemTitle={(card, i) => `${card.no || i + 1} · ${card.title?.text || 'Service'}`}
          renderItem={(card, patch) => (
            <>
              <ShowToggle hidden={card.hidden} onChange={(hidden) => patch({ ...card, hidden })} />
              <div className="admin-form-grid">
                <TextInput
                  label="Anchor ID"
                  value={card.id || ''}
                  onChange={(id) => patch({ ...card, id })}
                  placeholder="om, amc, monitoring, engineering"
                />
                <TextInput
                  label="Photo badge number"
                  value={card.no || ''}
                  onChange={(no) => patch({ ...card, no })}
                  placeholder="01"
                />
                <ColorInput
                  label="Accent color"
                  value={card.accentColor || ''}
                  onChange={(accentColor) => patch({ ...card, accentColor })}
                />
                <TextInput
                  label="Photo alt text"
                  value={card.alt || ''}
                  onChange={(alt) => patch({ ...card, alt })}
                />
              </div>
              <ImageField label="Photo" value={card.image} onChange={(image) => patch({ ...card, image })} />
              <VideoField
                label="Video (optional, overrides photo)"
                value={card.video}
                onChange={(video) => patch({ ...card, video })}
              />
              <SvgIconField value={card.icon} onChange={(icon) => patch({ ...card, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={card.iconImage}
                onChange={(iconImage) => patch({ ...card, iconImage })}
              />
              <TextElementEditor
                label="Title"
                value={card.title}
                onChange={(title) => patch({ ...card, title: title as TextEl })}
              />
              <TextElementEditor
                label="Body"
                multiline
                value={card.body}
                onChange={(body) => patch({ ...card, body: body as TextEl })}
              />
              <StringListEditor
                label="Service tags"
                items={card.tags || []}
                onChange={(tags) => patch({ ...card, tags })}
              />
              <div className="admin-form-grid">
                <TextInput
                  label="Enquire link label"
                  value={card.askLabel || ''}
                  onChange={(askLabel) => patch({ ...card, askLabel })}
                />
                <TextInput
                  label="Enquire link href"
                  value={card.askHref || ''}
                  onChange={(askHref) => patch({ ...card, askHref })}
                  placeholder="/?consult=1&consult_subject=…"
                />
              </div>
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
            placeholderColumns="2"
          />
          <TextInput
            label="Photo height"
            value={c.imageHeight || ''}
            onChange={(imageHeight) => set({ imageHeight })}
            placeholder="e.g. 220px"
          />
          <IconStyleFields
            iconBg={c.iconBg}
            iconColor={c.iconColor}
            iconRadius={c.iconRadius}
            onChange={(p) => set(p)}
          />
        </div>
      </Group>
      <SurfaceGroup title="Service card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <CtaButtonsGroup title="Bottom buttons" value={c.buttons} onChange={(buttons) => set({ buttons })} />
      <StylesGroup keys={SERVICES_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. maintain_assets                                                  */
/* ------------------------------------------------------------------ */

const ASSETS_STYLE_KEYS = [
  { key: 'title', label: 'Asset title' },
  { key: 'body', label: 'Asset body' },
] as const;

function MaintainAssetsEditor({ content: c, onChange }: EditorProps<MaintainAssetsContent>) {
  const set = (p: Partial<MaintainAssetsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Asset items" open>
        <ListEditor<MaintainAssetItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add asset"
          create={defaultMaintainAssetItem}
          itemTitle={(it, i) => `${i + 1}. ${it.title?.text || 'Asset'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <SvgIconField value={it.icon} onChange={(icon) => patch({ ...it, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={it.iconImage}
                onChange={(iconImage) => patch({ ...it, iconImage })}
              />
              <TextElementEditor
                label="Title"
                value={it.title}
                onChange={(title) => patch({ ...it, title: title as TextEl })}
              />
              <TextElementEditor
                label="Body"
                multiline
                value={it.body}
                onChange={(body) => patch({ ...it, body: body as TextEl })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Grid layout & icon styling">
        <div className="admin-form-grid">
          <NumberInput
            label="Desktop columns"
            value={c.columns}
            onChange={(columns) => set({ columns })}
            min={1}
            max={6}
            placeholder="3"
          />
          <TextInput
            label="Panel radius"
            value={c.panelRadius || ''}
            onChange={(panelRadius) => set({ panelRadius })}
            placeholder="e.g. 28px"
          />
          <ColorInput
            label="Item divider color"
            value={c.itemDividerColor || ''}
            onChange={(itemDividerColor) => set({ itemDividerColor })}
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
        title="Dark panel surface (wraps heading + grid)"
        value={c.panelStyle}
        onChange={(panelStyle) => set({ panelStyle })}
      />
      <StylesGroup keys={ASSETS_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. maintain_field                                                   */
/* ------------------------------------------------------------------ */

const FIELD_STYLE_KEYS = [
  { key: 'caption', label: 'Photo caption' },
  { key: 'subCaption', label: 'Photo sub-caption' },
] as const;

function MaintainFieldEditor({ content: c, onChange }: EditorProps<MaintainFieldContent>) {
  const set = (p: Partial<MaintainFieldContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Gallery photos" open>
        <ListEditor<MaintainFieldItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add photo"
          create={defaultMaintainFieldItem}
          itemTitle={(it, i) => `${i + 1}. ${it.caption || 'Photo'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <ImageField label="Photo" value={it.image} onChange={(image) => patch({ ...it, image })} />
              <VideoField
                label="Video (optional, overrides photo)"
                value={it.video}
                onChange={(video) => patch({ ...it, video })}
              />
              <div className="admin-form-grid">
                <TextInput label="Alt text" value={it.alt || ''} onChange={(alt) => patch({ ...it, alt })} />
                <TextInput
                  label="Caption"
                  value={it.caption || ''}
                  onChange={(caption) => patch({ ...it, caption })}
                />
                <TextInput
                  label="Sub-caption"
                  value={it.subCaption || ''}
                  onChange={(subCaption) => patch({ ...it, subCaption })}
                />
              </div>
            </>
          )}
        />
      </Group>
      <Group title="Grid layout & photo frame">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
          />
          <TextInput
            label="Photo aspect ratio"
            value={c.aspectRatio || ''}
            onChange={(aspectRatio) => set({ aspectRatio })}
            placeholder="3/4"
          />
          <TextInput
            label="Photo radius"
            value={c.imageRadius || ''}
            onChange={(imageRadius) => set({ imageRadius })}
            placeholder="e.g. 18px"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Photo frame surface (border, shadow, overlay)"
        value={c.imageStyle}
        onChange={(imageStyle) => set({ imageStyle })}
      />
      <StylesGroup keys={FIELD_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. maintain_process                                                 */
/* ------------------------------------------------------------------ */

const PROCESS_STYLE_KEYS = [
  { key: 'stepNum', label: 'Step number' },
  { key: 'kicker', label: 'Step kicker' },
  { key: 'title', label: 'Step title' },
  { key: 'checkTitle', label: 'Check lead-in (bold)' },
  { key: 'checkBody', label: 'Check body' },
  { key: 'visitButton', label: 'Visit buttons' },
  { key: 'visitSay', label: 'Visit description' },
  { key: 'tryButton', label: 'Fault example button' },
  { key: 'flowStep', label: 'Fault flow steps' },
  { key: 'note', label: 'Footnote' },
] as const;

function VisitsGroup({
  value,
  onChange,
}: {
  value?: MaintainVisitsConfig;
  onChange: (v: MaintainVisitsConfig) => void;
}) {
  const v: MaintainVisitsConfig = value || {};
  const set = (p: Partial<MaintainVisitsConfig>) => onChange({ ...v, ...p });
  return (
    <Group title="Quarterly visits selector (step with “visits” extra)">
      <ShowToggle hidden={v.hidden} onChange={(hidden) => set({ hidden })} label="Show visit selector" />
      <div className="admin-form-grid">
        <TextInput
          label="Accessible label (aria-label)"
          value={v.ariaLabel || ''}
          onChange={(ariaLabel) => set({ ariaLabel })}
        />
        <NumberInput
          label="Default selected visit (0 = first)"
          value={v.defaultIndex ?? 0}
          onChange={(defaultIndex) => set({ defaultIndex: defaultIndex ?? 0 })}
          min={0}
          step={1}
        />
        <ColorInput
          label="Active button color"
          value={v.activeColor || ''}
          onChange={(activeColor) => set({ activeColor })}
        />
        <ColorInput
          label="Button background"
          value={v.buttonBg || ''}
          onChange={(buttonBg) => set({ buttonBg })}
        />
        <ColorInput
          label="Button text color"
          value={v.buttonColor || ''}
          onChange={(buttonColor) => set({ buttonColor })}
        />
      </div>
      <ListEditor<MaintainVisitItem>
        label=""
        items={v.items || []}
        onChange={(items) => set({ items })}
        addLabel="+ Add visit"
        create={defaultMaintainVisitItem}
        itemTitle={(it, i) => `${i + 1}. ${it.label || 'Visit'}`}
        renderItem={(it, patch) => (
          <>
            <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
            <TextInput label="Button label" value={it.label || ''} onChange={(label) => patch({ ...it, label })} />
            <TextArea
              label="Text shown when selected"
              value={it.say || ''}
              onChange={(say) => patch({ ...it, say })}
              rows={2}
            />
          </>
        )}
      />
    </Group>
  );
}

function FaultGroup({
  value,
  onChange,
}: {
  value?: MaintainFaultConfig;
  onChange: (v: MaintainFaultConfig) => void;
}) {
  const f: MaintainFaultConfig = value || {};
  const set = (p: Partial<MaintainFaultConfig>) => onChange({ ...f, ...p });
  return (
    <Group title="Fault example flow (step with “fault” extra)">
      <ShowToggle hidden={f.hidden} onChange={(hidden) => set({ hidden })} label="Show fault example" />
      <div className="admin-form-grid">
        <TextInput label="Button label" value={f.tryLabel || ''} onChange={(tryLabel) => set({ tryLabel })} />
        <TextInput
          label="Flow accessible label (aria-label)"
          value={f.flowAriaLabel || ''}
          onChange={(flowAriaLabel) => set({ flowAriaLabel })}
        />
        <NumberInput
          label="Start delay (ms)"
          value={f.startDelayMs}
          onChange={(startDelayMs) => set({ startDelayMs })}
          min={0}
          step={50}
          placeholder="100"
        />
        <NumberInput
          label="Step delay (ms)"
          value={f.stepDelayMs}
          onChange={(stepDelayMs) => set({ stepDelayMs })}
          min={0}
          step={50}
          placeholder="700"
        />
        <ColorInput label="Button background" value={f.buttonBg || ''} onChange={(buttonBg) => set({ buttonBg })} />
        <ColorInput
          label="Button text color"
          value={f.buttonColor || ''}
          onChange={(buttonColor) => set({ buttonColor })}
        />
      </div>
      <StringListEditor
        label="Flow steps (lit up in sequence)"
        items={f.steps || []}
        onChange={(steps) => set({ steps })}
      />
    </Group>
  );
}

function MaintainProcessEditor({ content: c, onChange }: EditorProps<MaintainProcessContent>) {
  const set = (p: Partial<MaintainProcessContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="AMC steps" open>
        <ListEditor<MaintainProcessStep>
          label=""
          items={c.steps || []}
          onChange={(steps) => set({ steps })}
          addLabel="+ Add step"
          create={defaultMaintainProcessStep}
          itemTitle={(s, i) => `${s.num || i + 1} · ${s.title?.text || 'Step'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Step number" value={s.num || ''} onChange={(num) => patch({ ...s, num })} />
                <TextInput
                  label="Kicker (small label)"
                  value={s.kicker || ''}
                  onChange={(kicker) => patch({ ...s, kicker })}
                />
                <ColorInput
                  label="Accent color"
                  value={s.accentColor || ''}
                  onChange={(accentColor) => patch({ ...s, accentColor })}
                />
                <SelectInput
                  label="Interactive block at bottom of card"
                  value={s.extra || 'none'}
                  onChange={(extra) => patch({ ...s, extra: extra as MaintainProcessExtra })}
                  options={[
                    { value: 'none', label: 'None' },
                    { value: 'visits', label: 'Quarterly visit selector' },
                    { value: 'fault', label: 'Fault example flow' },
                  ]}
                />
              </div>
              <TextElementEditor
                label="Title"
                value={s.title}
                onChange={(title) => patch({ ...s, title: title as TextEl })}
              />
              <ListEditor<MaintainProcessCheck>
                label=""
                items={s.checks || []}
                onChange={(checks) => patch({ ...s, checks })}
                addLabel="+ Add check"
                create={defaultMaintainProcessCheck}
                itemTitle={(ck, i) => `${i + 1}. ${ck.title || 'Check'}`}
                renderItem={(ck, ckPatch) => (
                  <>
                    <ShowToggle hidden={ck.hidden} onChange={(hidden) => ckPatch({ ...ck, hidden })} />
                    <TextInput
                      label="Bold lead-in"
                      value={ck.title || ''}
                      onChange={(title) => ckPatch({ ...ck, title })}
                    />
                    <TextArea
                      label="Body"
                      value={ck.body || ''}
                      onChange={(body) => ckPatch({ ...ck, body })}
                      rows={2}
                    />
                  </>
                )}
              />
              <ShowToggle
                hidden={s.artHidden}
                onChange={(artHidden) => patch({ ...s, artHidden })}
                label="Show animated step illustration"
              />
              <TextArea
                label="Illustration SVG (inner markup, viewBox 0 0 120 72)"
                value={s.art || ''}
                onChange={(art) => patch({ ...s, art })}
                rows={4}
              />
            </>
          )}
        />
      </Group>

      <VisitsGroup value={c.visits} onChange={(visits) => set({ visits })} />
      <FaultGroup value={c.fault} onChange={(fault) => set({ fault })} />

      <Group title="Footnote" open>
        <TextElementEditor
          label="Footnote under the steps"
          multiline
          value={c.note}
          onChange={(note) => set({ note: note as TextEl })}
        />
      </Group>

      <Group title="Grid layout">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
          />
        </div>
      </Group>
      <SurfaceGroup title="Step card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <StylesGroup keys={PROCESS_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6. maintain_testimonial                                             */
/* ------------------------------------------------------------------ */

const TESTIMONIAL_STYLE_KEYS = [
  { key: 'quote', label: 'Quote text' },
  { key: 'author', label: 'Author name' },
  { key: 'role', label: 'Role / company' },
] as const;

function MaintainTestimonialEditor({ content: c, onChange }: EditorProps<MaintainTestimonialContent>) {
  const set = (p: Partial<MaintainTestimonialContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Testimonial" open>
        <TextElementEditor
          label="Quote (no surrounding quote marks)"
          multiline
          value={c.quote}
          onChange={(quote) => set({ quote: quote as TextEl })}
        />
        <div className="admin-form-grid">
          <TextInput label="Author" value={c.author || ''} onChange={(author) => set({ author })} />
          <TextInput
            label="Role · company"
            value={c.role || ''}
            onChange={(role) => set({ role })}
            placeholder="Plant Head, Precision Auto Components"
          />
          <ColorInput
            label="Opening quote mark color"
            value={c.quoteMarkColor || ''}
            onChange={(quoteMarkColor) => set({ quoteMarkColor })}
          />
          <TextInput
            label="Accessible label (aria-label)"
            value={c.ariaLabel || ''}
            onChange={(ariaLabel) => set({ ariaLabel })}
          />
        </div>
      </Group>
      <StylesGroup keys={TESTIMONIAL_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 7. maintain_why                                                     */
/* ------------------------------------------------------------------ */

const WHY_STYLE_KEYS = [
  { key: 'num', label: 'Reason number' },
  { key: 'title', label: 'Reason title' },
  { key: 'body', label: 'Reason body' },
] as const;

function MaintainWhyEditor({ content: c, onChange }: EditorProps<MaintainWhyContent>) {
  const set = (p: Partial<MaintainWhyContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Reasons" open>
        <ListEditor<MaintainWhyItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add reason"
          create={defaultMaintainWhyItem}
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
                label="Body"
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
            placeholderColumns="2"
          />
          <ColorInput
            label="Rule color (line above each reason)"
            value={c.ruleColor || ''}
            onChange={(ruleColor) => set({ ruleColor })}
          />
        </div>
      </Group>
      <SurfaceGroup title="Reason card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <StylesGroup keys={WHY_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8. maintain_faq                                                     */
/* ------------------------------------------------------------------ */

const FAQ_STYLE_KEYS = [
  { key: 'question', label: 'Question' },
  { key: 'answer', label: 'Answer' },
] as const;

function MaintainFaqEditor({ content: c, onChange }: EditorProps<MaintainFaqContent>) {
  const set = (p: Partial<MaintainFaqContent>) => onChange({ ...c, ...p });
  const schema: MaintainServiceSchema = c.serviceSchema || {};
  const setSchema = (p: Partial<MaintainServiceSchema>) => set({ serviceSchema: { ...schema, ...p } });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Layout & SEO">
        <div className="admin-form-grid">
          <Field label="Sticky heading">
            <Toggle
              label="Keep heading column pinned while scrolling"
              checked={c.stickyHead !== false}
              onChange={(stickyHead) => set({ stickyHead })}
            />
          </Field>
          <Field label="FAQPage JSON-LD">
            <Toggle
              label="Emit FAQPage structured data"
              checked={c.emitJsonLd !== false}
              onChange={(emitJsonLd) => set({ emitJsonLd })}
            />
          </Field>
        </div>
      </Group>
      <Group title="Questions" open>
        <ListEditor<MaintainFaqItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add question"
          create={defaultMaintainFaqItem}
          itemTitle={(it, i) => `${i + 1}. ${it.question || 'Question'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <Field label="Default state">
                <Toggle label="Open by default" checked={!!it.open} onChange={(open) => patch({ ...it, open })} />
              </Field>
              <TextInput
                label="Question"
                value={it.question || ''}
                onChange={(question) => patch({ ...it, question })}
              />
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
      <Group title="Service JSON-LD" description="Emitted alongside FAQPage for search engines">
        <Field label="Service schema">
          <Toggle
            label="Emit Service structured data"
            checked={schema.enabled !== false}
            onChange={(enabled) => setSchema({ enabled })}
          />
        </Field>
        <div className="admin-form-grid">
          <TextInput label="Service name" value={schema.name || ''} onChange={(name) => setSchema({ name })} />
          <TextInput
            label="Service type"
            value={schema.serviceType || ''}
            onChange={(serviceType) => setSchema({ serviceType })}
          />
          <TextInput
            label="Area served"
            value={schema.areaServed || ''}
            onChange={(areaServed) => setSchema({ areaServed })}
            placeholder="IN"
          />
        </div>
        <TextArea
          label="Description"
          value={schema.description || ''}
          onChange={(description) => setSchema({ description })}
          rows={3}
        />
      </Group>
      <SurfaceGroup title="FAQ item surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup keys={FAQ_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 9. maintain_cta                                                     */
/* ------------------------------------------------------------------ */

const CTA_STYLE_KEYS = [
  { key: 'title', label: 'Heading' },
  { key: 'body', label: 'Body' },
  { key: 'pairsHeading', label: 'Pairs heading' },
  { key: 'pairLink', label: 'Pair link' },
  { key: 'pairTag', label: 'Pair tag' },
] as const;

function MaintainCtaEditor({ content: c, onChange }: EditorProps<MaintainCtaContent>) {
  const set = (p: Partial<MaintainCtaContent>) => onChange({ ...c, ...p });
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
        />
      </Group>
      <Group title="Action buttons" open>
        <CtaListEditor value={(c.buttons || []) as CtaButton[]} onChange={(buttons) => set({ buttons })} />
      </Group>
      <Group title="“Pairs well with” links" open>
        <ShowToggle
          hidden={c.pairsHidden}
          onChange={(pairsHidden) => set({ pairsHidden })}
          label="Show pairs block"
        />
        <TextInput
          label="Heading"
          value={c.pairsHeading || ''}
          onChange={(pairsHeading) => set({ pairsHeading })}
        />
        <ListEditor<MaintainPairLink>
          label=""
          items={c.pairs || []}
          onChange={(pairs) => set({ pairs })}
          addLabel="+ Add pair link"
          create={() => ({ label: 'New link', tag: 'Tag', href: '/' })}
          itemTitle={(p, i) => `${i + 1}. ${p.label || 'Link'}`}
          renderItem={(p, patch) => (
            <>
              <ShowToggle hidden={p.hidden} onChange={(hidden) => patch({ ...p, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Label" value={p.label || ''} onChange={(label) => patch({ ...p, label })} />
                <TextInput label="Tag" value={p.tag || ''} onChange={(tag) => patch({ ...p, tag })} />
                <TextInput label="Link (href)" value={p.href || ''} onChange={(href) => patch({ ...p, href })} />
              </div>
            </>
          )}
        />
      </Group>
      <SurfaceGroup title="Pairs block surface" value={c.pairsStyle} onChange={(pairsStyle) => set({ pairsStyle })} />
      <Group title="Mobile sticky call / quote bar">
        <Field label="Visibility">
          <Toggle
            label="Show mobile sticky bar"
            checked={c.stickyCta !== false}
            onChange={(stickyCta) => set({ stickyCta })}
          />
        </Field>
        <div className="admin-form-grid">
          <TextInput
            label="Call label"
            value={c.stickyCallLabel || ''}
            onChange={(stickyCallLabel) => set({ stickyCallLabel })}
          />
          <TextInput
            label="Call link (href)"
            value={c.stickyCallHref || ''}
            onChange={(stickyCallHref) => set({ stickyCallHref })}
            placeholder="tel:+91…"
          />
          <TextInput
            label="Quote label"
            value={c.stickyQuoteLabel || ''}
            onChange={(stickyQuoteLabel) => set({ stickyQuoteLabel })}
          />
          <TextInput
            label="Quote link (href)"
            value={c.stickyQuoteHref || ''}
            onChange={(stickyQuoteHref) => set({ stickyQuoteHref })}
          />
        </div>
      </Group>
      <StylesGroup keys={CTA_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */

export default createSectionFamilyEditor<MaintainSectionType>({
  withDefaults: withMaintainDefaults,
  editors: {
    maintain_hero: MaintainHeroEditor,
    maintain_stats: MaintainStatsEditor,
    maintain_services: MaintainServicesEditor,
    maintain_assets: MaintainAssetsEditor,
    maintain_field: MaintainFieldEditor,
    maintain_process: MaintainProcessEditor,
    maintain_testimonial: MaintainTestimonialEditor,
    maintain_why: MaintainWhyEditor,
    maintain_faq: MaintainFaqEditor,
    maintain_cta: MaintainCtaEditor,
  },
});
