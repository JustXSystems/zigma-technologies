import type { ElementStyle, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { LegacyBgMedia, LegacyCardStyle } from '@/lib/legacy-sections';

/**
 * Industrial & Power Electronics Expertise (`/expertise`) configurable section family.
 * Every element of every section matches `EXPERTISE_Page.html` and can be edited in
 * Admin → Pages → Expertise. Mirrors the `bess-sections.ts` patterns.
 */

export const EXPERTISE_SECTION_TYPES = [
  'expertise_hero',
  'expertise_stats',
  'expertise_problems',
  'expertise_capabilities',
  'expertise_foundation',
  'expertise_process',
  'expertise_consultation',
  'expertise_cta',
] as const;

export type ExpertiseSectionType = (typeof EXPERTISE_SECTION_TYPES)[number];

export function isExpertiseSectionType(type: string): type is ExpertiseSectionType {
  return (EXPERTISE_SECTION_TYPES as readonly string[]).includes(type);
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type ExpertiseEyebrowTone = 'cyan' | 'orange' | 'blue' | 'navy';

export type ExpertiseEyebrow = TextEl & { tone?: ExpertiseEyebrowTone };

export type ExpertiseHead = {
  eyebrow?: ExpertiseEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  align?: 'center' | 'left';
};

export type ExpertiseBox = SectionBox & {
  /** Legacy shorthand background override (still honored alongside bgColor/bgGradient/bgImage) */
  bg?: string;
  /** Multi-slide background image/video engine with Ken Burns / Zoom / Pan / Drift motion & overlay */
  bgMedia?: LegacyBgMedia;
  /** Per-section theme token overrides */
  accentPrimary?: string;
  accentSecondary?: string;
  accentHighlight?: string;
  fontDisplay?: string;
  fontBody?: string;
  fontMono?: string;
  /** Backdrop blur applied to glassmorphic surfaces inside this section (e.g. "14px") */
  glassBlur?: string;
};

export type ExpertiseSurfaceStyle = LegacyCardStyle & {
  bgGradient?: string;
  bgImage?: string;
  bgVideo?: string;
  overlay?: string;
  textColor?: string;
  backdropBlur?: string;
};

export type ExpertiseCtaVariant = 'primary' | 'ghost' | 'line';

export type ExpertiseCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: ExpertiseCtaVariant;
  /** Open in a new tab */
  newTab?: boolean;
  style?: ElementStyle;
};

export type ExpertiseLabel = {
  label?: string;
  hidden?: boolean;
};

/** Per-element style overrides keyed by element name. */
export type ExpertiseStyles<K extends string> = Partial<Record<K, ElementStyle>>;

/** Relative consult link (opens the consult modal with the Industrial Electronics subject). */
export const EXPERTISE_CONSULT_HREF = '/?consult=1&consult_subject=Industrial%20Electronics';
export const EXPERTISE_PHONE_HREF = 'tel:+919590137666';
export const EXPERTISE_PHONE_LABEL = '+91 95901 37666';
export const EXPERTISE_WHATSAPP_NUMBER = '919590137666';

/* ------------------------------------------------------------------ */
/* Icon presets                                                        */
/* ------------------------------------------------------------------ */

export type ExpertiseIconPreset = { label: string; svg: string };

const ICON_RECTIFIER = '<path d="M2 12h5M17 12h5"/><path d="M7 7v10l8-5z"/><path d="M15 7v10"/>';
const ICON_DRIVE =
  '<circle cx="12" cy="12" r="5"/><path d="M10 10.5l2 1.5 2-1.5M12 12v2.5"/><path d="M3 9v6M21 9v6M3 12h4M17 12h4"/>';
const ICON_CONSULT = '<circle cx="11" cy="11" r="6"/><path d="M21 21l-5.2-5.2"/><path d="M8 11l2 2 3-4"/>';
const ICON_WRENCH =
  '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>';
const ICON_SELECTION = '<path d="M4 6h16M4 12h10M4 18h6"/><circle cx="18" cy="16" r="3"/>';
const ICON_INSTALL = '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/>';
const ICON_PULSE = '<path d="M3 12h4l2-6 4 12 2-6h6"/>';
const ICON_PENCIL = '<path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/>';
const ICON_CHECKBOX = '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>';
const ICON_SWAP = '<path d="M4 7h12l-3-3M20 17H8l3 3"/>';

export const EXPERTISE_ICON_PRESETS: ExpertiseIconPreset[] = [
  { label: 'Rectifier / converter (diode)', svg: ICON_RECTIFIER },
  { label: 'Drive / motor control', svg: ICON_DRIVE },
  { label: 'Consulting / magnifier check', svg: ICON_CONSULT },
  { label: 'Wrench / service', svg: ICON_WRENCH },
  { label: 'Selection & sizing (list)', svg: ICON_SELECTION },
  { label: 'Installation / crosshair', svg: ICON_INSTALL },
  { label: 'Pulse / energy savings', svg: ICON_PULSE },
  { label: 'Pencil / fault repair', svg: ICON_PENCIL },
  { label: 'Checkbox / design review', svg: ICON_CHECKBOX },
  { label: 'Swap / repair or replace', svg: ICON_SWAP },
  { label: 'Lightning bolt', svg: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>' },
  {
    label: 'Controller / chip',
    svg: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  },
  { label: 'Shield check', svg: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>' },
  { label: 'Wave / AC', svg: '<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-4"/>' },
];

/* ------------------------------------------------------------------ */
/* 1. expertise_hero                                                   */
/* ------------------------------------------------------------------ */

export type ExpertiseHeroSlide = {
  eyebrow?: ExpertiseEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>`. First slide renders as H1, the rest as H2. */
  title?: TextEl;
  /** Display-font tagline with an accent bar (first slide in the design) */
  lead?: TextEl;
  sub?: TextEl;
  buttons?: ExpertiseCta[];
  chips?: ExpertiseLabel[];
  /** Background photo cross-faded behind the hero while this slide is active */
  image?: string;
  video?: string;
  alt?: string;
  /** Slide dot aria-label, e.g. "Slide 2: Drives" */
  dotLabel?: string;
  /** Orbit node (0 = top … 3 = left) highlighted while this slide is active; -1 / empty = none */
  highlightNode?: number;
  hidden?: boolean;
};

export type ExpertiseHeroNote = {
  before?: string;
  phoneLabel?: string;
  phoneHref?: string;
  after?: string;
  hidden?: boolean;
};

export type ExpertiseOrbitNode = {
  /** Text inside the node circle, e.g. "AC→DC" */
  code?: string;
  /** Caption outside the node, e.g. "Rectifier" */
  label?: string;
  /** Node ring color */
  color?: string;
  hidden?: boolean;
};

export type ExpertiseOrbitChipPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export type ExpertiseOrbitChip = {
  value?: string;
  label?: string;
  position?: ExpertiseOrbitChipPosition;
  hidden?: boolean;
};

export type ExpertiseOrbit = {
  hidden?: boolean;
  ariaLabel?: string;
  coreTitle?: string;
  coreSub?: string;
  /** Four nodes placed top, right, bottom, left around the ring */
  nodes?: ExpertiseOrbitNode[];
  ringColor?: string;
  coreColor?: string;
  dotColorA?: string;
  dotColorB?: string;
  nodeFill?: string;
  labelColor?: string;
  /** Glow color for the node highlighted by the active slide */
  highlightColor?: string;
  /** Spin / pulse / flow animations */
  animate?: boolean;
  /** Replace the built-in diagram with your own full `<svg>…</svg>` markup */
  customSvg?: string;
  /** Replace the diagram with an image (used when customSvg is empty) */
  image?: string;
  imageAlt?: string;
  maxWidth?: string;
  chips?: ExpertiseOrbitChip[];
  chipStyle?: ExpertiseSurfaceStyle;
};

export type ExpertiseHeroFact = {
  value?: string;
  /** Accent suffix, e.g. "+" */
  suffix?: string;
  label?: string;
  hidden?: boolean;
};

export type ExpertiseHeroSeo = {
  /** Emit Service JSON-LD for this page */
  emitServiceJsonLd?: boolean;
  serviceName?: string;
  serviceType?: string;
  serviceDescription?: string;
  areaServed?: string;
};

export type ExpertiseHeroStyleKey =
  | 'tag'
  | 'title'
  | 'lead'
  | 'sub'
  | 'primaryBtn'
  | 'ghostBtn'
  | 'chip'
  | 'note'
  | 'count'
  | 'orbitChipValue'
  | 'orbitChipLabel'
  | 'factValue'
  | 'factSuffix'
  | 'factLabel';

export type ExpertiseHeroContent = {
  slides?: ExpertiseHeroSlide[];
  autoplay?: boolean;
  autoplayMs?: number;
  pauseOnHover?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  showCount?: boolean;
  slidesAriaLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  /** Opacity of the background photos (0–1) */
  photoOpacity?: number;
  /** Gradient painted over the background photos */
  photoOverlay?: string;
  note?: ExpertiseHeroNote;
  orbit?: ExpertiseOrbit;
  /**
   * Legacy embedded facts strip (kept for backward compat). Public layout defaults to
   * the standalone `expertise_stats` section instead — leave `showFacts` off.
   */
  facts?: ExpertiseHeroFact[];
  showFacts?: boolean;
  factsStyle?: ExpertiseSurfaceStyle;
  seo?: ExpertiseHeroSeo;
  /** Viewport height mode; default `full-1` (hero + next section). */
  heroHeight?: HeroHeight;
  styles?: ExpertiseStyles<ExpertiseHeroStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 2. expertise_stats                                                  */
/* ------------------------------------------------------------------ */

export type ExpertiseStatItem = {
  /** Numeric target the counter animates to */
  value?: number;
  /** Shown after the number, e.g. `+` */
  suffix?: string;
  prefix?: string;
  label?: string;
  hidden?: boolean;
};

export type ExpertiseStatsStyleKey = 'value' | 'suffix' | 'label';

export type ExpertiseStatsContent = {
  items?: ExpertiseStatItem[];
  /** Count up from 0 when scrolled into view */
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  itemStyle?: ExpertiseSurfaceStyle;
  dividerColor?: string;
  styles?: ExpertiseStyles<ExpertiseStatsStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 3. expertise_problems                                               */
/* ------------------------------------------------------------------ */

export type ExpertiseProblemItem = {
  question?: string;
  causesLabel?: string;
  causes?: string;
  noteLabel?: string;
  note?: string;
  linkLabel?: string;
  /** Empty = WhatsApp link built from the section number + prefix + question */
  linkHref?: string;
  open?: boolean;
  hidden?: boolean;
};

export type ExpertiseProblemsFooter = {
  before?: string;
  linkLabel?: string;
  linkHref?: string;
  middle?: string;
  phoneLabel?: string;
  phoneHref?: string;
  after?: string;
  hidden?: boolean;
};

export type ExpertiseProblemsStyleKey = 'question' | 'label' | 'text' | 'link' | 'warning' | 'footer';

export type ExpertiseProblemsContent = {
  head?: ExpertiseHead;
  items?: ExpertiseProblemItem[];
  /** WhatsApp number (country code, digits only) used for auto-built item links */
  whatsappNumber?: string;
  /** Message prefix before the problem text */
  whatsappPrefix?: string;
  linksNewTab?: boolean;
  warning?: TextEl & { hidden?: boolean };
  warningStyle?: ExpertiseSurfaceStyle;
  footer?: ExpertiseProblemsFooter;
  maxWidth?: string;
  itemStyle?: ExpertiseSurfaceStyle;
  styles?: ExpertiseStyles<ExpertiseProblemsStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 4. expertise_capabilities                                           */
/* ------------------------------------------------------------------ */

export type ExpertiseCapabilityCard = {
  icon?: string;
  iconImage?: string;
  accentColor?: string;
  title?: TextEl;
  body?: TextEl;
  scope?: ExpertiseLabel[];
  hidden?: boolean;
};

export type ExpertiseCapabilitiesStyleKey = 'title' | 'body' | 'scope' | 'number' | 'button';

export type ExpertiseCapabilitiesContent = {
  head?: ExpertiseHead;
  cards?: ExpertiseCapabilityCard[];
  columns?: number;
  gap?: string;
  /** Faint "01, 02…" numbers in the card corner */
  showNumbers?: boolean;
  scopeMarker?: string;
  scopeMarkerColor?: string;
  cardStyle?: ExpertiseSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  buttons?: ExpertiseCta[];
  styles?: ExpertiseStyles<ExpertiseCapabilitiesStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 5. expertise_foundation                                             */
/* ------------------------------------------------------------------ */

/** 0 = not typical, 1 = in some designs, 2 = typical */
export type ExpertiseLevelIndex = 0 | 1 | 2;

export type ExpertiseLevel = {
  label?: string;
  /** Symbol shown in the chip and key, e.g. ● ◐ – */
  symbol?: string;
  /** Key symbol color */
  keyColor?: string;
  chipBg?: string;
  chipBorder?: string;
  chipColor?: string;
  meterColor?: string;
};

export type ExpertiseSystemType = {
  label?: string;
  /** Linked from chips where the stage is used (level > 0) */
  href?: string;
};

export type ExpertiseStage = {
  code?: string;
  title?: string;
  sub?: string;
  /** One level per system type, in system order */
  levels?: number[];
  /** Override the computed "Found in n of N system types" line */
  usedIn?: string;
  hidden?: boolean;
};

export type ExpertiseFoundationStyleKey = 'code' | 'title' | 'sub' | 'usedIn' | 'chip' | 'key' | 'fine';

export type ExpertiseFoundationContent = {
  head?: ExpertiseHead;
  systems?: ExpertiseSystemType[];
  stages?: ExpertiseStage[];
  /** Index 0 = not typical, 1 = in some designs, 2 = typical */
  levels?: ExpertiseLevel[];
  /** `{n}` = systems using the stage, `{total}` = number of system types */
  usedInTemplate?: string;
  showMeter?: boolean;
  showKey?: boolean;
  fine?: string;
  columns?: number;
  gap?: string;
  stageStyle?: ExpertiseSurfaceStyle;
  codeBg?: string;
  codeColor?: string;
  styles?: ExpertiseStyles<ExpertiseFoundationStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 6. expertise_process                                                */
/* ------------------------------------------------------------------ */

export type ExpertiseProcessStep = {
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type ExpertiseProcessStyleKey = 'stepNum' | 'title' | 'body';

export type ExpertiseProcessContent = {
  head?: ExpertiseHead;
  steps?: ExpertiseProcessStep[];
  columns?: number;
  gap?: string;
  cardStyle?: ExpertiseSurfaceStyle;
  numberBg?: string;
  numberColor?: string;
  styles?: ExpertiseStyles<ExpertiseProcessStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 7. expertise_consultation                                           */
/* ------------------------------------------------------------------ */

export type ExpertiseConsultCard = {
  icon?: string;
  iconImage?: string;
  accentColor?: string;
  title?: TextEl;
  body?: TextEl;
  tags?: ExpertiseLabel[];
  hidden?: boolean;
};

export type ExpertiseConsultStep = {
  title?: string;
  body?: string;
  hidden?: boolean;
};

export type ExpertiseConsultBand = {
  hidden?: boolean;
  title?: string;
  body?: string;
  steps?: ExpertiseConsultStep[];
  buttons?: ExpertiseCta[];
  note?: string;
  surface?: ExpertiseSurfaceStyle;
};

export type ExpertiseConsultationStyleKey =
  | 'title'
  | 'body'
  | 'tag'
  | 'number'
  | 'bandTitle'
  | 'bandBody'
  | 'stepTitle'
  | 'stepBody'
  | 'bandNote';

export type ExpertiseConsultationContent = {
  head?: ExpertiseHead;
  cards?: ExpertiseConsultCard[];
  columns?: number;
  gap?: string;
  showNumbers?: boolean;
  cardStyle?: ExpertiseSurfaceStyle;
  tagStyle?: ExpertiseSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  band?: ExpertiseConsultBand;
  styles?: ExpertiseStyles<ExpertiseConsultationStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* 8. expertise_cta                                                    */
/* ------------------------------------------------------------------ */

export type ExpertisePairLink = {
  label?: string;
  tag?: string;
  href?: string;
  hidden?: boolean;
};

export type ExpertiseCtaStyleKey = 'title' | 'body' | 'pairsHeading' | 'pairLink' | 'pairTag';

export type ExpertiseCtaContent = {
  eyebrow?: ExpertiseEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  buttons?: ExpertiseCta[];
  bgImage?: string;
  showGrid?: boolean;
  pairsHeading?: string;
  pairs?: ExpertisePairLink[];
  pairsHidden?: boolean;
  pairsStyle?: ExpertiseSurfaceStyle;
  /** Fixed call / quote bar on phones */
  stickyCta?: boolean;
  stickyCallLabel?: string;
  /** Empty = first tel: button */
  stickyCallHref?: string;
  stickyQuoteLabel?: string;
  /** Empty = first non-tel button */
  stickyQuoteHref?: string;
  styles?: ExpertiseStyles<ExpertiseCtaStyleKey>;
  box?: ExpertiseBox;
};

/* ------------------------------------------------------------------ */
/* Default builders                                                    */
/* ------------------------------------------------------------------ */

const consultBtn = (label: string): ExpertiseCta => ({ label, href: EXPERTISE_CONSULT_HREF, variant: 'primary' });
const anchorBtn = (label: string, href: string): ExpertiseCta => ({ label, href, variant: 'ghost' });
const labels = (...items: string[]): ExpertiseLabel[] => items.map((label) => ({ label }));

export function defaultExpertiseHeroSlide(): ExpertiseHeroSlide {
  return {
    eyebrow: { text: 'New slide', tone: 'cyan' },
    title: { text: 'Slide headline with <em>accent words</em>' },
    sub: { text: 'Describe what this slide is about.' },
    buttons: [consultBtn('Talk to an expert'), anchorBtn('See what we work on', '#capabilities')],
    chips: labels('Chip one', 'Chip two'),
    image: '',
    alt: '',
    dotLabel: 'New slide',
    highlightNode: -1,
  };
}

export function defaultExpertiseOrbitNodes(): ExpertiseOrbitNode[] {
  return [
    { code: 'AC→DC', label: 'Rectifier', color: '#4CC9F0' },
    { code: 'DC→DC', label: 'Converter', color: '#4CC9F0' },
    { code: 'DC→AC', label: 'Inverter', color: '#FFB36B' },
    { code: 'AC→AC', label: 'Drive', color: '#FF8A3D' },
  ];
}

export function defaultExpertiseOrbit(): ExpertiseOrbit {
  return {
    ariaLabel:
      'Animated diagram: power flows around a ring through a rectifier, DC-DC converter, inverter and motor drive',
    coreTitle: 'ZIGMA',
    coreSub: 'POWER CORE',
    nodes: defaultExpertiseOrbitNodes(),
    ringColor: '#4CC9F0',
    coreColor: '#1E6FD9',
    dotColorA: '#4CC9F0',
    dotColorB: '#FF8A3D',
    nodeFill: '#0B1B3C',
    labelColor: '#C9D6EA',
    highlightColor: 'rgba(255,138,61,.9)',
    animate: true,
    customSvg: '',
    image: '',
    chips: [
      { value: '1500+', label: 'projects delivered', position: 'top-right' },
      { value: '24×7', label: 'service & support', position: 'bottom-left' },
    ],
  };
}

export function defaultExpertiseHeroContent(): ExpertiseHeroContent {
  return {
    autoplay: true,
    autoplayMs: 7000,
    pauseOnHover: true,
    showArrows: true,
    showDots: true,
    showCount: true,
    slidesAriaLabel: 'Hero slides',
    prevLabel: 'Previous slide',
    nextLabel: 'Next slide',
    photoOpacity: 0.62,
    showFacts: false,
    heroHeight: 'full-1',
    slides: [
      {
        eyebrow: { text: 'Expertise', tone: 'cyan' },
        title: { text: 'Experts in <em>Industrial & Power Electronics</em>' },
        lead: { text: 'The conversion layer behind every protection and energy system we build.' },
        sub: {
          text: 'Deep engineering expertise in rectifiers, converters, drives and industrial power electronics. Selection, installation, consulting and service from engineers who build this equipment.',
        },
        buttons: [
          consultBtn('Talk to an electronics expert'),
          anchorBtn('See what we work on', '#capabilities'),
          anchorBtn('Find your problem', '#problems'),
        ],
        chips: labels('Rectifiers', 'Converters', 'Drives', 'Inverters'),
        image: '/images/expertise/hero-1.webp',
        alt: 'Electrical substation with transformers and switchgear',
        dotLabel: 'Slide 1: Expertise',
        highlightNode: -1,
      },
      {
        eyebrow: { text: 'Drives & motor control', tone: 'cyan' },
        title: { text: 'Drives tuned for <em>efficiency and reliability</em>' },
        sub: {
          text: 'Variable frequency drives for fans, pumps, compressors and conveyors. Energy-saving retrofits, parameter tuning, fault diagnosis and repair.',
        },
        buttons: [consultBtn('Discuss your drive'), anchorBtn('See what we work on', '#capabilities')],
        chips: labels('Drive selection', 'Energy retrofits', 'Fault diagnosis'),
        image: '/images/expertise/hero-2.webp',
        alt: 'Engineer working on a drive control panel',
        dotLabel: 'Slide 2: Drives',
        highlightNode: 3,
      },
      {
        eyebrow: { text: 'Repair, retrofit & service', tone: 'cyan' },
        title: { text: 'From a failed unit to <em>a fix that lasts</em>' },
        sub: {
          text: 'Fault finding, repair, retrofit and commissioning for rectifiers, converters and inverters across major solar and industrial brands.',
        },
        buttons: [consultBtn('Send make, model & fault'), anchorBtn('See what we work on', '#capabilities')],
        chips: labels('Root-cause analysis', 'Inverter service', 'AMC support'),
        image: '/images/expertise/hero-3.webp',
        alt: 'Close-up of a power electronics circuit board',
        dotLabel: 'Slide 3: Service',
        highlightNode: 2,
      },
    ],
    note: {
      before: 'Call ',
      phoneLabel: EXPERTISE_PHONE_LABEL,
      phoneHref: EXPERTISE_PHONE_HREF,
      after: ' · Mon–Sat, 9:30–18:30 IST',
    },
    orbit: defaultExpertiseOrbit(),
    facts: [
      { value: '20', suffix: '+', label: 'Years of Experience' },
      { value: '250', suffix: '+', label: 'Skilled Employees' },
      { value: '5000', suffix: '+', label: 'Success Stories' },
      { value: '3000', suffix: '+', label: 'Happy Customers' },
    ],
    seo: {
      emitServiceJsonLd: true,
      serviceName: 'Industrial & Power Electronics Expertise',
      serviceType: 'Power electronics consulting, installation, repair and service',
      serviceDescription:
        'Rectifiers and converters, drives and motor control, power electronics consulting, and inverter installation and service for industry.',
      areaServed: 'IN',
    },
  };
}

export function defaultExpertiseStatItem(): ExpertiseStatItem {
  return { value: 100, suffix: '+', label: 'New statistic' };
}

export function defaultExpertiseStatsContent(): ExpertiseStatsContent {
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
    box: { bg: '#101F3F' },
  };
}

export function defaultExpertiseProblemItem(): ExpertiseProblemItem {
  return {
    question: 'Describe a common problem',
    causesLabel: 'Possible causes:',
    causes: 'List the likely causes.',
    noteLabel: 'Note down:',
    note: 'What the customer should record before calling.',
    linkLabel: 'Ask about this on WhatsApp',
    linkHref: '',
  };
}

function problem(question: string, causes: string, note: string): ExpertiseProblemItem {
  return {
    question,
    causesLabel: 'Possible causes:',
    causes,
    noteLabel: 'Note down:',
    note,
    linkLabel: 'Ask about this on WhatsApp',
    linkHref: '',
  };
}

export function defaultExpertiseProblemsContent(): ExpertiseProblemsContent {
  return {
    head: {
      align: 'left',
      title: { text: 'What problem are you facing?' },
      body: {
        text: 'Choose the closest one. These are common possibilities, not a diagnosis; an engineer needs to check the equipment.',
      },
    },
    whatsappNumber: EXPERTISE_WHATSAPP_NUMBER,
    whatsappPrefix: 'Hello, I need help. Problem: ',
    linksNewTab: true,
    maxWidth: '820px',
    items: [
      problem(
        'My drive (VFD) trips or shows a fault code',
        'Overload, overheating, voltage problems, an earth fault or unsuitable settings.',
        'Fault code, motor rating and when it trips (start, running or stop).'
      ),
      problem(
        'My motor runs hot, noisy or at unsteady speed',
        'Drive settings, overloading, poor cooling, supply imbalance or wear in the motor or load.',
        'Motor nameplate, running current and what has changed recently.'
      ),
      problem(
        'DC output is wrong or batteries are not charging',
        'A rectifier or charger fault, a blown fuse, incorrect settings or ageing batteries.',
        'Input and output readings from the display, battery age and alarms.'
      ),
      problem(
        'My inverter shuts down or output has dropped',
        'Grid voltage outside limits, overheating, DC side faults or a failing component.',
        'Make, model, error code and the time of day it happens.'
      ),
      problem(
        'Breakers trip or cables and panels heat up',
        'Overload, loose connections, earth faults or harmonics from electronic equipment.',
        'Which breaker trips, how often and which machines were running.'
      ),
      problem(
        'An old unit keeps failing',
        'Worn capacitors or fans, a harsh environment or a unit that no longer suits the duty.',
        'Age, repair history and how critical the unit is to production.'
      ),
    ],
    warning: {
      text: 'Smoke, burning smell, sparks or shock risk? Stop using the equipment, isolate power only if it is safe to do so, keep clear and call a qualified electrician. Do not open panels yourself.',
    },
    footer: {
      before: '',
      linkLabel: 'Read about our consultation',
      linkHref: '#consultation',
      middle: ' or call ',
      phoneLabel: EXPERTISE_PHONE_LABEL,
      phoneHref: EXPERTISE_PHONE_HREF,
      after: '.',
    },
  };
}

export function defaultExpertiseCapabilityCard(): ExpertiseCapabilityCard {
  return {
    icon: ICON_RECTIFIER,
    title: { text: 'New capability' },
    body: { text: 'Describe what our engineers do in this area.' },
    scope: labels('First scope item', 'Second scope item'),
  };
}

export function defaultExpertiseCapabilitiesContent(): ExpertiseCapabilitiesContent {
  return {
    columns: 4,
    showNumbers: true,
    scopeMarker: '✓',
    head: {
      align: 'left',
      eyebrow: { text: 'What we work on', tone: 'cyan' },
      title: { text: 'Four areas where our engineers go deep' },
      body: {
        text: 'This is the foundational layer behind every protection system we build, and it is also a service you can call on directly.',
      },
    },
    cards: [
      {
        icon: ICON_RECTIFIER,
        title: { text: 'Rectifiers & Converters' },
        body: {
          text: 'Precision-engineered AC-DC and DC-DC conversion systems built for demanding industrial duty cycles.',
        },
        scope: labels(
          'Selection and sizing for your duty cycle',
          'Installation, commissioning and load testing',
          'Repair, retrofit and upgrades'
        ),
      },
      {
        icon: ICON_DRIVE,
        title: { text: 'Drives & Motor Control' },
        body: {
          text: 'Variable frequency drives and motor control systems tuned for efficiency and reliability at scale.',
        },
        scope: labels(
          'Drive selection and parameter tuning',
          'Energy-saving retrofits on fans and pumps',
          'Fault diagnosis and repair'
        ),
      },
      {
        icon: ICON_CONSULT,
        title: { text: 'Power Electronics Consulting' },
        body: {
          text: 'Design reviews, failure analysis and specification support from engineers who build this equipment.',
        },
        scope: labels('Design and specification review', 'Root-cause failure analysis', 'Reliability and upgrade planning'),
      },
      {
        icon: ICON_WRENCH,
        title: { text: 'Inverter Installation & Service' },
        body: {
          text: 'On-site inverter installation, commissioning, repair and service support across major solar and industrial brands.',
        },
        scope: labels('Installation and commissioning', 'Fault finding and repair', 'Preventive service under an AMC'),
      },
    ],
    buttons: [
      { label: 'Discuss your requirement', href: '#contact', variant: 'primary' },
      { label: `Call ${EXPERTISE_PHONE_LABEL}`, href: EXPERTISE_PHONE_HREF, variant: 'line' },
    ],
  };
}

export function defaultExpertiseSystems(): ExpertiseSystemType[] {
  return [
    { label: 'UPS', href: '/products?category=ups-systems' },
    { label: 'Solar inverters', href: '/solar_solution' },
    { label: 'Battery storage', href: '/bess' },
    { label: 'EV chargers', href: '/products?category=ev-charging' },
    { label: 'Motors & drives', href: '' },
  ];
}

export function defaultExpertiseLevels(): ExpertiseLevel[] {
  return [
    {
      label: 'Not typical',
      symbol: '–',
      keyColor: '#8FA3C2',
      chipBg: 'transparent',
      chipBorder: '1px dashed #B5AFA0',
      chipColor: '#6B675B',
      meterColor: 'rgba(10,22,40,.12)',
    },
    {
      label: 'In some designs',
      symbol: '◐',
      keyColor: '#7FD6F5',
      chipBg: 'rgba(42,167,214,.12)',
      chipBorder: '1px solid rgba(42,167,214,.55)',
      chipColor: '#0B5F82',
      meterColor: '#2AA7D6',
    },
    {
      label: 'Typical',
      symbol: '●',
      keyColor: '#FF6B1A',
      chipBg: 'rgba(255,107,26,.11)',
      chipBorder: '1px solid rgba(255,107,26,.5)',
      chipColor: '#A13F06',
      meterColor: '#FF6B1A',
    },
  ];
}

export function defaultExpertiseStage(): ExpertiseStage {
  return {
    code: 'DC→DC',
    title: 'New conversion stage',
    sub: 'What it converts',
    levels: [0, 0, 0, 0, 0],
  };
}

export function defaultExpertiseFoundationContent(): ExpertiseFoundationContent {
  return {
    columns: 2,
    showMeter: true,
    showKey: true,
    usedInTemplate: 'Found in {n} of {total} system types',
    head: {
      align: 'left',
      eyebrow: { text: 'The layer under every system', tone: 'cyan' },
      title: { text: 'The same four building blocks run through everything we install' },
      body: {
        text: 'UPS, solar, battery storage, EV charging and motors all rely on a handful of conversion stages. Knowing them well is what lets one team design, install and repair the whole system.',
      },
    },
    systems: defaultExpertiseSystems(),
    levels: defaultExpertiseLevels(),
    stages: [
      { code: 'AC→DC', title: 'Rectifier', sub: 'AC to DC', levels: [2, 0, 2, 2, 2] },
      { code: 'DC→DC', title: 'DC-DC converter', sub: 'DC to a different DC voltage', levels: [1, 2, 1, 2, 0] },
      { code: 'DC→AC', title: 'Inverter', sub: 'DC to AC', levels: [2, 2, 2, 0, 2] },
      { code: 'AC→AC', title: 'Variable-frequency drive', sub: 'AC to AC, speed control', levels: [0, 0, 0, 0, 2] },
    ],
    fine: 'Typical architectures only. Designs vary by manufacturer and model. In motor drives, the rectifier and inverter stages sit inside the drive itself.',
    box: { tone: 'dark' },
  };
}

export function defaultExpertiseProcessStep(): ExpertiseProcessStep {
  return {
    title: { text: 'Step' },
    body: { text: 'Describe what happens during this step.' },
  };
}

export function defaultExpertiseProcessContent(): ExpertiseProcessContent {
  const step = (title: string, body: string): ExpertiseProcessStep => ({ title: { text: title }, body: { text: body } });
  return {
    columns: 6,
    head: {
      align: 'left',
      eyebrow: { text: 'How we approach a fault', tone: 'cyan' },
      title: { text: 'From a failed unit to a fix that lasts' },
      body: { text: 'We look for the root cause, so the same failure does not come back in a few months.' },
    },
    steps: [
      step('Record', 'We log the make, model, fault history and operating conditions.'),
      step('Inspect', 'Visual and thermal inspection for damaged, overheated or aged parts.'),
      step('Test', 'Bench tests first, then load tests where the equipment allows.'),
      step('Diagnose', 'We identify the root cause, not just the part that failed.'),
      step('Fix', 'Repair, retrofit or replace, with the options and trade-offs explained.'),
      step('Verify', 'Final testing under load, with a short report on what we found.'),
    ],
  };
}

export function defaultExpertiseConsultCard(): ExpertiseConsultCard {
  return {
    icon: ICON_SELECTION,
    title: { text: 'New expertise' },
    body: { text: 'Describe the advice or service our engineers provide.' },
    tags: labels('Tag one', 'Tag two'),
  };
}

export function defaultExpertiseConsultStep(): ExpertiseConsultStep {
  return { title: 'Step', body: 'Describe this step.' };
}

export function defaultExpertiseConsultationContent(): ExpertiseConsultationContent {
  const card = (icon: string, title: string, body: string, ...tags: string[]): ExpertiseConsultCard => ({
    icon,
    title: { text: title },
    body: { text: body },
    tags: labels(...tags),
  });
  return {
    columns: 3,
    showNumbers: true,
    head: {
      align: 'left',
      eyebrow: { text: 'Technical consultation', tone: 'cyan' },
      title: { text: 'Technical consultation and expertise' },
      body: {
        text: 'Straight advice from the engineers who build, install and repair this equipment, from first selection to a fix that lasts.',
      },
    },
    cards: [
      card(
        ICON_SELECTION,
        'Selection & sizing',
        'Rectifiers, converters, inverters and drives matched to the real duty cycle, not just the nameplate.',
        'Selection',
        'Specification review'
      ),
      card(
        ICON_INSTALL,
        'Installation & commissioning',
        'Installation, commissioning and handover for power electronics across UPS, solar, battery, EV charging and motor systems.',
        'Installation',
        'Commissioning'
      ),
      card(
        ICON_PULSE,
        'Drives & energy savings',
        'Parameter tuning and energy-saving retrofits for fans, pumps, compressors and conveyors. Real savings depend on the system.',
        'Drive tuning',
        'Energy retrofits'
      ),
      card(
        ICON_PENCIL,
        'Fault finding & repair',
        'Root-cause analysis and repair for rectifiers, converters and inverters across major solar and industrial brands, with AMC support.',
        'Root-cause analysis',
        'Inverter service'
      ),
      card(
        ICON_CHECKBOX,
        'Design review',
        'We check the specification against the duty cycle, then thermal design and derating, protection and earthing, harmonics and EMC, and component stress.',
        'Thermal & derating',
        'Harmonics & EMC'
      ),
      card(
        ICON_SWAP,
        'Repair, retrofit or replace',
        'Age, parts availability, repair against replacement cost and how critical the unit is. We lay out the options and trade-offs.',
        'Retrofit options',
        'Like-for-like upgrade'
      ),
    ],
    band: {
      title: 'Something specific? Ask an engineer.',
      body: 'Send the make, model and fault. We will tell you what we would do.',
      steps: [
        { title: 'Share the details', body: 'Make, model and a description of the fault or requirement.' },
        { title: 'Engineer review', body: 'One of our engineers looks at it against your duty cycle and site.' },
        { title: 'Clear options', body: 'Repair, retrofit or replace, with the trade-offs laid out.' },
      ],
      buttons: [
        consultBtn('Talk to an electronics expert'),
        { label: `Call ${EXPERTISE_PHONE_LABEL}`, href: EXPERTISE_PHONE_HREF, variant: 'ghost' },
      ],
      note: 'Mon–Sat, 9:30–18:30 IST',
    },
  };
}

export function defaultExpertiseCtaContent(): ExpertiseCtaContent {
  return {
    title: { text: 'Have a drive, rectifier or inverter that needs an expert?' },
    body: {
      text: 'Tell us the make, model and what is going wrong. Our engineers will advise on the fastest route to a reliable fix.',
    },
    buttons: [
      consultBtn('Talk to an electronics expert'),
      { label: `Call ${EXPERTISE_PHONE_LABEL}`, href: EXPERTISE_PHONE_HREF, variant: 'ghost' },
    ],
    showGrid: true,
    pairsHeading: 'Pairs well with',
    pairs: [
      { label: 'UPS and power continuity', tag: 'Protect', href: '/power_solution' },
      { label: 'Solar EPC and O&M', tag: 'Generate', href: '/solar_solution' },
      { label: 'Engineering design services', tag: 'Engineering', href: '/engineering' },
    ],
    stickyCta: true,
    stickyCallLabel: 'Call now',
    stickyCallHref: EXPERTISE_PHONE_HREF,
    stickyQuoteLabel: 'Get a quote',
    stickyQuoteHref: EXPERTISE_CONSULT_HREF,
  };
}

export function defaultExpertiseSectionContent(type: string): Record<string, unknown> | null {
  switch (type) {
    case 'expertise_hero':
      return defaultExpertiseHeroContent() as Record<string, unknown>;
    case 'expertise_stats':
      return defaultExpertiseStatsContent() as Record<string, unknown>;
    case 'expertise_problems':
      return defaultExpertiseProblemsContent() as Record<string, unknown>;
    case 'expertise_capabilities':
      return defaultExpertiseCapabilitiesContent() as Record<string, unknown>;
    case 'expertise_foundation':
      return defaultExpertiseFoundationContent() as Record<string, unknown>;
    case 'expertise_process':
      return defaultExpertiseProcessContent() as Record<string, unknown>;
    case 'expertise_consultation':
      return defaultExpertiseConsultationContent() as Record<string, unknown>;
    case 'expertise_cta':
      return defaultExpertiseCtaContent() as Record<string, unknown>;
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

export function withExpertiseDefaults<T extends object>(type: ExpertiseSectionType, raw: unknown): T {
  const rec = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const base = defaultExpertiseSectionContent(type) || {};
  return mergeRecord(base, rec) as T;
}

/* ------------------------------------------------------------------ */
/* Page seed for /expertise                                            */
/* ------------------------------------------------------------------ */

export const EXPERTISE_SLUG = 'expertise';

export const EXPERTISE_PAGE_META = {
  title: 'Industrial & Power Electronics Expertise',
  meta_title: 'Industrial & Power Electronics Expertise | Rectifiers, Drives & Inverters | Zigma Technologies',
  meta_description:
    'Zigma Technologies engineers select, install, consult on and service rectifiers, DC-DC converters, variable frequency drives and inverters for industry across India: root-cause repair, retrofits, design reviews and AMC support.',
};

export const EXPERTISE_SEED_SECTIONS = [
  {
    type: 'expertise_hero' as const,
    section_key: 'top',
    title: 'Hero — Industrial & Power Electronics',
    content_json: defaultExpertiseHeroContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_stats' as const,
    section_key: 'stats',
    title: 'Stats bar',
    content_json: defaultExpertiseStatsContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_problems' as const,
    section_key: 'problems',
    title: 'What Problem Are You Facing?',
    content_json: defaultExpertiseProblemsContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_capabilities' as const,
    section_key: 'capabilities',
    title: 'What We Work On — Four Capability Areas',
    content_json: defaultExpertiseCapabilitiesContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_foundation' as const,
    section_key: 'foundation',
    title: 'Building Blocks — Conversion Stages',
    content_json: defaultExpertiseFoundationContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_process' as const,
    section_key: 'process',
    title: 'How We Approach a Fault — Process',
    content_json: defaultExpertiseProcessContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_consultation' as const,
    section_key: 'consultation',
    title: 'Technical Consultation & Expertise',
    content_json: defaultExpertiseConsultationContent() as Record<string, unknown>,
  },
  {
    type: 'expertise_cta' as const,
    section_key: 'contact',
    title: 'CTA — Talk to an Electronics Expert',
    content_json: defaultExpertiseCtaContent() as Record<string, unknown>,
  },
];
