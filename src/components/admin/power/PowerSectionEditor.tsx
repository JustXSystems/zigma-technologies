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
  POWER_GUIDE_ART_KEYS,
  POWER_GUIDE_ART_LABELS,
  POWER_HERO_SLIDE_ART_LABELS,
  POWER_HERO_SLIDE_KEYS,
  type PowerGuideArtKey,
  type PowerHeroSlideArtKey,
} from '@/lib/power-illustrations';
import {
  POWER_ALL_ICON_PRESETS,
  defaultPowerAmcRow,
  defaultPowerE2eContent,
  defaultPowerE2eStep,
  defaultPowerExpertiseCard,
  defaultPowerGuideItem,
  defaultPowerHeroSlide,
  defaultPowerLaneCard,
  defaultPowerSolutionCard,
  defaultPowerStatItem,
  withPowerDefaults,
  type PowerAmcRow,
  type PowerAmcTableContent,
  type PowerBox,
  type PowerCta,
  type PowerCtaContent,
  type PowerE2eContent,
  type PowerE2eStatPill,
  type PowerE2eStep,
  type PowerE2eVariant,
  type PowerExpertiseCard,
  type PowerExpertiseContent,
  type PowerEyebrow,
  type PowerEyebrowTone,
  type PowerGuideContent,
  type PowerGuideItem,
  type PowerGuideSpec,
  type PowerHead,
  type PowerHeroContent,
  type PowerHeroPanel,
  type PowerHeroReading,
  type PowerHeroSlide,
  type PowerHeroStat,
  type PowerIndustriesContent,
  type PowerLaneCard,
  type PowerLanesContent,
  type PowerOrb,
  type PowerSectionType,
  type PowerSizingBanner,
  type PowerSizingModalConfig,
  type PowerSolutionCard,
  type PowerSolutionsContent,
  type PowerStatItem,
  type PowerStatsContent,
  type PowerSurfaceStyle,
} from '@/lib/power-sections';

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
          {POWER_ALL_ICON_PRESETS.map((p) => (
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

function BoxGroup({ value, onChange }: { value?: PowerBox; onChange: (v: PowerBox) => void }) {
  const b: PowerBox = value || {};
  const set = (p: Partial<PowerBox>) => onChange({ ...b, ...p });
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
  value?: PowerSurfaceStyle;
  onChange: (v: PowerSurfaceStyle) => void;
}) {
  const s: PowerSurfaceStyle = value || {};
  const set = (p: Partial<PowerSurfaceStyle>) => onChange({ ...s, ...p });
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
  value?: PowerEyebrow;
  onChange: (v: PowerEyebrow) => void;
}) {
  const e: PowerEyebrow = value || { text: '' };
  return (
    <>
      <SelectInput
        label="Eyebrow color tone"
        value={e.tone || 'orange'}
        onChange={(tone) => onChange({ ...e, tone: tone as PowerEyebrowTone })}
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

function HeadGroup({
  value,
  onChange,
  includeStrap = false,
}: {
  value?: PowerHead;
  onChange: (v: PowerHead) => void;
  includeStrap?: boolean;
}) {
  const h = value || {};
  const set = (p: Partial<PowerHead>) => onChange({ ...h, ...p });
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
        label="Heading"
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

function CtaGroup({ value, onChange }: { value?: PowerCta; onChange: (v: PowerCta) => void }) {
  const c = value || {};
  const set = (p: Partial<PowerCta>) => onChange({ ...c, ...p });
  return (
    <Group title="Bottom CTA button">
      <ShowToggle hidden={c.hidden} onChange={(hidden) => set({ hidden })} label="Show bottom CTA button" />
      <div className="admin-form-grid">
        <TextInput label="Button label" value={c.label || ''} onChange={(label) => set({ label })} />
        <TextInput label="Link (href)" value={c.href || ''} onChange={(href) => set({ href })} placeholder="#contact" />
        <SelectInput
          label="Button variant"
          value={c.variant || 'primary'}
          onChange={(variant) => set({ variant: variant === 'ghost' ? 'ghost' : 'primary' })}
          options={[
            { value: 'primary', label: 'Primary (filled)' },
            { value: 'ghost', label: 'Ghost (outline)' },
          ]}
        />
      </div>
      <StyleEditor
        title="Button typography & style"
        value={c.style}
        onChange={(style: ElementStyle) => set({ style })}
        allowHide={false}
      />
    </Group>
  );
}

function OrbFields({ value, onChange }: { value?: PowerOrb; onChange: (v: PowerOrb) => void }) {
  const o = value || {};
  const set = (p: Partial<PowerOrb>) => onChange({ ...o, ...p });
  return (
    <>
      <ShowToggle hidden={o.hidden} onChange={(hidden) => set({ hidden })} label="Show glow orb" />
      <div className="admin-form-grid">
        <ColorInput label="Color" value={o.color || ''} onChange={(color) => set({ color })} />
        <TextInput label="Size" value={o.size || ''} onChange={(size) => set({ size })} placeholder="300px" />
        <NumberInput
          label="Opacity (0–1)"
          value={o.opacity ?? 0.25}
          onChange={(opacity) => set({ opacity: opacity ?? 0.25 })}
          step={0.05}
          min={0}
          max={1}
        />
        <TextInput label="Top" value={o.top || ''} onChange={(top) => set({ top })} />
        <TextInput label="Right" value={o.right || ''} onChange={(right) => set({ right })} />
        <TextInput label="Bottom" value={o.bottom || ''} onChange={(bottom) => set({ bottom })} />
        <TextInput label="Left" value={o.left || ''} onChange={(left) => set({ left })} />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 1. power_hero                                                       */
/* ------------------------------------------------------------------ */

function PowerHeroEditor({ content: c, onChange }: EditorProps<PowerHeroContent>) {
  const set = (p: Partial<PowerHeroContent>) => onChange({ ...c, ...p });
  const panel: PowerHeroPanel = c.panel || {};
  const setPanel = (p: Partial<PowerHeroPanel>) => set({ panel: { ...panel, ...p } });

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
          <NumberInput
            label="Slide interval (ms)"
            value={c.autoplayMs ?? 6500}
            onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? 6500 })}
            min={2500}
            step={500}
          />
          <Field label="Slide dots">
            <Toggle
              label="Show progress dots"
              checked={c.showDots !== false}
              onChange={(showDots) => set({ showDots })}
            />
          </Field>
        </div>
      </Group>

      <Group title="Hero slides" open>
        <ListEditor<PowerHeroSlide>
          label=""
          items={c.slides || []}
          onChange={(slides) => set({ slides })}
          addLabel="+ Add slide"
          create={defaultPowerHeroSlide}
          itemTitle={(s, i) => `${i + 1}. ${(s.titleBefore || '') + (s.titleAccent || '') || 'Slide'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Top pill badge" value={s.pill || ''} onChange={(pill) => patch({ ...s, pill })} />
                <TextInput
                  label="Headline (plain prefix)"
                  value={s.titleBefore || ''}
                  onChange={(titleBefore) => patch({ ...s, titleBefore })}
                />
                <TextInput
                  label="Headline (orange accent word)"
                  value={s.titleAccent || ''}
                  onChange={(titleAccent) => patch({ ...s, titleAccent })}
                />
                <TextInput
                  label="Headline (plain suffix)"
                  value={s.titleAfter || ''}
                  onChange={(titleAfter) => patch({ ...s, titleAfter })}
                />
              </div>
              <StringListEditor
                label="Keyword chips"
                items={s.chips || []}
                onChange={(chips) => patch({ ...s, chips })}
              />
              <TextArea
                label="Description"
                value={s.description || ''}
                onChange={(description) => patch({ ...s, description })}
                rows={3}
              />
              <div className="admin-form-grid">
                <TextInput
                  label="Primary button label"
                  value={s.primaryLabel || ''}
                  onChange={(primaryLabel) => patch({ ...s, primaryLabel })}
                />
                <TextInput
                  label="Primary button href"
                  value={s.primaryHref || ''}
                  onChange={(primaryHref) => patch({ ...s, primaryHref })}
                />
                <TextInput
                  label="Secondary button label"
                  value={s.sizingLabel || ''}
                  onChange={(sizingLabel) => patch({ ...s, sizingLabel })}
                />
                <SelectInput
                  label="Secondary button action"
                  value={s.sizingAction || 'modal'}
                  onChange={(sizingAction) =>
                    patch({ ...s, sizingAction: sizingAction === 'link' ? 'link' : 'modal' })
                  }
                  options={[
                    { value: 'modal', label: 'Open UPS Sizing Tool modal' },
                    { value: 'link', label: 'Navigate to href' },
                  ]}
                />
                {s.sizingAction === 'link' ? (
                  <TextInput
                    label="Secondary button href"
                    value={s.sizingHref || ''}
                    onChange={(sizingHref) => patch({ ...s, sizingHref })}
                  />
                ) : null}
                <TextInput
                  label="Text link label"
                  value={s.textLinkLabel || ''}
                  onChange={(textLinkLabel) => patch({ ...s, textLinkLabel })}
                />
                <TextInput
                  label="Text link href"
                  value={s.textLinkHref || ''}
                  onChange={(textLinkHref) => patch({ ...s, textLinkHref })}
                />
              </div>
              <SelectInput
                label="Built-in background illustration"
                value={s.artKey || 'ups_room'}
                onChange={(artKey) => patch({ ...s, artKey: artKey as PowerHeroSlideArtKey })}
                options={POWER_HERO_SLIDE_KEYS.map((k) => ({
                  value: k,
                  label: POWER_HERO_SLIDE_ART_LABELS[k],
                }))}
              />
              <ImageField
                label="Custom slide photo (overrides SVG if set)"
                value={s.image}
                onChange={(image) => patch({ ...s, image })}
              />
              <VideoField
                label="Custom slide video (overrides photo/SVG if set)"
                value={s.video}
                onChange={(video) => patch({ ...s, video })}
              />
              <SelectInput
                label="Slide media fit"
                value={s.artFit || 'cover'}
                onChange={(artFit) => patch({ ...s, artFit: artFit === 'contain' ? 'contain' : 'cover' })}
                options={[
                  { value: 'cover', label: 'Cover (fill frame)' },
                  { value: 'contain', label: 'Contain (show full)' },
                ]}
              />
              <ImageField
                label="Per-slide full-bleed background image (optional)"
                value={s.bgImage}
                onChange={(bgImage) => patch({ ...s, bgImage })}
              />
              <VideoField
                label="Per-slide full-bleed background video (optional)"
                value={s.bgVideo}
                onChange={(bgVideo) => patch({ ...s, bgVideo })}
              />
              <TextArea
                label="Per-slide background overlay gradient (optional)"
                value={s.bgOverlay || ''}
                onChange={(bgOverlay) => patch({ ...s, bgOverlay })}
                rows={2}
                placeholder="e.g. linear-gradient(105deg, rgba(10,22,40,0.9), rgba(10,22,40,0.45))"
              />
              <TextArea
                label="Custom background SVG (optional)"
                value={s.customSvg || ''}
                onChange={(customSvg) => patch({ ...s, customSvg })}
                rows={2}
              />
            </>
          )}
        />
      </Group>

      <Group title="Live UPS Panel (right card)">
        <ShowToggle hidden={panel.hidden} onChange={(hidden) => setPanel({ hidden })} label="Show live UPS panel" />
        <div className="admin-form-grid">
          <TextInput
            label="Badge text"
            value={panel.badgeText || ''}
            onChange={(badgeText) => setPanel({ badgeText })}
          />
          <TextInput
            label="Top-right label"
            value={panel.liveText || ''}
            onChange={(liveText) => setPanel({ liveText })}
          />
          <TextInput
            label="Normal status banner"
            value={panel.statusOkText || ''}
            onChange={(statusOkText) => setPanel({ statusOkText })}
          />
          <TextInput
            label="Mains failure status banner"
            value={panel.statusFailText || ''}
            onChange={(statusFailText) => setPanel({ statusFailText })}
          />
        </div>
        <ImageField
          label="Custom diagram image (overrides built-in animated UPS SVG)"
          value={panel.customImage}
          onChange={(customImage) => setPanel({ customImage })}
        />
        <VideoField
          label="Custom diagram video (overrides image/SVG if set)"
          value={panel.customVideo}
          onChange={(customVideo) => setPanel({ customVideo })}
        />
        <ColorInput
          label="Panel accent color"
          value={panel.accentColor || ''}
          onChange={(accentColor) => setPanel({ accentColor })}
        />
        <TextArea
          label="Custom diagram SVG (optional)"
          value={panel.customSvg || ''}
          onChange={(customSvg) => setPanel({ customSvg })}
          rows={2}
        />
        <ListEditor<PowerHeroReading>
          label=""
          items={panel.readings || []}
          onChange={(readings) => setPanel({ readings })}
          addLabel="+ Add readout cell"
          create={() => ({ label: 'METRIC', okValue: 'OK', failValue: 'ACTIVE' })}
          itemTitle={(r) => `${r.label || 'Metric'}: ${r.okValue || ''}`}
          renderItem={(r, patch) => (
            <div className="admin-form-grid">
              <TextInput label="Label" value={r.label || ''} onChange={(label) => patch({ ...r, label })} />
              <TextInput label="Normal value" value={r.okValue || ''} onChange={(okValue) => patch({ ...r, okValue })} />
              <TextInput
                label="Failure value"
                value={r.failValue || ''}
                onChange={(failValue) => patch({ ...r, failValue })}
              />
              <Field label="Static">
                <Toggle
                  label="Always show Normal value"
                  checked={!!r.isStatic}
                  onChange={(isStatic) => patch({ ...r, isStatic })}
                />
              </Field>
            </div>
          )}
        />
      </Group>

      <Group
        title="Stats strip (legacy)"
        description="Off by default — use the Power · Stats bar section after the hero for the public layout"
      >
        <ShowToggle
          hidden={c.showStats !== true}
          onChange={(hidden) => set({ showStats: !hidden })}
          label="Show embedded stats strip"
        />
        <ListEditor<PowerHeroStat>
          label=""
          items={c.stats || []}
          onChange={(stats) => set({ stats })}
          addLabel="+ Add stat"
          create={() => ({ value: 100, suffix: '+', label: 'New stat' })}
          itemTitle={(s) => `${s.value}${s.suffix || ''} — ${s.label}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <NumberInput
                  label="Number"
                  value={s.value}
                  onChange={(value) => patch({ ...s, value: value ?? 0 })}
                />
                <TextInput
                  label="Suffix"
                  value={s.suffix || ''}
                  onChange={(suffix) => patch({ ...s, suffix })}
                  placeholder="+ or ×7"
                />
                <TextInput label="Label" value={s.label} onChange={(label) => patch({ ...s, label })} />
              </div>
            </>
          )}
        />
      </Group>

      <SurfaceGroup
        title="Live UPS Panel surface & glassmorphism"
        value={c.panelStyle}
        onChange={(panelStyle) => set({ panelStyle })}
      />

      <Group
        title="Hero element typography & styling"
        description="Font, desktop/mobile size, weight, color, spacing & box overrides for every hero element"
      >
        <StyleEditor
          title="Slide pill / badge"
          value={c.styles?.pill}
          onChange={(pill) => set({ styles: { ...c.styles, pill } })}
        />
        <StyleEditor
          title="Hero headline (H1)"
          value={c.styles?.title}
          onChange={(title) => set({ styles: { ...c.styles, title } })}
        />
        <StyleEditor
          title="Headline accent word"
          value={c.styles?.titleAccent}
          onChange={(titleAccent) => set({ styles: { ...c.styles, titleAccent } })}
        />
        <StyleEditor
          title="Feature chips"
          value={c.styles?.chip}
          onChange={(chip) => set({ styles: { ...c.styles, chip } })}
        />
        <StyleEditor
          title="Slide description"
          value={c.styles?.description}
          onChange={(description) => set({ styles: { ...c.styles, description } })}
        />
        <StyleEditor
          title="Primary button"
          value={c.styles?.primaryBtn}
          onChange={(primaryBtn) => set({ styles: { ...c.styles, primaryBtn } })}
        />
        <StyleEditor
          title="Secondary / sizing button"
          value={c.styles?.sizingBtn}
          onChange={(sizingBtn) => set({ styles: { ...c.styles, sizingBtn } })}
        />
        <StyleEditor
          title="Text link"
          value={c.styles?.textLink}
          onChange={(textLink) => set({ styles: { ...c.styles, textLink } })}
        />
        <StyleEditor
          title="Stat numbers"
          value={c.styles?.statValue}
          onChange={(statValue) => set({ styles: { ...c.styles, statValue } })}
        />
        <StyleEditor
          title="Stat labels"
          value={c.styles?.statLabel}
          onChange={(statLabel) => set({ styles: { ...c.styles, statLabel } })}
        />
        <StyleEditor
          title="Panel badge"
          value={c.styles?.panelTitle}
          onChange={(panelTitle) => set({ styles: { ...c.styles, panelTitle } })}
        />
        <StyleEditor
          title="Panel live label"
          value={c.styles?.panelLive}
          onChange={(panelLive) => set({ styles: { ...c.styles, panelLive } })}
        />
        <StyleEditor
          title="Panel reading labels"
          value={c.styles?.readingLabel}
          onChange={(readingLabel) => set({ styles: { ...c.styles, readingLabel } })}
        />
        <StyleEditor
          title="Panel reading values"
          value={c.styles?.readingValue}
          onChange={(readingValue) => set({ styles: { ...c.styles, readingValue } })}
        />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 2. power_stats                                                      */
/* ------------------------------------------------------------------ */

function PowerStatsEditor({ content: c, onChange }: EditorProps<PowerStatsContent>) {
  const set = (p: Partial<PowerStatsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Statistics" open>
        <ListEditor<PowerStatItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add statistic"
          create={defaultPowerStatItem}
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
                  placeholder="+ or ×7"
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
            placeholder="1400"
          />
          <NumberInput
            label="Columns"
            value={c.columns}
            onChange={(columns) => set({ columns })}
            min={1}
            max={6}
            placeholder="4"
          />
          <TextInput label="Gap" value={c.gap || ''} onChange={(gap) => set({ gap })} placeholder="e.g. 1.2rem" />
        </div>
      </Group>
      <Group title="Stat typography & styling">
        <StyleEditor title="Number" value={c.styles?.value} onChange={(value) => set({ styles: { ...c.styles, value } })} />
        <StyleEditor title="Suffix" value={c.styles?.suffix} onChange={(suffix) => set({ styles: { ...c.styles, suffix } })} />
        <StyleEditor title="Label" value={c.styles?.label} onChange={(label) => set({ styles: { ...c.styles, label } })} />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. power_lanes                                                      */
/* ------------------------------------------------------------------ */

function PowerLanesEditor({ content: c, onChange }: EditorProps<PowerLanesContent>) {
  const set = (p: Partial<PowerLanesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} includeStrap />
      <Group title="Service lanes (columns)" open>
        <ListEditor<PowerLaneCard>
          label=""
          items={c.lanes || []}
          onChange={(lanes) => set({ lanes })}
          addLabel="+ Add lane"
          create={defaultPowerLaneCard}
          itemTitle={(l, i) => `${l.num || i + 1} · ${l.title || 'Lane'}`}
          renderItem={(l, patch) => (
            <>
              <ShowToggle hidden={l.hidden} onChange={(hidden) => patch({ ...l, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Number" value={l.num || ''} onChange={(num) => patch({ ...l, num })} />
                <ColorInput
                  label="Accent color"
                  value={l.accentColor || ''}
                  onChange={(accentColor) => patch({ ...l, accentColor })}
                />
                <TextInput label="Title" value={l.title || ''} onChange={(title) => patch({ ...l, title })} />
                <TextInput
                  label="Subtitle"
                  value={l.subtitle || ''}
                  onChange={(subtitle) => patch({ ...l, subtitle })}
                />
                <TextInput
                  label="Link label"
                  value={l.linkLabel || ''}
                  onChange={(linkLabel) => patch({ ...l, linkLabel })}
                />
                <TextInput
                  label="Link href"
                  value={l.linkHref || ''}
                  onChange={(linkHref) => patch({ ...l, linkHref })}
                />
              </div>
              <SvgIconField value={l.icon} onChange={(icon) => patch({ ...l, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={l.iconImage}
                onChange={(iconImage) => patch({ ...l, iconImage })}
              />
              <ImageField
                label="Per-card background image (optional)"
                value={l.bgImage}
                onChange={(bgImage) => patch({ ...l, bgImage })}
              />
              <div className="admin-form-grid">
                <TextInput
                  label="Per-card background gradient"
                  value={l.bgGradient || ''}
                  onChange={(bgGradient) => patch({ ...l, bgGradient })}
                />
                <ColorInput
                  label="Per-card text color"
                  value={l.textColor || ''}
                  onChange={(textColor) => patch({ ...l, textColor })}
                />
              </div>
              <StringListEditor
                label="Tick-list bullets"
                items={l.bullets || []}
                onChange={(bullets) => patch({ ...l, bullets })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Grid layout & card styling">
        <div className="admin-form-grid">
          <NumberInput
            label="Desktop columns"
            value={c.columns}
            onChange={(columns) => set({ columns })}
            min={1}
            max={6}
            placeholder="3"
          />
          <TextInput label="Grid gap" value={c.gap || ''} onChange={(gap) => set({ gap })} placeholder="e.g. 1.6rem" />
          <ColorInput
            label="Icon box background"
            value={c.styles?.iconBg || ''}
            onChange={(iconBg) => set({ styles: { ...c.styles, iconBg } })}
          />
          <ColorInput
            label="Icon color"
            value={c.styles?.iconColor || ''}
            onChange={(iconColor) => set({ styles: { ...c.styles, iconColor } })}
          />
          <TextInput
            label="Icon box radius"
            value={c.styles?.iconRadius || ''}
            onChange={(iconRadius) => set({ styles: { ...c.styles, iconRadius } })}
            placeholder="e.g. 14px"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Lane card surface (bg, gradient, image/video, blur, hover)"
        value={c.cardStyle}
        onChange={(cardStyle) => set({ cardStyle })}
      />
      <Group title="Lane element typography & styling">
        <StyleEditor
          title="Lane number"
          value={c.styles?.num}
          onChange={(num) => set({ styles: { ...c.styles, num } })}
        />
        <StyleEditor
          title="Lane title"
          value={c.styles?.title}
          onChange={(title) => set({ styles: { ...c.styles, title } })}
        />
        <StyleEditor
          title="Lane subtitle"
          value={c.styles?.subtitle}
          onChange={(subtitle) => set({ styles: { ...c.styles, subtitle } })}
        />
        <StyleEditor
          title="Bullet items"
          value={c.styles?.bullet}
          onChange={(bullet) => set({ styles: { ...c.styles, bullet } })}
        />
        <StyleEditor
          title="Card link"
          value={c.styles?.link}
          onChange={(link) => set({ styles: { ...c.styles, link } })}
        />
        <StyleEditor
          title="Helper note text"
          value={c.styles?.note}
          onChange={(note) => set({ styles: { ...c.styles, note } })}
        />
      </Group>
      <Group title="Bottom helper note">
        <ShowToggle
          hidden={c.noteHidden}
          onChange={(noteHidden) => set({ noteHidden })}
          label="Show note below lanes"
        />
        <TextInput
          label="Bold lead-in"
          value={c.noteStrong || ''}
          onChange={(noteStrong) => set({ noteStrong })}
        />
        <TextArea
          label="Note body"
          value={c.noteBody || ''}
          onChange={(noteBody) => set({ noteBody })}
          rows={2}
        />
      </Group>
      <SurfaceGroup
        title="Helper note box surface"
        value={c.noteStyle}
        onChange={(noteStyle) => set({ noteStyle })}
      />
      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3. power_e2e                                                        */
/* ------------------------------------------------------------------ */

function PowerE2eEditor({ content: c, onChange }: EditorProps<PowerE2eContent>) {
  const set = (p: Partial<PowerE2eContent>) => onChange({ ...c, ...p });
  const variant: PowerE2eVariant =
    c.variant === 'dial' || c.variant === 'stepper' ? c.variant : 'chevrons';

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Layout & visual style" open>
        <div className="admin-form-grid">
          <SelectInput
            label="Diagram variant"
            value={variant}
            onChange={(next) => {
              const v = next as PowerE2eVariant;
              onChange({ ...defaultPowerE2eContent(v), variant: v });
            }}
            options={[
              { value: 'chevrons', label: 'Chevron flow (UPS Supply)' },
              { value: 'dial', label: 'Interactive semicircular dial (UPS AMC)' },
              { value: 'stepper', label: 'Vertical auto-playing stepper (Power Solutions)' },
            ]}
          />
          <ColorInput
            label="Accent color (--ea)"
            value={c.accentColor || ''}
            onChange={(accentColor) => set({ accentColor })}
          />
          <TextInput
            label="Anchor alias ID (optional)"
            value={c.anchorAlias || ''}
            onChange={(anchorAlias) => set({ anchorAlias })}
            placeholder="ups, amc, or power"
          />
          {variant !== 'chevrons' ? (
            <NumberInput
              label="Autoplay interval (ms)"
              value={c.autoplayMs ?? (variant === 'dial' ? 3200 : 2200)}
              onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? 2500 })}
              min={1200}
              step={200}
            />
          ) : (
            <>
              <Field label="Stats pills">
                <Toggle
                  label="Show stats pills above chevrons"
                  checked={c.showStats !== false}
                  onChange={(showStats) => set({ showStats })}
                />
              </Field>
              <Field label="Runner track">
                <Toggle
                  label="Show glowing track below chevrons"
                  checked={c.showTrack !== false}
                  onChange={(showTrack) => set({ showTrack })}
                />
              </Field>
            </>
          )}
        </div>
      </Group>

      <HeadGroup value={c.head} onChange={(head) => set({ head })} />

      {variant === 'chevrons' ? (
        <Group title="Top stat pills">
          <ListEditor<PowerE2eStatPill>
            label=""
            items={c.stats || []}
            onChange={(stats) => set({ stats })}
            addLabel="+ Add stat pill"
            create={() => ({ value: '1', label: 'metric' })}
            itemTitle={(st) => `${st.value || ''} ${st.label || ''}`}
            renderItem={(st, patch) => (
              <div className="admin-form-grid">
                <TextInput label="Number / Value" value={st.value || ''} onChange={(value) => patch({ ...st, value })} />
                <TextInput label="Label" value={st.label || ''} onChange={(label) => patch({ ...st, label })} />
              </div>
            )}
          />
        </Group>
      ) : null}

      <Group title="Stages / steps" open>
        <ListEditor<PowerE2eStep>
          label=""
          items={c.steps || []}
          onChange={(steps) => set({ steps })}
          addLabel="+ Add stage"
          create={defaultPowerE2eStep}
          itemTitle={(s, i) => `${i + 1}. ${s.title || s.tabLabel || 'Stage'}`}
          renderItem={(s, patch) => (
            <>
              <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Title" value={s.title || ''} onChange={(title) => patch({ ...s, title })} />
                {variant === 'stepper' ? (
                  <TextInput
                    label="Tab label"
                    value={s.tabLabel || ''}
                    onChange={(tabLabel) => patch({ ...s, tabLabel })}
                  />
                ) : null}
                {variant === 'chevrons' ? (
                  <ColorInput
                    label="Chevron color"
                    value={s.color || '#FF6B1A'}
                    onChange={(color) => patch({ ...s, color })}
                  />
                ) : null}
              </div>
              <TextArea
                label="Description"
                value={s.description || ''}
                onChange={(description) => patch({ ...s, description })}
                rows={2}
              />
              <SvgIconField value={s.icon} onChange={(icon) => patch({ ...s, icon })} />
              {variant === 'dial' ? (
                <StringListEditor
                  label="Deliverable chips"
                  items={s.chips || []}
                  onChange={(chips) => patch({ ...s, chips })}
                />
              ) : null}
              {variant === 'stepper' ? (
                <div className="admin-form-grid">
                  <TextInput
                    label="Outcome prefix"
                    value={s.getLabel || ''}
                    onChange={(getLabel) => patch({ ...s, getLabel })}
                    placeholder="You get:"
                  />
                  <TextInput
                    label="Outcome text"
                    value={s.getText || ''}
                    onChange={(getText) => patch({ ...s, getText })}
                  />
                </div>
              ) : null}
            </>
          )}
        />
      </Group>

      <Group title="Promise bar (bottom)">
        <ShowToggle
          hidden={c.promiseHidden}
          onChange={(promiseHidden) => set({ promiseHidden })}
          label="Show promise bar"
        />
        <TextInput
          label="Heading"
          value={c.promiseHeading || ''}
          onChange={(promiseHeading) => set({ promiseHeading })}
        />
        <StringListEditor
          label="Promise points"
          items={c.promisePoints || []}
          onChange={(promisePoints) => set({ promisePoints })}
        />
      </Group>

      <SurfaceGroup
        title="Step card / active panel surface"
        value={c.cardStyle}
        onChange={(cardStyle) => set({ cardStyle })}
      />
      <SurfaceGroup
        title="Promise bar surface"
        value={c.promiseStyle}
        onChange={(promiseStyle) => set({ promiseStyle })}
      />
      <Group title="Step & promise typography & styling">
        <StyleEditor
          title="Stat pill value"
          value={c.styles?.statValue}
          onChange={(statValue) => set({ styles: { ...c.styles, statValue } })}
        />
        <StyleEditor
          title="Stat pill label"
          value={c.styles?.statLabel}
          onChange={(statLabel) => set({ styles: { ...c.styles, statLabel } })}
        />
        <StyleEditor
          title="Step title"
          value={c.styles?.stepTitle}
          onChange={(stepTitle) => set({ styles: { ...c.styles, stepTitle } })}
        />
        <StyleEditor
          title="Step description"
          value={c.styles?.stepDesc}
          onChange={(stepDesc) => set({ styles: { ...c.styles, stepDesc } })}
        />
        <StyleEditor
          title="Dial detail chips"
          value={c.styles?.chip}
          onChange={(chip) => set({ styles: { ...c.styles, chip } })}
        />
        <StyleEditor
          title="Stepper outcome callout"
          value={c.styles?.getText}
          onChange={(getText) => set({ styles: { ...c.styles, getText } })}
        />
        <StyleEditor
          title="Promise heading"
          value={c.styles?.promiseHeading}
          onChange={(promiseHeading) => set({ styles: { ...c.styles, promiseHeading } })}
        />
        <StyleEditor
          title="Promise items"
          value={c.styles?.promiseItem}
          onChange={(promiseItem) => set({ styles: { ...c.styles, promiseItem } })}
        />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 4. power_guide                                                      */
/* ------------------------------------------------------------------ */

function PowerGuideEditor({ content: c, onChange }: EditorProps<PowerGuideContent>) {
  const set = (p: Partial<PowerGuideContent>) => onChange({ ...c, ...p });
  const sizer: PowerSizingBanner = c.sizer || {};
  const setSizer = (p: Partial<PowerSizingBanner>) => set({ sizer: { ...sizer, ...p } });
  const modal: PowerSizingModalConfig = sizer.modal || {};
  const setModal = (p: Partial<PowerSizingModalConfig>) =>
    setSizer({ modal: { ...modal, ...p } });

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Selection guide options" open>
        <NumberInput
          label="Autoplay interval (ms)"
          value={c.autoplayMs ?? 5200}
          onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? 5200 })}
          min={2000}
          step={500}
        />
        <ListEditor<PowerGuideItem>
          label=""
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="+ Add guide option"
          create={defaultPowerGuideItem}
          itemTitle={(it, i) => `${it.num || i + 1} · ${it.tabTitle || it.title || 'Option'}`}
          renderItem={(it, patch) => (
            <>
              <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Number" value={it.num || ''} onChange={(num) => patch({ ...it, num })} />
                <TextInput
                  label="Left tab title"
                  value={it.tabTitle || ''}
                  onChange={(tabTitle) => patch({ ...it, tabTitle })}
                />
                <TextInput
                  label="Left tab subtitle"
                  value={it.tabSubtitle || ''}
                  onChange={(tabSubtitle) => patch({ ...it, tabSubtitle })}
                />
                <TextInput
                  label="Badge (top-left of art)"
                  value={it.badge || ''}
                  onChange={(badge) => patch({ ...it, badge })}
                />
                <TextInput
                  label="Kicker"
                  value={it.kicker || ''}
                  onChange={(kicker) => patch({ ...it, kicker })}
                />
                <TextInput
                  label="Recommended UPS title"
                  value={it.title || ''}
                  onChange={(title) => patch({ ...it, title })}
                />
              </div>
              <TextArea
                label="Description"
                value={it.description || ''}
                onChange={(description) => patch({ ...it, description })}
                rows={2}
              />
              <SvgIconField label="Tab icon" value={it.icon} onChange={(icon) => patch({ ...it, icon })} />
              <SelectInput
                label="Built-in UPS illustration"
                value={it.artKey || 'online_double_conversion'}
                onChange={(artKey) => patch({ ...it, artKey: artKey as PowerGuideArtKey })}
                options={POWER_GUIDE_ART_KEYS.map((k) => ({
                  value: k,
                  label: POWER_GUIDE_ART_LABELS[k],
                }))}
              />
              <ImageField
                label="Custom photo (overrides illustration if set)"
                value={it.image}
                onChange={(image) => patch({ ...it, image })}
              />
              <VideoField
                label="Custom video (overrides photo/illustration if set)"
                value={it.video}
                onChange={(video) => patch({ ...it, video })}
              />
              <SelectInput
                label="Media fit"
                value={it.artFit || 'cover'}
                onChange={(artFit) => patch({ ...it, artFit: artFit === 'contain' ? 'contain' : 'cover' })}
                options={[
                  { value: 'cover', label: 'Cover' },
                  { value: 'contain', label: 'Contain' },
                ]}
              />
              <TextArea
                label="Custom illustration SVG (optional)"
                value={it.customSvg || ''}
                onChange={(customSvg) => patch({ ...it, customSvg })}
                rows={2}
              />
              <ListEditor<PowerGuideSpec>
                label=""
                items={it.specs || []}
                onChange={(specs) => patch({ ...it, specs })}
                addLabel="+ Add spec"
                create={() => ({ label: 'SPEC', value: 'Value' })}
                itemTitle={(sp) => `${sp.label || ''}: ${sp.value || ''}`}
                renderItem={(sp, spPatch) => (
                  <div className="admin-form-grid">
                    <TextInput label="Spec label" value={sp.label || ''} onChange={(label) => spPatch({ ...sp, label })} />
                    <TextInput label="Spec value" value={sp.value || ''} onChange={(value) => spPatch({ ...sp, value })} />
                  </div>
                )}
              />
              <StringListEditor
                label="Footer tags"
                items={it.tags || []}
                onChange={(tags) => patch({ ...it, tags })}
              />
              <div className="admin-form-grid">
                <TextInput
                  label="CTA label"
                  value={it.ctaLabel || ''}
                  onChange={(ctaLabel) => patch({ ...it, ctaLabel })}
                />
                <TextInput
                  label="CTA href"
                  value={it.ctaHref || ''}
                  onChange={(ctaHref) => patch({ ...it, ctaHref })}
                />
              </div>
            </>
          )}
        />
      </Group>

      <Group title="Free UPS Sizing Tool banner">
        <ShowToggle hidden={sizer.hidden} onChange={(hidden) => setSizer({ hidden })} label="Show sizing tool banner & modal" />
        <div className="admin-form-grid">
          <TextInput label="Badge" value={sizer.badge || ''} onChange={(badge) => setSizer({ badge })} />
          <TextInput label="Title" value={sizer.title || ''} onChange={(title) => setSizer({ title })} />
          <TextInput
            label="Button label"
            value={sizer.buttonLabel || ''}
            onChange={(buttonLabel) => setSizer({ buttonLabel })}
          />
          <TextInput
            label="Anchor ID"
            value={sizer.anchorId || 'sizing'}
            onChange={(anchorId) => setSizer({ anchorId })}
          />
        </div>
        <TextArea
          label="Description"
          value={sizer.description || ''}
          onChange={(description) => setSizer({ description })}
          rows={2}
        />
        <StringListEditor
          label="Feature chips"
          items={sizer.points || []}
          onChange={(points) => setSizer({ points })}
        />
        <SvgIconField label="Banner icon" value={sizer.icon} onChange={(icon) => setSizer({ icon })} />
        <OrbFields value={sizer.orb} onChange={(orb) => setSizer({ orb })} />
      </Group>

      <Group title="UPS Sizing Tool modal & formula">
        <div className="admin-form-grid">
          <TextInput label="Badge" value={modal.badge || ''} onChange={(badge) => setModal({ badge })} />
          <TextInput label="Modal title" value={modal.title || ''} onChange={(title) => setModal({ title })} />
          <TextInput label="Subtitle" value={modal.subtitle || ''} onChange={(subtitle) => setModal({ subtitle })} />
          <TextInput label="Calculate button" value={modal.calcLabel || ''} onChange={(calcLabel) => setModal({ calcLabel })} />
          <NumberInput
            label="Default load (kW)"
            value={modal.defaultLoad ?? 20}
            onChange={(defaultLoad) => setModal({ defaultLoad: defaultLoad ?? 20 })}
          />
          <TextInput
            label="Default power factor"
            value={modal.defaultPf || '0.9'}
            onChange={(defaultPf) => setModal({ defaultPf })}
          />
          <NumberInput
            label="Default backup time (min)"
            value={modal.defaultTime ?? 30}
            onChange={(defaultTime) => setModal({ defaultTime: defaultTime ?? 30 })}
          />
          <NumberInput
            label="Headroom multiplier"
            value={modal.headroomFactor ?? 1.25}
            onChange={(headroomFactor) => setModal({ headroomFactor: headroomFactor ?? 1.25 })}
            step={0.05}
          />
          <NumberInput
            label="Inverter efficiency"
            value={modal.inverterEfficiency ?? 0.92}
            onChange={(inverterEfficiency) => setModal({ inverterEfficiency: inverterEfficiency ?? 0.92 })}
            step={0.01}
          />
          <NumberInput
            label="Usable battery factor"
            value={modal.usableBatteryFactor ?? 0.8}
            onChange={(usableBatteryFactor) => setModal({ usableBatteryFactor: usableBatteryFactor ?? 0.8 })}
            step={0.05}
          />
          <TextInput label="Result CTA label" value={modal.ctaLabel || ''} onChange={(ctaLabel) => setModal({ ctaLabel })} />
          <TextInput label="Result CTA href" value={modal.ctaHref || ''} onChange={(ctaHref) => setModal({ ctaHref })} />
        </div>
        <TextArea
          label="Result summary note"
          value={modal.summaryText || ''}
          onChange={(summaryText) => setModal({ summaryText })}
          rows={2}
        />
        <TextArea
          label="Assumptions disclaimer"
          value={modal.assumptions || ''}
          onChange={(assumptions) => setModal({ assumptions })}
          rows={2}
        />
      </Group>

      <SurfaceGroup
        title="Guide stage panel surface"
        value={c.stageStyle}
        onChange={(stageStyle) => set({ stageStyle })}
      />
      <SurfaceGroup
        title="Sizing banner surface (bg, gradient, image/video, blur)"
        value={c.bannerStyle}
        onChange={(bannerStyle) => set({ bannerStyle })}
      />
      <SurfaceGroup
        title="Sizing calculator modal surface"
        value={c.modalStyle}
        onChange={(modalStyle) => set({ modalStyle })}
      />
      <Group title="Guide & sizer element typography & styling">
        <StyleEditor
          title="Sidebar tab title"
          value={c.styles?.tabTitle}
          onChange={(tabTitle) => set({ styles: { ...c.styles, tabTitle } })}
        />
        <StyleEditor
          title="Sidebar tab subtitle"
          value={c.styles?.tabSubtitle}
          onChange={(tabSubtitle) => set({ styles: { ...c.styles, tabSubtitle } })}
        />
        <StyleEditor
          title="Art badge"
          value={c.styles?.badge}
          onChange={(badge) => set({ styles: { ...c.styles, badge } })}
        />
        <StyleEditor
          title="Detail kicker"
          value={c.styles?.kicker}
          onChange={(kicker) => set({ styles: { ...c.styles, kicker } })}
        />
        <StyleEditor
          title="Detail title"
          value={c.styles?.title}
          onChange={(title) => set({ styles: { ...c.styles, title } })}
        />
        <StyleEditor
          title="Detail description"
          value={c.styles?.description}
          onChange={(description) => set({ styles: { ...c.styles, description } })}
        />
        <StyleEditor
          title="Spec labels"
          value={c.styles?.specLabel}
          onChange={(specLabel) => set({ styles: { ...c.styles, specLabel } })}
        />
        <StyleEditor
          title="Spec values"
          value={c.styles?.specValue}
          onChange={(specValue) => set({ styles: { ...c.styles, specValue } })}
        />
        <StyleEditor
          title="Footer tags"
          value={c.styles?.tag}
          onChange={(tag) => set({ styles: { ...c.styles, tag } })}
        />
        <StyleEditor
          title="Item CTA button"
          value={c.styles?.itemCta}
          onChange={(itemCta) => set({ styles: { ...c.styles, itemCta } })}
        />
        <StyleEditor
          title="Sizer banner heading"
          value={c.styles?.bannerTitle}
          onChange={(bannerTitle) => set({ styles: { ...c.styles, bannerTitle } })}
        />
        <StyleEditor
          title="Sizer banner description"
          value={c.styles?.bannerDesc}
          onChange={(bannerDesc) => set({ styles: { ...c.styles, bannerDesc } })}
        />
        <StyleEditor
          title="Sizer banner highlight chips"
          value={c.styles?.bannerPoint}
          onChange={(bannerPoint) => set({ styles: { ...c.styles, bannerPoint } })}
        />
        <StyleEditor
          title="Sizer banner button"
          value={c.styles?.bannerBtn}
          onChange={(bannerBtn) => set({ styles: { ...c.styles, bannerBtn } })}
        />
      </Group>

      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 5. power_amc_table                                                  */
/* ------------------------------------------------------------------ */

function PowerAmcTableEditor({ content: c, onChange }: EditorProps<PowerAmcTableContent>) {
  const set = (p: Partial<PowerAmcTableContent>) => onChange({ ...c, ...p });
  const columns = c.columns || ['Preventive AMC', 'Comprehensive AMC', 'Comprehensive + Spares'];

  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Plan columns" open>
        <StringListEditor
          label="Column headings"
          items={columns}
          onChange={(nextCols) => set({ columns: nextCols })}
        />
      </Group>
      <Group title="Comparison rows" open>
        <ListEditor<PowerAmcRow>
          label=""
          items={c.rows || []}
          onChange={(rows) => set({ rows })}
          addLabel="+ Add feature row"
          create={defaultPowerAmcRow}
          itemTitle={(r) => r.feature || 'Feature row'}
          renderItem={(r, patch) => {
            const vals = r.values || columns.map(() => 'yes');
            return (
              <>
                <ShowToggle hidden={r.hidden} onChange={(hidden) => patch({ ...r, hidden })} />
                <TextInput
                  label="Feature name"
                  value={r.feature || ''}
                  onChange={(feature) => patch({ ...r, feature })}
                />
                <div className="admin-form-grid">
                  {columns.map((col, ci) => (
                    <TextInput
                      key={ci}
                      label={`${col} (yes / optional / no / custom)`}
                      value={vals[ci] ?? ''}
                      onChange={(val) => {
                        const next = [...vals];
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
      </Group>
      <SurfaceGroup
        title="Table container surface"
        value={c.tableStyle}
        onChange={(tableStyle) => set({ tableStyle })}
      />
      <Group title="Table colors & typography">
        <div className="admin-form-grid">
          <ColorInput
            label="Header row background"
            value={c.styles?.headerBg || ''}
            onChange={(headerBg) => set({ styles: { ...c.styles, headerBg } })}
          />
          <ColorInput
            label="Included check color"
            value={c.styles?.yesColor || ''}
            onChange={(yesColor) => set({ styles: { ...c.styles, yesColor } })}
          />
          <ColorInput
            label="Optional / custom text color"
            value={c.styles?.optColor || ''}
            onChange={(optColor) => set({ styles: { ...c.styles, optColor } })}
          />
          <ColorInput
            label="Excluded dash color"
            value={c.styles?.noColor || ''}
            onChange={(noColor) => set({ styles: { ...c.styles, noColor } })}
          />
          <TextInput
            label="Row divider border color"
            value={c.styles?.rowBorder || ''}
            onChange={(rowBorder) => set({ styles: { ...c.styles, rowBorder } })}
            placeholder="e.g. rgba(10,22,40,0.08)"
          />
        </div>
        <StyleEditor
          title="Column header text"
          value={c.styles?.headerText}
          onChange={(headerText) => set({ styles: { ...c.styles, headerText } })}
        />
        <StyleEditor
          title="Feature column text"
          value={c.styles?.featureText}
          onChange={(featureText) => set({ styles: { ...c.styles, featureText } })}
        />
        <StyleEditor
          title="Value cell text"
          value={c.styles?.cellText}
          onChange={(cellText) => set({ styles: { ...c.styles, cellText } })}
        />
      </Group>
      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 6. power_solutions                                                  */
/* ------------------------------------------------------------------ */

function PowerSolutionsEditor({ content: c, onChange }: EditorProps<PowerSolutionsContent>) {
  const set = (p: Partial<PowerSolutionsContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Solution cards" open>
        <ListEditor<PowerSolutionCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="+ Add solution card"
          create={defaultPowerSolutionCard}
          itemTitle={(card, i) => `${card.num || i + 1} · ${card.title || 'Solution'}`}
          renderItem={(card, patch) => (
            <>
              <ShowToggle hidden={card.hidden} onChange={(hidden) => patch({ ...card, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Number" value={card.num || ''} onChange={(num) => patch({ ...card, num })} />
                <ColorInput
                  label="Accent color"
                  value={card.accentColor || ''}
                  onChange={(accentColor) => patch({ ...card, accentColor })}
                />
                <TextInput label="Title" value={card.title || ''} onChange={(title) => patch({ ...card, title })} />
              </div>
              <SvgIconField value={card.icon} onChange={(icon) => patch({ ...card, icon })} />
              <ImageField
                label="Custom icon image (optional, overrides SVG)"
                value={card.iconImage}
                onChange={(iconImage) => patch({ ...card, iconImage })}
              />
              <ImageField
                label="Per-card background image (optional)"
                value={card.bgImage}
                onChange={(bgImage) => patch({ ...card, bgImage })}
              />
              <TextInput
                label="Per-card background gradient (optional)"
                value={card.bgGradient || ''}
                onChange={(bgGradient) => patch({ ...card, bgGradient })}
              />
              <StringListEditor
                label="Bullet items"
                items={card.bullets || []}
                onChange={(bullets) => patch({ ...card, bullets })}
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
          <TextInput label="Grid gap" value={c.gap || ''} onChange={(gap) => set({ gap })} placeholder="e.g. 1.6rem" />
          <ColorInput
            label="Icon background"
            value={c.styles?.iconBg || ''}
            onChange={(iconBg) => set({ styles: { ...c.styles, iconBg } })}
          />
          <ColorInput
            label="Icon color"
            value={c.styles?.iconColor || ''}
            onChange={(iconColor) => set({ styles: { ...c.styles, iconColor } })}
          />
          <TextInput
            label="Icon radius"
            value={c.styles?.iconRadius || ''}
            onChange={(iconRadius) => set({ styles: { ...c.styles, iconRadius } })}
            placeholder="e.g. 14px"
          />
        </div>
      </Group>
      <SurfaceGroup
        title="Solution card surface"
        value={c.cardStyle}
        onChange={(cardStyle) => set({ cardStyle })}
      />
      <Group title="Solution card typography & styling">
        <StyleEditor
          title="Card number"
          value={c.styles?.num}
          onChange={(num) => set({ styles: { ...c.styles, num } })}
        />
        <StyleEditor
          title="Card title"
          value={c.styles?.title}
          onChange={(title) => set({ styles: { ...c.styles, title } })}
        />
        <StyleEditor
          title="Bullet items"
          value={c.styles?.bullet}
          onChange={(bullet) => set({ styles: { ...c.styles, bullet } })}
        />
      </Group>
      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 7. power_expertise                                                  */
/* ------------------------------------------------------------------ */

function PowerExpertiseEditor({ content: c, onChange }: EditorProps<PowerExpertiseContent>) {
  const set = (p: Partial<PowerExpertiseContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Left column (sticky intro & photo)" open>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Heading"
          multiline
          value={c.title}
          onChange={(title) => set({ title: title as TextEl })}
        />
        <TextElementEditor
          label="Description"
          multiline
          value={c.description}
          onChange={(description) => set({ description: description as TextEl })}
        />
        <ShowToggle
          hidden={c.photoHidden}
          onChange={(photoHidden) => set({ photoHidden })}
          label="Show photo figure"
        />
        <ImageField label="Inspection photo" value={c.photo} onChange={(photo) => set({ photo })} />
        <VideoField
          label="Inspection video (optional, overrides photo)"
          value={c.photoVideo}
          onChange={(photoVideo) => set({ photoVideo })}
        />
        <div className="admin-form-grid">
          <TextInput label="Photo alt text" value={c.photoAlt || ''} onChange={(photoAlt) => set({ photoAlt })} />
          <TextInput
            label="Photo caption"
            value={c.photoCaption || ''}
            onChange={(photoCaption) => set({ photoCaption })}
          />
          <SelectInput
            label="Media fit"
            value={c.photoFit || 'cover'}
            onChange={(photoFit) => set({ photoFit: photoFit === 'contain' ? 'contain' : 'cover' })}
            options={[
              { value: 'cover', label: 'Cover' },
              { value: 'contain', label: 'Contain' },
            ]}
          />
          <TextInput
            label="Focus position"
            value={c.photoPosition || ''}
            onChange={(photoPosition) => set({ photoPosition })}
            placeholder="e.g. center, 50% 30%"
          />
          <TextInput
            label="Frame border radius"
            value={c.photoRadius || ''}
            onChange={(photoRadius) => set({ photoRadius })}
            placeholder="e.g. 16px"
          />
          <TextInput
            label="Frame border"
            value={c.photoBorder || ''}
            onChange={(photoBorder) => set({ photoBorder })}
            placeholder="e.g. 1px solid rgba(255,255,255,0.18)"
          />
          <TextInput
            label="Frame shadow"
            value={c.photoShadow || ''}
            onChange={(photoShadow) => set({ photoShadow })}
          />
          <TextInput
            label="CSS filter"
            value={c.photoFilter || ''}
            onChange={(photoFilter) => set({ photoFilter })}
            placeholder="e.g. contrast(1.08) saturate(1.1)"
          />
          <TextInput
            label="Overlay gradient"
            value={c.photoOverlay || ''}
            onChange={(photoOverlay) => set({ photoOverlay })}
          />
        </div>
        <TextInput
          label="Section background image or CSS gradient (--sec-img)"
          value={c.bgImage || ''}
          onChange={(bgImage) => set({ bgImage })}
        />
      </Group>

      <Group title="Expertise cards (3×3 grid)" open>
        <ListEditor<PowerExpertiseCard>
          label=""
          items={c.cards || []}
          onChange={(cards) => set({ cards })}
          addLabel="+ Add expertise card"
          create={defaultPowerExpertiseCard}
          itemTitle={(card, i) => `${card.num || i + 1} · ${card.title || 'Card'}`}
          renderItem={(card, patch) => (
            <>
              <ShowToggle hidden={card.hidden} onChange={(hidden) => patch({ ...card, hidden })} />
              <div className="admin-form-grid">
                <TextInput label="Number" value={card.num || ''} onChange={(num) => patch({ ...card, num })} />
                <TextInput label="Title" value={card.title || ''} onChange={(title) => patch({ ...card, title })} />
              </div>
              <TextArea
                label="Description"
                value={card.description || ''}
                onChange={(description) => patch({ ...card, description })}
                rows={2}
              />
            </>
          )}
        />
      </Group>

      <Group title="Technology strip chips">
        <StringListEditor
          label="Technology tags"
          items={c.techChips || []}
          onChange={(techChips) => set({ techChips })}
        />
      </Group>
      <Group title="Grid layout">
        <div className="admin-form-grid">
          <NumberInput
            label="Desktop columns"
            value={c.columns}
            onChange={(columns) => set({ columns })}
            min={1}
            max={6}
            placeholder="3"
          />
          <TextInput label="Grid gap" value={c.gap || ''} onChange={(gap) => set({ gap })} placeholder="e.g. 1.2rem" />
        </div>
      </Group>
      <SurfaceGroup
        title="Expertise card surface"
        value={c.cardStyle}
        onChange={(cardStyle) => set({ cardStyle })}
      />
      <Group title="Expertise element typography & styling">
        <StyleEditor
          title="Photo caption"
          value={c.styles?.caption}
          onChange={(caption) => set({ styles: { ...c.styles, caption } })}
        />
        <StyleEditor
          title="Card number"
          value={c.styles?.cardNum}
          onChange={(cardNum) => set({ styles: { ...c.styles, cardNum } })}
        />
        <StyleEditor
          title="Card title"
          value={c.styles?.cardTitle}
          onChange={(cardTitle) => set({ styles: { ...c.styles, cardTitle } })}
        />
        <StyleEditor
          title="Card description"
          value={c.styles?.cardDesc}
          onChange={(cardDesc) => set({ styles: { ...c.styles, cardDesc } })}
        />
        <StyleEditor
          title="Technology strip chips"
          value={c.styles?.chip}
          onChange={(chip) => set({ styles: { ...c.styles, chip } })}
        />
      </Group>
      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 8. power_industries                                                 */
/* ------------------------------------------------------------------ */

function PowerIndustriesEditor({ content: c, onChange }: EditorProps<PowerIndustriesContent>) {
  const set = (p: Partial<PowerIndustriesContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <HeadGroup value={c.head} onChange={(head) => set({ head })} />
      <Group title="Scrolling industry pills" open>
        <div className="admin-form-grid">
          <NumberInput
            label="Marquee loop duration (seconds)"
            value={c.durationSec ?? 80}
            onChange={(durationSec) => set({ durationSec: durationSec ?? 80 })}
            min={15}
            step={5}
          />
          <SelectInput
            label="Scroll direction"
            value={c.direction || 'left'}
            onChange={(direction) => set({ direction: direction === 'right' ? 'right' : 'left' })}
            options={[
              { value: 'left', label: 'Right → Left (default)' },
              { value: 'right', label: 'Left → Right (reverse)' },
            ]}
          />
          <TextInput label="Gap between pills" value={c.gap || ''} onChange={(gap) => set({ gap })} placeholder="e.g. 0.9rem" />
          <Field label="Marquee options">
            <Toggle
              label="Pause on hover"
              checked={c.pauseOnHover !== false}
              onChange={(pauseOnHover) => set({ pauseOnHover })}
            />
            <Toggle
              label="Edge fade mask"
              checked={c.maskFade !== false}
              onChange={(maskFade) => set({ maskFade })}
            />
          </Field>
        </div>
        <StringListEditor
          label="Industries"
          items={c.items || []}
          onChange={(items) => set({ items })}
        />
      </Group>
      <Group title="Industry pill typography & styling">
        <TextInput
          label="Pill shadow"
          value={c.styles?.pillShadow || ''}
          onChange={(pillShadow) => set({ styles: { ...c.styles, pillShadow } })}
          placeholder="e.g. 0 8px 24px rgba(10,22,40,0.08)"
        />
        <StyleEditor
          title="Pill font, colors, border & padding"
          value={c.styles?.pill}
          onChange={(pill) => set({ styles: { ...c.styles, pill } })}
        />
      </Group>
      <CtaGroup value={c.cta} onChange={(cta) => set({ cta })} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 9. power_cta                                                        */
/* ------------------------------------------------------------------ */

function PowerCtaEditor({ content: c, onChange }: EditorProps<PowerCtaContent>) {
  const set = (p: Partial<PowerCtaContent>) => onChange({ ...c, ...p });
  return (
    <>
      <BoxGroup value={c.box} onChange={(box) => set({ box })} />
      <Group title="Glow orb">
        <OrbFields value={c.orb} onChange={(orb) => set({ orb })} />
      </Group>
      <Group title="Layout & heading & copy" open>
        <div className="admin-form-grid">
          <SelectInput
            label="Alignment"
            value={c.align || 'center'}
            onChange={(align) =>
              set({ align: align === 'left' || align === 'right' ? align : 'center' })
            }
            options={[
              { value: 'center', label: 'Centered' },
              { value: 'left', label: 'Left aligned' },
              { value: 'right', label: 'Right aligned' },
            ]}
          />
          <TextInput
            label="Content max-width"
            value={c.maxWidth || ''}
            onChange={(maxWidth) => set({ maxWidth })}
            placeholder="e.g. 880px"
          />
        </div>
        <EyebrowFields value={c.eyebrow} onChange={(eyebrow) => set({ eyebrow })} />
        <TextElementEditor
          label="Heading"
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
      <SurfaceGroup
        title="Optional glassmorphic inner card"
        description="Leave empty for the default open band; set blur/border/gradient for a futuristic glass card"
        value={c.glassCard}
        onChange={(glassCard) => set({ glassCard })}
      />
      <Group title="Action buttons" open>
        <CtaListEditor
          value={(c.buttons || []) as CtaButton[]}
          onChange={(buttons) => set({ buttons })}
        />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */

export default createSectionFamilyEditor<PowerSectionType>({
  withDefaults: withPowerDefaults,
  editors: {
    power_hero: PowerHeroEditor,
    power_stats: PowerStatsEditor,
    power_lanes: PowerLanesEditor,
    power_e2e: PowerE2eEditor,
    power_guide: PowerGuideEditor,
    power_amc_table: PowerAmcTableEditor,
    power_solutions: PowerSolutionsEditor,
    power_expertise: PowerExpertiseEditor,
    power_industries: PowerIndustriesEditor,
    power_cta: PowerCtaEditor,
  },
});
