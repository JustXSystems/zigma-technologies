import type { CtaButton, ElementStyle, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { LegacyBgMedia, LegacyCardStyle } from '@/lib/legacy-sections';

/**
 * Engineering (`/engineering`) configurable section family.
 * Every element of every section matches `ENGINEERING_Page.html` and can be edited in
 * Admin → Pages → Engineering. Mirrors the `maintain-sections.ts` / `bess-sections.ts` patterns.
 */

export const ENGINEERING_SECTION_TYPES = [
  'engineering_hero',
  'engineering_stats',
  'engineering_studio',
  'engineering_compare',
  'engineering_approach',
  'engineering_services',
  'engineering_deliverables',
  'engineering_brief',
  'engineering_commitment',
  'engineering_cta',
] as const;

export type EngineeringSectionType = (typeof ENGINEERING_SECTION_TYPES)[number];

export function isEngineeringSectionType(type: string): type is EngineeringSectionType {
  return (ENGINEERING_SECTION_TYPES as readonly string[]).includes(type);
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type EngineeringEyebrowTone = 'orange' | 'green' | 'blue' | 'cyan';

export type EngineeringEyebrow = TextEl & { tone?: EngineeringEyebrowTone };

export type EngineeringHead = {
  eyebrow?: EngineeringEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  strap?: TextEl;
  body?: TextEl;
  align?: 'center' | 'left';
};

export type EngineeringBox = SectionBox & {
  /** Legacy shorthand background override (still honored alongside bgColor/bgGradient/bgImage) */
  bg?: string;
  /** Multi-slide background image/video engine with Ken Burns / Zoom / Pan / Drift motion & overlay */
  bgMedia?: LegacyBgMedia;
  /** Futuristic per-section theme token overrides */
  accentPrimary?: string;
  accentSecondary?: string;
  accentHighlight?: string;
  fontDisplay?: string;
  fontBody?: string;
  fontMono?: string;
  /** Backdrop blur applied to glassmorphic surfaces inside this section (e.g. "14px") */
  glassBlur?: string;
};

export type EngineeringSurfaceStyle = LegacyCardStyle & {
  bgGradient?: string;
  bgImage?: string;
  bgVideo?: string;
  overlay?: string;
  textColor?: string;
  backdropBlur?: string;
};

export type EngineeringCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: 'primary' | 'ghost' | 'line';
  style?: ElementStyle;
};

/** Per-element style overrides keyed by element name. */
export type EngineeringStyles<K extends string> = Partial<Record<K, ElementStyle>>;

/** Relative consult link (opens the consult modal with the Engineering Design subject). */
export const ENGINEERING_CONSULT_HREF = '/?consult=1&consult_subject=Engineering%20Design';

/** Media shipped under `public/images/engineering/` (extracted from ENGINEERING_Page.html). */
export const ENGINEERING_MEDIA = {
  hero1: '/images/engineering/hero-1.jpg',
  hero2: '/images/engineering/hero-2.jpg',
  hero3: '/images/engineering/hero-3.jpg',
  heroSld: '/images/engineering/hero-sld.svg',
  studioSheet0: '/images/engineering/studio-sheet-0.svg',
  studioSheet1: '/images/engineering/studio-sheet-1.svg',
  studioSheet2: '/images/engineering/studio-sheet-2.svg',
  studioSheet3: '/images/engineering/studio-sheet-3.svg',
  compareSketch: '/images/engineering/compare-sketch.svg',
  compareCad: '/images/engineering/compare-cad.svg',
  gallery1: '/images/engineering/gallery-1.svg',
  gallery2: '/images/engineering/gallery-2.svg',
  gallery3: '/images/engineering/gallery-3.svg',
  deliverablesPath: '/images/engineering/deliverables-path.svg',
} as const;

/* ------------------------------------------------------------------ */
/* Icon presets                                                        */
/* ------------------------------------------------------------------ */

export type EngineeringIconPreset = { label: string; svg: string };

const ICON_ELECTRICAL_DESIGN =
  '<path d="M12 3v5M5 13V8h14v5"/><rect x="3" y="13" width="5" height="6"/><rect x="16" y="13" width="5" height="6"/>';
const ICON_CAD = '<path d="M4 20L20 4M4 20h6M4 20v-6"/><rect x="13" y="13" width="7" height="7"/>';
const ICON_CONSULTING = '<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>';
const ICON_OUTSOURCED =
  '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M18 8v6M15 11h6"/>';
const ICON_POWER_ELECTRONICS = '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>';
const ICON_PROJECT_SUPPORT =
  '<path d="M4 13a8 8 0 0116 0"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>';
const ICON_SHIELD_CHECK = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>';
const ICON_SLD = '<path d="M12 4v5M5 14V9h14v5"/><path d="M3 18h4M17 18h4"/>';
const ICON_LOAD_SHEET = '<rect x="5" y="3" width="14" height="18"/><path d="M8 8h8M8 12h8M8 16h5"/>';
const ICON_CURVE = '<path d="M4 4v16h16M7 16c5 0 4-10 9-10"/>';
const ICON_PANEL = '<rect x="4" y="4" width="16" height="16"/><path d="M4 10h16M10 10v10"/>';
const ICON_DOCUMENT_CHECK = '<path d="M6 3h9l4 4v14H6zM9 14l2 2 4-4"/>';

export const ENGINEERING_ICON_PRESETS: EngineeringIconPreset[] = [
  { label: 'Electrical design', svg: ICON_ELECTRICAL_DESIGN },
  { label: 'CAD & documentation', svg: ICON_CAD },
  { label: 'Technical consulting / magnifier', svg: ICON_CONSULTING },
  { label: 'Outsourced engineering / add person', svg: ICON_OUTSOURCED },
  { label: 'Power electronics / bolt', svg: ICON_POWER_ELECTRONICS },
  { label: 'Project support / headset', svg: ICON_PROJECT_SUPPORT },
  { label: 'Shield check / commitment', svg: ICON_SHIELD_CHECK },
  { label: 'Single-line diagram', svg: ICON_SLD },
  { label: 'Load calculation sheet', svg: ICON_LOAD_SHEET },
  { label: 'Protection curve', svg: ICON_CURVE },
  { label: 'Panel drawing', svg: ICON_PANEL },
  { label: 'Document check / as-built', svg: ICON_DOCUMENT_CHECK },
  {
    label: 'Clock / schedule',
    svg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  },
  {
    label: 'Clipboard / audit report',
    svg: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  },
  {
    label: 'Chip / electronics',
    svg: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  },
  {
    label: 'Sun / solar',
    svg: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  },
];

/* ------------------------------------------------------------------ */
/* Studio / brief data (mirrors the JSON shipped in public/images)     */
/* ------------------------------------------------------------------ */

const PV_STRING_DESC =
  'Ten modules in series. String length is matched to the inverter voltage window, with shading checked on the roof.';

const STUDIO_SHEETS_DEFAULT: EngineeringStudioSheet[] = [
  {
    label: 'Solar EPC design',
    svgUrl: ENGINEERING_MEDIA.studioSheet0,
    alt: 'Sample solar EPC design drawing',
    parts: [
      { name: 'PV string 1', description: PV_STRING_DESC },
      { name: 'PV string 2', description: PV_STRING_DESC },
      { name: 'PV string 3', description: PV_STRING_DESC },
      { name: 'PV string 4', description: PV_STRING_DESC },
      {
        name: 'DC distribution box',
        description: 'Fuses and surge protection for each string, with a DC isolator for safe maintenance.',
      },
      {
        name: 'Grid-tie inverter',
        description:
          'Converts DC from the panels to AC. Sized against the array so it works efficiently through the day.',
      },
      {
        name: 'AC distribution box',
        description: 'Protection and isolation on the AC side before connecting to the building supply.',
      },
      {
        name: 'Net meter',
        description: 'Records power imported and exported, for net-metering with the DISCOM.',
      },
    ],
  },
  {
    label: 'Single-line diagram',
    svgUrl: ENGINEERING_MEDIA.studioSheet1,
    alt: 'Sample single-line diagram drawing',
    parts: [
      {
        name: 'Incoming transformer',
        description: 'Steps the utility supply down to LT. Its rating comes from the load calculation.',
      },
      {
        name: 'Main incomer breaker',
        description:
          'Protects the whole installation. Its settings are coordinated with every breaker downstream.',
      },
      {
        name: 'Main busbar',
        description: 'Distributes power to all feeders. Sized for full-load and fault current.',
      },
      { name: 'UPS feeder', description: 'Feeds critical loads through an uninterruptible supply.' },
      {
        name: 'Motor feeder with VFD',
        description: 'A variable frequency drive controls motor speed and starting current.',
      },
      {
        name: 'Lighting and small power',
        description: 'Distribution boards for lighting and socket circuits.',
      },
      {
        name: 'Solar PV incomer',
        description: 'Brings rooftop generation into the panel with the right protection.',
      },
      { name: 'Capacitor bank', description: 'Corrects power factor to avoid utility penalties.' },
    ],
  },
  {
    label: 'Panel layout',
    svgUrl: ENGINEERING_MEDIA.studioSheet2,
    alt: 'Sample panel layout drawing',
    parts: [
      {
        name: 'Incomer section',
        description: 'Houses the main breaker, metering and incoming cable terminations.',
      },
      {
        name: 'Outgoing feeder section',
        description: 'Compartments for each outgoing breaker, so one can be serviced safely.',
      },
      {
        name: 'VFD section',
        description: 'Ventilated compartment for drives, with heat load considered in the design.',
      },
      { name: 'Capacitor section', description: 'Switched capacitor steps for power factor correction.' },
    ],
  },
  {
    label: 'Cable layout',
    svgUrl: ENGINEERING_MEDIA.studioSheet3,
    alt: 'Sample cable layout drawing',
    parts: [
      {
        name: 'Electrical room',
        description: 'Panel and transformer location, chosen for short cable runs and safe access.',
      },
      {
        name: 'Production hall',
        description: 'Cable trays sized for current load, spare capacity and segregation.',
      },
      { name: 'Server room', description: 'Critical loads fed from the UPS on a dedicated route.' },
      { name: 'Offices', description: 'Lighting and small-power circuits from a local distribution board.' },
    ],
  },
];

const BRIEF_FIELDS_DEFAULT: EngineeringBriefField[] = [
  {
    key: 'need',
    name: 'need',
    type: 'checkbox-multi',
    question: 'What do you need? (choose one or more)',
    placeholder: 'Select services',
    summaryLabel: 'Services',
    groups: [
      {
        group: 'Solar',
        options: [
          'Solar EPC design',
          'Rooftop solar layout',
          'Ground-mounted solar design',
          'Solar + battery (BESS) design',
        ],
      },
      {
        group: 'Electrical design',
        options: [
          'Single-line diagram',
          'Load calculations',
          'Protection coordination',
          'Cable layout',
          'Earthing and lightning protection',
          'Lighting layout',
        ],
      },
      {
        group: 'Drafting and documentation',
        options: [
          'Panel drawings',
          'Control schematics',
          'EPLAN drafting',
          'AutoCAD drafting',
          'As-built documentation',
        ],
      },
      {
        group: 'Consulting and support',
        options: [
          'Energy audit',
          'Feasibility study',
          'Technical consultation',
          'UPS and power backup design',
          'EV charging design',
          'Outsourced design team',
        ],
      },
    ],
  },
  {
    key: 'fac',
    name: 'fac',
    type: 'select',
    question: 'Type of facility or area',
    placeholder: 'Select a facility',
    summaryLabel: 'Facility',
    optgroups: [
      {
        label: 'Industry',
        options: [
          'Manufacturing',
          'Automotive and components',
          'Pharma and life sciences',
          'Food processing',
          'Textiles and garments',
          'Chemicals',
          'Metals and foundry',
          'Electronics',
          'Warehousing and logistics',
        ],
      },
      {
        label: 'Commercial',
        options: [
          'Office building',
          'IT park',
          'Data centre',
          'Retail and mall',
          'Hotel and hospitality',
          'Telecom site',
        ],
      },
      {
        label: 'Institutional and public',
        options: [
          'Hospital and healthcare',
          'School or college',
          'Research laboratory',
          'Government building',
          'Water treatment plant',
        ],
      },
      {
        label: 'Energy and residential',
        options: ['Solar power plant', 'Substation', 'Apartment community', 'Farm or agriculture', 'Other'],
      },
    ],
  },
  {
    key: 'loc',
    name: 'loc',
    type: 'select',
    question: 'Project location',
    placeholder: 'Select a location',
    summaryLabel: 'Location',
    optgroups: [
      {
        label: 'Karnataka',
        options: ['Bengaluru', 'Mysuru', 'Hubballi-Dharwad', 'Mangaluru', 'Elsewhere in Karnataka'],
      },
      {
        label: 'Other regions',
        options: [
          'Tamil Nadu',
          'Kerala',
          'Andhra Pradesh',
          'Telangana',
          'Maharashtra',
          'Gujarat',
          'Delhi NCR',
          'Elsewhere in India',
          'Outside India',
        ],
      },
    ],
  },
  {
    key: 'stage',
    name: 'stage',
    type: 'select',
    question: 'Project stage',
    placeholder: 'Select a stage',
    summaryLabel: 'Stage',
    options: [
      'Idea or feasibility',
      'New project',
      'Under construction',
      'Expansion',
      'Retrofit or modernisation',
      'Drawing update',
      'Operations and maintenance',
    ],
  },
  {
    key: 'when',
    name: 'when',
    type: 'select',
    question: 'When do you need it?',
    placeholder: 'Select a timeline',
    summaryLabel: 'Timeline',
    options: [
      'Urgent',
      'Within 2 weeks',
      'Within a month',
      '1 to 3 months',
      '3 to 6 months',
      'Just exploring',
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 1. engineering_hero                                                 */
/* ------------------------------------------------------------------ */

export type EngineeringBreadcrumbItem = {
  label?: string;
  /** Relative or absolute URL; empty = plain text (current page) */
  href?: string;
  hidden?: boolean;
};

export type EngineeringHeroChip = {
  label?: string;
  hidden?: boolean;
};

export type EngineeringHeroSlide = {
  image?: string;
  video?: string;
  alt?: string;
  hidden?: boolean;
};

export type EngineeringHeroSlideshow = {
  autoplay?: boolean;
  intervalMs?: number;
  transitionMs?: number;
  showDots?: boolean;
  dotsAriaLabel?: string;
  showCount?: boolean;
  /** Dark overlay painted over the slides, e.g. `linear-gradient(90deg, rgba(8,18,34,.85), rgba(8,18,34,.35))` */
  overlay?: string;
};

export type EngineeringHeroBoard = {
  hidden?: boolean;
  /** Animated single-line diagram illustration (SVG file) */
  svgUrl?: string;
  alt?: string;
  surface?: EngineeringSurfaceStyle;
};

export type EngineeringHeroCredit = {
  text?: string;
  hidden?: boolean;
};

export type EngineeringHeroStyleKey =
  | 'breadcrumb'
  | 'title'
  | 'lead'
  | 'chip'
  | 'primaryBtn'
  | 'secondaryBtn'
  | 'count'
  | 'credit';

export type EngineeringHeroContent = {
  breadcrumbHidden?: boolean;
  breadcrumb?: EngineeringBreadcrumbItem[];
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  lead?: TextEl;
  chips?: EngineeringHeroChip[];
  chipsHidden?: boolean;
  chipStyle?: EngineeringSurfaceStyle;
  primaryCta?: EngineeringCta;
  secondaryCta?: EngineeringCta;
  slides?: EngineeringHeroSlide[];
  slideshow?: EngineeringHeroSlideshow;
  board?: EngineeringHeroBoard;
  credit?: EngineeringHeroCredit;
  /** Viewport height mode; default `full-1` (hero + next section). */
  heroHeight?: HeroHeight;
  styles?: EngineeringStyles<EngineeringHeroStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 2. engineering_stats                                                */
/* ------------------------------------------------------------------ */

export type EngineeringStatItem = {
  /** Numeric target the counter animates to */
  value?: number;
  /** Shown after the number, e.g. `+` */
  suffix?: string;
  prefix?: string;
  label?: string;
  hidden?: boolean;
};

export type EngineeringStatsStyleKey = 'value' | 'suffix' | 'label';

export type EngineeringStatsContent = {
  items?: EngineeringStatItem[];
  /** Count up from 0 when scrolled into view */
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  itemStyle?: EngineeringSurfaceStyle;
  dividerColor?: string;
  styles?: EngineeringStyles<EngineeringStatsStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 3. engineering_studio                                               */
/* ------------------------------------------------------------------ */

export type EngineeringStudioPart = {
  name?: string;
  description?: string;
  hidden?: boolean;
};

export type EngineeringStudioSheet = {
  /** Tab label */
  label?: string;
  /** Sample drawing (SVG) — parts are hotspots overlaid on it, in document order */
  svgUrl?: string;
  alt?: string;
  parts?: EngineeringStudioPart[];
  hidden?: boolean;
};

export type EngineeringStudioLayerKey = 'eq' | 'wr' | 'dm' | 'tx';

export type EngineeringStudioLayer = {
  /** `eq` equipment · `wr` wiring · `dm` dimensions · `tx` labels */
  key: EngineeringStudioLayerKey;
  label?: string;
  /** Visible on load */
  defaultOn?: boolean;
  hidden?: boolean;
};

export type EngineeringStudioZoom = {
  hidden?: boolean;
  outLabel?: string;
  outAriaLabel?: string;
  inLabel?: string;
  inAriaLabel?: string;
  fitLabel?: string;
  redrawLabel?: string;
  minZoom?: number;
  maxZoom?: number;
  step?: number;
};

export type EngineeringStudioInfo = {
  /** Small caps label, e.g. `SELECTED` */
  kicker?: string;
  title?: string;
  body?: string;
  requestLabel?: string;
  requestHref?: string;
  requestHidden?: boolean;
  surface?: EngineeringSurfaceStyle;
};

export type EngineeringStudioStyleKey =
  | 'tab'
  | 'layer'
  | 'tool'
  | 'hint'
  | 'infoKicker'
  | 'infoTitle'
  | 'infoBody'
  | 'requestBtn';

export type EngineeringStudioContent = {
  head?: EngineeringHead;
  sheets?: EngineeringStudioSheet[];
  /** Index (0-based) of the sheet shown on load */
  defaultSheet?: number;
  layers?: EngineeringStudioLayer[];
  layersHidden?: boolean;
  zoom?: EngineeringStudioZoom;
  /** Mobile hint under the toolbar */
  hint?: string;
  tabsAriaLabel?: string;
  info?: EngineeringStudioInfo;
  viewerStyle?: EngineeringSurfaceStyle;
  styles?: EngineeringStyles<EngineeringStudioStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 4. engineering_compare                                              */
/* ------------------------------------------------------------------ */

export type EngineeringCompareStyleKey = 'sketchLabel' | 'drawingLabel' | 'handle';

export type EngineeringCompareContent = {
  head?: EngineeringHead;
  sketchLabel?: string;
  drawingLabel?: string;
  sketchSvgUrl?: string;
  sketchAlt?: string;
  drawingSvgUrl?: string;
  drawingAlt?: string;
  /** Handle position on load (0–100) */
  initialPercent?: number;
  handleAriaLabel?: string;
  handleColor?: string;
  aspectRatio?: string;
  frameStyle?: EngineeringSurfaceStyle;
  styles?: EngineeringStyles<EngineeringCompareStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 5. engineering_approach                                             */
/* ------------------------------------------------------------------ */

export type EngineeringApproachStep = {
  num?: string;
  title?: TextEl;
  body?: TextEl;
  accentColor?: string;
  hidden?: boolean;
};

export type EngineeringApproachPhoto = {
  hidden?: boolean;
  image?: string;
  video?: string;
  alt?: string;
  caption?: string;
  aspectRatio?: string;
};

export type EngineeringApproachStyleKey = 'num' | 'title' | 'body' | 'caption';

export type EngineeringApproachContent = {
  head?: EngineeringHead;
  steps?: EngineeringApproachStep[];
  photo?: EngineeringApproachPhoto;
  columns?: number;
  gap?: string;
  cardStyle?: EngineeringSurfaceStyle;
  styles?: EngineeringStyles<EngineeringApproachStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 6. engineering_services                                             */
/* ------------------------------------------------------------------ */

export type EngineeringGalleryItem = {
  /** Illustration (SVG file) */
  svgUrl?: string;
  image?: string;
  alt?: string;
  caption?: string;
  subCaption?: string;
  hidden?: boolean;
};

export type EngineeringServiceCard = {
  icon?: string;
  iconImage?: string;
  /** Per-card accent colour (border, icon, glow) */
  accentColor?: string;
  title?: TextEl;
  body?: TextEl;
  href?: string;
  hidden?: boolean;
};

export type EngineeringServicesStyleKey =
  | 'cardTitle'
  | 'cardBody'
  | 'galleryCaption'
  | 'gallerySubCaption';

export type EngineeringServicesContent = {
  head?: EngineeringHead;
  gallery?: EngineeringGalleryItem[];
  galleryHidden?: boolean;
  galleryColumns?: number;
  galleryAspectRatio?: string;
  galleryStyle?: EngineeringSurfaceStyle;
  cards?: EngineeringServiceCard[];
  columns?: number;
  gap?: string;
  cardStyle?: EngineeringSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  styles?: EngineeringStyles<EngineeringServicesStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 7. engineering_deliverables                                         */
/* ------------------------------------------------------------------ */

export type EngineeringTimelineStep = {
  num?: string;
  label?: string;
  hidden?: boolean;
};

export type EngineeringTimeline = {
  hidden?: boolean;
  /** Project path illustration (SVG file) */
  svgUrl?: string;
  alt?: string;
  /** Step labels (documentation / accessible fallback; the illustration is the visual) */
  steps?: EngineeringTimelineStep[];
  surface?: EngineeringSurfaceStyle;
};

export type EngineeringDeliverableItem = {
  icon?: string;
  iconImage?: string;
  accentColor?: string;
  title?: string;
  body?: string;
  /** Meta pair 1 value, e.g. `Design` */
  stage?: string;
  /** Meta pair 2 value, e.g. `Approvals` */
  usedFor?: string;
  hidden?: boolean;
};

export type EngineeringVerifyList = {
  hidden?: boolean;
  title?: string;
  items?: string[];
};

export type EngineeringVerifyChips = {
  hidden?: boolean;
  title?: string;
  chips?: string[];
  note?: string;
};

export type EngineeringCapacityCta = {
  hidden?: boolean;
  title?: string;
  body?: string;
  ctaLabel?: string;
  /** `mailto:` or relative URL */
  ctaHref?: string;
  surface?: EngineeringSurfaceStyle;
};

export type EngineeringDeliverablesStyleKey =
  | 'cardTitle'
  | 'cardBody'
  | 'metaLabel'
  | 'metaValue'
  | 'verifyTitle'
  | 'verifyItem'
  | 'chip'
  | 'verifyNote'
  | 'capacityTitle'
  | 'capacityBody'
  | 'capacityBtn';

export type EngineeringDeliverablesContent = {
  head?: EngineeringHead;
  timeline?: EngineeringTimeline;
  items?: EngineeringDeliverableItem[];
  stageLabel?: string;
  usedForLabel?: string;
  columns?: number;
  gap?: string;
  cardStyle?: EngineeringSurfaceStyle;
  list?: EngineeringVerifyList;
  tools?: EngineeringVerifyChips;
  verifyStyle?: EngineeringSurfaceStyle;
  capacity?: EngineeringCapacityCta;
  styles?: EngineeringStyles<EngineeringDeliverablesStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 8. engineering_brief                                                */
/* ------------------------------------------------------------------ */

export type EngineeringBriefOptionGroup = {
  group?: string;
  options?: string[];
};

export type EngineeringBriefOptGroup = {
  label?: string;
  options?: string[];
};

export type EngineeringBriefFieldType = 'checkbox-multi' | 'select';

export type EngineeringBriefField = {
  /** Stable key, `need` | `fac` | `loc` | `stage` | `when` (or custom) */
  key: string;
  /** HTML form control name */
  name?: string;
  type?: EngineeringBriefFieldType;
  question?: string;
  placeholder?: string;
  /** Label of the row in the summary sheet, e.g. `Services` */
  summaryLabel?: string;
  /** `checkbox-multi`: grouped checkbox menu */
  groups?: EngineeringBriefOptionGroup[];
  /** `select`: grouped options */
  optgroups?: EngineeringBriefOptGroup[];
  /** `select`: flat options */
  options?: string[];
  hidden?: boolean;
};

export type EngineeringBriefSheet = {
  title?: string;
  /** `{done}` and `{total}` are replaced with live counts */
  progressTemplate?: string;
  emptyValueLabel?: string;
  /** Sticky summary on desktop */
  sticky?: boolean;
  surface?: EngineeringSurfaceStyle;
};

export type EngineeringBriefContact = {
  nameLabel?: string;
  namePlaceholder?: string;
  /** Inbox the "Email this summary" link is addressed to */
  emailTo?: string;
  emailSubject?: string;
  emailButtonLabel?: string;
  copyButtonLabel?: string;
  copiedLabel?: string;
  phoneBefore?: string;
  phoneLabel?: string;
  phoneHref?: string;
  phoneAfter?: string;
};

export type EngineeringBriefStyleKey =
  | 'stepNum'
  | 'question'
  | 'control'
  | 'sheetTitle'
  | 'progress'
  | 'summaryLabel'
  | 'summaryValue'
  | 'contactLabel'
  | 'emailBtn'
  | 'copyBtn'
  | 'phoneNote';

export type EngineeringBriefContent = {
  head?: EngineeringHead;
  fields?: EngineeringBriefField[];
  formStyle?: EngineeringSurfaceStyle;
  sheet?: EngineeringBriefSheet;
  contact?: EngineeringBriefContact;
  styles?: EngineeringStyles<EngineeringBriefStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 9. engineering_commitment                                           */
/* ------------------------------------------------------------------ */

export type EngineeringCommitmentItem = {
  icon?: string;
  iconImage?: string;
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type EngineeringCommitmentStyleKey = 'eyebrow' | 'title' | 'body' | 'itemTitle' | 'itemBody';

export type EngineeringCommitmentContent = {
  eyebrow?: EngineeringEyebrow;
  title?: TextEl;
  body?: TextEl;
  items?: EngineeringCommitmentItem[];
  iconBg?: string;
  iconColor?: string;
  itemStyle?: EngineeringSurfaceStyle;
  styles?: EngineeringStyles<EngineeringCommitmentStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* 10. engineering_cta                                                 */
/* ------------------------------------------------------------------ */

export type EngineeringCtaOrb = {
  hidden?: boolean;
  color?: string;
  size?: string;
  bottom?: string;
  right?: string;
  opacity?: string;
};

export type EngineeringCtaStyleKey = 'title' | 'body';

export type EngineeringCtaContent = {
  eyebrow?: EngineeringEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  buttons?: CtaButton[];
  bgImage?: string;
  orb?: EngineeringCtaOrb;
  /** Mobile sticky call / quote bar */
  stickyCta?: boolean;
  stickyCallLabel?: string;
  stickyCallHref?: string;
  stickyQuoteLabel?: string;
  stickyQuoteHref?: string;
  styles?: EngineeringStyles<EngineeringCtaStyleKey>;
  box?: EngineeringBox;
};

/* ------------------------------------------------------------------ */
/* Default builders                                                    */
/* ------------------------------------------------------------------ */

export function defaultEngineeringBreadcrumbItem(): EngineeringBreadcrumbItem {
  return { label: 'New crumb', href: '/' };
}

export function defaultEngineeringHeroSlide(): EngineeringHeroSlide {
  return { image: ENGINEERING_MEDIA.hero1, alt: '' };
}

export function defaultEngineeringStatItem(): EngineeringStatItem {
  return { value: 100, suffix: '+', label: 'New statistic' };
}

export function defaultEngineeringStudioPart(): EngineeringStudioPart {
  return { name: 'New part', description: 'Explain what this part does and why it matters in the design.' };
}

export function defaultEngineeringStudioSheet(): EngineeringStudioSheet {
  return {
    label: 'New sheet',
    svgUrl: ENGINEERING_MEDIA.studioSheet0,
    alt: 'Sample engineering drawing',
    parts: [defaultEngineeringStudioPart()],
  };
}

export function defaultEngineeringApproachStep(): EngineeringApproachStep {
  return { num: '05', title: { text: 'New step' }, body: { text: 'Describe what happens at this stage.' } };
}

export function defaultEngineeringGalleryItem(): EngineeringGalleryItem {
  return {
    svgUrl: ENGINEERING_MEDIA.gallery1,
    alt: 'Engineering drawing',
    caption: 'New drawing type',
    subCaption: 'Short supporting line',
  };
}

export function defaultEngineeringServiceCard(): EngineeringServiceCard {
  return {
    icon: ICON_ELECTRICAL_DESIGN,
    accentColor: '#FF6B1A',
    title: { text: 'New service' },
    body: { text: 'Describe what this engineering service covers.' },
  };
}

export function defaultEngineeringTimelineStep(): EngineeringTimelineStep {
  return { num: '07', label: 'NEW STEP' };
}

export function defaultEngineeringDeliverableItem(): EngineeringDeliverableItem {
  return {
    icon: ICON_LOAD_SHEET,
    accentColor: '#22D3EE',
    title: 'New deliverable',
    body: 'Describe this document.',
    stage: 'Design',
    usedFor: 'Approvals',
  };
}

export function defaultEngineeringBriefField(): EngineeringBriefField {
  return {
    key: 'custom',
    name: 'custom',
    type: 'select',
    question: 'New question',
    placeholder: 'Select an option',
    summaryLabel: 'Answer',
    options: ['Option one', 'Option two'],
  };
}

export function defaultEngineeringCommitmentItem(): EngineeringCommitmentItem {
  return {
    icon: ICON_SHIELD_CHECK,
    title: { text: 'New commitment' },
    body: { text: 'Explain this commitment.' },
  };
}

export function defaultEngineeringHeroContent(): EngineeringHeroContent {
  return {
    breadcrumb: [
      { label: 'Home', href: '/' },
      { label: 'Services', href: '#top' },
      { label: 'Engineering' },
    ],
    title: { text: 'Engineering you can build on. <em>Designed before it is installed.</em>' },
    lead: {
      text: 'From concept to commissioning, our engineering bench designs, models and validates every system so it performs the way it should on site.',
    },
    chips: [
      { label: 'Electrical design' },
      { label: 'EPLAN & AutoCAD' },
      { label: 'Technical consulting' },
      { label: 'Power electronics' },
      { label: 'Outsourced engineering' },
    ],
    primaryCta: { label: 'Explore the design studio →', href: '#studio', variant: 'primary' },
    secondaryCta: { label: 'Build your project brief', href: '#brief', variant: 'ghost' },
    slides: [
      { image: ENGINEERING_MEDIA.hero1, alt: 'Engineers reviewing electrical design drawings' },
      { image: ENGINEERING_MEDIA.hero2, alt: 'Technician working on an electrical control panel' },
      { image: ENGINEERING_MEDIA.hero3, alt: 'Industrial electrical installation commissioned on site' },
    ],
    slideshow: {
      autoplay: true,
      intervalMs: 6000,
      transitionMs: 1200,
      showDots: true,
      dotsAriaLabel: 'Hero slides',
      showCount: true,
    },
    board: {
      svgUrl: ENGINEERING_MEDIA.heroSld,
      alt: 'Single-line diagram: grid and solar PV feed the main LT panel, which supplies a UPS with critical load, battery storage and EV charging',
    },
    credit: { text: 'Photos: Zigma, Unsplash' },
    heroHeight: 'full-1',
    box: { tone: 'dark' },
  };
}

export function defaultEngineeringStatsContent(): EngineeringStatsContent {
  return {
    animateCount: true,
    durationMs: 1600,
    columns: 4,
    items: [
      { value: 20, suffix: '+', label: 'Years of Experience' },
      { value: 250, suffix: '+', label: 'Skilled Employees' },
      { value: 5000, suffix: '+', label: 'Success Stories' },
      { value: 3000, suffix: '+', label: 'Happy Customers' },
    ],
    box: { tone: 'dark' },
  };
}

export function defaultEngineeringStudioContent(): EngineeringStudioContent {
  return {
    head: {
      align: 'left',
      eyebrow: { text: 'ZIGMA ENGINEERING DESIGN STUDIO', tone: 'cyan' },
      title: { text: 'Explore how we draft your project' },
      body: {
        text: 'Switch between solar, electrical, panel and cable drawings, turn layers on and off, zoom in, and tap any part to see what it does. These are sample drawings.',
      },
    },
    sheets: STUDIO_SHEETS_DEFAULT.map((s) => ({ ...s, parts: (s.parts || []).map((p) => ({ ...p })) })),
    defaultSheet: 0,
    tabsAriaLabel: 'Sample drawings',
    layers: [
      { key: 'eq', label: 'Equipment', defaultOn: true },
      { key: 'wr', label: 'Wiring', defaultOn: true },
      { key: 'dm', label: 'Dimensions', defaultOn: true },
      { key: 'tx', label: 'Labels', defaultOn: true },
    ],
    zoom: {
      outLabel: '−',
      outAriaLabel: 'Zoom out',
      inLabel: '+',
      inAriaLabel: 'Zoom in',
      fitLabel: 'Fit',
      redrawLabel: '▶ Redraw',
      minZoom: 1,
      maxZoom: 4,
      step: 0.25,
    },
    hint: 'Swipe the drawing sideways to see all of it.',
    info: {
      kicker: 'SELECTED',
      title: 'Tap a part of the drawing',
      body: 'Each item explains what it does and why it matters in the design.',
      requestLabel: 'Request this drawing →',
      requestHref: '#brief',
    },
  };
}

export function defaultEngineeringCompareContent(): EngineeringCompareContent {
  return {
    head: {
      align: 'center',
      eyebrow: { text: 'SKETCH TO DRAWING', tone: 'orange' },
      title: { text: 'Bring us a rough idea. Get a clear drawing.' },
      body: { text: 'Drag the handle to see a site sketch become a structured single-line diagram.' },
    },
    sketchLabel: 'YOUR SKETCH',
    drawingLabel: 'OUR DRAWING',
    sketchSvgUrl: ENGINEERING_MEDIA.compareSketch,
    sketchAlt: 'Rough hand sketch',
    drawingSvgUrl: ENGINEERING_MEDIA.compareCad,
    drawingAlt: 'Finished engineering drawing',
    initialPercent: 50,
    handleAriaLabel: 'Drag to compare sketch and drawing',
    aspectRatio: '2/1',
    box: { tone: 'light' },
  };
}

export function defaultEngineeringApproachContent(): EngineeringApproachContent {
  return {
    columns: 4,
    head: {
      align: 'left',
      eyebrow: { text: 'OUR ENGINEERING APPROACH', tone: 'orange' },
      title: { text: 'Every system is engineered, then checked, then built' },
      body: {
        text: 'A simple four-stage process keeps each project consistent, documented and ready to commission.',
      },
    },
    photo: {
      image: ENGINEERING_MEDIA.hero2,
      alt: 'Engineers reviewing a design on site',
      aspectRatio: '4/3',
    },
    steps: [
      {
        num: '01',
        title: { text: 'Concept & study' },
        body: { text: 'Feasibility study and site audit to fix scope, loads and constraints.' },
      },
      {
        num: '02',
        title: { text: 'Electrical design' },
        body: { text: 'Single-line diagrams, load calculations and protection coordination.' },
      },
      {
        num: '03',
        title: { text: 'Drafting & validation' },
        body: { text: 'Drawings in EPLAN and AutoCAD, modelled and checked before release.' },
      },
      {
        num: '04',
        title: { text: 'Commissioning & support' },
        body: { text: 'Support on site, as-built drawings and lifecycle engineering.' },
      },
    ],
  };
}

export function defaultEngineeringServicesContent(): EngineeringServicesContent {
  return {
    columns: 3,
    galleryColumns: 3,
    galleryAspectRatio: '4/3',
    head: {
      align: 'left',
      eyebrow: { text: 'WHAT WE ENGINEER', tone: 'green' },
      title: { text: 'Six services from one engineering bench' },
      body: { text: 'Use one of them for a single task, or all of them across a whole project.' },
    },
    gallery: [
      {
        svgUrl: ENGINEERING_MEDIA.gallery1,
        alt: 'Control panel layout drawing',
        caption: 'Panel layouts & schematics',
        subCaption: 'Prepared in EPLAN and AutoCAD',
      },
      {
        svgUrl: ENGINEERING_MEDIA.gallery2,
        alt: 'Protection coordination curves',
        caption: 'Protection coordination',
        subCaption: 'The right device clears the fault',
      },
      {
        svgUrl: ENGINEERING_MEDIA.gallery3,
        alt: 'AC and rectified waveforms',
        caption: 'Power electronics',
        subCaption: 'Rectifiers, converters and drives',
      },
    ],
    cards: [
      {
        icon: ICON_ELECTRICAL_DESIGN,
        accentColor: '#FF6B1A',
        title: { text: 'Electrical design' },
        body: {
          text: 'Single-line diagrams, load calculations, protection coordination and detailed engineering packages.',
        },
      },
      {
        icon: ICON_CAD,
        accentColor: '#3B82F6',
        title: { text: 'CAD & documentation' },
        body: {
          text: 'Precision drafting, as-built documentation and deliverables for EPC and industrial clients.',
        },
      },
      {
        icon: ICON_CONSULTING,
        accentColor: '#10B981',
        title: { text: 'Technical consulting' },
        body: { text: 'Feasibility studies, audits and independent engineering reviews.' },
      },
      {
        icon: ICON_OUTSOURCED,
        accentColor: '#A855F7',
        title: { text: 'Outsourced engineering' },
        body: { text: 'Specialised design capacity to extend your team at peak project loads.' },
      },
      {
        icon: ICON_POWER_ELECTRONICS,
        accentColor: '#F59E0B',
        title: { text: 'Power electronics' },
        body: { text: 'Rectifiers, converters, variable frequency drives and motor control.' },
      },
      {
        icon: ICON_PROJECT_SUPPORT,
        accentColor: '#EC4899',
        title: { text: 'Project support' },
        body: { text: 'Troubleshooting, retrofits, modernisation and lifecycle engineering support.' },
      },
    ],
  };
}

export function defaultEngineeringDeliverablesContent(): EngineeringDeliverablesContent {
  return {
    columns: 3,
    stageLabel: 'Stage',
    usedForLabel: 'Used for',
    head: {
      align: 'left',
      eyebrow: { text: 'ENGINEERING DELIVERABLES', tone: 'green' },
      title: { text: 'Work you can see, on paper' },
      body: { text: 'The documents that carry a project from first study to handover.' },
    },
    timeline: {
      svgUrl: ENGINEERING_MEDIA.deliverablesPath,
      alt: 'Project path from survey to as-built record',
      steps: [
        { num: '01', label: 'SURVEY' },
        { num: '02', label: 'SINGLE-LINE' },
        { num: '03', label: 'LOADS' },
        { num: '04', label: 'DRAWINGS' },
        { num: '05', label: 'BUILD' },
        { num: '06', label: 'AS-BUILT' },
      ],
    },
    items: [
      {
        icon: ICON_SLD,
        accentColor: '#12B76A',
        title: 'Single-line diagram',
        body: 'Sources, switchgear, protection and loads on one drawing.',
        stage: 'Design',
        usedFor: 'Approvals',
      },
      {
        icon: ICON_LOAD_SHEET,
        accentColor: '#22D3EE',
        title: 'Load calculation sheet',
        body: 'Connected load, demand and sizing for equipment and cables.',
        stage: 'Design',
        usedFor: 'Sizing',
      },
      {
        icon: ICON_CURVE,
        accentColor: '#FF6B1A',
        title: 'Protection coordination study',
        body: 'Device ratings and settings reviewed for selectivity.',
        stage: 'Design',
        usedFor: 'Safety',
      },
      {
        icon: ICON_PANEL,
        accentColor: '#A855F7',
        title: 'Panel drawings',
        body: 'General arrangement and control schematics.',
        stage: 'Drafting',
        usedFor: 'Fabrication',
      },
      {
        icon: ICON_DOCUMENT_CHECK,
        accentColor: '#3B82F6',
        title: 'As-built documentation',
        body: 'Drawings updated to match what is installed.',
        stage: 'Handover',
        usedFor: 'Maintenance',
      },
      {
        icon: ICON_CONSULTING,
        accentColor: '#FFC93C',
        title: 'Audit & feasibility report',
        body: 'Findings and recommendations before you commit capital.',
        stage: 'Study',
        usedFor: 'Decisions',
      },
    ],
    list: {
      title: 'Industrial & power electronics',
      items: [
        'AC-DC and DC-DC conversion systems',
        'Variable frequency drives and motor control',
        'Design reviews and failure analysis',
        'Specification support',
        'Inverter installation, commissioning and repair',
      ],
    },
    tools: {
      title: 'Tools and verticals',
      chips: ['EPLAN', 'AutoCAD', 'Manufacturing', 'Healthcare', 'Commercial', 'Institutional'],
      note: 'Outsourced electrical design support across industrial and institutional verticals.',
    },
    capacity: {
      title: 'Need extra design capacity for a project?',
      body: 'Tell us the scope, the standards you work to and the deadline.',
      ctaLabel: 'Email our engineers',
      ctaHref: 'mailto:info@zigma-technologies.com?subject=Engineering%20enquiry',
    },
    box: { bgColor: '#F4F6F9' },
  };
}

export function defaultEngineeringBriefContent(): EngineeringBriefContent {
  return {
    head: {
      align: 'center',
      eyebrow: { text: 'START YOUR PROJECT', tone: 'green' },
      title: { text: 'Tell us about your project' },
      body: {
        text: 'Choose from each list. A summary builds on the side, ready to send to our engineers.',
      },
    },
    fields: BRIEF_FIELDS_DEFAULT.map((f) => ({
      ...f,
      groups: f.groups?.map((g) => ({ ...g, options: [...(g.options || [])] })),
      optgroups: f.optgroups?.map((g) => ({ ...g, options: [...(g.options || [])] })),
      options: f.options ? [...f.options] : undefined,
    })),
    sheet: {
      title: 'Your project summary',
      progressTemplate: '{done} of {total} steps done',
      emptyValueLabel: '—',
      sticky: true,
    },
    contact: {
      nameLabel: 'Your name and phone or email',
      emailTo: 'info@zigma-technologies.com',
      emailSubject: 'Engineering project brief',
      emailButtonLabel: 'Email this summary →',
      copyButtonLabel: 'Copy summary',
      copiedLabel: 'Copied',
      phoneBefore: 'Prefer to talk? Call ',
      phoneLabel: '+91 95901 37666',
      phoneHref: 'tel:+919590137666',
      phoneAfter: '',
    },
    box: { tone: 'light' },
  };
}

export function defaultEngineeringCommitmentContent(): EngineeringCommitmentContent {
  return {
    eyebrow: { text: 'OUR COMMITMENT', tone: 'cyan' },
    title: { text: 'One partner, from the first drawing to the last visit' },
    body: {
      text: 'Design, supply, installation and maintenance can sit with one team, so nothing gets lost between the drawing and the site.',
    },
    items: [
      {
        icon: ICON_SHIELD_CHECK,
        title: { text: 'Engineering first' },
        body: { text: 'Systems are designed and validated before installation.' },
      },
      {
        icon: ICON_SHIELD_CHECK,
        title: { text: 'Built for scale' },
        body: { text: 'From a single rooftop system to multi-MW industrial EPC.' },
      },
      {
        icon: ICON_SHIELD_CHECK,
        title: { text: 'Lifecycle thinking' },
        body: { text: 'Design decisions that account for maintenance, monitoring and upgrades.' },
      },
    ],
    box: { tone: 'dark' },
  };
}

export function defaultEngineeringCtaContent(): EngineeringCtaContent {
  return {
    title: { text: 'Have a project that needs engineering?' },
    body: { text: 'Tell us what you need designed, reviewed or documented.' },
    buttons: [
      { label: 'Send Inquiry', href: '/contact', variant: 'primary' },
      { label: 'Call +91 95901 37666', href: 'tel:+919590137666', variant: 'ghost' },
    ],
    bgImage: '',
    orb: {
      color: '#FF6B1A',
      size: '420px',
      bottom: '-180px',
      right: '-80px',
      opacity: '0.2',
    },
    stickyCta: true,
    stickyCallLabel: 'Call Now',
    stickyCallHref: 'tel:+919590137666',
    stickyQuoteLabel: 'Get Quote',
    stickyQuoteHref: '/contact',
    box: { tone: 'dark' },
  };
}

export function defaultEngineeringSectionContent(type: string): Record<string, unknown> | null {
  switch (type) {
    case 'engineering_hero':
      return defaultEngineeringHeroContent() as Record<string, unknown>;
    case 'engineering_stats':
      return defaultEngineeringStatsContent() as Record<string, unknown>;
    case 'engineering_studio':
      return defaultEngineeringStudioContent() as Record<string, unknown>;
    case 'engineering_compare':
      return defaultEngineeringCompareContent() as Record<string, unknown>;
    case 'engineering_approach':
      return defaultEngineeringApproachContent() as Record<string, unknown>;
    case 'engineering_services':
      return defaultEngineeringServicesContent() as Record<string, unknown>;
    case 'engineering_deliverables':
      return defaultEngineeringDeliverablesContent() as Record<string, unknown>;
    case 'engineering_brief':
      return defaultEngineeringBriefContent() as Record<string, unknown>;
    case 'engineering_commitment':
      return defaultEngineeringCommitmentContent() as Record<string, unknown>;
    case 'engineering_cta':
      return defaultEngineeringCtaContent() as Record<string, unknown>;
    default:
      return null;
  }
}

function mergeRecord(base: Record<string, unknown>, raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined) continue;
    if (
      v !== null &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      base[k] !== null &&
      typeof base[k] === 'object' &&
      !Array.isArray(base[k])
    ) {
      out[k] = mergeRecord(base[k] as Record<string, unknown>, v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function withEngineeringDefaults<T extends object>(type: EngineeringSectionType, raw: unknown): T {
  const rec = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const base = defaultEngineeringSectionContent(type) || {};
  return mergeRecord(base, rec) as T;
}

/* ------------------------------------------------------------------ */
/* Page seed for /engineering                                          */
/* ------------------------------------------------------------------ */

export const ENGINEERING_SLUG = 'engineering';

export const ENGINEERING_PAGE_META = {
  title: 'Engineering Design & Technical Services',
  meta_title: 'Engineering Design & Technical Services | Zigma Technologies',
  meta_description:
    'Electrical design, CAD documentation, technical consulting and outsourced engineering from Zigma Technologies, Bengaluru.',
};

export const ENGINEERING_SEED_SECTIONS = [
  {
    type: 'engineering_hero' as const,
    section_key: 'top',
    title: 'Hero — Engineering Design & Technical Services',
    content_json: defaultEngineeringHeroContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_stats' as const,
    section_key: 'stats',
    title: 'Stats — Experience & Customers',
    content_json: defaultEngineeringStatsContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_studio' as const,
    section_key: 'studio',
    title: 'Design Studio — Interactive Drawings',
    content_json: defaultEngineeringStudioContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_compare' as const,
    section_key: 'compare',
    title: 'Sketch to Drawing — Compare',
    content_json: defaultEngineeringCompareContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_approach' as const,
    section_key: 'process',
    title: 'Our Engineering Approach — Process',
    content_json: defaultEngineeringApproachContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_services' as const,
    section_key: 'services',
    title: 'What We Engineer — Services',
    content_json: defaultEngineeringServicesContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_deliverables' as const,
    section_key: 'deliverables',
    title: 'Engineering Deliverables',
    content_json: defaultEngineeringDeliverablesContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_brief' as const,
    section_key: 'brief',
    title: 'Project Brief Builder',
    content_json: defaultEngineeringBriefContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_commitment' as const,
    section_key: 'commitment',
    title: 'Our Commitment',
    content_json: defaultEngineeringCommitmentContent() as Record<string, unknown>,
  },
  {
    type: 'engineering_cta' as const,
    section_key: 'contact',
    title: 'CTA — Have a project that needs engineering?',
    content_json: defaultEngineeringCtaContent() as Record<string, unknown>,
  },
];
