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
  ENGINEERING_ICON_PRESETS,
  defaultEngineeringApproachStep,
  defaultEngineeringBreadcrumbItem,
  defaultEngineeringBriefField,
  defaultEngineeringCommitmentItem,
  defaultEngineeringDeliverableItem,
  defaultEngineeringGalleryItem,
  defaultEngineeringHeroSlide,
  defaultEngineeringServiceCard,
  defaultEngineeringStatItem,
  defaultEngineeringStudioPart,
  defaultEngineeringStudioSheet,
  defaultEngineeringTimelineStep,
  withEngineeringDefaults,
  type EngineeringApproachContent,
  type EngineeringApproachPhoto,
  type EngineeringApproachStep,
  type EngineeringBox,
  type EngineeringBreadcrumbItem,
  type EngineeringBriefContact,
  type EngineeringBriefContent,
  type EngineeringBriefField,
  type EngineeringBriefFieldType,
  type EngineeringBriefOptGroup,
  type EngineeringBriefOptionGroup,
  type EngineeringBriefSheet,
  type EngineeringCapacityCta,
  type EngineeringCommitmentContent,
  type EngineeringCommitmentItem,
  type EngineeringCompareContent,
  type EngineeringCta,
  type EngineeringCtaContent,
  type EngineeringCtaOrb,
  type EngineeringDeliverableItem,
  type EngineeringDeliverablesContent,
  type EngineeringEyebrow,
  type EngineeringEyebrowTone,
  type EngineeringGalleryItem,
  type EngineeringHead,
  type EngineeringHeroBoard,
  type EngineeringHeroChip,
  type EngineeringHeroContent,
  type EngineeringHeroCredit,
  type EngineeringHeroSlide,
  type EngineeringHeroSlideshow,
  type EngineeringSectionType,
  type EngineeringServiceCard,
  type EngineeringServicesContent,
  type EngineeringStatItem,
  type EngineeringStatsContent,
  type EngineeringStudioContent,
  type EngineeringStudioInfo,
  type EngineeringStudioLayer,
  type EngineeringStudioLayerKey,
  type EngineeringStudioPart,
  type EngineeringStudioSheet,
  type EngineeringStudioZoom,
  type EngineeringStyles,
  type EngineeringSurfaceStyle,
  type EngineeringTimeline,
  type EngineeringTimelineStep,
  type EngineeringVerifyChips,
  type EngineeringVerifyList,
} from '@/lib/engineering-sections';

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

function SvgFileField({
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
      kinds={['svg', 'image']}
      allowUpload
      hint={hint || 'SVG illustration (or any image) from the media library'}
    />
  );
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
          {ENGINEERING_ICON_PRESETS.map((p) => (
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

function BoxGroup({ value, onChange }: { value?: EngineeringBox; onChange: (v: EngineeringBox) => void }) {
  const b: EngineeringBox = value || {};
  const set = (p: Partial<EngineeringBox>) => onChange({ ...b, ...p });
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
  value?: EngineeringSurfaceStyle;
  onChange: (v: EngineeringSurfaceStyle) => void;
}) {
  const s: EngineeringSurfaceStyle = value || {};
  const set = (p: Partial<EngineeringSurfaceStyle>) => onChange({ ...s, ...p });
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
  value?: EngineeringEyebrow;
  onChange: (v: EngineeringEyebrow) => void;
}) {
  const e: EngineeringEyebrow = value || { text: '' };
  return (
    <>
      <SelectInput
        label="Eyebrow color tone"
        value={e.tone || 'orange'}
        onChange={(tone) => onChange({ ...e, tone: tone as EngineeringEyebrowTone })}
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
  value?: EngineeringHead;
  onChange: (v: EngineeringHead) => void;
  includeStrap?: boolean;
}) {
  const h = value || {};
  const set = (p: Partial<EngineeringHead>) => onChange({ ...h, ...p });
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

function CtaFields({ value, onChange }: { value: EngineeringCta; onChange: (v: EngineeringCta) => void }) {
  const set = (p: Partial<EngineeringCta>) => onChange({ ...value, ...p });
  return (
    <>
      <div className="admin-form-grid">
        <TextInput label="Button label" value={value.label || ''} onChange={(label) => set({ label })} />
        <TextInput
          label="Link (href)"
          value={value.href || ''}
          onChange={(href) => set({ href })}
          placeholder="#brief, /?consult=1 or tel:+91…"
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

function CtaGroup({
  title = 'Button',
  value,
  onChange,
}: {
  title?: string;
  value?: EngineeringCta;
  onChange: (v: EngineeringCta) => void;
}) {
  const c = value || {};
  const set = (p: Partial<EngineeringCta>) => onChange({ ...c, ...p });
  return (
    <Group title={title}>
      <ShowToggle hidden={c.hidden} onChange={(hidden) => set({ hidden })} label="Show this button" />
      <CtaFields value={c} onChange={onChange} />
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
  value?: EngineeringStyles<K>;
  onChange: (v: EngineeringStyles<K>) => void;
}) {
  const styles = (value || {}) as EngineeringStyles<K>;
  return (
    <Group title={title} description={description}>
      {keys.map(({ key, label }) => (
        <StyleEditor
          key={key}
          title={label}
          value={styles[key]}
          onChange={(next) => onChange({ ...styles, [key]: next } as EngineeringStyles<K>)}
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
/* 1. engineering_hero                                                 */
/* ------------------------------------------------------------------ */

const HERO_STYLE_KEYS = [
  { key: 'breadcrumb', label: 'Breadcrumb' },
  { key: 'title', label: 'Hero headline (H1)' },
  { key: 'lead', label: 'Lead paragraph' },
  { key: 'chip', label: 'Capability chips' },
  { key: 'primaryBtn', label: 'Primary button' },
  { key: 'secondaryBtn', label: 'Secondary button' },
  { key: 'count', label: 'Slide counter' },
  { key: 'credit', label: 'Photo credit' },
] as const;

function EngineeringHeroEditor({ content: c, onChange }: EditorProps<EngineeringHeroContent>) {
  const set = (p: Partial<EngineeringHeroContent>) => onChange({ ...c, ...p });
  const slideshow: EngineeringHeroSlideshow = c.slideshow || {};
  const setSlideshow = (p: Partial<EngineeringHeroSlideshow>) => set({ slideshow: { ...slideshow, ...p } });
  const board: EngineeringHeroBoard = c.board || {};
  const setBoard = (p: Partial<EngineeringHeroBoard>) => set({ board: { ...board, ...p } });
  const credit: EngineeringHeroCredit = c.credit || {};
  const setCredit = (p: Partial<EngineeringHeroCredit>) => set({ credit: { ...credit, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />

      <Group title="Layout & height" description="How tall the hero is on the public page">
        <div className="admin-form-grid">
          <HeroHeightPicker value={c.heroHeight} fallback="full-1" onChange={(heroHeight) => set({ heroHeight })} />
        </div>
      </Group>

      <Group title="Breadcrumb" open>
        <ShowToggle
          hidden={c.breadcrumbHidden}
          onChange={(breadcrumbHidden) => set({ breadcrumbHidden })}
          label="Show breadcrumb"
        />
        <ListEditor<EngineeringBreadcrumbItem>
          label=""
          items={c.breadcrumb || []}
          onChange={(breadcrumb) => set({ breadcrumb })}
          addLabel="+ Add crumb"
          create={defaultEngineeringBreadcrumbItem}
          itemTitle={(b, i) => `${i + 1}. ${b.label || 'Crumb'}`}
          renderItem={(b, patch) => (
            <>
              <ShowToggle hidden={b.hidden} onChange={(hidden) => patch({ ...b, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Label" value={b.label || ''} onChange={(label) => patch({ ...b, label })} />
                <TextInput
                  label="Link (empty = current page, plain text)"
                  value={b.href || ''}
                  onChange={(href) => patch({ ...b, href })}
                  placeholder="/"
                />
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Headline & copy" open>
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
      </Group>

      <Group title="Capability chips" open>
        <ShowToggle hidden={c.chipsHidden} onChange={(chipsHidden) => set({ chipsHidden })} label="Show chips" />
        <ListEditor<EngineeringHeroChip>
          label=""
          items={c.chips || []}
          onChange={(chips) => set({ chips })}
          addLabel="+ Add chip"
          create={() => ({ label: 'New chip' })}
          itemTitle={(ch, i) => `${i + 1}. ${ch.label || 'Chip'}`}
          renderItem={(ch, patch) => (
            <>
              <ShowToggle hidden={ch.hidden} onChange={(hidden) => patch({ ...ch, hidden })} />
              <TextInput label="Label" value={ch.label || ''} onChange={(label) => patch({ ...ch, label })} />
            </>
          )}
        />
      </Group>
      <SurfaceGroup title="Chip surface" value={c.chipStyle} onChange={(chipStyle) => set({ chipStyle })} />

      <CtaGroup title="Primary button" value={c.primaryCta} onChange={(primaryCta) => set({ primaryCta })} />
      <CtaGroup title="Secondary button" value={c.secondaryCta} onChange={(secondaryCta) => set({ secondaryCta })} />

      <Group title="Background slides" open>
        <ListEditor<EngineeringHeroSlide>
          label=""
          items={c.slides || []}
          onChange={(slides) => set({ slides })}
          addLabel="+ Add slide"
          create={defaultEngineeringHeroSlide}
          itemTitle={(s, i) => `${i + 1}. ${s.alt || s.image || 'Slide'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <ImageField label="Photo" value={s.image} onChange={(image) => patch({ ...s, image })} />
              <VideoField
                label="Video (optional, overrides photo)"
                value={s.video}
                onChange={(video) => patch({ ...s, video })}
              />
              <TextInput label="Alt text" value={s.alt || ''} onChange={(alt) => patch({ ...s, alt })} />
            </>
          )}
        />
      </Group>

      <Group title="Slideshow timing & controls">
        <div className="admin-form-grid">
          <Field label="Autoplay">
            <Toggle
              label="Advance slides automatically"
              checked={slideshow.autoplay !== false}
              onChange={(autoplay) => setSlideshow({ autoplay })}
            />
          </Field>
          <NumberInput
            label="Interval between slides (ms)"
            value={slideshow.intervalMs}
            onChange={(intervalMs) => setSlideshow({ intervalMs })}
            min={1000}
            step={250}
            placeholder="6000"
          />
          <NumberInput
            label="Cross-fade duration (ms)"
            value={slideshow.transitionMs}
            onChange={(transitionMs) => setSlideshow({ transitionMs })}
            min={0}
            step={100}
            placeholder="1200"
          />
          <Field label="Dots">
            <Toggle
              label="Show slide dots"
              checked={slideshow.showDots !== false}
              onChange={(showDots) => setSlideshow({ showDots })}
            />
          </Field>
          <TextInput
            label="Dots accessible label (aria-label)"
            value={slideshow.dotsAriaLabel || ''}
            onChange={(dotsAriaLabel) => setSlideshow({ dotsAriaLabel })}
            placeholder="Hero slides"
          />
          <Field label="Counter">
            <Toggle
              label="Show slide counter"
              checked={slideshow.showCount !== false}
              onChange={(showCount) => setSlideshow({ showCount })}
            />
          </Field>
        </div>
        <TextArea
          label="Dark overlay over the slides (CSS gradient / color)"
          value={slideshow.overlay || ''}
          onChange={(overlay) => setSlideshow({ overlay })}
          rows={2}
          placeholder="linear-gradient(90deg, rgba(8,18,34,.85), rgba(8,18,34,.35))"
        />
      </Group>

      <Group title="Animated single-line diagram board" open>
        <ShowToggle hidden={board.hidden} onChange={(hidden) => setBoard({ hidden })} label="Show diagram board" />
        <SvgFileField
          label="Diagram illustration (SVG)"
          value={board.svgUrl}
          onChange={(svgUrl) => setBoard({ svgUrl })}
        />
        <TextArea
          label="Alt text (accessible description of the diagram)"
          value={board.alt || ''}
          onChange={(alt) => setBoard({ alt })}
          rows={3}
        />
      </Group>
      <SurfaceGroup
        title="Diagram board surface & glassmorphism"
        value={board.surface}
        onChange={(surface) => setBoard({ surface })}
      />

      <Group title="Photo credit">
        <ShowToggle hidden={credit.hidden} onChange={(hidden) => setCredit({ hidden })} label="Show photo credit" />
        <TextInput label="Credit text" value={credit.text || ''} onChange={(text) => setCredit({ text })} />
      </Group>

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
/* 2. engineering_stats                                                */
/* ------------------------------------------------------------------ */

const STATS_STYLE_KEYS = [
  { key: 'value', label: 'Number' },
  { key: 'suffix', label: 'Suffix' },
  { key: 'label', label: 'Label' },
] as const;

function EngineeringStatsEditor({ content: c, onChange }: EditorProps<EngineeringStatsContent>) {
  const set = (p: Partial<EngineeringStatsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Statistics" open>
        <ListEditor<EngineeringStatItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add statistic"
          create={defaultEngineeringStatItem}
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
/* 3. engineering_studio                                               */
/* ------------------------------------------------------------------ */

const STUDIO_STYLE_KEYS = [
  { key: 'tab', label: 'Sheet tabs' },
  { key: 'layer', label: 'Layer toggles' },
  { key: 'tool', label: 'Zoom / redraw tool buttons' },
  { key: 'hint', label: 'Mobile hint' },
  { key: 'infoKicker', label: 'Info panel kicker' },
  { key: 'infoTitle', label: 'Info panel title' },
  { key: 'infoBody', label: 'Info panel body' },
  { key: 'requestBtn', label: 'Request drawing button' },
] as const;

const LAYER_KEY_OPTIONS: { value: EngineeringStudioLayerKey; label: string }[] = [
  { value: 'eq', label: 'eq — Equipment' },
  { value: 'wr', label: 'wr — Wiring' },
  { value: 'dm', label: 'dm — Dimensions' },
  { value: 'tx', label: 'tx — Labels' },
];

function isLayerKey(v: string): v is EngineeringStudioLayerKey {
  return v === 'eq' || v === 'wr' || v === 'dm' || v === 'tx';
}

function StudioSheetsGroup({
  value,
  onChange,
}: {
  value?: EngineeringStudioSheet[];
  onChange: (v: EngineeringStudioSheet[]) => void;
}) {
  return (
    <Group title="Drawing sheets (tabs)" description="Each sheet is a sample drawing with clickable parts" open>
      <ListEditor<EngineeringStudioSheet>
        label=""
        items={value || []}
        onChange={onChange}
        addLabel="+ Add sheet"
        create={defaultEngineeringStudioSheet}
        itemTitle={(s, i) => `${i + 1}. ${s.label || 'Sheet'} (${(s.parts || []).length} parts)`}
        renderItem={(s, patch) => (
          <>
            <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} label="Show this sheet" />
            <div className="admin-form-grid">
              <TextInput label="Tab label" value={s.label || ''} onChange={(label) => patch({ ...s, label })} />
              <TextInput label="Alt text" value={s.alt || ''} onChange={(alt) => patch({ ...s, alt })} />
            </div>
            <SvgFileField
              label="Sample drawing (SVG)"
              value={s.svgUrl}
              onChange={(svgUrl) => patch({ ...s, svgUrl })}
              hint="Parts are hotspots overlaid on the drawing, in document order"
            />
            <TextInput
              label="Drawing URL (manual path / external URL)"
              value={s.svgUrl || ''}
              onChange={(svgUrl) => patch({ ...s, svgUrl })}
              placeholder="/images/engineering/studio-sheet-0.svg"
            />
            <ListEditor<EngineeringStudioPart>
              label="Parts (hotspots, in document order)"
              items={s.parts || []}
              onChange={(parts) => patch({ ...s, parts })}
              addLabel="+ Add part"
              create={defaultEngineeringStudioPart}
              itemTitle={(p, i) => `${i + 1}. ${p.name || 'Part'}`}
              renderItem={(p, partPatch) => (
                <>
                  <ShowToggle hidden={p.hidden} onChange={(hidden) => partPatch({ ...p, hidden })} />
                  <TextInput label="Name" value={p.name || ''} onChange={(name) => partPatch({ ...p, name })} />
                  <TextArea
                    label="Description (shown in the info panel)"
                    value={p.description || ''}
                    onChange={(description) => partPatch({ ...p, description })}
                    rows={3}
                  />
                </>
              )}
            />
          </>
        )}
      />
    </Group>
  );
}

function EngineeringStudioEditor({ content: c, onChange }: EditorProps<EngineeringStudioContent>) {
  const set = (p: Partial<EngineeringStudioContent>) => onChange({ ...c, ...p });
  const zoom: EngineeringStudioZoom = c.zoom || {};
  const setZoom = (p: Partial<EngineeringStudioZoom>) => set({ zoom: { ...zoom, ...p } });
  const info: EngineeringStudioInfo = c.info || {};
  const setInfo = (p: Partial<EngineeringStudioInfo>) => set({ info: { ...info, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <StudioSheetsGroup value={c.sheets} onChange={(sheets) => set({ sheets })} />

      <Group title="Viewer behaviour">
        <div className="admin-form-grid">
          <NumberInput
            label="Sheet shown on load (0 = first)"
            value={c.defaultSheet ?? 0}
            onChange={(defaultSheet) => set({ defaultSheet: defaultSheet ?? 0 })}
            min={0}
            step={1}
          />
          <TextInput
            label="Tabs accessible label (aria-label)"
            value={c.tabsAriaLabel || ''}
            onChange={(tabsAriaLabel) => set({ tabsAriaLabel })}
            placeholder="Sample drawings"
          />
        </div>
        <TextInput
          label="Mobile hint (under the toolbar)"
          value={c.hint || ''}
          onChange={(hint) => set({ hint })}
        />
      </Group>

      <Group title="Layer toggles" open>
        <ShowToggle
          hidden={c.layersHidden}
          onChange={(layersHidden) => set({ layersHidden })}
          label="Show layer toggles"
        />
        <ListEditor<EngineeringStudioLayer>
          label=""
          items={c.layers || []}
          onChange={(layers) => set({ layers })}
          addLabel="+ Add layer"
          create={() => ({ key: 'eq', label: 'New layer', defaultOn: true })}
          itemTitle={(l, i) => `${i + 1}. ${l.label || l.key}`}
          renderItem={(l, patch) => (
            <>
              <ShowToggle hidden={l.hidden} onChange={(hidden) => patch({ ...l, hidden })} />
              <div className="admin-form-grid">
                <SelectInput
                  label="Layer (drawing group it controls)"
                  value={l.key}
                  onChange={(key) => {
                    if (isLayerKey(key)) patch({ ...l, key });
                  }}
                  options={LAYER_KEY_OPTIONS}
                />
                <TextInput label="Label" value={l.label || ''} onChange={(label) => patch({ ...l, label })} />
                <Field label="Initial state">
                  <Toggle
                    label="Visible on load"
                    checked={l.defaultOn !== false}
                    onChange={(defaultOn) => patch({ ...l, defaultOn })}
                  />
                </Field>
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Zoom & redraw toolbar" open>
        <ShowToggle hidden={zoom.hidden} onChange={(hidden) => setZoom({ hidden })} label="Show zoom toolbar" />
        <div className="admin-form-grid">
          <TextInput
            label="Zoom out label"
            value={zoom.outLabel || ''}
            onChange={(outLabel) => setZoom({ outLabel })}
            placeholder="−"
          />
          <TextInput
            label="Zoom out aria-label"
            value={zoom.outAriaLabel || ''}
            onChange={(outAriaLabel) => setZoom({ outAriaLabel })}
            placeholder="Zoom out"
          />
          <TextInput
            label="Zoom in label"
            value={zoom.inLabel || ''}
            onChange={(inLabel) => setZoom({ inLabel })}
            placeholder="+"
          />
          <TextInput
            label="Zoom in aria-label"
            value={zoom.inAriaLabel || ''}
            onChange={(inAriaLabel) => setZoom({ inAriaLabel })}
            placeholder="Zoom in"
          />
          <TextInput
            label="Fit label"
            value={zoom.fitLabel || ''}
            onChange={(fitLabel) => setZoom({ fitLabel })}
            placeholder="Fit"
          />
          <TextInput
            label="Redraw label"
            value={zoom.redrawLabel || ''}
            onChange={(redrawLabel) => setZoom({ redrawLabel })}
            placeholder="▶ Redraw"
          />
          <NumberInput
            label="Minimum zoom"
            value={zoom.minZoom}
            onChange={(minZoom) => setZoom({ minZoom })}
            min={0.25}
            step={0.25}
            placeholder="1"
          />
          <NumberInput
            label="Maximum zoom"
            value={zoom.maxZoom}
            onChange={(maxZoom) => setZoom({ maxZoom })}
            min={1}
            step={0.25}
            placeholder="4"
          />
          <NumberInput
            label="Zoom step"
            value={zoom.step}
            onChange={(step) => setZoom({ step })}
            min={0.05}
            step={0.05}
            placeholder="0.25"
          />
        </div>
      </Group>

      <Group title="Part info panel & request button" open>
        <div className="admin-form-grid">
          <TextInput
            label="Kicker (small caps label)"
            value={info.kicker || ''}
            onChange={(kicker) => setInfo({ kicker })}
            placeholder="SELECTED"
          />
          <TextInput label="Default title" value={info.title || ''} onChange={(title) => setInfo({ title })} />
        </div>
        <TextArea
          label="Default body"
          value={info.body || ''}
          onChange={(body) => setInfo({ body })}
          rows={3}
        />
        <ShowToggle
          hidden={info.requestHidden}
          onChange={(requestHidden) => setInfo({ requestHidden })}
          label="Show request button"
        />
        <div className="admin-form-grid">
          <TextInput
            label="Request button label"
            value={info.requestLabel || ''}
            onChange={(requestLabel) => setInfo({ requestLabel })}
          />
          <TextInput
            label="Request button link"
            value={info.requestHref || ''}
            onChange={(requestHref) => setInfo({ requestHref })}
            placeholder="#brief"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Info panel surface & glassmorphism"
        value={info.surface}
        onChange={(surface) => setInfo({ surface })}
      />
      <SurfaceGroup
        title="Drawing viewer surface"
        value={c.viewerStyle}
        onChange={(viewerStyle) => set({ viewerStyle })}
      />
      <StylesGroup keys={STUDIO_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. engineering_compare                                              */
/* ------------------------------------------------------------------ */

const COMPARE_STYLE_KEYS = [
  { key: 'sketchLabel', label: 'Sketch label' },
  { key: 'drawingLabel', label: 'Drawing label' },
  { key: 'handle', label: 'Slider handle' },
] as const;

function EngineeringCompareEditor({ content: c, onChange }: EditorProps<EngineeringCompareContent>) {
  const set = (p: Partial<EngineeringCompareContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Sketch (before)" open>
        <TextInput
          label="Label"
          value={c.sketchLabel || ''}
          onChange={(sketchLabel) => set({ sketchLabel })}
          placeholder="YOUR SKETCH"
        />
        <SvgFileField
          label="Sketch illustration (SVG)"
          value={c.sketchSvgUrl}
          onChange={(sketchSvgUrl) => set({ sketchSvgUrl })}
        />
        <TextInput label="Alt text" value={c.sketchAlt || ''} onChange={(sketchAlt) => set({ sketchAlt })} />
      </Group>
      <Group title="Finished drawing (after)" open>
        <TextInput
          label="Label"
          value={c.drawingLabel || ''}
          onChange={(drawingLabel) => set({ drawingLabel })}
          placeholder="OUR DRAWING"
        />
        <SvgFileField
          label="Drawing illustration (SVG)"
          value={c.drawingSvgUrl}
          onChange={(drawingSvgUrl) => set({ drawingSvgUrl })}
        />
        <TextInput label="Alt text" value={c.drawingAlt || ''} onChange={(drawingAlt) => set({ drawingAlt })} />
      </Group>
      <Group title="Slider handle & frame">
        <div className="admin-form-grid">
          <NumberInput
            label="Handle position on load (%)"
            value={c.initialPercent}
            onChange={(initialPercent) => set({ initialPercent })}
            min={0}
            max={100}
            step={1}
            placeholder="50"
          />
          <TextInput
            label="Handle accessible label (aria-label)"
            value={c.handleAriaLabel || ''}
            onChange={(handleAriaLabel) => set({ handleAriaLabel })}
          />
          <ColorInput
            label="Handle color"
            value={c.handleColor || ''}
            onChange={(handleColor) => set({ handleColor })}
          />
          <TextInput
            label="Frame aspect ratio"
            value={c.aspectRatio || ''}
            onChange={(aspectRatio) => set({ aspectRatio })}
            placeholder="2/1"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Comparison frame surface"
        value={c.frameStyle}
        onChange={(frameStyle) => set({ frameStyle })}
      />
      <StylesGroup keys={COMPARE_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. engineering_approach                                             */
/* ------------------------------------------------------------------ */

const APPROACH_STYLE_KEYS = [
  { key: 'num', label: 'Step number' },
  { key: 'title', label: 'Step title' },
  { key: 'body', label: 'Step body' },
  { key: 'caption', label: 'Photo caption' },
] as const;

function EngineeringApproachEditor({ content: c, onChange }: EditorProps<EngineeringApproachContent>) {
  const set = (p: Partial<EngineeringApproachContent>) => onChange({ ...c, ...p });
  const photo: EngineeringApproachPhoto = c.photo || {};
  const setPhoto = (p: Partial<EngineeringApproachPhoto>) => set({ photo: { ...photo, ...p } });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Process steps" open>
        <ListEditor<EngineeringApproachStep>
          label=""
          items={c.steps || []}
          onChange={(steps) => set({ steps })}
          addLabel="+ Add step"
          create={defaultEngineeringApproachStep}
          itemTitle={(s, i) => `${s.num || i + 1} · ${s.title?.text || 'Step'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Step number" value={s.num || ''} onChange={(num) => patch({ ...s, num })} />
                <ColorInput
                  label="Accent color"
                  value={s.accentColor || ''}
                  onChange={(accentColor) => patch({ ...s, accentColor })}
                />
              </div>
              <TextElementEditor
                label="Title"
                value={s.title}
                onChange={(title) => patch({ ...s, title: title as TextEl })}
              />
              <TextElementEditor
                label="Body"
                multiline
                value={s.body}
                onChange={(body) => patch({ ...s, body: body as TextEl })}
              />
            </>
          )}
        />
      </Group>

      <Group title="Approach photo" open>
        <ShowToggle hidden={photo.hidden} onChange={(hidden) => setPhoto({ hidden })} label="Show photo" />
        <ImageField label="Photo" value={photo.image} onChange={(image) => setPhoto({ image })} />
        <VideoField
          label="Video (optional, overrides photo)"
          value={photo.video}
          onChange={(video) => setPhoto({ video })}
        />
        <div className="admin-form-grid">
          <TextInput label="Alt text" value={photo.alt || ''} onChange={(alt) => setPhoto({ alt })} />
          <TextInput
            label="Caption"
            value={photo.caption || ''}
            onChange={(caption) => setPhoto({ caption })}
          />
          <TextInput
            label="Aspect ratio"
            value={photo.aspectRatio || ''}
            onChange={(aspectRatio) => setPhoto({ aspectRatio })}
            placeholder="4/3"
          />
        </div>
      </Group>

      <Group title="Grid layout">
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
            placeholderColumns="4"
          />
        </div>
      </Group>
      <SurfaceGroup title="Step card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />
      <StylesGroup keys={APPROACH_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6. engineering_services                                             */
/* ------------------------------------------------------------------ */

const SERVICES_STYLE_KEYS = [
  { key: 'cardTitle', label: 'Service card title' },
  { key: 'cardBody', label: 'Service card body' },
  { key: 'galleryCaption', label: 'Gallery caption' },
  { key: 'gallerySubCaption', label: 'Gallery sub-caption' },
] as const;

function EngineeringServicesEditor({ content: c, onChange }: EditorProps<EngineeringServicesContent>) {
  const set = (p: Partial<EngineeringServicesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <Group title="Drawing gallery" open>
        <ShowToggle
          hidden={c.galleryHidden}
          onChange={(galleryHidden) => set({ galleryHidden })}
          label="Show gallery"
        />
        <ListEditor<EngineeringGalleryItem>
          label=""
          items={c.gallery || []}
          onChange={(gallery) => set({ gallery })}
          addLabel="+ Add gallery item"
          create={defaultEngineeringGalleryItem}
          itemTitle={(it, i) => `${i + 1}. ${it.caption || 'Gallery item'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <SvgFileField
                label="Illustration (SVG)"
                value={it.svgUrl}
                onChange={(svgUrl) => patch({ ...it, svgUrl })}
              />
              <ImageField
                label="Photo (optional, overrides SVG)"
                value={it.image}
                onChange={(image) => patch({ ...it, image })}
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
        <div className="admin-form-grid">
          <NumberInput
            label="Gallery columns"
            value={c.galleryColumns}
            onChange={(galleryColumns) => set({ galleryColumns })}
            min={1}
            max={6}
            placeholder="3"
          />
          <TextInput
            label="Gallery aspect ratio"
            value={c.galleryAspectRatio || ''}
            onChange={(galleryAspectRatio) => set({ galleryAspectRatio })}
            placeholder="4/3"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Gallery frame surface"
        value={c.galleryStyle}
        onChange={(galleryStyle) => set({ galleryStyle })}
      />

      <Group title="Service cards" open>
        <ListEditor<EngineeringServiceCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="+ Add service"
          create={defaultEngineeringServiceCard}
          itemTitle={(card, i) => `${i + 1}. ${card.title?.text || 'Service'}`}
          renderItem={(card, patch) => (
            <>
              <ShowToggle hidden={card.hidden} onChange={(hidden) => patch({ ...card, hidden })} />
              <div className="admin-form-grid">
                <ColorInput
                  label="Accent color (border, icon, glow)"
                  value={card.accentColor || ''}
                  onChange={(accentColor) => patch({ ...card, accentColor })}
                />
                <TextInput
                  label="Card link (optional)"
                  value={card.href || ''}
                  onChange={(href) => patch({ ...card, href })}
                  placeholder="/engineering#brief"
                />
              </div>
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
      <StylesGroup keys={SERVICES_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 7. engineering_deliverables                                         */
/* ------------------------------------------------------------------ */

const DELIVERABLES_STYLE_KEYS = [
  { key: 'cardTitle', label: 'Document card title' },
  { key: 'cardBody', label: 'Document card body' },
  { key: 'metaLabel', label: 'Meta labels (Stage / Used for)' },
  { key: 'metaValue', label: 'Meta values' },
  { key: 'verifyTitle', label: 'Verify list title' },
  { key: 'verifyItem', label: 'Verify list items' },
  { key: 'chip', label: 'Tool / vertical chips' },
  { key: 'verifyNote', label: 'Verify note' },
  { key: 'capacityTitle', label: 'Capacity CTA title' },
  { key: 'capacityBody', label: 'Capacity CTA body' },
  { key: 'capacityBtn', label: 'Capacity CTA button' },
] as const;

function EngineeringDeliverablesEditor({ content: c, onChange }: EditorProps<EngineeringDeliverablesContent>) {
  const set = (p: Partial<EngineeringDeliverablesContent>) => onChange({ ...c, ...p });
  const timeline: EngineeringTimeline = c.timeline || {};
  const setTimeline = (p: Partial<EngineeringTimeline>) => set({ timeline: { ...timeline, ...p } });
  const list: EngineeringVerifyList = c.list || {};
  const setList = (p: Partial<EngineeringVerifyList>) => set({ list: { ...list, ...p } });
  const tools: EngineeringVerifyChips = c.tools || {};
  const setTools = (p: Partial<EngineeringVerifyChips>) => set({ tools: { ...tools, ...p } });
  const capacity: EngineeringCapacityCta = c.capacity || {};
  const setCapacity = (p: Partial<EngineeringCapacityCta>) => set({ capacity: { ...capacity, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <Group title="Project path timeline" open>
        <ShowToggle
          hidden={timeline.hidden}
          onChange={(hidden) => setTimeline({ hidden })}
          label="Show project path"
        />
        <SvgFileField
          label="Project path illustration (SVG)"
          value={timeline.svgUrl}
          onChange={(svgUrl) => setTimeline({ svgUrl })}
        />
        <TextInput label="Alt text" value={timeline.alt || ''} onChange={(alt) => setTimeline({ alt })} />
        <ListEditor<EngineeringTimelineStep>
          label="Step labels (accessible fallback; the illustration is the visual)"
          items={timeline.steps || []}
          onChange={(steps) => setTimeline({ steps })}
          addLabel="+ Add step"
          create={defaultEngineeringTimelineStep}
          itemTitle={(s, i) => `${s.num || i + 1} · ${s.label || 'Step'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Number" value={s.num || ''} onChange={(num) => patch({ ...s, num })} />
                <TextInput label="Label" value={s.label || ''} onChange={(label) => patch({ ...s, label })} />
              </div>
            </>
          )}
        />
      </Group>
      <SurfaceGroup
        title="Project path surface"
        value={timeline.surface}
        onChange={(surface) => setTimeline({ surface })}
      />

      <Group title="Document cards" open>
        <div className="admin-form-grid">
          <TextInput
            label="“Stage” meta label"
            value={c.stageLabel || ''}
            onChange={(stageLabel) => set({ stageLabel })}
            placeholder="Stage"
          />
          <TextInput
            label="“Used for” meta label"
            value={c.usedForLabel || ''}
            onChange={(usedForLabel) => set({ usedForLabel })}
            placeholder="Used for"
          />
        </div>
        <ListEditor<EngineeringDeliverableItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add document"
          create={defaultEngineeringDeliverableItem}
          itemTitle={(it, i) => `${i + 1}. ${it.title || 'Document'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Title" value={it.title || ''} onChange={(title) => patch({ ...it, title })} />
                <ColorInput
                  label="Accent color"
                  value={it.accentColor || ''}
                  onChange={(accentColor) => patch({ ...it, accentColor })}
                />
                <TextInput
                  label="Stage (meta value 1)"
                  value={it.stage || ''}
                  onChange={(stage) => patch({ ...it, stage })}
                  placeholder="Design"
                />
                <TextInput
                  label="Used for (meta value 2)"
                  value={it.usedFor || ''}
                  onChange={(usedFor) => patch({ ...it, usedFor })}
                  placeholder="Approvals"
                />
              </div>
              <TextArea label="Body" value={it.body || ''} onChange={(body) => patch({ ...it, body })} rows={3} />
              <SvgIconField value={it.icon} onChange={(icon) => patch({ ...it, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={it.iconImage}
                onChange={(iconImage) => patch({ ...it, iconImage })}
              />
            </>
          )}
        />
        <div className="admin-form-grid">
          <GridFields
            columns={c.columns}
            gap={c.gap}
            onColumns={(columns) => set({ columns })}
            onGap={(gap) => set({ gap })}
          />
        </div>
      </Group>
      <SurfaceGroup title="Document card surface" value={c.cardStyle} onChange={(cardStyle) => set({ cardStyle })} />

      <Group title="Verify box — list (kind: list)" open>
        <ShowToggle hidden={list.hidden} onChange={(hidden) => setList({ hidden })} label="Show this box" />
        <TextInput label="Title" value={list.title || ''} onChange={(title) => setList({ title })} />
        <StringListEditor label="List items" items={list.items || []} onChange={(items) => setList({ items })} />
      </Group>

      <Group title="Verify box — chips (kind: chips)" open>
        <ShowToggle hidden={tools.hidden} onChange={(hidden) => setTools({ hidden })} label="Show this box" />
        <TextInput label="Title" value={tools.title || ''} onChange={(title) => setTools({ title })} />
        <StringListEditor label="Chips" items={tools.chips || []} onChange={(chips) => setTools({ chips })} />
        <TextArea
          label="Note (below the chips)"
          value={tools.note || ''}
          onChange={(note) => setTools({ note })}
          rows={2}
        />
      </Group>
      <SurfaceGroup
        title="Verify boxes surface"
        value={c.verifyStyle}
        onChange={(verifyStyle) => set({ verifyStyle })}
      />

      <Group title="Capacity call-to-action" open>
        <ShowToggle
          hidden={capacity.hidden}
          onChange={(hidden) => setCapacity({ hidden })}
          label="Show capacity CTA"
        />
        <TextInput label="Title" value={capacity.title || ''} onChange={(title) => setCapacity({ title })} />
        <TextArea label="Body" value={capacity.body || ''} onChange={(body) => setCapacity({ body })} rows={2} />
        <div className="admin-form-grid">
          <TextInput
            label="Button label"
            value={capacity.ctaLabel || ''}
            onChange={(ctaLabel) => setCapacity({ ctaLabel })}
          />
          <TextInput
            label="Button link (mailto: or URL)"
            value={capacity.ctaHref || ''}
            onChange={(ctaHref) => setCapacity({ ctaHref })}
            placeholder="mailto:info@zigma-technologies.com"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Capacity CTA surface"
        value={capacity.surface}
        onChange={(surface) => setCapacity({ surface })}
      />

      <StylesGroup keys={DELIVERABLES_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8. engineering_brief                                                */
/* ------------------------------------------------------------------ */

const BRIEF_STYLE_KEYS = [
  { key: 'stepNum', label: 'Step number' },
  { key: 'question', label: 'Question' },
  { key: 'control', label: 'Select / checkbox control' },
  { key: 'sheetTitle', label: 'Summary sheet title' },
  { key: 'progress', label: 'Progress text' },
  { key: 'summaryLabel', label: 'Summary row labels' },
  { key: 'summaryValue', label: 'Summary row values' },
  { key: 'contactLabel', label: 'Contact field label' },
  { key: 'emailBtn', label: 'Email button' },
  { key: 'copyBtn', label: 'Copy button' },
  { key: 'phoneNote', label: 'Phone note' },
] as const;

function BriefFieldEditor({
  field: f,
  patch,
}: {
  field: EngineeringBriefField;
  patch: (next: EngineeringBriefField) => void;
}) {
  const type: EngineeringBriefFieldType = f.type === 'checkbox-multi' ? 'checkbox-multi' : 'select';
  return (
    <>
      <ShowToggle hidden={f.hidden} onChange={(hidden) => patch({ ...f, hidden })} label="Show this question" />
      <div className="admin-form-grid">
        <TextInput
          label="Key (stable ID: need, fac, loc, stage, when…)"
          value={f.key}
          onChange={(key) => patch({ ...f, key })}
        />
        <TextInput
          label="Form control name"
          value={f.name || ''}
          onChange={(name) => patch({ ...f, name })}
        />
        <SelectInput
          label="Control type"
          value={type}
          onChange={(next) => patch({ ...f, type: next === 'checkbox-multi' ? 'checkbox-multi' : 'select' })}
          options={[
            { value: 'select', label: 'Select (single choice)' },
            { value: 'checkbox-multi', label: 'Checkbox menu (multiple choice)' },
          ]}
        />
        <TextInput
          label="Summary row label"
          value={f.summaryLabel || ''}
          onChange={(summaryLabel) => patch({ ...f, summaryLabel })}
          placeholder="Services"
        />
        <TextInput label="Question" value={f.question || ''} onChange={(question) => patch({ ...f, question })} />
        <TextInput
          label="Placeholder"
          value={f.placeholder || ''}
          onChange={(placeholder) => patch({ ...f, placeholder })}
        />
      </div>

      {type === 'checkbox-multi' ? (
        <ListEditor<EngineeringBriefOptionGroup>
          label="Option groups"
          items={f.groups || []}
          onChange={(groups) => patch({ ...f, groups })}
          addLabel="+ Add group"
          create={() => ({ group: 'New group', options: ['Option one'] })}
          itemTitle={(g, i) => `${i + 1}. ${g.group || 'Group'} (${(g.options || []).length})`}
          renderItem={(g, gPatch) => (
            <>
              <TextInput label="Group heading" value={g.group || ''} onChange={(group) => gPatch({ ...g, group })} />
              <StringListEditor
                label="Options"
                items={g.options || []}
                onChange={(options) => gPatch({ ...g, options })}
              />
            </>
          )}
        />
      ) : (
        <>
          <ListEditor<EngineeringBriefOptGroup>
            label="Grouped options (optgroups)"
            items={f.optgroups || []}
            onChange={(optgroups) => patch({ ...f, optgroups })}
            addLabel="+ Add option group"
            create={() => ({ label: 'New group', options: ['Option one'] })}
            itemTitle={(g, i) => `${i + 1}. ${g.label || 'Group'} (${(g.options || []).length})`}
            renderItem={(g, gPatch) => (
              <>
                <TextInput label="Group label" value={g.label || ''} onChange={(label) => gPatch({ ...g, label })} />
                <StringListEditor
                  label="Options"
                  items={g.options || []}
                  onChange={(options) => gPatch({ ...g, options })}
                />
              </>
            )}
          />
          <StringListEditor
            label="Flat options (used when there are no option groups)"
            items={f.options || []}
            onChange={(options) => patch({ ...f, options })}
          />
        </>
      )}
    </>
  );
}

function EngineeringBriefEditor({ content: c, onChange }: EditorProps<EngineeringBriefContent>) {
  const set = (p: Partial<EngineeringBriefContent>) => onChange({ ...c, ...p });
  const sheet: EngineeringBriefSheet = c.sheet || {};
  const setSheet = (p: Partial<EngineeringBriefSheet>) => set({ sheet: { ...sheet, ...p } });
  const contact: EngineeringBriefContact = c.contact || {};
  const setContact = (p: Partial<EngineeringBriefContact>) => set({ contact: { ...contact, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      <Group title="Brief questions" description="Checkbox menus and selects with their options" open>
        <ListEditor<EngineeringBriefField>
          label=""
          items={c.fields || []}
          onChange={(fields) => set({ fields })}
          addLabel="+ Add question"
          create={defaultEngineeringBriefField}
          itemTitle={(f, i) => `${i + 1}. ${f.question || f.key || 'Question'}`}
          renderItem={(f, patch) => <BriefFieldEditor field={f} patch={patch} />}
        />
      </Group>
      <SurfaceGroup title="Form surface" value={c.formStyle} onChange={(formStyle) => set({ formStyle })} />

      <Group title="Summary sheet" open>
        <div className="admin-form-grid">
          <TextInput label="Title" value={sheet.title || ''} onChange={(title) => setSheet({ title })} />
          <TextInput
            label="Progress template ({done} and {total} are replaced)"
            value={sheet.progressTemplate || ''}
            onChange={(progressTemplate) => setSheet({ progressTemplate })}
            placeholder="{done} of {total} steps done"
          />
          <TextInput
            label="Empty value label"
            value={sheet.emptyValueLabel || ''}
            onChange={(emptyValueLabel) => setSheet({ emptyValueLabel })}
            placeholder="—"
          />
          <Field label="Desktop behaviour">
            <Toggle
              label="Keep summary sticky while scrolling"
              checked={sheet.sticky !== false}
              onChange={(sticky) => setSheet({ sticky })}
            />
          </Field>
        </div>
      </Group>
      <SurfaceGroup
        title="Summary sheet surface & glassmorphism"
        value={sheet.surface}
        onChange={(surface) => setSheet({ surface })}
      />

      <Group title="Contact & send" open>
        <div className="admin-form-grid">
          <TextInput
            label="Name / contact field label"
            value={contact.nameLabel || ''}
            onChange={(nameLabel) => setContact({ nameLabel })}
          />
          <TextInput
            label="Name field placeholder"
            value={contact.namePlaceholder || ''}
            onChange={(namePlaceholder) => setContact({ namePlaceholder })}
          />
          <TextInput
            label="Email summary to (inbox)"
            value={contact.emailTo || ''}
            onChange={(emailTo) => setContact({ emailTo })}
            placeholder="info@zigma-technologies.com"
          />
          <TextInput
            label="Email subject"
            value={contact.emailSubject || ''}
            onChange={(emailSubject) => setContact({ emailSubject })}
          />
          <TextInput
            label="Email button label"
            value={contact.emailButtonLabel || ''}
            onChange={(emailButtonLabel) => setContact({ emailButtonLabel })}
          />
          <TextInput
            label="Copy button label"
            value={contact.copyButtonLabel || ''}
            onChange={(copyButtonLabel) => setContact({ copyButtonLabel })}
          />
          <TextInput
            label="Copied confirmation label"
            value={contact.copiedLabel || ''}
            onChange={(copiedLabel) => setContact({ copiedLabel })}
          />
        </div>
        <div className="admin-form-grid">
          <TextInput
            label="Text before phone"
            value={contact.phoneBefore || ''}
            onChange={(phoneBefore) => setContact({ phoneBefore })}
          />
          <TextInput
            label="Phone label"
            value={contact.phoneLabel || ''}
            onChange={(phoneLabel) => setContact({ phoneLabel })}
          />
          <TextInput
            label="Phone link (href)"
            value={contact.phoneHref || ''}
            onChange={(phoneHref) => setContact({ phoneHref })}
            placeholder="tel:+91…"
          />
          <TextInput
            label="Text after phone"
            value={contact.phoneAfter || ''}
            onChange={(phoneAfter) => setContact({ phoneAfter })}
          />
        </div>
      </Group>

      <StylesGroup keys={BRIEF_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 9. engineering_commitment                                           */
/* ------------------------------------------------------------------ */

const COMMITMENT_STYLE_KEYS = [
  { key: 'eyebrow', label: 'Eyebrow' },
  { key: 'title', label: 'Heading' },
  { key: 'body', label: 'Intro body' },
  { key: 'itemTitle', label: 'Commitment title' },
  { key: 'itemBody', label: 'Commitment body' },
] as const;

function EngineeringCommitmentEditor({ content: c, onChange }: EditorProps<EngineeringCommitmentContent>) {
  const set = (p: Partial<EngineeringCommitmentContent>) => onChange({ ...c, ...p });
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
      </Group>
      <Group title="Commitments" open>
        <ListEditor<EngineeringCommitmentItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add commitment"
          create={defaultEngineeringCommitmentItem}
          itemTitle={(it, i) => `${i + 1}. ${it.title?.text || 'Commitment'}`}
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
      <Group title="Icon styling">
        <div className="admin-form-grid">
          <ColorInput
            label="Icon box background"
            value={c.iconBg || ''}
            onChange={(iconBg) => set({ iconBg })}
          />
          <ColorInput label="Icon color" value={c.iconColor || ''} onChange={(iconColor) => set({ iconColor })} />
        </div>
      </Group>
      <SurfaceGroup title="Commitment item surface" value={c.itemStyle} onChange={(itemStyle) => set({ itemStyle })} />
      <StylesGroup keys={COMMITMENT_STYLE_KEYS} value={c.styles} onChange={(styles) => set({ styles })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 10. engineering_cta                                                 */
/* ------------------------------------------------------------------ */

const CTA_STYLE_KEYS = [
  { key: 'title', label: 'Heading' },
  { key: 'body', label: 'Body' },
] as const;

function EngineeringCtaEditor({ content: c, onChange }: EditorProps<EngineeringCtaContent>) {
  const set = (p: Partial<EngineeringCtaContent>) => onChange({ ...c, ...p });
  const orb: EngineeringCtaOrb = c.orb || {};
  const setOrb = (p: Partial<EngineeringCtaOrb>) => set({ orb: { ...orb, ...p } });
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
        <ImageField label="Background image" value={c.bgImage} onChange={(bgImage) => set({ bgImage })} />
      </Group>
      <Group title="Action buttons" open>
        <CtaListEditor value={(c.buttons || []) as CtaButton[]} onChange={(buttons) => set({ buttons })} />
      </Group>
      <Group title="Decorative glow orb">
        <ShowToggle hidden={orb.hidden} onChange={(hidden) => setOrb({ hidden })} label="Show glow orb" />
        <div className="admin-form-grid">
          <ColorInput label="Orb color" value={orb.color || ''} onChange={(color) => setOrb({ color })} />
          <TextInput
            label="Size"
            value={orb.size || ''}
            onChange={(size) => setOrb({ size })}
            placeholder="420px"
          />
          <TextInput
            label="Bottom offset"
            value={orb.bottom || ''}
            onChange={(bottom) => setOrb({ bottom })}
            placeholder="-180px"
          />
          <TextInput
            label="Right offset"
            value={orb.right || ''}
            onChange={(right) => setOrb({ right })}
            placeholder="-80px"
          />
          <TextInput
            label="Opacity (0–1)"
            value={orb.opacity || ''}
            onChange={(opacity) => setOrb({ opacity })}
            placeholder="0.2"
          />
        </div>
      </Group>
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

export default createSectionFamilyEditor<EngineeringSectionType>({
  withDefaults: withEngineeringDefaults,
  editors: {
    engineering_hero: EngineeringHeroEditor,
    engineering_stats: EngineeringStatsEditor,
    engineering_studio: EngineeringStudioEditor,
    engineering_compare: EngineeringCompareEditor,
    engineering_approach: EngineeringApproachEditor,
    engineering_services: EngineeringServicesEditor,
    engineering_deliverables: EngineeringDeliverablesEditor,
    engineering_brief: EngineeringBriefEditor,
    engineering_commitment: EngineeringCommitmentEditor,
    engineering_cta: EngineeringCtaEditor,
  },
});
