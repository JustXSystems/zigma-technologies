'use client';

import { useState, type ReactNode } from 'react';
import EditControlButton from '@/components/admin/edit-control/EditControlButton';
import HeroHeightPicker from '@/components/admin/HeroHeightPicker';
import HeroMotionFields, { type HeroScrollBar } from '@/components/admin/HeroMotionFields';
import HeroPlacementEditor, { type HeroPlacementSlotOption } from '@/components/admin/HeroPlacementEditor';
import HeroScrimStrengthPicker from '@/components/admin/HeroScrimStrengthPicker';
import type { CtaButton, ElementStyle, EyebrowEl, EyebrowScale, IconEl, LinkItem, PillsEl, SectionBox, TextEl } from '@/lib/about-sections';
import { normalizeLinkItems } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { HeroPlacement } from '@/lib/hero-placement';
import type { LegacyBgMedia, LegacyCardStyle, LegacySectionHeader } from '@/lib/legacy-sections';
import type { LifeColumns, LifeHighlight, LifeSectionHeader } from '@/lib/life-sections';
import { AlignButtons, ColorInput, ColumnsEditor, CtaListEditor, Field, HighlightEditor, IconEditor, LinkListEditor, ListEditor, NumberInput, PillsEditor, SectionHeaderEditor, SelectInput, StyleEditor, TextArea, TextElementEditor, TextInput, Toggle, stylePreviewFrom, stylePreviewText } from './controls';
import { Group, type SheetTabId } from './groups';
import type { ContactFormContent } from '@/lib/contact-sections';
import { AccentHeaderEditor, BgMediaGroup, CardStyleFields, ParagraphsEditor, SectionBoxGroup } from './blocks';
import { FieldStylesGroup, GridFields, IconStyleFields, ImageField, ProductCtaFields, ShowToggle, StylesGroup, SvgIconField, type FieldStyleRow } from './fields';

export type ProductEyebrow = TextEl & { tone?: string };

export type ProductHead = {
  hidden?: boolean;
  align?: 'center' | 'left';
  eyebrow?: ProductEyebrow;
  title?: TextEl;
  strap?: TextEl;
  body?: TextEl;
  subtitle?: TextEl;
};

export type ProductThemeBox = SectionBox & {
  bg?: string;
  bgMedia?: LegacyBgMedia;
  accentPrimary?: string;
  accentSecondary?: string;
  accentHighlight?: string;
  fontDisplay?: string;
  fontBody?: string;
  fontMono?: string;
  glassBlur?: string;
};

export type ProductHeadPreset = 'ev' | 'bess' | 'power' | 'maintain' | 'engineering' | 'expertise' | 'solar';

export type AccentBarValue = {
  hidden?: boolean;
  width?: string;
  height?: string;
  color?: string;
};

const PRODUCT_TONES = [
  { value: 'orange', label: 'Orange' },
  { value: 'green', label: 'Green' },
  { value: 'blue', label: 'Blue' },
  { value: 'cyan', label: 'Cyan' },
] as const;

const HEAD_PRESETS: Record<
  ProductHeadPreset,
  {
    defaultAlign: 'left' | 'center';
    defaultTone: string;
    allowEmptyTone: boolean;
    emptyToneLabel: string;
    tones: ReadonlyArray<{ value: string; label: string }>;
    headingHtml: boolean;
    headingTag: boolean;
    bodyKey: 'body' | 'subtitle';
    bodyLabel: string;
    alwaysStrap: boolean;
    showBlockToggle: boolean;
    toneRequired: boolean;
    emptyHidden: boolean;
  }
> = {
  ev: {
    defaultAlign: 'left',
    defaultTone: '',
    allowEmptyTone: true,
    emptyToneLabel: 'Design default',
    tones: PRODUCT_TONES,
    headingHtml: true,
    headingTag: true,
    bodyKey: 'body',
    bodyLabel: 'Lead description',
    alwaysStrap: false,
    showBlockToggle: false,
    toneRequired: false,
    emptyHidden: false,
  },
  bess: {
    defaultAlign: 'center',
    defaultTone: 'green',
    allowEmptyTone: false,
    emptyToneLabel: '',
    tones: PRODUCT_TONES,
    headingHtml: true,
    headingTag: false,
    bodyKey: 'body',
    bodyLabel: 'Lead description',
    alwaysStrap: true,
    showBlockToggle: false,
    toneRequired: true,
    emptyHidden: false,
  },
  power: {
    defaultAlign: 'center',
    defaultTone: 'orange',
    allowEmptyTone: false,
    emptyToneLabel: '',
    tones: PRODUCT_TONES,
    headingHtml: false,
    headingTag: false,
    bodyKey: 'body',
    bodyLabel: 'Lead description',
    alwaysStrap: false,
    showBlockToggle: false,
    toneRequired: true,
    emptyHidden: false,
  },
  maintain: {
    defaultAlign: 'center',
    defaultTone: 'orange',
    allowEmptyTone: false,
    emptyToneLabel: '',
    tones: PRODUCT_TONES,
    headingHtml: true,
    headingTag: false,
    bodyKey: 'body',
    bodyLabel: 'Lead description',
    alwaysStrap: false,
    showBlockToggle: false,
    toneRequired: true,
    emptyHidden: false,
  },
  engineering: {
    defaultAlign: 'center',
    defaultTone: 'orange',
    allowEmptyTone: false,
    emptyToneLabel: '',
    tones: PRODUCT_TONES,
    headingHtml: true,
    headingTag: false,
    bodyKey: 'body',
    bodyLabel: 'Lead description',
    alwaysStrap: false,
    showBlockToggle: false,
    toneRequired: true,
    emptyHidden: false,
  },
  expertise: {
    defaultAlign: 'left',
    defaultTone: 'cyan',
    allowEmptyTone: false,
    emptyToneLabel: '',
    tones: [
      { value: 'cyan', label: 'Cyan (design default)' },
      { value: 'orange', label: 'Orange' },
      { value: 'blue', label: 'Blue' },
      { value: 'navy', label: 'Navy / light on dark' },
    ],
    headingHtml: true,
    headingTag: true,
    bodyKey: 'body',
    bodyLabel: 'Lead description',
    alwaysStrap: false,
    showBlockToggle: false,
    toneRequired: true,
    emptyHidden: false,
  },
  solar: {
    defaultAlign: 'center',
    defaultTone: 'orange',
    allowEmptyTone: false,
    emptyToneLabel: '',
    tones: [
      { value: 'orange', label: 'Orange' },
      { value: 'green', label: 'Green' },
      { value: 'cyan', label: 'Cyan' },
      { value: 'none', label: 'Plain (inherit color)' },
    ],
    headingHtml: false,
    headingTag: true,
    bodyKey: 'subtitle',
    bodyLabel: 'Subtitle',
    alwaysStrap: false,
    showBlockToggle: true,
    toneRequired: true,
    emptyHidden: true,
  },
};

export function ProductEyebrowFields<E extends ProductEyebrow>({
  preset,
  label = 'Eyebrow',
  value,
  onChange,
}: {
  preset: ProductHeadPreset;
  label?: string;
  value?: E;
  onChange: (next: E) => void;
}) {
  const spec = HEAD_PRESETS[preset];
  const e = (value || { text: '' }) as E;
  const toneOptions = spec.allowEmptyTone
    ? [{ value: '', label: spec.emptyToneLabel }, ...spec.tones]
    : [...spec.tones];
  const toneValue = spec.toneRequired ? e.tone || spec.defaultTone : e.tone || '';
  return (
    <>
      <SelectInput
        label={preset === 'solar' ? 'Eyebrow color' : `${label} color tone`}
        value={toneValue}
        onChange={(tone) => onChange({ ...e, tone: (tone || undefined) as E['tone'] })}
        options={toneOptions}
      />
      <TextElementEditor
        label={label}
        value={e}
        onChange={(next) => onChange({ ...e, ...(next as TextEl) })}
        hint={spec.emptyHidden ? 'Empty = hidden' : undefined}
      />
    </>
  );
}

export function ProductHeadGroup<H extends ProductHead>({
  preset,
  value,
  onChange,
  includeStrap,
  bare,
}: {
  preset: ProductHeadPreset;
  value?: H;
  onChange: (next: H) => void;
  includeStrap?: boolean;
  /** Solar heading is already wrapped by the caller Group. */
  bare?: boolean;
}) {
  const spec = HEAD_PRESETS[preset];
  const h = (value || {}) as H;
  const set = (patch: Partial<ProductHead>) => onChange({ ...h, ...patch } as H);
  const showStrap = includeStrap || spec.alwaysStrap;
  const headingLabel = spec.headingHtml ? 'Heading (wrap accent words in <em>…</em>)' : 'Heading';
  const bodyValue = spec.bodyKey === 'subtitle' ? h.subtitle : h.body;
  const fields = (
    <>
      {spec.showBlockToggle ? (
        <div className="admin-form-grid">
          <Field label="Visibility">
            <Toggle label="Show the heading block" checked={!h.hidden} onChange={(v) => set({ hidden: !v })} />
          </Field>
          <SelectInput
            label="Alignment"
            value={h.align || spec.defaultAlign}
            onChange={(align) => set({ align: align === 'left' ? 'left' : 'center' })}
            options={[
              { value: 'center', label: 'Centered' },
              { value: 'left', label: 'Left' },
            ]}
          />
        </div>
      ) : (
        <SelectInput
          label="Alignment"
          value={h.align || spec.defaultAlign}
          onChange={(align) => set({ align: align === 'left' ? 'left' : spec.defaultAlign === 'left' ? 'left' : 'center' })}
          options={
            spec.defaultAlign === 'left'
              ? [
                  { value: 'left', label: 'Left aligned' },
                  { value: 'center', label: 'Centered' },
                ]
              : [
                  { value: 'center', label: 'Centered' },
                  { value: 'left', label: 'Left aligned' },
                ]
          }
        />
      )}
      <ProductEyebrowFields preset={preset} value={h.eyebrow as ProductEyebrow | undefined} onChange={(eyebrow) => set({ eyebrow })} />
      <TextElementEditor
        label={preset === 'solar' ? 'Heading' : headingLabel}
        multiline
        headingTag={spec.headingTag}
        siteRole={spec.headingTag ? 'section' : undefined}
        value={h.title}
        onChange={(title) => set({ title: title as TextEl })}
      />
      {showStrap ? (
        <TextElementEditor
          label="Strapline (bold sub-heading)"
          multiline
          value={h.strap}
          onChange={(strap) => set({ strap: strap as TextEl })}
        />
      ) : null}
      <TextElementEditor
        label={spec.bodyLabel}
        multiline
        value={bodyValue}
        onChange={(next) => set(spec.bodyKey === 'subtitle' ? { subtitle: next as TextEl } : { body: next as TextEl })}
      />
    </>
  );
  if (bare) return fields;
  return (
    <Group title="Section heading" open>
      {fields}
    </Group>
  );
}

export function ProductBoxGroup<T extends ProductThemeBox>({
  value,
  onChange,
  variant,
  glassPlaceholder = 'e.g. 14px',
  accentLabels,
}: {
  value?: T;
  onChange: (next: T) => void;
  variant?: ReactNode;
  glassPlaceholder?: string;
  accentLabels?: { primary?: string; secondary?: string; highlight?: string };
}) {
  const b = (value || {}) as T;
  const set = (patch: Partial<ProductThemeBox>) => onChange({ ...b, ...patch } as T);
  return (
    <>
      {variant}
      <SectionBoxGroup value={b as SectionBox} onChange={(next) => onChange({ ...b, ...next } as T)} />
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
        <EditControlButton
          title="Section theme tokens"
          profile="theme"
          value={b}
          onChange={onChange}
          placeholders={{
            ...(accentLabels?.primary ? { accentPrimary: accentLabels.primary } : {}),
            ...(accentLabels?.secondary ? { accentSecondary: accentLabels.secondary } : {}),
            ...(accentLabels?.highlight ? { accentHighlight: accentLabels.highlight } : {}),
            glassBlur: glassPlaceholder,
          }}
        />
      </Group>
    </>
  );
}

export function ProductCtaGroup<T extends object>({
  title = 'Button',
  value,
  onChange,
}: {
  title?: string;
  value?: T;
  onChange: (next: T) => void;
}) {
  return (
    <Group title={title}>
      <ProductCtaFields value={value} onChange={onChange} />
    </Group>
  );
}

export function ProductCtaListEditor<T extends { label?: string; hidden?: boolean; href?: string; variant?: string }>({
  label = '',
  value,
  onChange,
  href = '/contact',
  variant = 'primary',
}: {
  label?: string;
  value?: T[];
  onChange: (next: T[]) => void;
  href?: string;
  variant?: string;
}) {
  return (
    <ListEditor<T>
      label={label}
      items={value || []}
      onChange={onChange}
      addLabel="+ Add button"
      create={() => ({ label: 'New button', href, variant }) as T}
      itemTitle={(b) => `${b.label || 'Button'}${b.hidden ? ' (hidden)' : ''}`}
      renderItem={(b, patch) => <ProductCtaFields value={b} onChange={patch} />}
    />
  );
}

export function ProductCtaListGroup<T extends { label?: string; hidden?: boolean; href?: string; variant?: string }>({
  title = 'Action buttons',
  open = true,
  value,
  onChange,
  href = '/contact',
  variant = 'primary',
}: {
  title?: string;
  open?: boolean;
  value?: T[];
  onChange: (next: T[]) => void;
  href?: string;
  variant?: string;
}) {
  return (
    <Group title={title} open={open}>
      <ProductCtaListEditor value={value} onChange={onChange} href={href} variant={variant} />
    </Group>
  );
}

export function ProductButtonsGroup({
  title = 'Buttons',
  description = 'Optional call-to-action buttons',
  open,
  bare = false,
  ctas,
  onChange,
  children,
  after,
}: {
  title?: string;
  description?: string;
  open?: boolean;
  /** Nested lists (request bars, intro cards) reuse the same button editor without a second Group. */
  bare?: boolean;
  ctas?: CtaButton[];
  onChange: (next: CtaButton[]) => void;
  children?: ReactNode;
  after?: ReactNode;
}) {
  const fields = (
    <>
      {children}
      <CtaListEditor value={ctas || []} onChange={onChange} />
      {after}
    </>
  );
  if (bare) return fields;
  return (
    <Group title={title} description={description || undefined} open={open}>
      {fields}
    </Group>
  );
}

export function SolarOrbFields<T extends { tone?: string; hidden?: boolean }>({
  value,
  onChange,
}: {
  value?: T;
  onChange: (next: T) => void;
}) {
  const orb = (value || { tone: 'orange' }) as T;
  return (
    <EditControlButton
      title="Glow orb"
      profile="solarOrb"
      value={orb}
      onChange={(next) => onChange({ ...orb, ...next, tone: next.tone || orb.tone || 'orange' } as T)}
    />
  );
}

export function AccentBarFields({
  value,
  onChange,
  title = 'Accent bar',
}: {
  value?: AccentBarValue;
  onChange: (next: AccentBarValue) => void;
  title?: string;
}) {
  return <EditControlButton title={title} profile="accentBar" value={value || {}} onChange={onChange} />;
}

export function HomeMarqueeFields<T extends {
  speedSeconds?: number;
  direction?: 'left' | 'right';
  gap?: string;
  pauseOnHover?: boolean;
  fadeEdges?: boolean;
}>({
  value,
  onChange,
  speedPlaceholder,
  directionDefault,
}: {
  value?: T;
  onChange: (next: T) => void;
  speedPlaceholder: string;
  directionDefault: 'left' | 'right';
}) {
  const m = (value || {}) as T;
  const set = (patch: Partial<T>) => onChange({ ...m, ...patch });
  return (
    <div className="admin-form-grid">
      <NumberInput
        label="Seconds per loop"
        value={m.speedSeconds}
        min={4}
        step={1}
        placeholder={speedPlaceholder}
        hint="Lower = faster."
        onChange={(speedSeconds) => set({ speedSeconds } as Partial<T>)}
      />
      <AlignButtons
        label="Scroll direction"
        value={m.direction}
        options={['left', 'right']}
        onChange={(direction) => set({ direction: (direction || undefined) as T['direction'] } as Partial<T>)}
      />
      <TextInput label="Gap between items" value={m.gap} onChange={(gap) => set({ gap } as Partial<T>)} placeholder="Design default" />
      <Field label="Behaviour" hint={`Empty direction = ${directionDefault}.`}>
        <Toggle label="Pause on hover" checked={m.pauseOnHover !== false} onChange={(pauseOnHover) => set({ pauseOnHover } as Partial<T>)} />
        <Toggle label="Fade the edges" checked={m.fadeEdges !== false} onChange={(fadeEdges) => set({ fadeEdges } as Partial<T>)} />
      </Field>
    </div>
  );
}

export function ReverseMarqueeFields({
  duration,
  reverse,
  pauseOnHover,
  maskFade,
  gap,
  durationPlaceholder,
  reverseDefault = false,
  durationMin = 10,
  onChange,
}: {
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  maskFade?: boolean;
  gap?: string;
  durationPlaceholder: string;
  reverseDefault?: boolean;
  durationMin?: number;
  onChange: (patch: { durationSeconds?: number; reverse?: boolean; pauseOnHover?: boolean; maskFade?: boolean; gap?: string }) => void;
}) {
  return (
    <div className="admin-form-grid">
      <NumberInput
        label="Seconds per loop (higher = slower)"
        value={duration}
        min={durationMin}
        step={5}
        placeholder={durationPlaceholder}
        onChange={(durationSeconds) => onChange({ durationSeconds })}
      />
      <TextInput label="Gap between items" value={gap || ''} onChange={(g) => onChange({ gap: g })} placeholder="e.g. 0.9rem" />
      <Field label="Behaviour">
        <Toggle
          label="Scroll left-to-right (reverse)"
          checked={reverse ?? reverseDefault}
          onChange={(r) => onChange({ reverse: r })}
        />
        <Toggle label="Pause on hover" checked={pauseOnHover !== false} onChange={(p) => onChange({ pauseOnHover: p })} />
        <Toggle label="Edge fade mask" checked={maskFade !== false} onChange={(m) => onChange({ maskFade: m })} />
      </Field>
    </div>
  );
}

export function HeroChromeFields({
  height,
  onHeight,
  heightFallback,
  scrim,
  onScrim,
  placement,
  onPlacement,
  placementSlots,
  children,
}: {
  height?: HeroHeight;
  onHeight?: (next: HeroHeight) => void;
  heightFallback?: HeroHeight;
  scrim?: unknown;
  onScrim?: (next: number | undefined) => void;
  placement?: HeroPlacement;
  onPlacement?: (next: HeroPlacement | undefined) => void;
  placementSlots?: HeroPlacementSlotOption[];
  children?: ReactNode;
}) {
  return (
    <div className="admin-form-grid">
      {onHeight ? <HeroHeightPicker value={height} fallback={heightFallback} onChange={onHeight} /> : null}
      {onScrim ? <HeroScrimStrengthPicker value={scrim} onChange={onScrim} /> : null}
      {onPlacement ? <HeroPlacementEditor value={placement} onChange={onPlacement} slots={placementSlots} /> : null}
      {children}
    </div>
  );
}

export function HeroChromeGroup({
  title = 'Layout, height & motion',
  description,
  entrance,
  onEntrance,
  scrollBar,
  onScrollBar,
  children,
  after,
}: {
  title?: string;
  description?: string;
  entrance?: boolean;
  onEntrance?: (next: boolean) => void;
  scrollBar?: HeroScrollBar;
  onScrollBar?: (next: HeroScrollBar) => void;
  children: ReactNode;
  after?: ReactNode;
}) {
  return (
    <Group title={title} description={description}>
      {children}
      {after}
      {onScrollBar ? (
        <HeroMotionFields entrance={entrance} onEntrance={onEntrance} scrollBar={scrollBar} onScrollBar={onScrollBar} />
      ) : null}
    </Group>
  );
}

export function createProductIconField(
  presets: Array<{ key?: string; label: string; svg: string }>,
  previewClassName = 'lz-icon-preview',
) {
  return function ProductSvgIconField({
    label = 'Icon',
    value,
    onChange,
  }: {
    label?: string;
    value?: string;
    onChange: (v: string) => void;
  }) {
    return <SvgIconField label={label} value={value} onChange={onChange} presets={presets} previewClassName={previewClassName} />;
  };
}

export function ProductHeroHeightGroup({
  value,
  onChange,
  fallback = 'full-1',
  title = 'Layout & height',
  description = 'How tall the hero is on the public page',
}: {
  value?: HeroHeight;
  onChange: (next: HeroHeight) => void;
  fallback?: HeroHeight;
  title?: string;
  description?: string;
}) {
  return (
    <Group title={title} description={description}>
      <HeroChromeFields height={value} onHeight={onChange} heightFallback={fallback} />
    </Group>
  );
}

export type ProductSlideshowValue = {
  autoplay?: boolean;
  autoplayMs?: number;
  pauseOnHover?: boolean;
  showDots?: boolean;
  showPlayPause?: boolean;
  showArrows?: boolean;
  showCount?: boolean;
  slidesAriaLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
};

export function ProductSlideshowGroup<T extends ProductSlideshowValue>({
  title = 'Slideshow behavior',
  value,
  onChange,
  autoplay = false,
  autoplayLabel = 'Advance slides automatically',
  intervalFallback = 6500,
  pause = false,
  pauseLabel = 'Pause while hovered / focused',
  dots = true,
  dotsLabel = 'Show slide dots',
  playPause = false,
  arrows = false,
  counter = false,
  ariaLabel = false,
  arrowLabels = false,
}: {
  title?: string;
  value?: T;
  onChange: (next: T) => void;
  autoplay?: boolean;
  autoplayLabel?: string;
  intervalFallback?: number;
  pause?: boolean;
  pauseLabel?: string;
  dots?: boolean;
  dotsLabel?: string;
  playPause?: boolean;
  arrows?: boolean;
  counter?: boolean;
  ariaLabel?: boolean;
  arrowLabels?: boolean;
}) {
  const s = (value || {}) as T;
  const set = (patch: Partial<ProductSlideshowValue>) => onChange({ ...s, ...patch } as T);
  return (
    <Group title={title}>
      <div className="admin-form-grid">
        {autoplay ? (
          <Field label="Autoplay">
            <Toggle label={autoplayLabel} checked={s.autoplay !== false} onChange={(v) => set({ autoplay: v })} />
          </Field>
        ) : null}
        <NumberInput
          label="Slide interval (ms)"
          value={s.autoplayMs ?? intervalFallback}
          onChange={(autoplayMs) => set({ autoplayMs: autoplayMs ?? intervalFallback })}
          min={2500}
          step={500}
        />
        {pause ? (
          <Field label="Pause">
            <Toggle label={pauseLabel} checked={s.pauseOnHover !== false} onChange={(pauseOnHover) => set({ pauseOnHover })} />
          </Field>
        ) : null}
        {arrows ? (
          <Field label="Arrows">
            <Toggle label="Show ← → arrows" checked={s.showArrows !== false} onChange={(showArrows) => set({ showArrows })} />
          </Field>
        ) : null}
        {dots ? (
          <Field label="Slide dots">
            <Toggle label={dotsLabel} checked={s.showDots !== false} onChange={(showDots) => set({ showDots })} />
          </Field>
        ) : null}
        {playPause ? (
          <Field label="Play / pause">
            <Toggle
              label="Show play / pause button"
              checked={s.showPlayPause !== false}
              onChange={(showPlayPause) => set({ showPlayPause })}
            />
          </Field>
        ) : null}
        {counter ? (
          <Field label="Counter">
            <Toggle label="Show 01 / 03 counter" checked={s.showCount !== false} onChange={(showCount) => set({ showCount })} />
          </Field>
        ) : null}
        {ariaLabel ? (
          <TextInput
            label="Slideshow aria-label"
            value={s.slidesAriaLabel || ''}
            onChange={(slidesAriaLabel) => set({ slidesAriaLabel })}
          />
        ) : null}
        {arrowLabels ? (
          <>
            <TextInput label="Previous arrow label" value={s.prevLabel || ''} onChange={(prevLabel) => set({ prevLabel })} />
            <TextInput label="Next arrow label" value={s.nextLabel || ''} onChange={(nextLabel) => set({ nextLabel })} />
          </>
        ) : null}
      </div>
    </Group>
  );
}

export type ProductStatItem = {
  hidden?: boolean;
  prefix?: string;
  value?: number | string;
  suffix?: string;
  label?: string;
  icon?: string;
};

export function ProductStatsList<T extends ProductStatItem>({
  items,
  onChange,
  create,
  addLabel = '+ Add statistic',
  suffixPlaceholder = '+',
  valueKind = 'number',
  showPrefix = true,
  showSuffix = true,
  labelMultiline = false,
  showToggleLabel,
  renderIcon,
  bare = false,
  title = 'Statistics',
}: {
  items?: T[];
  onChange: (next: T[]) => void;
  create: () => T;
  addLabel?: string;
  suffixPlaceholder?: string;
  /** `text` keeps typed values such as `10+` or `24/7`; `number` is the count-up target. */
  valueKind?: 'number' | 'text';
  showPrefix?: boolean;
  showSuffix?: boolean;
  labelMultiline?: boolean;
  showToggleLabel?: string;
  renderIcon?: (item: T, patch: (next: T) => void) => ReactNode;
  bare?: boolean;
  title?: string;
}) {
  const list = (
    <ListEditor<T>
      label=""
      items={items || []}
      onChange={onChange}
      addLabel={addLabel}
      create={create}
      itemTitle={(it, i) =>
        `${it.hidden ? '(hidden) ' : ''}${i + 1}. ${it.prefix || ''}${it.value ?? ''}${it.suffix || ''} — ${String(it.label || 'Stat').replace(/\n/g, ' ')}`
      }
      renderItem={(it, patch) => (
        <>
          <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} label={showToggleLabel} />
          <div className="admin-form-grid">
            {showPrefix ? (
              <TextInput label="Prefix (before number)" value={it.prefix || ''} onChange={(prefix) => patch({ ...it, prefix })} />
            ) : null}
            {valueKind === 'text' ? (
              <TextInput label="Value" value={String(it.value ?? '')} onChange={(value) => patch({ ...it, value })} />
            ) : (
              <NumberInput
                label="Number (counter target)"
                value={typeof it.value === 'number' ? it.value : it.value ? Number(it.value) : undefined}
                onChange={(value) => patch({ ...it, value })}
                min={0}
              />
            )}
            {showSuffix ? (
              <TextInput
                label="Suffix (after number)"
                value={it.suffix || ''}
                onChange={(suffix) => patch({ ...it, suffix })}
                placeholder={suffixPlaceholder}
              />
            ) : null}
            {labelMultiline ? (
              <TextArea
                label="Label (new line = line break)"
                value={it.label || ''}
                rows={2}
                onChange={(label) => patch({ ...it, label })}
              />
            ) : (
              <TextInput label="Label" value={it.label || ''} onChange={(label) => patch({ ...it, label })} />
            )}
          </div>
          {renderIcon ? renderIcon(it, patch) : null}
        </>
      )}
    />
  );
  if (bare) return list;
  return (
    <Group title={title} open>
      {list}
    </Group>
  );
}

/** Title + body rows used by scope boxes, deliverables and similar cards. */
export function ProductTitleBodyList<T extends { title?: string; body?: string; hidden?: boolean }>({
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

export function ProductLabelList<T extends { label?: string; hidden?: boolean }>({
  label,
  value,
  onChange,
  addLabel = 'Add item',
}: {
  label: string;
  value?: T[];
  onChange: (v: T[]) => void;
  addLabel?: string;
}) {
  return (
    <ListEditor<T>
      label={label}
      items={value || []}
      onChange={onChange}
      addLabel={addLabel}
      create={() => ({ label: 'New item' }) as T}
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

function useRawNumberList(nums: number[], parse: (raw: string) => number[]): [string, (v: string) => void] {
  const [typed, setTyped] = useState<string | null>(null);
  const same = (a: number[], b: number[]) => a.length === b.length && a.every((n, i) => n === b[i]);
  const text = typed !== null && same(parse(typed), nums) ? typed : nums.join(', ');
  return [text, setTyped];
}

/** Comma / space / newline separated numbers (e.g. 24 hourly load values). */
export function NumberListField({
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
  const [raw, setRaw] = useRawNumberList(nums, parse);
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

/** Card box, optional icon look, and shared card text styles. Extra fields stay on each page. */
export function FamilyCardLookGroup<TCard extends LegacyCardStyle>({
  cardTitle = 'Card style',
  card,
  onCard,
  cardPlaceholders,
  cardExtra,
  iconTitle = 'Card icon style',
  iconDescription,
  icon,
  onIcon,
  iconPlaceholders,
  textTitle = 'Card text style',
  textDescription,
  textTab = 'style',
  textStyles,
  onTextStyles,
  textKeys,
  textContent,
  textAllowHide = false,
  textLead,
  textFields,
  textChildren,
  afterCard,
  afterIcon,
  children,
}: {
  cardTitle?: string;
  card?: TCard;
  onCard?: (patch: Partial<TCard>) => void;
  cardPlaceholders?: { background: string; border: string; radius: string; padding: string; shadow?: string };
  cardExtra?: ReactNode;
  iconTitle?: string;
  iconDescription?: string;
  icon?: object;
  onIcon?: (next: object) => void;
  iconPlaceholders?: { box?: string; size?: string; radius?: string; background?: string; color?: string; strokeWidth?: string };
  textTitle?: string;
  textDescription?: string;
  textTab?: SheetTabId;
  textStyles?: Record<string, ElementStyle | undefined>;
  onTextStyles?: (next: Record<string, ElementStyle | undefined>) => void;
  textKeys?: ReadonlyArray<readonly [string, string] | { key: string; label: string; allowHide?: boolean; fontSizePlaceholder?: string }>;
  textContent?: unknown;
  textAllowHide?: boolean;
  textLead?: ReactNode;
  textFields?: FieldStyleRow[];
  textChildren?: ReactNode;
  afterCard?: ReactNode;
  afterIcon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      {onCard && cardPlaceholders ? (
        <Group title={cardTitle} tab="style">
          <CardStyleFields value={(card || {}) as TCard} onChange={onCard} placeholders={cardPlaceholders}>
            {cardExtra}
          </CardStyleFields>
        </Group>
      ) : null}
      {afterCard}
      {onIcon ? (
        <Group title={iconTitle} description={iconDescription} tab="style">
          <IconStyleFields value={icon} onChange={onIcon} placeholders={iconPlaceholders} />
        </Group>
      ) : null}
      {afterIcon}
      {textKeys && onTextStyles ? (
        <StylesGroup
          title={textTitle}
          description={textDescription}
          styles={textStyles}
          onChange={onTextStyles}
          keys={textKeys}
          content={textContent}
          allowHide={textAllowHide}
          tab={textTab}
        />
      ) : null}
      {textFields?.length ? (
        <FieldStylesGroup title={textTitle} description={textDescription} lead={textLead} rows={textFields} tab={textTab}>
          {textChildren}
        </FieldStylesGroup>
      ) : (
        <>
          {textLead}
          {textChildren}
        </>
      )}
      {children}
    </>
  );
}

export type ProductStatsLayoutValue = {
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  dividerColor?: string;
};

export function ProductStatsLayoutGroup<T extends ProductStatsLayoutValue>({
  value,
  onChange,
  durationPlaceholder = '1600',
  showDivider = true,
}: {
  value?: T;
  onChange: (next: T) => void;
  durationPlaceholder?: string;
  showDivider?: boolean;
}) {
  const s = (value || {}) as T;
  const set = (patch: Partial<ProductStatsLayoutValue>) => onChange({ ...s, ...patch } as T);
  return (
    <Group title="Counter animation & layout">
      <div className="admin-form-grid">
        <Field label="Animation">
          <Toggle
            label="Count up from 0 when scrolled into view"
            checked={s.animateCount !== false}
            onChange={(animateCount) => set({ animateCount })}
          />
        </Field>
        <NumberInput
          label="Count-up duration (ms)"
          value={s.durationMs}
          onChange={(durationMs) => set({ durationMs })}
          min={0}
          step={100}
          placeholder={durationPlaceholder}
        />
        <GridFields
          columns={s.columns}
          gap={s.gap}
          onColumns={(columns) => set({ columns })}
          onGap={(gap) => set({ gap })}
          columnsPlaceholder="4"
        />
        {showDivider ? (
          <ColorInput
            label="Divider color between stats"
            value={s.dividerColor || ''}
            onChange={(dividerColor) => set({ dividerColor })}
          />
        ) : null}
      </div>
    </Group>
  );
}

export type ProductFaqItem = {
  hidden?: boolean;
  open?: boolean;
  question?: string;
  answer?: string;
};

export function ProductFaqList<T extends ProductFaqItem>({
  items,
  onChange,
  create,
  title = 'Questions & answers',
  addLabel = 'Add question',
  itemTitle,
}: {
  items?: T[];
  onChange: (next: T[]) => void;
  create: () => T;
  title?: string;
  addLabel?: string;
  itemTitle?: (item: T, index: number) => string;
}) {
  return (
    <Group title={title} open>
      <ListEditor<T>
        label=""
        items={items || []}
        onChange={onChange}
        addLabel={addLabel}
        create={create}
        itemTitle={itemTitle || ((it, i) => it.question || `Question ${i + 1}`)}
        renderItem={(it, patch) => (
          <>
            <ShowToggle hidden={it.hidden} onChange={(hidden) => patch({ ...it, hidden })} />
            <Field label="Default state">
              <Toggle label="Open by default" checked={!!it.open} onChange={(open) => patch({ ...it, open })} />
            </Field>
            <TextInput label="Question" value={it.question || ''} onChange={(question) => patch({ ...it, question })} full />
            <TextArea label="Answer" value={it.answer || ''} onChange={(answer) => patch({ ...it, answer })} rows={4} />
          </>
        )}
      />
    </Group>
  );
}

export function ProductFaqJsonLdToggle({
  emitJsonLd,
  onChange,
  label = 'Emit FAQPage JSON-LD from these questions',
}: {
  emitJsonLd?: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <Group title="SEO">
      <Field label="Structured data">
        <Toggle label={label} checked={emitJsonLd !== false} onChange={onChange} />
      </Field>
    </Group>
  );
}

export type ProductProcessStep = {
  hidden?: boolean;
  title?: TextEl;
  body?: TextEl;
};

export function ProductProcessStepsList<T extends ProductProcessStep>({
  steps,
  onChange,
  create,
  title = 'Process steps',
  addLabel = 'Add step',
  bodyLabel = 'Description',
  itemTitle,
}: {
  steps?: T[];
  onChange: (next: T[]) => void;
  create: () => T;
  title?: string;
  addLabel?: string;
  bodyLabel?: string;
  itemTitle?: (step: T, index: number) => string;
}) {
  return (
    <Group title={title} open>
      <ListEditor<T>
        label=""
        items={steps || []}
        onChange={onChange}
        addLabel={addLabel}
        create={create}
        itemTitle={itemTitle || ((s, i) => `${i + 1} · ${s.title?.text || 'Step'}`)}
        renderItem={(s, patch) => (
          <>
            <ShowToggle hidden={s.hidden} onChange={(hidden) => patch({ ...s, hidden })} />
            <TextElementEditor label="Title" value={s.title} onChange={(title) => patch({ ...s, title: title as TextEl })} />
            <TextElementEditor
              label={bodyLabel}
              multiline
              value={s.body}
              onChange={(body) => patch({ ...s, body: body as TextEl })}
            />
          </>
        )}
      />
    </Group>
  );
}

export function ProductProcessLayoutGroup({
  columns,
  gap,
  showNumbers,
  onColumns,
  onGap,
  onShowNumbers,
  columnsPlaceholder = '3',
  title = 'Grid layout',
  description,
  children,
}: {
  columns?: number;
  gap?: string;
  showNumbers?: boolean;
  onColumns: (next: number | undefined) => void;
  onGap: (next: string) => void;
  onShowNumbers?: (next: boolean) => void;
  columnsPlaceholder?: string;
  title?: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <Group title={title} description={description}>
      <div className="admin-form-grid">
        <GridFields
          columns={columns}
          gap={gap}
          onColumns={onColumns}
          onGap={onGap}
          columnsPlaceholder={columnsPlaceholder}
        />
        {onShowNumbers ? (
          <Field label="Numbers">
            <Toggle label="Show 01, 02… numbers" checked={showNumbers !== false} onChange={onShowNumbers} />
          </Field>
        ) : null}
        {children}
      </div>
    </Group>
  );
}

export function ProductCtaCopyGroup<E extends ProductEyebrow>({
  preset,
  eyebrow,
  title,
  body,
  bgImage,
  headingTag,
  headingSiteRole,
  bgHint,
  onEyebrow,
  onTitle,
  onBody,
  onBgImage,
  children,
}: {
  preset: ProductHeadPreset;
  eyebrow?: E;
  title?: TextEl;
  body?: TextEl;
  bgImage?: string;
  headingTag?: boolean;
  headingSiteRole?: 'section' | 'pageHero';
  bgHint?: string;
  onEyebrow: (next: E) => void;
  onTitle: (next: TextEl) => void;
  onBody: (next: TextEl) => void;
  onBgImage?: (next: string) => void;
  children?: ReactNode;
}) {
  return (
    <Group title="Heading & copy" open>
      <ProductEyebrowFields preset={preset} value={eyebrow} onChange={onEyebrow} />
      <TextElementEditor
        label="Heading (wrap accent words in <em>…</em>)"
        multiline
        headingTag={headingTag}
        siteRole={headingSiteRole}
        value={title}
        onChange={(next) => onTitle(next as TextEl)}
      />
      <TextElementEditor label="Body" multiline value={body} onChange={(next) => onBody(next as TextEl)} />
      {onBgImage ? <ImageField label="Background image" value={bgImage} onChange={onBgImage} hint={bgHint} /> : null}
      {children}
    </Group>
  );
}

export type ProductPairLink = {
  hidden?: boolean;
  label?: string;
  tag?: string;
  href?: string;
};

export function ProductPairLinksGroup<T extends ProductPairLink>({
  hidden,
  heading,
  pairs,
  onHidden,
  onHeading,
  onPairs,
  title = '“Pairs well with” panel',
  headingLabel = 'Panel heading',
  addLabel = 'Add pair link',
  create = () => ({ label: 'New offering', tag: 'Explore', href: '/' }) as T,
  itemTitle,
  headingFull = true,
}: {
  hidden?: boolean;
  heading?: string;
  pairs?: T[];
  onHidden: (next: boolean) => void;
  onHeading: (next: string) => void;
  onPairs: (next: T[]) => void;
  title?: string;
  headingLabel?: string;
  addLabel?: string;
  create?: () => T;
  itemTitle?: (item: T, index: number) => string;
  headingFull?: boolean;
}) {
  return (
    <Group title={title} open>
      <ShowToggle hidden={hidden} onChange={onHidden} label={title.includes('links') ? 'Show pairs block' : 'Show pairs panel'} />
      <TextInput label={headingLabel} value={heading || ''} onChange={onHeading} full={headingFull} />
      <ListEditor<T>
        label=""
        items={pairs || []}
        onChange={onPairs}
        addLabel={addLabel}
        create={create}
        itemTitle={itemTitle || ((p) => p.label || 'Pair link')}
        renderItem={(p, patch) => (
          <>
            <ShowToggle hidden={p.hidden} onChange={(next) => patch({ ...p, hidden: next })} />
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
  );
}

export type ProductStickyCtaValue = {
  stickyCta?: boolean;
  stickyCallLabel?: string;
  stickyCallHref?: string;
  stickyQuoteLabel?: string;
  stickyQuoteHref?: string;
};

export function ProductStickyCtaGroup<T extends ProductStickyCtaValue>({
  value,
  onChange,
  description,
  toggleLabel = 'Show sticky call / quote bar on phones',
  visibilityLabel = 'Sticky bar',
  includeHrefs = true,
  callPlaceholder = 'Call now',
  quotePlaceholder = 'Get a quote',
}: {
  value?: T;
  onChange: (next: T) => void;
  description?: string;
  toggleLabel?: string;
  visibilityLabel?: string;
  includeHrefs?: boolean;
  callPlaceholder?: string;
  quotePlaceholder?: string;
}) {
  const s = (value || {}) as T;
  const set = (patch: Partial<ProductStickyCtaValue>) => onChange({ ...s, ...patch } as T);
  return (
    <Group title="Mobile sticky call / quote bar" description={description}>
      <Field label={visibilityLabel}>
        <Toggle label={toggleLabel} checked={s.stickyCta !== false} onChange={(stickyCta) => set({ stickyCta })} />
      </Field>
      <div className="admin-form-grid">
        <TextInput
          label="Call button label"
          value={s.stickyCallLabel || ''}
          onChange={(stickyCallLabel) => set({ stickyCallLabel })}
          placeholder={callPlaceholder}
        />
        {includeHrefs ? (
          <TextInput
            label="Call link"
            value={s.stickyCallHref || ''}
            onChange={(stickyCallHref) => set({ stickyCallHref })}
            placeholder="tel:+91…"
          />
        ) : null}
        <TextInput
          label="Quote button label"
          value={s.stickyQuoteLabel || ''}
          onChange={(stickyQuoteLabel) => set({ stickyQuoteLabel })}
          placeholder={quotePlaceholder}
        />
        {includeHrefs ? (
          <TextInput
            label="Quote link"
            value={s.stickyQuoteHref || ''}
            onChange={(stickyQuoteHref) => set({ stickyQuoteHref })}
            placeholder="/?consult=1&consult_subject=…"
          />
        ) : null}
      </div>
    </Group>
  );
}

export type ColorOrbValue = {
  hidden?: boolean;
  color?: string;
  size?: string;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  opacity?: string;
};

export function ColorOrbFields<T extends ColorOrbValue>({
  value,
  onChange,
}: {
  value?: T;
  onChange: (next: T) => void;
}) {
  const orb = (value || {}) as T;
  const set = (patch: Partial<ColorOrbValue>) => onChange({ ...orb, ...patch } as T);
  return (
    <>
      <ShowToggle hidden={orb.hidden} onChange={(hidden) => set({ hidden })} label="Show glow orb" />
      <div className="admin-form-grid">
        <ColorInput label="Orb color" value={orb.color || ''} onChange={(color) => set({ color })} />
        <TextInput label="Size" value={orb.size || ''} onChange={(size) => set({ size })} placeholder="420px" />
        <TextInput label="Bottom offset" value={orb.bottom || ''} onChange={(bottom) => set({ bottom })} placeholder="-180px" />
        <TextInput label="Right offset" value={orb.right || ''} onChange={(right) => set({ right })} placeholder="-80px" />
        <TextInput
          label="Opacity (0–1)"
          value={orb.opacity || ''}
          onChange={(opacity) => set({ opacity })}
          placeholder="0.2"
        />
      </div>
    </>
  );
}

export type FamilyBreadcrumbValue = {
  hidden?: boolean;
  items?: LinkItem[];
  separator?: string;
  currentColor?: string;
  hoverColor?: string;
  style?: ElementStyle;
};

export function FamilyBreadcrumbGroup<T extends FamilyBreadcrumbValue>({
  value,
  onChange,
  preset,
  crumbsLabel = 'Crumbs (last one = current page, leave its link empty)',
  showCurrentColor = false,
  currentColorFirst = true,
  currentColorFallback = '',
  currentColorHint,
  hoverColorFallback = 'var(--cyan)',
  styleTitle = 'Breadcrumb style',
  fontSizePlaceholder,
  spaced = false,
}: {
  value?: T;
  onChange: (next: T) => void;
  /** Blog and Quality & Safety share the same light-hero breadcrumb colors. */
  preset?: 'light';
  crumbsLabel?: string;
  showCurrentColor?: boolean;
  currentColorFirst?: boolean;
  currentColorFallback?: string;
  currentColorHint?: string;
  hoverColorFallback?: string;
  styleTitle?: string;
  fontSizePlaceholder?: string;
  spaced?: boolean;
}) {
  const light = preset === 'light';
  const resolvedShowCurrent = light ? true : showCurrentColor;
  const resolvedCurrentHint = light ? currentColorHint ?? 'Empty = same as the links' : currentColorHint;
  const resolvedStyleTitle = light && styleTitle === 'Breadcrumb style' ? 'Breadcrumb style (color, font, size…)' : styleTitle;
  const resolvedFontSize = light ? fontSizePlaceholder ?? '0.78rem' : fontSizePlaceholder;
  const bc = (value || { items: [], separator: '/' }) as T;
  const set = (patch: Partial<FamilyBreadcrumbValue>) => onChange({ ...bc, ...patch } as T);
  const currentColor = resolvedShowCurrent ? (
    <ColorInput
      label="Current page color"
      value={bc.currentColor}
      onChange={(currentColor) => set({ currentColor })}
      fallback={currentColorFallback}
      hint={resolvedCurrentHint}
    />
  ) : null;
  const hoverColor = (
    <ColorInput
      label="Link hover color"
      value={bc.hoverColor}
      onChange={(hoverColor) => set({ hoverColor })}
      fallback={hoverColorFallback}
    />
  );
  return (
    <Group title="Breadcrumb">
      {spaced ? (
        <div style={{ marginBottom: '0.6rem' }}>
          <Toggle label="Show breadcrumb" checked={!bc.hidden} onChange={(v) => set({ hidden: !v })} />
        </div>
      ) : (
        <Toggle label="Show breadcrumb" checked={!bc.hidden} onChange={(v) => set({ hidden: !v })} />
      )}
      <LinkListEditor
        label={crumbsLabel}
        items={normalizeLinkItems(bc.items)}
        onChange={(items) => set({ items })}
      />
      <div className="admin-form-grid" style={spaced ? { marginTop: '0.6rem' } : undefined}>
        <TextInput label="Separator" value={bc.separator} onChange={(separator) => set({ separator })} placeholder="/" />
        {currentColorFirst ? currentColor : hoverColor}
        {currentColorFirst ? hoverColor : currentColor}
      </div>
      <StyleEditor
        title={resolvedStyleTitle}
        value={bc.style}
        onChange={(style) => set({ style })}
        allowHide={false}
        fontSizePlaceholder={resolvedFontSize}
        previewText={stylePreviewText(
          normalizeLinkItems(bc.items)
            .map((item) => item.label)
            .filter(Boolean)
            .join(` ${bc.separator || '/'} `),
          'Breadcrumb',
        )}
      />
    </Group>
  );
}

export function FamilyEyebrowGroup({
  value,
  onChange,
  siteScale = 'md',
  hint,
}: {
  value?: EyebrowEl | TextEl;
  onChange: (next: EyebrowEl) => void;
  siteScale?: EyebrowScale;
  hint?: string;
}) {
  return (
    <Group title="Eyebrow">
      <TextElementEditor label="Eyebrow" eyebrow siteScale={siteScale} value={value} onChange={onChange} hint={hint} />
    </Group>
  );
}

export function FamilyHeadingHighlightGroup({
  title,
  highlight,
  onTitle,
  onHighlight,
  groupTitle = 'Heading',
  siteRole = 'section',
  headingOpen = true,
  headingHint,
}: {
  title?: TextEl;
  highlight?: LifeHighlight;
  onTitle: (next: TextEl) => void;
  onHighlight: (next: LifeHighlight) => void;
  groupTitle?: string;
  siteRole?: 'section' | 'pageHero';
  headingOpen?: boolean;
  headingHint?: string;
}) {
  return (
    <Group title={groupTitle} open={headingOpen}>
      <TextElementEditor
        label="Heading"
        multiline
        headingTag
        siteRole={siteRole}
        value={title}
        onChange={(next) => onTitle(next as TextEl)}
        hint={headingHint}
      />
      <HighlightEditor value={highlight} onChange={onHighlight} />
    </Group>
  );
}

export function FamilyTextGroup({
  groupTitle,
  label,
  value,
  onChange,
  hint,
}: {
  groupTitle: string;
  label: string;
  value?: TextEl;
  onChange: (next: TextEl) => void;
  hint?: string;
}) {
  return (
    <Group title={groupTitle}>
      <TextElementEditor label={label} multiline value={value} onChange={(next) => onChange(next as TextEl)} hint={hint} />
    </Group>
  );
}

export function FamilyPageHeroCopyGroups({
  eyebrow,
  title,
  highlight,
  lead,
  onEyebrow,
  onTitle,
  onHighlight,
  onLead,
  eyebrowScale = 'md',
  eyebrowHint = 'Optional; empty = hidden',
  combined = false,
  combinedTitle = 'Text content',
  combinedDescription = 'Eyebrow, heading, lead',
}: {
  eyebrow?: EyebrowEl | TextEl;
  title?: TextEl;
  highlight?: LifeHighlight;
  lead?: TextEl;
  onEyebrow: (next: EyebrowEl) => void;
  onTitle: (next: TextEl) => void;
  onHighlight: (next: LifeHighlight) => void;
  onLead?: (next: TextEl) => void;
  eyebrowScale?: EyebrowScale;
  eyebrowHint?: string;
  /** About hero keeps one combined copy group instead of three stacked groups. */
  combined?: boolean;
  combinedTitle?: string;
  combinedDescription?: string;
}) {
  if (combined) {
    return (
      <Group title={combinedTitle} description={combinedDescription} open>
        <TextElementEditor
          label="Eyebrow"
          eyebrow
          siteScale={eyebrowScale}
          value={eyebrow}
          onChange={onEyebrow}
          hint={eyebrowHint || undefined}
        />
        <TextElementEditor
          label="Heading"
          multiline
          headingTag
          siteRole="pageHero"
          value={title}
          onChange={(next) => onTitle(next as TextEl)}
        />
        <HighlightEditor value={highlight} onChange={onHighlight} />
        {onLead ? <TextElementEditor label="Lead" multiline value={lead} onChange={(next) => onLead(next as TextEl)} /> : null}
      </Group>
    );
  }
  return (
    <>
      <FamilyEyebrowGroup value={eyebrow} onChange={onEyebrow} siteScale={eyebrowScale} hint={eyebrowHint} />
      <FamilyHeadingHighlightGroup
        groupTitle="Heading (H1)"
        siteRole="pageHero"
        title={title}
        highlight={highlight}
        onTitle={onTitle}
        onHighlight={onHighlight}
      />
      {onLead ? <FamilyTextGroup groupTitle="Lead paragraph" label="Lead" value={lead} onChange={onLead} /> : null}
    </>
  );
}

export function FamilySectionCopyGroups({
  eyebrow,
  title,
  highlight,
  body,
  onEyebrow,
  onTitle,
  onHighlight,
  onBody,
  eyebrowScale = 'base',
  eyebrowHint = 'Optional; empty = hidden',
  headingOpen = true,
  headingHint,
  bodyHint,
}: {
  eyebrow?: EyebrowEl | TextEl;
  title?: TextEl;
  highlight?: LifeHighlight;
  body?: TextEl;
  onEyebrow: (next: EyebrowEl) => void;
  onTitle: (next: TextEl) => void;
  onHighlight: (next: LifeHighlight) => void;
  onBody: (next: TextEl) => void;
  eyebrowScale?: EyebrowScale;
  eyebrowHint?: string;
  headingOpen?: boolean;
  headingHint?: string;
  bodyHint?: string;
}) {
  return (
    <>
      <FamilyEyebrowGroup value={eyebrow} onChange={onEyebrow} siteScale={eyebrowScale} hint={eyebrowHint} />
      <FamilyHeadingHighlightGroup
        title={title}
        highlight={highlight}
        onTitle={onTitle}
        onHighlight={onHighlight}
        headingOpen={headingOpen}
        headingHint={headingHint}
      />
      <FamilyTextGroup groupTitle="Body text" label="Body" value={body} onChange={onBody} hint={bodyHint} />
    </>
  );
}

export function FamilyCtaLayoutGroup({
  align,
  maxWidth,
  onAlign,
  onMaxWidth,
  maxWidthPlaceholder = '780px',
  alignOptions,
}: {
  align?: string;
  maxWidth?: string;
  onAlign: (next: string) => void;
  onMaxWidth: (next: string) => void;
  maxWidthPlaceholder?: string;
  alignOptions?: string[];
}) {
  return (
    <Group title="Layout">
      <div className="admin-form-grid">
        <AlignButtons
          label="Content align"
          value={align}
          options={alignOptions}
          onChange={(next) => onAlign(next || 'center')}
        />
        <TextInput
          label="Content max width"
          value={maxWidth}
          onChange={onMaxWidth}
          placeholder={maxWidthPlaceholder}
        />
      </div>
    </Group>
  );
}

export type FamilyCountStatItem = {
  hidden?: boolean;
  prefix?: string;
  value?: string;
  suffix?: string;
  label?: string;
  color?: string;
  icon?: IconEl;
};

export function FamilyCountStatsList<T extends FamilyCountStatItem>({
  items,
  onChange,
  create,
  title = 'Stats',
  description = 'Numbers count up when the bar scrolls into view',
  numberHint = 'Digits animate; any other text shows as typed.',
  hiddenTitle,
  visibility = 'none',
  colorLabel,
  colorFallback,
  colorHint,
  iconLabel,
  iconEmptyFallback = false,
  iconPresets,
  iconPreviewClassName,
}: {
  items?: T[];
  onChange: (next: T[]) => void;
  create: () => T;
  title?: string;
  description?: string;
  numberHint?: string;
  hiddenTitle?: 'paren' | 'bracket';
  visibility?: 'none' | 'field' | 'home';
  colorLabel?: string;
  colorFallback?: string;
  colorHint?: string;
  iconLabel?: string;
  iconEmptyFallback?: boolean;
  iconPresets?: Array<{ key: string; label: string; svg: string }>;
  iconPreviewClassName?: string;
}) {
  return (
    <Group title={title} description={description} open>
      <ListEditor<T>
        label="Stats"
        items={items || []}
        onChange={onChange}
        addLabel="Stat"
        create={create}
        itemTitle={(s) => {
          const hidden =
            hiddenTitle === 'bracket' ? (s.hidden ? '[hidden] ' : '') : hiddenTitle === 'paren' ? (s.hidden ? '(hidden) ' : '') : '';
          return `${hidden}${s.prefix || ''}${s.value ?? ''}${s.suffix || ''} ${s.label || ''}`.trimEnd();
        }}
        renderItem={(s, patch) => (
          <>
            <div className="admin-form-grid">
              {visibility === 'home' ? (
                <div className="full">
                  <Toggle
                    label="Show this stat"
                    checked={!s.hidden}
                    onChange={(on) => patch({ ...s, hidden: !on || undefined })}
                  />
                </div>
              ) : null}
              <TextInput label="Number" value={s.value} onChange={(value) => patch({ ...s, value })} hint={numberHint} />
              <TextInput label="Label" value={s.label} onChange={(label) => patch({ ...s, label })} />
              <TextInput label="Prefix" value={s.prefix} onChange={(prefix) => patch({ ...s, prefix })} placeholder="e.g. ₹" />
              <TextInput label="Suffix" value={s.suffix} onChange={(suffix) => patch({ ...s, suffix })} placeholder="+" />
              {colorLabel ? (
                <ColorInput
                  label={colorLabel}
                  value={s.color}
                  onChange={(color) => patch({ ...s, color })}
                  fallback={colorFallback}
                  hint={colorHint}
                />
              ) : null}
              {visibility === 'field' ? (
                <Field label="Visibility">
                  <Toggle label="Show this stat" checked={!s.hidden} onChange={(v) => patch({ ...s, hidden: !v })} />
                </Field>
              ) : null}
            </div>
            <IconEditor
              label={iconLabel}
              value={(iconEmptyFallback ? s.icon || {} : s.icon) || {}}
              onChange={(icon) => patch({ ...s, icon })}
              presets={iconPresets}
              previewClassName={iconPreviewClassName}
            />
          </>
        )}
      />
    </Group>
  );
}

export function FamilyHeroShellGroups({
  section,
  onSection,
  background,
  onBackground,
  backgroundTitle = 'Background slideshow (images / videos)',
  withIndicators = true,
}: {
  section?: SectionBox;
  onSection: (next: SectionBox) => void;
  background?: LegacyBgMedia;
  onBackground: (next: LegacyBgMedia) => void;
  backgroundTitle?: string;
  withIndicators?: boolean;
}) {
  return (
    <>
      <SectionBoxGroup value={section as SectionBox} onChange={onSection} />
      <BgMediaGroup
        value={background || { items: [] }}
        onChange={onBackground}
        title={backgroundTitle}
        withIndicators={withIndicators}
      />
    </>
  );
}

export function FamilyHeroLayoutGroup({
  title = 'Layout, height & motion',
  description,
  height,
  onHeight,
  heightFallback,
  scrim,
  onScrim,
  placement,
  onPlacement,
  placementSlots,
  entrance,
  onEntrance,
  scrollBar,
  onScrollBar,
  scrollBarOnWhenMissing = false,
  children,
  after,
}: {
  title?: string;
  description?: string;
  height?: HeroHeight;
  onHeight?: (next: HeroHeight) => void;
  heightFallback?: HeroHeight;
  scrim?: unknown;
  onScrim?: (next: number | undefined) => void;
  placement?: HeroPlacement;
  onPlacement?: (next: HeroPlacement | undefined) => void;
  placementSlots?: HeroPlacementSlotOption[];
  entrance?: boolean;
  onEntrance?: (next: boolean) => void;
  scrollBar?: HeroScrollBar;
  onScrollBar?: (next: HeroScrollBar) => void;
  /** Blog / QS / Legacy treat a missing scroll bar as shown. */
  scrollBarOnWhenMissing?: boolean;
  children?: ReactNode;
  after?: ReactNode;
}) {
  const resolvedScroll = scrollBarOnWhenMissing ? scrollBar || { hidden: false } : scrollBar;
  return (
    <HeroChromeGroup
      title={title}
      description={description}
      entrance={entrance}
      onEntrance={onEntrance}
      scrollBar={resolvedScroll}
      onScrollBar={onScrollBar}
      after={after}
    >
      <HeroChromeFields
        height={height}
        onHeight={onHeight}
        heightFallback={heightFallback}
        scrim={scrim}
        onScrim={onScrim}
        placement={placement}
        onPlacement={onPlacement}
        placementSlots={placementSlots}
      >
        {children}
      </HeroChromeFields>
    </HeroChromeGroup>
  );
}

export function FamilyPillsGroup({
  title = 'Pills',
  description,
  label,
  value,
  onChange,
}: {
  title?: string;
  description?: string;
  label?: string;
  value?: PillsEl;
  onChange: (next: PillsEl) => void;
}) {
  return (
    <Group title={title} description={description}>
      <PillsEditor label={label} value={value || { items: [] }} onChange={onChange} />
    </Group>
  );
}

export function FamilyAccentHeadingGroup({
  title = 'Section heading',
  description,
  open,
  value,
  onChange,
}: {
  title?: string;
  description?: string;
  open?: boolean;
  value?: LegacySectionHeader;
  onChange: (next: LegacySectionHeader) => void;
}) {
  return (
    <Group title={title} description={description} open={open}>
      <AccentHeaderEditor
        value={value || { eyebrow: { text: '' }, title: { text: '' }, subtitle: { text: '' } }}
        onChange={onChange}
      />
    </Group>
  );
}

export function FamilySectionHeaderGroup<H extends LifeSectionHeader>({
  title = 'Section header',
  description,
  open,
  value,
  onChange,
  highlight,
  eyebrowScale,
  multilineTitle,
  emptyHidden,
  defaultsPlaceholder,
}: {
  title?: string;
  description?: string;
  open?: boolean;
  value: H;
  onChange: (next: H) => void;
  highlight?: boolean;
  eyebrowScale?: EyebrowScale;
  multilineTitle?: boolean;
  emptyHidden?: boolean;
  defaultsPlaceholder?: string;
}) {
  return (
    <Group title={title} description={description} open={open}>
      <SectionHeaderEditor
        value={value}
        onChange={onChange}
        highlight={highlight}
        eyebrowScale={eyebrowScale}
        multilineTitle={multilineTitle}
        emptyHidden={emptyHidden}
        defaultsPlaceholder={defaultsPlaceholder}
      />
    </Group>
  );
}

export function FamilyCountStatsLayoutGroup({
  title = 'Layout & motion',
  columns,
  onColumns,
  columnDefaults,
  columnsSlot,
  gap,
  onGap,
  gapPlaceholder,
  align,
  onAlign,
  alignLabel = 'Align',
  beforeBehaviour,
  behaviourLabel = 'Behaviour',
  animateCount,
  onAnimateCount,
  animateDefaultOn = true,
  animateLabel = 'Animate numbers',
  hoverLift,
  onHoverLift,
  hoverDefaultOn = true,
  hoverLabel = 'Lift on hover',
  dividers,
  onDividers,
  dividersDefaultOn = false,
  dividersLabel = 'Divider lines between stats',
  countDurationMs,
  onCountDurationMs,
  durationPlaceholder = '1400',
  dividerColor,
  onDividerColor,
  dividerFallback = '',
  dividerHeight,
  onDividerHeight,
  dividerHeightPlaceholder,
  after,
}: {
  title?: string;
  columns?: LifeColumns;
  onColumns?: (next: LifeColumns) => void;
  columnDefaults?: Required<LifeColumns>;
  columnsSlot?: ReactNode;
  gap?: string;
  onGap?: (next: string) => void;
  gapPlaceholder?: string;
  align?: string;
  onAlign?: (next: string) => void;
  alignLabel?: string;
  beforeBehaviour?: ReactNode;
  behaviourLabel?: string;
  animateCount?: boolean;
  onAnimateCount?: (next: boolean) => void;
  animateDefaultOn?: boolean;
  animateLabel?: string;
  hoverLift?: boolean;
  onHoverLift?: (next: boolean) => void;
  hoverDefaultOn?: boolean;
  hoverLabel?: string;
  dividers?: boolean;
  onDividers?: (next: boolean) => void;
  dividersDefaultOn?: boolean;
  dividersLabel?: string;
  countDurationMs?: number;
  onCountDurationMs?: (next: number | undefined) => void;
  durationPlaceholder?: string;
  dividerColor?: string;
  onDividerColor?: (next: string) => void;
  dividerFallback?: string;
  dividerHeight?: string;
  onDividerHeight?: (next: string) => void;
  dividerHeightPlaceholder?: string;
  after?: ReactNode;
}) {
  const animateOn = animateDefaultOn ? animateCount !== false : animateCount === true;
  const hoverOn = hoverDefaultOn ? hoverLift !== false : Boolean(hoverLift);
  const dividersOn = dividersDefaultOn ? dividers !== false : Boolean(dividers);
  const showBehaviour = Boolean(onAnimateCount || onHoverLift || onDividers);
  return (
    <Group title={title}>
      <div className="admin-form-grid">
        {columnsSlot
          ? columnsSlot
          : columnDefaults && onColumns
            ? <ColumnsEditor value={columns} onChange={onColumns} defaults={columnDefaults} />
            : null}
        {onGap ? <TextInput label="Gap" value={gap} onChange={onGap} placeholder={gapPlaceholder} /> : null}
        {beforeBehaviour}
        {onAlign ? <AlignButtons label={alignLabel} value={align} onChange={(next) => onAlign(next || '')} /> : null}
        {showBehaviour ? (
          <Field label={behaviourLabel}>
            {onAnimateCount ? <Toggle label={animateLabel} checked={animateOn} onChange={onAnimateCount} /> : null}
            {onHoverLift ? <Toggle label={hoverLabel} checked={hoverOn} onChange={onHoverLift} /> : null}
            {onDividers ? <Toggle label={dividersLabel} checked={dividersOn} onChange={onDividers} /> : null}
          </Field>
        ) : null}
        {onCountDurationMs ? (
          <NumberInput
            label="Count-up duration (ms)"
            value={countDurationMs}
            min={200}
            step={100}
            placeholder={durationPlaceholder}
            onChange={onCountDurationMs}
          />
        ) : null}
        {onDividerColor ? (
          <ColorInput label="Divider color" value={dividerColor} onChange={onDividerColor} fallback={dividerFallback} />
        ) : null}
        {onDividerHeight ? (
          <TextInput
            label="Divider height"
            value={dividerHeight}
            onChange={onDividerHeight}
            placeholder={dividerHeightPlaceholder}
          />
        ) : null}
      </div>
      {after}
    </Group>
  );
}

export function FamilyCountStatsStyleGroup({
  title = 'Number, label & icon style',
  description,
  suffixColor,
  onSuffixColor,
  suffixFallback = 'var(--orange)',
  suffixHint,
  extraColors,
  iconFirst = false,
  iconMode,
  iconTitle = 'Stat icon style',
  iconValue,
  onIconStyle,
  iconPlaceholders,
  iconFieldPlaceholders,
  numberStyle,
  onNumberStyle,
  numberPlaceholder = '1.3rem (mono)',
  numberPreview,
  labelStyle,
  onLabelStyle,
  labelPlaceholder,
  labelPreview,
  previewFrom,
}: {
  title?: string;
  description?: string;
  suffixColor?: string;
  onSuffixColor?: (next: string) => void;
  suffixFallback?: string;
  suffixHint?: string;
  extraColors?: ReactNode;
  iconFirst?: boolean;
  iconMode?: 'fields' | 'button';
  iconTitle?: string;
  iconValue?: object;
  onIconStyle?: (next: object) => void;
  iconPlaceholders?: Record<string, string>;
  iconFieldPlaceholders?: { box?: string; size?: string; radius?: string; background?: string; color?: string; strokeWidth?: string };
  numberStyle?: ElementStyle;
  onNumberStyle?: (next: ElementStyle) => void;
  numberPlaceholder?: string;
  numberPreview?: string;
  labelStyle?: ElementStyle;
  onLabelStyle?: (next: ElementStyle) => void;
  labelPlaceholder?: string;
  labelPreview?: string;
  previewFrom?: unknown;
}) {
  const icon =
    iconMode && onIconStyle ? (
      iconMode === 'fields' ? (
        <IconStyleFields
          title={iconTitle}
          value={iconValue}
          onChange={onIconStyle}
          placeholders={iconFieldPlaceholders}
        />
      ) : (
        <EditControlButton
          title={iconTitle}
          profile="iconStyle"
          value={iconValue || {}}
          onChange={onIconStyle}
          placeholders={iconPlaceholders}
        />
      )
    ) : null;
  return (
    <Group title={title} description={description}>
      {onSuffixColor || extraColors ? (
        <div className={extraColors ? 'admin-form-grid' : undefined}>
          {extraColors}
          {onSuffixColor ? (
            <ColorInput
              label="Prefix / suffix color"
              value={suffixColor}
              onChange={onSuffixColor}
              fallback={suffixFallback}
              hint={suffixHint}
            />
          ) : null}
        </div>
      ) : null}
      {iconFirst ? icon : null}
      {onNumberStyle || onLabelStyle ? (
        <FieldStylesGroup
          bare
          rows={[
            ...(onNumberStyle
              ? [{
                  title: 'Number style',
                  value: numberStyle,
                  onChange: onNumberStyle,
                  allowHide: false,
                  fontSizePlaceholder: numberPlaceholder,
                  previewFrom,
                  previewKey: 'value',
                  previewText: stylePreviewText(numberPreview) || stylePreviewFrom(previewFrom, 'value', 'Number', 'Number'),
                }]
              : []),
            ...(onLabelStyle
              ? [{
                  title: 'Label style',
                  value: labelStyle,
                  onChange: onLabelStyle,
                  allowHide: false,
                  fontSizePlaceholder: labelPlaceholder,
                  previewFrom,
                  previewKey: 'label',
                  previewText: stylePreviewText(labelPreview) || stylePreviewFrom(previewFrom, 'label', 'Label', 'Label'),
                }]
              : []),
          ]}
        />
      ) : null}
      {iconFirst ? null : icon}
    </Group>
  );
}

export function ProductPhotoOpacityGroup({
  title = 'Background photos',
  description,
  photoOpacity,
  onPhotoOpacity,
  opacityStep = 0.05,
  opacityPlaceholder = '0.62',
  overlayLabel = 'Scrim override (CSS background)',
  overlay,
  onOverlay,
  overlayPlaceholder,
}: {
  title?: string;
  description?: string;
  photoOpacity?: number;
  onPhotoOpacity: (next: number | undefined) => void;
  opacityStep?: number;
  opacityPlaceholder?: string;
  overlayLabel?: string;
  overlay?: string;
  onOverlay: (next: string) => void;
  overlayPlaceholder?: string;
}) {
  return (
    <Group title={title} description={description}>
      <div className="admin-form-grid">
        <NumberInput
          label="Photo opacity (0–1)"
          value={photoOpacity}
          onChange={onPhotoOpacity}
          min={0}
          max={1}
          step={opacityStep}
          placeholder={opacityPlaceholder}
        />
      </div>
      <TextArea
        label={overlayLabel}
        value={overlay || ''}
        onChange={onOverlay}
        rows={2}
        placeholder={overlayPlaceholder}
      />
    </Group>
  );
}

const FORM_BUTTON_VARIANT_OPTIONS = [
  { value: 'primary', label: 'Primary (orange)' },
  { value: 'ghost', label: 'Ghost (light outline)' },
  { value: 'ghost-dark', label: 'Ghost dark (dark outline)' },
] as const;

/** Shared enquiry / application form copy, submit button, and panel chrome. */
export function FamilyFormPanelGroup({
  description,
  form,
  onForm,
  submitPlaceholder,
  submittingPlaceholder,
  buttonStyleTitle = 'Button style',
  redirectHint,
}: {
  description: string;
  form: ContactFormContent['form'];
  onForm: (patch: Partial<ContactFormContent['form']>) => void;
  submitPlaceholder: string;
  submittingPlaceholder: string;
  buttonStyleTitle?: string;
  redirectHint: string;
}) {
  const f = form;
  return (
    <Group title="Form panel" open description={description}>
      <TextElementEditor label="Form title" headingTag value={f.title} onChange={(title) => onForm({ title })} />
      <TextElementEditor label="Intro" multiline value={f.intro} onChange={(intro) => onForm({ intro })} />
      <div className="admin-form-grid">
        <TextInput label="Submit button label" value={f.submitLabel} onChange={(submitLabel) => onForm({ submitLabel })} placeholder={submitPlaceholder} />
        <TextInput label="Sending label" value={f.submittingLabel} onChange={(submittingLabel) => onForm({ submittingLabel })} placeholder={submittingPlaceholder} />
        <SelectInput
          label="Button style"
          value={f.buttonVariant || 'primary'}
          options={FORM_BUTTON_VARIANT_OPTIONS}
          onChange={(buttonVariant) => onForm({ buttonVariant })}
        />
        <SelectInput
          label="Short fields per row"
          value={String(f.fieldColumns === 1 ? 1 : 2) as '1' | '2'}
          options={[
            { value: '2', label: 'Two (desktop)' },
            { value: '1', label: 'One' },
          ]}
          onChange={(v) => onForm({ fieldColumns: v === '1' ? 1 : 2 })}
        />
        <Field label="Button">
          <Toggle label="Full-width button" checked={f.buttonFullWidth !== false} onChange={(buttonFullWidth) => onForm({ buttonFullWidth })} />
        </Field>
        <TextInput
          label="After submit, open"
          value={f.redirectUrl}
          onChange={(redirectUrl) => onForm({ redirectUrl })}
          placeholder="Empty = show the success message below"
          hint={redirectHint}
        />
      </div>
      <StyleEditor
        title={buttonStyleTitle}
        value={f.buttonStyle}
        onChange={(buttonStyle) => onForm({ buttonStyle })}
        allowHide={false}
        previewFrom={f}
        previewKey="submitLabel"
        previewText={f.submitLabel}
      />
      <TextElementEditor label="Privacy note" multiline value={f.privacyNote} onChange={(privacyNote) => onForm({ privacyNote })} />
      <TextElementEditor label="Success title" value={f.successTitle} onChange={(successTitle) => onForm({ successTitle })} />
      <TextElementEditor label="Success message" multiline value={f.successBody} onChange={(successBody) => onForm({ successBody })} />
      <div className="admin-form-grid">
        <TextInput label="Form panel background" value={f.background} onChange={(background) => onForm({ background })} placeholder="#FFFFFF" />
        <TextInput label="Form panel padding" value={f.padding} onChange={(padding) => onForm({ padding })} placeholder="3.2rem" />
        <TextInput label="Form panel border" value={f.border} onChange={(border) => onForm({ border })} placeholder="1px solid var(--gray-200)" />
      </div>
    </Group>
  );
}

/** Shared input chrome and field-label style for enquiry / application forms. */
export function FamilyFormFieldStyleGroup({
  fields,
  onFields,
  labelPreviewFrom,
  labelPreviewKey = 'labelStyle',
  labelPreviewText,
}: {
  fields: ContactFormContent['fields'];
  onFields: (patch: Partial<ContactFormContent['fields']>) => void;
  labelPreviewFrom?: unknown;
  labelPreviewKey?: string;
  labelPreviewText?: string;
}) {
  const fc = fields;
  return (
    <Group title="Field style">
      <div className="admin-form-grid">
        <TextInput label="Input background" value={fc.inputBackground} onChange={(inputBackground) => onFields({ inputBackground })} placeholder="#FFFFFF" />
        <TextInput label="Input border" value={fc.inputBorder} onChange={(inputBorder) => onFields({ inputBorder })} placeholder="1.5px solid var(--gray-200)" />
        <ColorInput label="Input text color" value={fc.inputColor} onChange={(inputColor) => onFields({ inputColor })} fallback="var(--graphite-800)" />
        <ColorInput label="Focus color" value={fc.focusColor} onChange={(focusColor) => onFields({ focusColor })} fallback="var(--orange)" />
        <TextInput label="Input radius" value={fc.inputRadius} onChange={(inputRadius) => onFields({ inputRadius })} placeholder="6px" />
        <TextInput label="Input padding" value={fc.inputPadding} onChange={(inputPadding) => onFields({ inputPadding })} placeholder="0.75rem 0.9rem" />
        <TextInput label="Input font size" value={fc.inputFontSize} onChange={(inputFontSize) => onFields({ inputFontSize })} placeholder="0.92rem (16px min on phones)" />
        <TextInput label="Gap between fields" value={fc.rowGap} onChange={(rowGap) => onFields({ rowGap })} placeholder="1.1rem" />
      </div>
      <StyleEditor
        title="Field label style"
        value={fc.labelStyle}
        onChange={(labelStyle) => onFields({ labelStyle })}
        allowHide={false}
        fontSizePlaceholder="0.8rem"
        previewFrom={labelPreviewFrom}
        previewKey={labelPreviewKey}
        previewText={labelPreviewText}
      />
    </Group>
  );
}

/** Paragraph list plus the shared paragraph style used by story / about copy. */
export function FamilyParagraphsStyleGroup({
  title = 'Paragraphs',
  description,
  lead,
  paragraphs,
  onParagraphs,
  styleTitle = 'Paragraph style (all)',
  paragraphStyle,
  onParagraphStyle,
  fontSizePlaceholder,
  previewFrom,
  previewKey = 'paragraphStyle',
}: {
  title?: string;
  description?: string;
  lead?: ReactNode;
  paragraphs: TextEl[];
  onParagraphs: (next: TextEl[]) => void;
  styleTitle?: string;
  paragraphStyle?: ElementStyle;
  onParagraphStyle: (next: ElementStyle) => void;
  fontSizePlaceholder?: string;
  previewFrom?: unknown;
  previewKey?: string;
}) {
  return (
    <Group title={title} description={description}>
      {lead}
      <ParagraphsEditor value={paragraphs} onChange={onParagraphs} />
      <StyleEditor
        title={styleTitle}
        value={paragraphStyle}
        onChange={onParagraphStyle}
        allowHide={false}
        fontSizePlaceholder={fontSizePlaceholder}
        previewFrom={previewFrom}
        previewKey={previewKey}
      />
    </Group>
  );
}
