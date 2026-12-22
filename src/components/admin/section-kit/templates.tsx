'use client';

import type { ReactNode } from 'react';
import EditControlButton from '@/components/admin/edit-control/EditControlButton';
import HeroHeightPicker from '@/components/admin/HeroHeightPicker';
import HeroMotionFields, { type HeroScrollBar } from '@/components/admin/HeroMotionFields';
import HeroPlacementEditor, { type HeroPlacementSlotOption } from '@/components/admin/HeroPlacementEditor';
import HeroScrimStrengthPicker from '@/components/admin/HeroScrimStrengthPicker';
import type { CtaButton, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { HeroPlacement } from '@/lib/hero-placement';
import type { LegacyBgMedia } from '@/lib/legacy-sections';
import { AlignButtons, CtaListEditor, Field, ListEditor, NumberInput, SelectInput, TextElementEditor, TextInput, Toggle } from './controls';
import { Group } from './groups';
import { BgMediaGroup, SectionBoxGroup } from './blocks';
import { ProductCtaFields } from './fields';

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
  value,
  onChange,
  href = '/contact',
  variant = 'primary',
}: {
  title?: string;
  value?: T[];
  onChange: (next: T[]) => void;
  href?: string;
  variant?: string;
}) {
  return (
    <Group title={title} open>
      <ProductCtaListEditor value={value} onChange={onChange} href={href} variant={variant} />
    </Group>
  );
}

export function ProductButtonsGroup({
  title = 'Buttons',
  ctas,
  onChange,
}: {
  title?: string;
  ctas?: CtaButton[];
  onChange: (next: CtaButton[]) => void;
}) {
  return (
    <Group title={title} description="Optional call-to-action buttons">
      <CtaListEditor value={ctas || []} onChange={onChange} />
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
  onChange,
}: {
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  maskFade?: boolean;
  gap?: string;
  durationPlaceholder: string;
  reverseDefault?: boolean;
  onChange: (patch: { durationSeconds?: number; reverse?: boolean; pauseOnHover?: boolean; maskFade?: boolean; gap?: string }) => void;
}) {
  return (
    <div className="admin-form-grid">
      <NumberInput
        label="Seconds per loop (higher = slower)"
        value={duration}
        min={10}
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
