/** Schema for the master Edit Control panel — remaining CMS components open the same dialog. */

export type EditControlPrimitive = string | boolean | number | undefined;
export type EditControlValue = Record<string, unknown>;

export type EditControlTabId = 'content' | 'look' | 'layout' | 'effects';
export type EditControlPageId =
  | 'main'
  | 'media'
  | 'source'
  | 'text'
  | 'fill'
  | 'size'
  | 'spacing'
  | 'border'
  | 'pattern'
  | 'orbs'
  | 'overlay'
  | 'visibility'
  | 'hover';

export type EditControlProfileId =
  | 'image'
  | 'icon'
  | 'button'
  | 'productButton'
  | 'homeButton'
  | 'box'
  | 'iconStyle'
  | 'surface'
  | 'card'
  | 'link'
  | 'mediaItem'
  | 'action'
  | 'orb'
  | 'solarOrb'
  | 'theme'
  | 'accentBar';

export type EditControlFieldKind = 'text' | 'textarea' | 'color' | 'select' | 'toggle' | 'align' | 'media' | 'number';

export type EditControlField = {
  key: string;
  label: string;
  tab: EditControlTabId;
  page: EditControlPageId;
  kind: EditControlFieldKind;
  placeholder?: string;
  hint?: string;
  options?: ReadonlyArray<{ value: string; label: string }>;
  alignOptions?: string[];
  mediaKinds?: Array<'image' | 'svg' | 'video'>;
  min?: number;
  max?: number;
  /** Toggle is on unless the stored value is explicitly false. */
  defaultOn?: boolean;
};

export type EditControlPage = {
  id: EditControlPageId;
  tab: EditControlTabId;
  label: string;
  custom?: 'orbs' | 'iconSource';
};

export type EditControlProfile = {
  id: EditControlProfileId;
  title: string;
  pages: EditControlPage[];
  fields: EditControlField[];
  keys: string[];
  summaryKeys: string[];
};

export const EDIT_CONTROL_TABS: Array<{ id: EditControlTabId; label: string }> = [
  { id: 'content', label: 'Content' },
  { id: 'look', label: 'Look' },
  { id: 'layout', label: 'Layout' },
  { id: 'effects', label: 'Effects' },
];

function keysOf(fields: EditControlField[], extra: string[] = []): string[] {
  return [...new Set([...extra, ...fields.map((f) => f.key)])];
}

const IMAGE_FIELDS: EditControlField[] = [
  { key: 'src', label: 'Image', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['image', 'svg'] },
  { key: 'alt', label: 'Alt text', tab: 'content', page: 'main', kind: 'text' },
  { key: 'hidden', label: 'Hide this image', tab: 'content', page: 'visibility', kind: 'toggle' },
  {
    key: 'fit',
    label: 'Fit',
    tab: 'look',
    page: 'fill',
    kind: 'select',
    options: [
      { value: '', label: 'Default (cover)' },
      { value: 'cover', label: 'Cover (crop to fill)' },
      { value: 'contain', label: 'Contain (show whole)' },
      { value: 'fill', label: 'Stretch' },
      { value: 'none', label: 'Original size' },
    ],
  },
  { key: 'position', label: 'Focus position', tab: 'look', page: 'fill', kind: 'text', placeholder: 'center, center top, 50% 30%' },
  { key: 'background', label: 'Frame background', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'width', label: 'Width', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 100%, 260px' },
  { key: 'maxWidth', label: 'Max width', tab: 'layout', page: 'size', kind: 'text' },
  { key: 'minHeight', label: 'Min height', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 420px' },
  { key: 'aspectRatio', label: 'Aspect ratio', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 4/5, 16/9, auto' },
  { key: 'radius', label: 'Corner radius', tab: 'layout', page: 'border', kind: 'text', placeholder: 'e.g. 16px' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text', placeholder: '1px solid rgba(255,255,255,0.12)' },
  { key: 'shadow', label: 'Shadow', tab: 'effects', page: 'overlay', kind: 'text' },
  { key: 'overlay', label: 'Overlay gradient', tab: 'effects', page: 'overlay', kind: 'textarea' },
];

const ICON_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide this icon', tab: 'content', page: 'visibility', kind: 'toggle' },
  {
    key: 'mode',
    label: 'Drawing mode',
    tab: 'content',
    page: 'source',
    kind: 'select',
    options: [
      { value: '', label: 'Outline (stroke)' },
      { value: 'fill', label: 'Solid (fill)' },
    ],
  },
  { key: 'color', label: 'Icon color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'background', label: 'Icon background', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'size', label: 'Icon size', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 28px' },
  { key: 'boxSize', label: 'Box size', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 58px' },
  { key: 'strokeWidth', label: 'Stroke width', tab: 'layout', page: 'size', kind: 'text', placeholder: 'e.g. 1.6' },
  { key: 'radius', label: 'Box radius', tab: 'layout', page: 'border', kind: 'text', placeholder: 'e.g. 14px, 50%' },
  { key: 'border', label: 'Box border', tab: 'layout', page: 'border', kind: 'text' },
];

const BUTTON_FIELDS: EditControlField[] = [
  { key: 'label', label: 'Label', tab: 'content', page: 'main', kind: 'text' },
  { key: 'href', label: 'Link', tab: 'content', page: 'main', kind: 'text', placeholder: '/contact or tel:+91…' },
  {
    key: 'variant',
    label: 'Variant',
    tab: 'content',
    page: 'main',
    kind: 'select',
    options: [
      { value: 'primary', label: 'Primary (orange)' },
      { value: 'ghost', label: 'Ghost (light outline)' },
      { value: 'ghost-dark', label: 'Ghost dark (dark outline)' },
    ],
  },
  { key: 'color', label: 'Text color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'background', label: 'Background', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'fontSize', label: 'Font size', tab: 'look', page: 'text', kind: 'text', placeholder: 'e.g. 1rem' },
  { key: 'fontWeight', label: 'Font weight', tab: 'look', page: 'text', kind: 'text', placeholder: 'e.g. 600' },
  { key: 'padding', label: 'Padding', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'e.g. 0.7rem 1.2rem' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'borderRadius', label: 'Border radius', tab: 'layout', page: 'border', kind: 'text' },
];

const PRODUCT_BUTTON_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide this button', tab: 'content', page: 'visibility', kind: 'toggle' },
  { key: 'label', label: 'Label', tab: 'content', page: 'main', kind: 'text' },
  { key: 'href', label: 'Link', tab: 'content', page: 'main', kind: 'text', placeholder: '/contact, #section or tel:+91…' },
  {
    key: 'variant',
    label: 'Variant',
    tab: 'content',
    page: 'main',
    kind: 'select',
    options: [
      { value: 'primary', label: 'Primary (filled)' },
      { value: 'ghost', label: 'Ghost (outline)' },
      { value: 'line', label: 'Line' },
    ],
  },
  { key: 'newTab', label: 'Open in a new tab', tab: 'content', page: 'main', kind: 'toggle' },
  { key: 'color', label: 'Text color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'background', label: 'Background', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'fontSize', label: 'Font size', tab: 'look', page: 'text', kind: 'text', placeholder: 'e.g. 1rem' },
  { key: 'fontWeight', label: 'Font weight', tab: 'look', page: 'text', kind: 'text', placeholder: 'e.g. 600' },
  { key: 'padding', label: 'Padding', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'e.g. 0.7rem 1.2rem' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'borderRadius', label: 'Border radius', tab: 'layout', page: 'border', kind: 'text' },
];

const LINK_FIELDS: EditControlField[] = [
  { key: 'label', label: 'Label', tab: 'content', page: 'main', kind: 'text' },
  { key: 'href', label: 'Link', tab: 'content', page: 'main', kind: 'text', placeholder: '/about or https://…' },
];

const MEDIA_ITEM_FIELDS: EditControlField[] = [
  { key: 'src', label: 'File', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['image', 'svg', 'video'] },
  {
    key: 'type',
    label: 'Media type',
    tab: 'content',
    page: 'main',
    kind: 'select',
    options: [
      { value: '', label: 'Auto (from file extension)' },
      { value: 'image', label: 'Image / SVG' },
      { value: 'video', label: 'Video (muted loop)' },
    ],
  },
  { key: 'title', label: 'Title / caption (also alt text)', tab: 'content', page: 'main', kind: 'text' },
  { key: 'label', label: 'Small label', tab: 'content', page: 'main', kind: 'text', placeholder: 'e.g. Trainings' },
  { key: 'hidden', label: 'Hide this item', tab: 'content', page: 'visibility', kind: 'toggle' },
  { key: 'poster', label: 'Video poster', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['image'] },
  { key: 'color', label: 'Accent / placeholder color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'big', label: 'Big tile (2 × 2)', tab: 'layout', page: 'size', kind: 'toggle' },
];

const HOME_BUTTON_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide this button', tab: 'content', page: 'visibility', kind: 'toggle' },
  { key: 'label', label: 'Label', tab: 'content', page: 'main', kind: 'text' },
  { key: 'href', label: 'Link', tab: 'content', page: 'main', kind: 'text', placeholder: '/contact, #why or tel:+91…' },
  {
    key: 'variant',
    label: 'Variant',
    tab: 'content',
    page: 'main',
    kind: 'select',
    options: [
      { value: 'primary', label: 'Primary (orange)' },
      { value: 'ghost', label: 'Ghost (light outline)' },
      { value: 'ghost-dark', label: 'Ghost dark (dark outline)' },
      { value: 'accent', label: 'Hero accent (slide accent color)' },
      { value: 'outline-cyan', label: 'Rounded outline (cyan pill)' },
    ],
  },
  {
    key: 'size',
    label: 'Size',
    tab: 'content',
    page: 'main',
    kind: 'select',
    options: [
      { value: '', label: 'Default' },
      { value: 'sm', label: 'Small' },
    ],
  },
  {
    key: 'position',
    label: 'Slot in the row',
    tab: 'layout',
    page: 'spacing',
    kind: 'align',
    alignOptions: ['left', 'center', 'right'],
  },
  { key: 'lift', label: 'Lift + glow on hover', tab: 'effects', page: 'hover', kind: 'toggle' },
  { key: 'newTab', label: 'Open in a new tab', tab: 'content', page: 'main', kind: 'toggle' },
  { key: 'color', label: 'Text color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'background', label: 'Background', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'fontSize', label: 'Font size', tab: 'look', page: 'text', kind: 'text', placeholder: 'e.g. 1rem' },
  { key: 'fontWeight', label: 'Font weight', tab: 'look', page: 'text', kind: 'text', placeholder: 'e.g. 600' },
  { key: 'padding', label: 'Padding', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'e.g. 0.7rem 1.2rem' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'borderRadius', label: 'Border radius', tab: 'layout', page: 'border', kind: 'text' },
];

const ACTION_FIELDS: EditControlField[] = [
  { key: 'href', label: 'Link', tab: 'content', page: 'main', kind: 'text', placeholder: 'tel:{{phone}}, mailto:{{email}}, /page, https://…' },
  { key: 'subject', label: 'Form subject', tab: 'content', page: 'main', kind: 'text', hint: 'Scrolls to the contact form and preselects this subject.' },
  { key: 'role', label: 'Apply role', tab: 'content', page: 'main', kind: 'text', hint: 'Scrolls to the application form and preselects this role.' },
  { key: 'newTab', label: 'Open link in a new tab', tab: 'content', page: 'main', kind: 'toggle' },
];

const ORB_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide this orb', tab: 'content', page: 'visibility', kind: 'toggle' },
  { key: 'color', label: 'Color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'opacity', label: 'Opacity (0–1)', tab: 'look', page: 'fill', kind: 'number', min: 0, max: 1 },
  { key: 'size', label: 'Size', tab: 'layout', page: 'size', kind: 'text', placeholder: '300px' },
  { key: 'top', label: 'Top', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'right', label: 'Right', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'bottom', label: 'Bottom', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'left', label: 'Left', tab: 'layout', page: 'spacing', kind: 'text' },
];

const SOLAR_ORB_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide this orb', tab: 'content', page: 'visibility', kind: 'toggle' },
  {
    key: 'tone',
    label: 'Color tone',
    tab: 'look',
    page: 'fill',
    kind: 'select',
    options: [
      { value: 'orange', label: 'Orange' },
      { value: 'green', label: 'Green' },
      { value: 'cyan', label: 'Cyan' },
      { value: 'purple', label: 'Purple' },
    ],
  },
  { key: 'opacity', label: 'Opacity', tab: 'look', page: 'fill', kind: 'text', placeholder: '0.28' },
  { key: 'size', label: 'Size', tab: 'layout', page: 'size', kind: 'text', placeholder: '420px' },
  { key: 'top', label: 'Top', tab: 'layout', page: 'spacing', kind: 'text', placeholder: '-180px' },
  { key: 'right', label: 'Right', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'bottom', label: 'Bottom', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'left', label: 'Left', tab: 'layout', page: 'spacing', kind: 'text' },
];

const THEME_FIELDS: EditControlField[] = [
  { key: 'accentPrimary', label: 'Primary accent', tab: 'look', page: 'fill', kind: 'color', hint: 'Overrides --orange for this section' },
  { key: 'accentSecondary', label: 'Secondary accent', tab: 'look', page: 'fill', kind: 'color', hint: 'Overrides --green for this section' },
  { key: 'accentHighlight', label: 'Highlight accent', tab: 'look', page: 'fill', kind: 'color', hint: 'Overrides --cyan for this section' },
  { key: 'fontDisplay', label: 'Display font family', tab: 'look', page: 'text', kind: 'text', placeholder: "e.g. 'Space Grotesk', sans-serif" },
  { key: 'fontBody', label: 'Body font family', tab: 'look', page: 'text', kind: 'text', placeholder: "e.g. 'Inter', sans-serif" },
  { key: 'fontMono', label: 'Mono font family', tab: 'look', page: 'text', kind: 'text', placeholder: "e.g. 'IBM Plex Mono', monospace" },
  { key: 'glassBlur', label: 'Glass backdrop blur', tab: 'effects', page: 'overlay', kind: 'text', placeholder: 'e.g. 14px' },
  { key: 'bg', label: 'Background shorthand', tab: 'look', page: 'fill', kind: 'text', placeholder: 'Optional raw CSS background', hint: 'Legacy override' },
];

const ACCENT_BAR_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide the accent bar', tab: 'content', page: 'visibility', kind: 'toggle' },
  { key: 'color', label: 'Bar color / gradient', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'width', label: 'Width', tab: 'layout', page: 'size', kind: 'text', placeholder: '56px' },
  { key: 'height', label: 'Height', tab: 'layout', page: 'size', kind: 'text', placeholder: '4px' },
];

const ICON_STYLE_FIELDS: EditControlField[] = [
  { key: 'hidden', label: 'Hide icons', tab: 'content', page: 'visibility', kind: 'toggle' },
  { key: 'color', label: 'Icon color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'hoverColor', label: 'Icon hover color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'background', label: 'Box background', tab: 'look', page: 'fill', kind: 'color', hint: 'Color, rgba() or gradient' },
  { key: 'opacity', label: 'Opacity', tab: 'look', page: 'fill', kind: 'text', placeholder: '0.85' },
  { key: 'size', label: 'Icon size', tab: 'layout', page: 'size', kind: 'text' },
  { key: 'boxSize', label: 'Box size', tab: 'layout', page: 'size', kind: 'text' },
  { key: 'strokeWidth', label: 'Stroke width', tab: 'layout', page: 'size', kind: 'text', placeholder: '1.6' },
  { key: 'padding', label: 'Inner padding', tab: 'layout', page: 'size', kind: 'text', placeholder: '7px' },
  { key: 'radius', label: 'Box radius', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'border', label: 'Box border', tab: 'layout', page: 'border', kind: 'text', placeholder: 'none' },
  { key: 'hoverBackground', label: 'Hover background', tab: 'effects', page: 'hover', kind: 'color' },
  { key: 'hoverBorderColor', label: 'Hover border color', tab: 'effects', page: 'hover', kind: 'color' },
  { key: 'hoverFill', label: 'Fill the box with the accent color', tab: 'effects', page: 'hover', kind: 'toggle' },
  { key: 'glow', label: 'Inner accent glow', tab: 'effects', page: 'hover', kind: 'toggle', defaultOn: true },
  { key: 'animate', label: 'Scale and tilt on hover', tab: 'effects', page: 'hover', kind: 'toggle', defaultOn: true },
];

const CARD_FIELDS: EditControlField[] = [
  { key: 'background', label: 'Background', tab: 'look', page: 'fill', kind: 'color', hint: 'Color, rgba() or gradient' },
  { key: 'shadow', label: 'Shadow', tab: 'look', page: 'fill', kind: 'text', placeholder: 'none' },
  { key: 'padding', label: 'Padding', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'border', label: 'Border', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'radius', label: 'Radius', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'hoverBackground', label: 'Hover background', tab: 'effects', page: 'hover', kind: 'color' },
  { key: 'hoverLift', label: 'Lift on hover', tab: 'effects', page: 'hover', kind: 'toggle' },
];

const SURFACE_FIELDS: EditControlField[] = [
  ...CARD_FIELDS,
  { key: 'textColor', label: 'Text color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'bgImage', label: 'Background image', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['image'] },
  { key: 'bgVideo', label: 'Background video', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['video'] },
  { key: 'bgGradient', label: 'Background gradient', tab: 'look', page: 'fill', kind: 'textarea', placeholder: 'linear-gradient(...)' },
  { key: 'overlay', label: 'Overlay gradient', tab: 'effects', page: 'overlay', kind: 'textarea' },
  { key: 'backdropBlur', label: 'Backdrop blur', tab: 'effects', page: 'overlay', kind: 'text', placeholder: 'e.g. 14px' },
];

const BOX_FIELDS: EditControlField[] = [
  {
    key: 'tone',
    label: 'Tone (muted text defaults)',
    tab: 'look',
    page: 'fill',
    kind: 'select',
    options: [
      { value: '', label: 'Default' },
      { value: 'light', label: 'Light background' },
      { value: 'dark', label: 'Dark background' },
    ],
  },
  { key: 'bgColor', label: 'Background color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'textColor', label: 'Default text color', tab: 'look', page: 'fill', kind: 'color' },
  { key: 'bgGradient', label: 'Gradient overlay (above image)', tab: 'look', page: 'fill', kind: 'textarea' },
  { key: 'bgImage', label: 'Background image', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['image', 'svg'] },
  { key: 'bgVideo', label: 'Background video', tab: 'content', page: 'media', kind: 'media', mediaKinds: ['video'] },
  { key: 'bgPosition', label: 'Image position', tab: 'layout', page: 'media', kind: 'text', placeholder: 'center 30%' },
  {
    key: 'bgSize',
    label: 'Image size',
    tab: 'layout',
    page: 'media',
    kind: 'select',
    options: [
      { value: '', label: 'Default (cover)' },
      { value: 'cover', label: 'Cover' },
      { value: 'contain', label: 'Contain' },
      { value: 'auto', label: 'Original' },
    ],
  },
  {
    key: 'bgRepeat',
    label: 'Image repeat',
    tab: 'layout',
    page: 'media',
    kind: 'select',
    options: [
      { value: '', label: 'Default (no-repeat)' },
      { value: 'no-repeat', label: 'No repeat' },
      { value: 'repeat', label: 'Repeat' },
      { value: 'repeat-x', label: 'Repeat X' },
      { value: 'repeat-y', label: 'Repeat Y' },
    ],
  },
  { key: 'bgPositionMobile', label: 'Image position (phone)', tab: 'layout', page: 'media', kind: 'text', placeholder: 'e.g. 70% center' },
  { key: 'containerMaxWidth', label: 'Container max width', tab: 'layout', page: 'size', kind: 'text', placeholder: '1600px' },
  { key: 'paddingTop', label: 'Padding top', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'design default' },
  { key: 'paddingBottom', label: 'Padding bottom', tab: 'layout', page: 'spacing', kind: 'text', placeholder: 'design default' },
  { key: 'paddingTopMobile', label: 'Padding top (phone)', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'paddingBottomMobile', label: 'Padding bottom (phone)', tab: 'layout', page: 'spacing', kind: 'text' },
  { key: 'borderTop', label: 'Border top', tab: 'layout', page: 'border', kind: 'text' },
  { key: 'borderBottom', label: 'Border bottom', tab: 'layout', page: 'border', kind: 'text' },
  {
    key: 'pattern',
    label: 'Grid pattern',
    tab: 'effects',
    page: 'pattern',
    kind: 'select',
    options: [
      { value: '', label: 'None' },
      { value: 'grid', label: 'Grid lines' },
      { value: 'grid-fade', label: 'Grid lines (faded top-left)' },
      { value: 'grid-fade-top', label: 'Grid lines (faded top-center)' },
    ],
  },
  { key: 'patternColor', label: 'Pattern line color', tab: 'effects', page: 'pattern', kind: 'color' },
  { key: 'patternSize', label: 'Pattern cell size', tab: 'effects', page: 'pattern', kind: 'text', placeholder: '64px' },
];

export const EDIT_CONTROL_PROFILES: Record<EditControlProfileId, EditControlProfile> = {
  image: {
    id: 'image',
    title: 'Image',
    pages: [
      { id: 'media', tab: 'content', label: 'Media' },
      { id: 'main', tab: 'content', label: 'Details' },
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Frame' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'overlay', tab: 'effects', label: 'Overlay' },
    ],
    fields: IMAGE_FIELDS,
    keys: keysOf(IMAGE_FIELDS),
    summaryKeys: ['src', 'alt'],
  },
  icon: {
    id: 'icon',
    title: 'Icon',
    pages: [
      { id: 'source', tab: 'content', label: 'Source', custom: 'iconSource' },
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Color' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'border', tab: 'layout', label: 'Border' },
    ],
    fields: ICON_FIELDS,
    keys: keysOf(ICON_FIELDS, ['svg', 'src']),
    summaryKeys: ['svg', 'src'],
  },
  button: {
    id: 'button',
    title: 'Button',
    pages: [
      { id: 'main', tab: 'content', label: 'Action' },
      { id: 'text', tab: 'look', label: 'Text' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'spacing', tab: 'layout', label: 'Spacing' },
      { id: 'border', tab: 'layout', label: 'Border' },
    ],
    fields: BUTTON_FIELDS,
    keys: keysOf(BUTTON_FIELDS, ['style']),
    summaryKeys: ['label', 'href'],
  },
  productButton: {
    id: 'productButton',
    title: 'Button',
    pages: [
      { id: 'main', tab: 'content', label: 'Action' },
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'text', tab: 'look', label: 'Text' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'spacing', tab: 'layout', label: 'Spacing' },
      { id: 'border', tab: 'layout', label: 'Border' },
    ],
    fields: PRODUCT_BUTTON_FIELDS,
    keys: keysOf(PRODUCT_BUTTON_FIELDS, ['style']),
    summaryKeys: ['label', 'href'],
  },
  homeButton: {
    id: 'homeButton',
    title: 'Button',
    pages: [
      { id: 'main', tab: 'content', label: 'Action' },
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'text', tab: 'look', label: 'Text' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'spacing', tab: 'layout', label: 'Spacing' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'hover', tab: 'effects', label: 'Hover' },
    ],
    fields: HOME_BUTTON_FIELDS,
    keys: keysOf(HOME_BUTTON_FIELDS, ['style']),
    summaryKeys: ['label', 'href'],
  },
  mediaItem: {
    id: 'mediaItem',
    title: 'Media item',
    pages: [
      { id: 'media', tab: 'content', label: 'Media' },
      { id: 'main', tab: 'content', label: 'Details' },
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Accent' },
      { id: 'size', tab: 'layout', label: 'Size' },
    ],
    fields: MEDIA_ITEM_FIELDS,
    keys: keysOf(MEDIA_ITEM_FIELDS),
    summaryKeys: ['title', 'src'],
  },
  action: {
    id: 'action',
    title: 'Action',
    pages: [{ id: 'main', tab: 'content', label: 'Action' }],
    fields: ACTION_FIELDS,
    keys: keysOf(ACTION_FIELDS),
    summaryKeys: ['href', 'subject', 'role'],
  },
  orb: {
    id: 'orb',
    title: 'Glow orb',
    pages: [
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'spacing', tab: 'layout', label: 'Position' },
    ],
    fields: ORB_FIELDS,
    keys: keysOf(ORB_FIELDS),
    summaryKeys: ['color', 'size'],
  },
  solarOrb: {
    id: 'solarOrb',
    title: 'Glow orb',
    pages: [
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'spacing', tab: 'layout', label: 'Position' },
    ],
    fields: SOLAR_ORB_FIELDS,
    keys: keysOf(SOLAR_ORB_FIELDS),
    summaryKeys: ['tone', 'size'],
  },
  theme: {
    id: 'theme',
    title: 'Section theme',
    pages: [
      { id: 'fill', tab: 'look', label: 'Accents' },
      { id: 'text', tab: 'look', label: 'Fonts' },
      { id: 'overlay', tab: 'effects', label: 'Glass' },
    ],
    fields: THEME_FIELDS,
    keys: keysOf(THEME_FIELDS),
    summaryKeys: ['accentPrimary', 'fontDisplay', 'glassBlur'],
  },
  accentBar: {
    id: 'accentBar',
    title: 'Accent bar',
    pages: [
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'size', tab: 'layout', label: 'Size' },
    ],
    fields: ACCENT_BAR_FIELDS,
    keys: keysOf(ACCENT_BAR_FIELDS),
    summaryKeys: ['color', 'width'],
  },
  link: {
    id: 'link',
    title: 'Link',
    pages: [{ id: 'main', tab: 'content', label: 'Link' }],
    fields: LINK_FIELDS,
    keys: keysOf(LINK_FIELDS),
    summaryKeys: ['label', 'href'],
  },
  iconStyle: {
    id: 'iconStyle',
    title: 'Icon style',
    pages: [
      { id: 'visibility', tab: 'content', label: 'Visibility' },
      { id: 'fill', tab: 'look', label: 'Color' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'hover', tab: 'effects', label: 'Hover' },
    ],
    fields: ICON_STYLE_FIELDS,
    keys: keysOf(ICON_STYLE_FIELDS),
    summaryKeys: ['size', 'color'],
  },
  card: {
    id: 'card',
    title: 'Card',
    pages: [
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'spacing', tab: 'layout', label: 'Spacing' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'hover', tab: 'effects', label: 'Hover' },
    ],
    fields: CARD_FIELDS,
    keys: keysOf(CARD_FIELDS),
    summaryKeys: ['background', 'radius'],
  },
  surface: {
    id: 'surface',
    title: 'Surface',
    pages: [
      { id: 'media', tab: 'content', label: 'Media' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'spacing', tab: 'layout', label: 'Spacing' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'hover', tab: 'effects', label: 'Hover' },
      { id: 'overlay', tab: 'effects', label: 'Glass' },
    ],
    fields: SURFACE_FIELDS,
    keys: keysOf(SURFACE_FIELDS),
    summaryKeys: ['background', 'bgImage'],
  },
  box: {
    id: 'box',
    title: 'Section box',
    pages: [
      { id: 'media', tab: 'content', label: 'Media' },
      { id: 'fill', tab: 'look', label: 'Fill' },
      { id: 'size', tab: 'layout', label: 'Size' },
      { id: 'spacing', tab: 'layout', label: 'Spacing' },
      { id: 'border', tab: 'layout', label: 'Border' },
      { id: 'pattern', tab: 'effects', label: 'Pattern' },
      { id: 'orbs', tab: 'effects', label: 'Glow orbs', custom: 'orbs' },
    ],
    fields: BOX_FIELDS,
    keys: keysOf(BOX_FIELDS, ['orbs']),
    summaryKeys: ['bgColor', 'bgImage'],
  },
};

export function asControlValue(input?: object | null): EditControlValue {
  return input ? { ...(input as EditControlValue) } : {};
}

/** Saved override worth showing: empty / default-off values do not count. */
export function isControlFilled(key: string, value: unknown): boolean {
  if (value === undefined || value === null || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'boolean') {
    if (key === 'hidden') return value;
    if (key === 'glow' || key === 'animate') return value === false;
    return value;
  }
  return true;
}

export function controlPageHasValue(profile: EditControlProfile, page: EditControlPage, value: EditControlValue): boolean {
  if (page.custom === 'orbs') return Array.isArray(value.orbs) && value.orbs.length > 0;
  if (page.custom === 'iconSource') return isControlFilled('svg', value.svg) || isControlFilled('src', value.src);
  return profile.fields.some((field) => field.tab === page.tab && field.page === page.id && isControlFilled(field.key, value[field.key]));
}

/** Open the Properties dialog on the first page that already holds saved values. */
export function initialControlLocation(
  profile: EditControlProfile,
  value: EditControlValue
): { tab: EditControlTabId; page: EditControlPageId } {
  for (const tab of tabsForProfile(profile)) {
    for (const page of pagesForTab(profile, tab.id)) {
      if (controlPageHasValue(profile, page, value)) return { tab: tab.id, page: page.id };
    }
  }
  const tab = tabsForProfile(profile)[0]?.id || 'content';
  return { tab, page: pagesForTab(profile, tab)[0]?.id || 'main' };
}

export function loadedControlEntries(profile: EditControlProfile, value: EditControlValue): Array<{ label: string; value: string }> {
  const labels = new Map(profile.fields.map((field) => [field.key, field.label]));
  const out: Array<{ label: string; value: string }> = [];
  for (const key of profile.keys) {
    const raw = value[key];
    if (!isControlFilled(key, raw)) continue;
    const label = labels.get(key) || (key === 'orbs' ? 'Glow orbs' : key === 'svg' ? 'SVG' : key === 'src' ? 'Image' : key);
    if (Array.isArray(raw)) out.push({ label, value: `${raw.length} item${raw.length === 1 ? '' : 's'}` });
    else if (typeof raw === 'boolean') out.push({ label, value: raw ? 'On' : 'Off' });
    else out.push({ label, value: String(raw) });
  }
  return out;
}

export function summarizeControl(value: EditControlValue | undefined, profile: EditControlProfile): string {
  if (!value) return 'Design default';
  for (const key of profile.summaryKeys) {
    const raw = value[key];
    if (typeof raw === 'number' && Number.isFinite(raw)) return String(raw);
    if (typeof raw === 'string' && raw.trim()) {
      const text = raw.replace(/<[^>]+>/g, '').trim();
      return text.length > 48 ? `${text.slice(0, 48)}…` : text;
    }
  }
  const filled = profile.keys.filter((key) => {
    const v = value[key];
    return v !== undefined && v !== '' && v !== false;
  }).length;
  return filled ? `${filled} value${filled === 1 ? '' : 's'} set` : 'Design default';
}

export function compactControlValue(value: EditControlValue, profile: EditControlProfile): EditControlValue {
  const out: EditControlValue = {};
  for (const key of profile.keys) {
    const v = value[key];
    if (v === undefined || v === '') continue;
    if (Array.isArray(v)) {
      if (v.length) out[key] = v;
      continue;
    }
    if (v === false && key !== 'hoverLift' && key !== 'hidden' && key !== 'glow' && key !== 'animate') continue;
    out[key] = v;
  }
  return out;
}

export function mergeControlResult<T extends object>(current: T | undefined, result: EditControlValue, profile: EditControlProfile): T {
  const next = { ...(current || {}) } as Record<string, unknown>;
  for (const key of profile.keys) {
    const v = result[key];
    if (v === undefined || v === '') delete next[key];
    else if (Array.isArray(v) && !v.length) delete next[key];
    else if (v === false && key !== 'hoverLift' && key !== 'hidden' && key !== 'glow' && key !== 'animate') delete next[key];
    else next[key] = v;
  }
  return next as T;
}

export function pagesForTab(profile: EditControlProfile, tab: EditControlTabId) {
  return profile.pages.filter((page) => page.tab === tab);
}

export function tabsForProfile(profile: EditControlProfile) {
  return EDIT_CONTROL_TABS.filter((tab) => pagesForTab(profile, tab.id).length > 0);
}
