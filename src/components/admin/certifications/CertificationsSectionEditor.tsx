'use client';

import {
  AlignButtons,
  FamilyAccentHeadingGroup,
  FamilyCardLookGroup,
  BgMediaGroup,
  ColorInput,
  ColumnsEditor,
  createSectionFamilyEditor,
  ProductButtonsGroup,
  FamilySectionCopyGroups,
  Field,
  Group,
  IconEditor,
  ListEditor,
  MediaItemsEditor,
  NapHint,
  NumberInput,
  SectionBoxGroup,
  SelectInput,
  TextElementEditor,
  TextInput,
  Toggle,
  type EditorProps,
} from '@/components/admin/section-kit';
import { ContactHeroEditor } from '@/components/admin/contact/ContactSectionEditor';
import {
  CERTS_ALL_ICON_PRESETS,
  CERTS_KIND_LABELS,
  withCertsDefaults,
  type CertsCtaContent,
  type CertsCredential,
  type CertsGalleryContent,
  type CertsItem,
  type CertsRegisterContent,
  type CertsSectionType,
} from '@/lib/certifications-sections';


const ICON_PREVIEW = 'lz-icon-preview';

const LAYOUT_OPTIONS = [
  { value: 'marquee', label: 'Marquee (auto-scrolling row)' },
  { value: 'grid', label: 'Grid' },
] as const;

const DIRECTION_OPTIONS = [
  { value: 'right', label: 'Left → right' },
  { value: 'left', label: 'Right → left' },
] as const;

const START_OPTIONS = [
  { value: 'right', label: 'First certificate at the right edge' },
  { value: 'left', label: 'First certificate at the left edge' },
] as const;

const CTA_LAYOUT_OPTIONS = [
  { value: 'stacked', label: 'Stacked (text above buttons)' },
  { value: 'split', label: 'Split (text left, buttons right)' },
] as const;

const FIT_OPTIONS = [
  { value: 'contain', label: 'Contain (whole certificate visible)' },
  { value: 'cover', label: 'Cover (fill the box, may crop)' },
] as const;

const KIND_OPTIONS = [
  { value: 'iso', label: CERTS_KIND_LABELS.iso },
  { value: 'oem', label: CERTS_KIND_LABELS.oem },
  { value: 'channel', label: CERTS_KIND_LABELS.channel },
  { value: 'registration', label: CERTS_KIND_LABELS.registration },
  { value: 'award', label: CERTS_KIND_LABELS.award },
] as const;

/* ------------------------------------------------------------------ */
/* Certificate gallery                                                 */
/* ------------------------------------------------------------------ */

function CertsGalleryEditor({ content: c, onChange }: EditorProps<CertsGalleryContent>) {
  const set = (patch: Partial<CertsGalleryContent>) => onChange({ ...c, ...patch });
  const m = c.marquee || {};
  const setM = (patch: Partial<CertsGalleryContent['marquee']>) => set({ marquee: { ...m, ...patch } });
  const cs = c.card || {};
  const setCs = (patch: Partial<CertsGalleryContent['card']>) => set({ card: { ...cs, ...patch } });
  const lb = c.lightbox || {};
  const setLb = (patch: Partial<CertsGalleryContent['lightbox']>) => set({ lightbox: { ...lb, ...patch } });
  const grid = c.layout === 'grid';
  return (
    <>
      <SectionBoxGroup value={c.section} onChange={(section) => set({ section })} />
      <BgMediaGroup value={c.background} onChange={(background) => set({ background })} title="Section background images / videos" />
      <FamilyAccentHeadingGroup description="Optional eyebrow, heading (H2 by default) and intro above the certificates" value={c.header} onChange={(header) => set({ header })} />
      <Group title="Certificates" open description="Each certificate can hold several images / videos — the first is the card picture, all of them open in the lightbox">
        <ListEditor<CertsItem>
          label="Certificates"
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Certificate"
          create={() => ({ name: 'New certificate', media: [] })}
          itemTitle={(it) => `${it.hidden ? '(hidden) ' : ''}${it.name || 'Certificate'}${it.media?.length ? ` · ${it.media.length} file${it.media.length > 1 ? 's' : ''}` : ''}`}
          renderItem={(it, patch) => (
            <>
              <div className="admin-form-grid">
                <Field label="Visibility">
                  <Toggle label="Show this certificate" checked={!it.hidden} onChange={(on) => patch({ ...it, hidden: !on })} />
                </Field>
                <TextInput label="Name" value={it.name} onChange={(name) => patch({ ...it, name })} />
                <TextInput label="Issuer / detail line (optional)" value={it.meta} onChange={(meta) => patch({ ...it, meta })} placeholder="e.g. Valid till 2027" />
                <ColorInput label="Card background" value={it.background} onChange={(background) => patch({ ...it, background })} fallback="#FFFFFF" />
                <TextInput
                  label="Link instead of the lightbox (optional)"
                  value={it.href}
                  onChange={(href) => patch({ ...it, href })}
                  placeholder="/assets/docs/certificate.pdf or https://…"
                />
                <Field label="Link">
                  <Toggle label="Open in a new tab" checked={Boolean(it.newTab)} onChange={(newTab) => patch({ ...it, newTab })} />
                </Field>
              </div>
              <MediaItemsEditor
                label="Certificate images / videos"
                items={it.media || []}
                onChange={(media) => patch({ ...it, media })}
                showLabel={false}
                showColor={false}
                hint="First item = card picture. Caption = alt text and lightbox caption (empty = certificate name). SVG and video files work too."
              />
            </>
          )}
        />
      </Group>
      <Group title="Layout & motion">
        <div className="admin-form-grid">
          <SelectInput label="Layout" value={c.layout || 'marquee'} options={LAYOUT_OPTIONS} onChange={(layout) => set({ layout })} />
          <TextInput label="Section min height" value={c.minHeight} onChange={(minHeight) => set({ minHeight })} placeholder="360px (0 = fit content)" />
          <TextInput label="Section min height (phone)" value={c.minHeightMobile} onChange={(minHeightMobile) => set({ minHeightMobile })} placeholder="Empty = same as desktop" />
          <Field label="Motion">
            <Toggle label={grid ? 'Staggered reveal on scroll' : 'Card entrance animation'} checked={c.reveal !== false} onChange={(reveal) => set({ reveal })} />
          </Field>
        </div>
        {grid ? (
          <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
            <ColumnsEditor value={c.columns} onChange={(columns) => set({ columns })} defaults={{ desktop: 4, tablet: 3, mobile: 2 }} />
            <TextInput label="Gap" value={c.gap} onChange={(gap) => set({ gap })} placeholder="1.8rem" />
          </div>
        ) : (
          <div className="admin-form-grid" style={{ marginTop: '0.6rem' }}>
            <SelectInput label="Scroll direction" value={m.direction || 'right'} options={DIRECTION_OPTIONS} onChange={(direction) => setM({ direction })} />
            <SelectInput label="Starting position" value={m.startFrom || 'left'} options={START_OPTIONS} onChange={(startFrom) => setM({ startFrom })} />
            <NumberInput
              label="Seconds per full set"
              value={m.speedSeconds}
              min={4}
              step={1}
              placeholder="28"
              hint="Lower = faster. Speed stays the same on wide screens."
              onChange={(speedSeconds) => setM({ speedSeconds })}
            />
            <TextInput label="Space between cards" value={m.gap} onChange={(gap) => setM({ gap })} placeholder="1.8rem" />
            <Field label="Behaviour">
              <Toggle label="Pause on hover" checked={m.pauseOnHover !== false} onChange={(pauseOnHover) => setM({ pauseOnHover })} />
              <Toggle label="Fade the left / right edges" checked={m.edgeFade !== false} onChange={(edgeFade) => setM({ edgeFade })} />
            </Field>
            <TextInput label="Edge fade width" value={m.fadeWidth} onChange={(fadeWidth) => setM({ fadeWidth })} placeholder="6%" />
          </div>
        )}
      </Group>
      <Group title="Lightbox & hints" description="Clicking a certificate opens it full size; arrows / swipe move through every certificate">
        <div className="admin-form-grid">
          <Field label="Lightbox">
            <Toggle label="Open certificates in a lightbox" checked={lb.enabled !== false} onChange={(enabled) => setLb({ enabled })} />
            <Toggle label="Show captions" checked={lb.captions !== false} onChange={(captions) => setLb({ captions })} />
            <Toggle label='Show "+2" counter on multi-file cards' checked={c.showCount !== false} onChange={(showCount) => set({ showCount })} />
          </Field>
        </div>
        <TextElementEditor label="Hint under clickable cards" value={c.hint} onChange={(hint) => set({ hint })} hint="Empty = hidden" />
      </Group>
      <FamilyCardLookGroup
        cardTitle="Certificate card style"
        card={cs}
        onCard={setCs}
        cardPlaceholders={{ background: '#FFFFFF', border: '1px solid var(--gray-200)', radius: '12px', padding: '0.7rem', shadow: '0 8px 22px rgba(10,22,40,0.08)' }}
        cardExtra={
          <>
            <TextInput label="Card width (marquee)" value={cs.width} onChange={(width) => setCs({ width })} placeholder="230px" />
            <TextInput label="Card width (phone)" value={cs.widthMobile} onChange={(widthMobile) => setCs({ widthMobile })} placeholder="190px" />
            <ColorInput label="Hover border color" value={cs.hoverBorderColor} onChange={(hoverBorderColor) => setCs({ hoverBorderColor })} fallback="var(--orange)" />
            <TextInput label="Hover shadow" value={cs.hoverShadow} onChange={(hoverShadow) => setCs({ hoverShadow })} placeholder="0 16px 32px rgba(10,22,40,0.16)" />
            <Field label="Hover">
              <Toggle label="Lift card on hover" checked={cs.hoverLift !== false} onChange={(hoverLift) => setCs({ hoverLift })} />
              <Toggle label="Zoom picture on hover" checked={cs.zoomOnHover !== false} onChange={(zoomOnHover) => setCs({ zoomOnHover })} />
            </Field>
          </>
        }
        afterCard={
          <Group title="Certificate picture box">
            <div className="admin-form-grid">
              <TextInput label="Height" value={cs.imageHeight} onChange={(imageHeight) => setCs({ imageHeight })} placeholder="190px" />
              <TextInput label="Height (phone)" value={cs.imageHeightMobile} onChange={(imageHeightMobile) => setCs({ imageHeightMobile })} placeholder="150px" />
              <SelectInput label="Picture fit" value={cs.imageFit || 'contain'} options={FIT_OPTIONS} onChange={(imageFit) => setCs({ imageFit })} />
              <ColorInput label="Box background" value={cs.imageBackground} onChange={(imageBackground) => setCs({ imageBackground })} fallback="#FFFFFF" />
              <TextInput label="Box border" value={cs.imageBorder} onChange={(imageBorder) => setCs({ imageBorder })} placeholder="1px solid var(--gray-200)" />
              <TextInput label="Box padding" value={cs.imagePadding} onChange={(imagePadding) => setCs({ imagePadding })} placeholder="0.4rem" />
              <TextInput label="Box radius" value={cs.imageRadius} onChange={(imageRadius) => setCs({ imageRadius })} placeholder="6px" />
            </div>
          </Group>
        }
        textTitle="Certificate text"
        textFields={[
          { title: 'Name style', value: c.nameStyle, onChange: (nameStyle) => set({ nameStyle }), allowHide: false, fontSizePlaceholder: '0.66rem', previewFrom: c, previewKey: 'nameStyle' },
          { title: 'Issuer / detail style', value: c.metaStyle, onChange: (metaStyle) => set({ metaStyle }), allowHide: false, fontSizePlaceholder: '0.72rem', previewFrom: c, previewKey: 'metaStyle' },
        ]}
      />
      <Group title="Corner badge icon" description="Optional icon in the top-right corner of every card (e.g. a verified shield)">
        <Toggle
          label="Show corner badge"
          checked={!c.badgeIcon?.hidden}
          onChange={(on) => set({ badgeIcon: { ...c.badgeIcon, hidden: !on } })}
        />
        <IconEditor label="Badge icon" value={c.badgeIcon || {}} onChange={(badgeIcon) => set({ badgeIcon })} presets={CERTS_ALL_ICON_PRESETS} previewClassName={ICON_PREVIEW} />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Credential register                                                 */
/* ------------------------------------------------------------------ */

function CertsRegisterEditor({ content: c, onChange }: EditorProps<CertsRegisterContent>) {
  const set = (patch: Partial<CertsRegisterContent>) => onChange({ ...c, ...patch });
  return (
    <>
      <SectionBoxGroup value={c.section} onChange={(section) => set({ section })} />
      <BgMediaGroup value={c.background} onChange={(background) => set({ background })} title="Section background images / videos" />
      <FamilyAccentHeadingGroup
        description="Eyebrow, heading and intro above the credential cards"
        value={c.header}
        onChange={(header) => set({ header })}
      />
      <Group title="Intro">
        <TextElementEditor label="Intro" multiline value={c.intro} onChange={(intro) => set({ intro })} hint="Empty = hidden" />
      </Group>
      <Group title="Credentials" open description="Each card is one ISO certificate, OEM authorization, channel partnership, registration or award">
        <ListEditor<CertsCredential>
          label="Credentials"
          items={c.items || []}
          onChange={(items) => set({ items })}
          addLabel="Credential"
          create={() => ({
            kind: 'oem',
            name: 'New credential',
            issuer: '',
            documentName: '',
            scope: '',
          })}
          itemTitle={(it) => `${it.hidden ? '(hidden) ' : ''}${it.name || 'Credential'}`}
          renderItem={(it, patch) => (
            <>
              <div className="admin-form-grid">
                <Field label="Visibility">
                  <Toggle label="Show this credential" checked={!it.hidden} onChange={(on) => patch({ ...it, hidden: !on })} />
                </Field>
                <SelectInput
                  label="Kind"
                  value={it.kind || 'oem'}
                  options={KIND_OPTIONS}
                  onChange={(kind) => patch({ ...it, kind: kind as CertsCredential['kind'], kindLabel: CERTS_KIND_LABELS[kind as CertsCredential['kind']] })}
                />
                <TextInput label="Kind label override" value={it.kindLabel} onChange={(kindLabel) => patch({ ...it, kindLabel })} />
                <TextInput label="Name" value={it.name} onChange={(name) => patch({ ...it, name })} />
                <TextInput label="Issuing organisation" value={it.issuer} onChange={(issuer) => patch({ ...it, issuer })} />
                <TextInput label="Certificate or authorization name" value={it.documentName} onChange={(documentName) => patch({ ...it, documentName })} />
                <TextInput label="Issued" value={it.issued} onChange={(issued) => patch({ ...it, issued })} />
                <TextInput label="Valid from" value={it.validFrom} onChange={(validFrom) => patch({ ...it, validFrom })} />
                <TextInput label="Validity" value={it.validUntil} onChange={(validUntil) => patch({ ...it, validUntil })} />
                <TextInput label="Reference" value={it.reference} onChange={(reference) => patch({ ...it, reference })} />
                <TextInput label="Verification link" value={it.verifyHref} onChange={(verifyHref) => patch({ ...it, verifyHref })} placeholder="https://…" />
                <TextInput label="Scan image path" value={it.image} onChange={(image) => patch({ ...it, image })} />
              </div>
              <TextInput label="Scope" value={it.scope} onChange={(scope) => patch({ ...it, scope })} />
              <TextInput label="Verification details" value={it.verification} onChange={(verification) => patch({ ...it, verification })} />
              <TextInput label="Status note" value={it.statusNote} onChange={(statusNote) => patch({ ...it, statusNote })} />
            </>
          )}
        />
      </Group>
      <Group title="Note under the register">
        <TextElementEditor label="Note" multiline value={c.note} onChange={(note) => set({ note })} hint="Empty = hidden" />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* CTA band                                                            */
/* ------------------------------------------------------------------ */

export function CertsCtaEditor({ content: c, onChange }: EditorProps<CertsCtaContent>) {
  const set = (patch: Partial<CertsCtaContent>) => onChange({ ...c, ...patch });
  return (
    <>
      <SectionBoxGroup value={c.section} onChange={(section) => set({ section })} />
      <BgMediaGroup value={c.background} onChange={(background) => set({ background })} title="CTA background images / videos" />
      <Group title="Layout">
        <div className="admin-form-grid">
          <SelectInput label="Arrangement" value={c.layout || 'stacked'} options={CTA_LAYOUT_OPTIONS} onChange={(layout) => set({ layout })} />
          {c.layout === 'split' ? null : (
            <AlignButtons label="Content align" value={c.align} onChange={(align) => set({ align: (align || 'center') as CertsCtaContent['align'] })} />
          )}
          <TextInput
            label="Content max width"
            value={c.maxWidth}
            onChange={(maxWidth) => set({ maxWidth })}
            placeholder={c.layout === 'split' ? 'None (container width)' : '780px'}
          />
        </div>
      </Group>
      <FamilySectionCopyGroups
        eyebrow={c.eyebrow}
        title={c.title}
        highlight={c.highlight}
        body={c.body}
        eyebrowScale="lg"
        headingOpen={false}
        headingHint="Optional; empty = hidden"
        bodyHint="Optional; empty = hidden"
        onEyebrow={(eyebrow) => set({ eyebrow })}
        onTitle={(title) => set({ title })}
        onHighlight={(highlight) => set({ highlight })}
        onBody={(body) => set({ body })}
      />
      <ProductButtonsGroup title="Buttons" description="" open ctas={c.ctas} onChange={(ctas) => set({ ctas })}>
        <NapHint />
      </ProductButtonsGroup>
      <Group title="Note under the buttons">
        <TextElementEditor label="Note" multiline value={c.note} onChange={(note) => set({ note })} hint="Optional; empty = hidden" />
      </Group>
    </>
  );
}

/* ------------------------------------------------------------------ */

export default createSectionFamilyEditor<CertsSectionType>({
  withDefaults: withCertsDefaults,
  editors: {
    certs_hero: ContactHeroEditor,
    certs_gallery: CertsGalleryEditor,
    certs_register: CertsRegisterEditor,
    certs_cta: CertsCtaEditor,
  },
});
