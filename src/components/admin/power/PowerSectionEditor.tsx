'use client';

import MediaPicker from '@/components/admin/MediaPicker';
import {
  ColorInput,
  createSectionFamilyEditor,
  CtaListEditor,
  Field,
  Group,
  ListEditor,
  NumberInput,
  SelectInput,
  StringListEditor,
  TextArea,
  TextElementEditor,
  TextInput,
  Toggle,
  type EditorProps,
} from '@/components/admin/section-kit';
import { svgMarkup, type CtaButton, type TextEl } from '@/lib/about-sections';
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
  const b = value || {};
  const set = (p: Partial<PowerBox>) => onChange({ ...b, ...p });
  return (
    <Group title="Section spacing & background">
      <div className="admin-form-grid">
        <TextInput
          label="Custom background (CSS color or gradient)"
          value={b.bg || ''}
          onChange={(bg) => set({ bg })}
          placeholder="Leave blank for section default"
        />
        <TextInput
          label="Padding top"
          value={b.paddingTop || ''}
          onChange={(paddingTop) => set({ paddingTop })}
          placeholder="e.g. 5rem"
        />
        <TextInput
          label="Padding bottom"
          value={b.paddingBottom || ''}
          onChange={(paddingBottom) => set({ paddingBottom })}
          placeholder="e.g. 5rem"
        />
      </div>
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
      </div>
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
          <Field label="Stats bar">
            <Toggle
              label="Show bottom stats bar"
              checked={c.showStats !== false}
              onChange={(showStats) => set({ showStats })}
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
                label="Custom background photo (overrides SVG if set)"
                value={s.image}
                onChange={(image) => patch({ ...s, image })}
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

      <Group title="Bottom stats bar">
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
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 2. power_lanes                                                      */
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
              <StringListEditor
                label="Tick-list bullets"
                items={l.bullets || []}
                onChange={(bullets) => patch({ ...l, bullets })}
              />
            </>
          )}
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
              <StringListEditor
                label="Bullet items"
                items={card.bullets || []}
                onChange={(bullets) => patch({ ...card, bullets })}
              />
            </>
          )}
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
        <div className="admin-form-grid">
          <TextInput label="Photo alt text" value={c.photoAlt || ''} onChange={(photoAlt) => set({ photoAlt })} />
          <TextInput
            label="Photo caption"
            value={c.photoCaption || ''}
            onChange={(photoCaption) => set({ photoCaption })}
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
        <NumberInput
          label="Marquee loop duration (seconds)"
          value={c.durationSec ?? 80}
          onChange={(durationSec) => set({ durationSec: durationSec ?? 80 })}
          min={15}
          step={5}
        />
        <StringListEditor
          label="Industries"
          items={c.items || []}
          onChange={(items) => set({ items })}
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
      <Group title="Heading & copy" open>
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
