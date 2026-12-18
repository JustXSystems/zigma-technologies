import type { CtaButton, ElementStyle, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { LegacyBgMedia, LegacyCardStyle } from '@/lib/legacy-sections';

/**
 * Battery Energy Storage Systems (`/bess`) configurable section family.
 * Every element of every section matches `BESS_Page.html` and can be edited in
 * Admin → Pages → BESS. Mirrors the `power-sections.ts` patterns.
 */

export const BESS_SECTION_TYPES = [
  'bess_hero',
  'bess_stats',
  'bess_field',
  'bess_solutions',
  'bess_applications',
  'bess_architecture',
  'bess_sizing',
  'bess_why',
  'bess_process',
  'bess_faq',
  'bess_cta',
] as const;

export type BessSectionType = (typeof BESS_SECTION_TYPES)[number];

export function isBessSectionType(type: string): type is BessSectionType {
  return (BESS_SECTION_TYPES as readonly string[]).includes(type);
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type BessEyebrowTone = 'orange' | 'green' | 'blue' | 'cyan';

export type BessEyebrow = TextEl & { tone?: BessEyebrowTone };

export type BessHead = {
  eyebrow?: BessEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  strap?: TextEl;
  body?: TextEl;
  align?: 'center' | 'left';
};

export type BessBox = SectionBox & {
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

export type BessSurfaceStyle = LegacyCardStyle & {
  bgGradient?: string;
  bgImage?: string;
  bgVideo?: string;
  overlay?: string;
  textColor?: string;
  backdropBlur?: string;
};

export type BessCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: 'primary' | 'ghost' | 'line';
  style?: ElementStyle;
};

/** Per-element style overrides keyed by element name. */
export type BessStyles<K extends string> = Partial<Record<K, ElementStyle>>;

/** Relative consult link (opens the consult modal with the BESS subject). */
export const BESS_CONSULT_HREF = '/?consult=1&consult_subject=BESS%20Solution';

/* ------------------------------------------------------------------ */
/* Icon presets                                                        */
/* ------------------------------------------------------------------ */

export type BessIconPreset = { label: string; svg: string };

const ICON_BATTERY = '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4M14 10v4"/>';
const ICON_SOLAR_BATTERY =
  '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/><rect x="12" y="14" width="10" height="6" rx="1.5"/><path d="M22.5 16.5v1"/>';
const ICON_PEAK_CHART = '<path d="M3 4v16h18"/><path d="M6 8l4 3 3-2 5 6"/><path d="M15 15h3v-3"/>';
const ICON_CHIP =
  '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>';
const ICON_SHIELD_CHECK = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>';
const ICON_SUN =
  '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
const ICON_GENERATOR = '<path d="M4 20V8l5 3V8l5 3V4h6v16z"/><path d="M8 20v-3M12 20v-3M16 20v-3"/>';
const ICON_BOLT = '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>';
const ICON_WAVE = '<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-4"/>';

export const BESS_ICON_PRESETS: BessIconPreset[] = [
  { label: 'Battery', svg: ICON_BATTERY },
  { label: 'Solar + battery', svg: ICON_SOLAR_BATTERY },
  { label: 'Peak shaving / trend chart', svg: ICON_PEAK_CHART },
  { label: 'Controller / chip (BMS, EMS)', svg: ICON_CHIP },
  { label: 'Shield check / backup', svg: ICON_SHIELD_CHECK },
  { label: 'Sun / solar', svg: ICON_SUN },
  { label: 'Generator / factory', svg: ICON_GENERATOR },
  { label: 'Lightning bolt / EV', svg: ICON_BOLT },
  { label: 'Wave / power quality', svg: ICON_WAVE },
  {
    label: 'Grid / transmission',
    svg: '<path d="M12 2l-5 20M12 2l5 20M8.5 8h7M7.5 14h9M5 22h14"/>',
  },
  {
    label: 'Thermometer / thermal',
    svg: '<path d="M14 14.8V5a2 2 0 00-4 0v9.8a4 4 0 104 0z"/><path d="M12 9v7"/>',
  },
  {
    label: 'Monitor / SCADA',
    svg: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 3 2 4-4"/>',
  },
];

/* ------------------------------------------------------------------ */
/* Demo / sizing constants (from the BESS page script)                 */
/* ------------------------------------------------------------------ */

/** Illustrative 24-hour site load profile (kW per hour). */
export const BESS_DEMO_LOAD: number[] = [
  380, 360, 350, 350, 360, 400, 520, 700, 860, 930, 980, 1000, 900, 940, 990, 960, 880, 760, 700, 640, 560, 480,
  420, 390,
];

/** Peak-shaving demo battery: 500 kW / 1,000 kWh, 95% one-way efficiency, 10% reserve. */
export const BESS_DEMO_DEFAULTS = {
  /** Battery power (kW) — `P` */
  powerKw: 500,
  /** Battery energy (kWh) — `E` */
  energyKwh: 1000,
  /** One-way efficiency — `EFF` */
  efficiency: 0.95,
  /** Reserve as a fraction of energy — `RES = 0.1 * E` */
  reserveFraction: 0.1,
  capMin: 600,
  capMax: 1000,
  capStep: 10,
  capDefault: 850,
  /** Initial SoC as a fraction of energy */
  initialSoc: 0.5,
} as const;

/** Sizing estimator constants. */
export const BESS_SIZING_DEFAULTS = {
  /** Usable depth of discharge — `DOD` */
  dod: 0.9,
  /** Inverter efficiency — `INVERTER_EFF` */
  inverterEff: 0.96,
  /** Ageing allowance — `AGEING` */
  ageing: 1.1,
  /** PCS oversize factor — `PCS_OVERSIZE` */
  pcsOversize: 1.05,
  /** Round results to the nearest N (min N) */
  roundTo: 5,
  loadKw: 250,
  durationHr: 2,
  loadMin: 1,
  loadStep: 5,
  durationMin: 0.25,
  durationStep: 0.25,
} as const;

/* ------------------------------------------------------------------ */
/* 1. bess_hero                                                        */
/* ------------------------------------------------------------------ */

export type BessHeroSlide = {
  image?: string;
  video?: string;
  alt?: string;
  /** Short caption shown in the slide bar (HTML `data-title`) */
  caption?: string;
  hidden?: boolean;
};

export type BessHeroNote = {
  before?: string;
  phoneLabel?: string;
  phoneHref?: string;
  after?: string;
  hidden?: boolean;
};

export type BessHeroFact = {
  value: string;
  label: string;
  hidden?: boolean;
};

export type BessDemoLegendItem = {
  label: string;
  color?: string;
  kind?: 'line-dashed' | 'line' | 'block';
};

export type BessDemoKpi = {
  label: string;
  /** Sub-label shown under the value; the first two KPIs also compute their own text */
  sub?: string;
  hidden?: boolean;
};

export type BessDemoConfig = {
  hidden?: boolean;
  title?: string;
  withoutLabel?: string;
  withLabel?: string;
  /** Initial toggle state */
  defaultOn?: boolean;
  chartAriaLabel?: string;
  groupAriaLabel?: string;
  /** Axis / chart labels */
  hourAxisLabel?: string;
  kwAxisLabel?: string;
  capLineLabel?: string;
  peakLabel?: string;
  batteryChargeLabel?: string;
  legend?: BessDemoLegendItem[];
  capLabel?: string;
  /** 24 hourly site-load values in kW */
  load?: number[];
  powerKw?: number;
  energyKwh?: number;
  efficiency?: number;
  reserveFraction?: number;
  initialSoc?: number;
  capMin?: number;
  capMax?: number;
  capStep?: number;
  capDefault?: number;
  kpis?: BessDemoKpi[];
  kpiPeakLabel?: string;
  kpiCutLabel?: string;
  kpiUsedLabel?: string;
  kpiUsedSub?: string;
  kpiNoBatteryText?: string;
  /** `{peak}` is replaced with the unshaved peak in kW */
  statusOffText?: string;
  /** `{hour}` is the hour the battery runs out (HH) */
  statusWarnText?: string;
  /** `{cap}` is the demand cap in kW */
  statusOkText?: string;
  footnote?: string;
  surface?: BessSurfaceStyle;
};

export type BessHeroStyleKey =
  | 'tag'
  | 'title'
  | 'lead'
  | 'sub'
  | 'primaryBtn'
  | 'secondaryBtn'
  | 'note'
  | 'demoTitle'
  | 'demoToggle'
  | 'demoLegend'
  | 'demoKpiLabel'
  | 'demoKpiValue'
  | 'demoStatus'
  | 'demoFootnote'
  | 'slideCaption'
  | 'factValue'
  | 'factLabel';

export type BessHeroContent = {
  eyebrow?: BessEyebrow;
  /** HTML allowed — `<em>Battery Energy Storage</em> Systems (BESS)` */
  title?: TextEl;
  lead?: TextEl;
  sub?: TextEl;
  primaryCta?: BessCta;
  secondaryCta?: BessCta;
  note?: BessHeroNote;
  slides?: BessHeroSlide[];
  slidesAriaLabel?: string;
  autoplayMs?: number;
  showDots?: boolean;
  showPlayPause?: boolean;
  demo?: BessDemoConfig;
  /**
   * Legacy embedded facts strip (kept for backward compat). Public layout defaults to
   * the standalone `bess_stats` section instead — leave `showFacts` off.
   */
  facts?: BessHeroFact[];
  showFacts?: boolean;
  /** Viewport height mode; default `full-1` (hero + next section). */
  heroHeight?: HeroHeight;
  styles?: BessStyles<BessHeroStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 2. bess_stats                                                       */
/* ------------------------------------------------------------------ */

export type BessStatItem = {
  /** Numeric target the counter animates to */
  value?: number;
  /** Shown after the number, e.g. `+` or `×7` */
  suffix?: string;
  prefix?: string;
  label?: string;
  hidden?: boolean;
};

export type BessStatsStyleKey = 'value' | 'suffix' | 'label';

export type BessStatsContent = {
  items?: BessStatItem[];
  /** Count up from 0 when scrolled into view */
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  itemStyle?: BessSurfaceStyle;
  dividerColor?: string;
  styles?: BessStyles<BessStatsStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 3. bess_field                                                       */
/* ------------------------------------------------------------------ */

export type BessFieldItem = {
  image?: string;
  video?: string;
  alt?: string;
  caption?: string;
  subCaption?: string;
  hidden?: boolean;
};

export type BessFieldStyleKey = 'caption' | 'subCaption';

export type BessFieldContent = {
  head?: BessHead;
  items?: BessFieldItem[];
  gap?: string;
  imageRadius?: string;
  imageStyle?: BessSurfaceStyle;
  styles?: BessStyles<BessFieldStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 3. bess_solutions                                                   */
/* ------------------------------------------------------------------ */

export type BessSolutionCard = {
  icon?: string;
  iconImage?: string;
  accentColor?: string;
  title?: TextEl;
  body?: TextEl;
  /** "Good for:" lead-in label */
  fitLabel?: string;
  fit?: string;
  hidden?: boolean;
};

export type BessSolutionsStyleKey = 'title' | 'body' | 'fitLabel' | 'fit';

export type BessSolutionsContent = {
  head?: BessHead;
  cards?: BessSolutionCard[];
  columns?: number;
  gap?: string;
  cardStyle?: BessSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  styles?: BessStyles<BessSolutionsStyleKey>;
  cta?: BessCta;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 4. bess_applications                                                */
/* ------------------------------------------------------------------ */

export type BessApplicationItem = {
  icon?: string;
  iconImage?: string;
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type BessApplicationsStyleKey = 'title' | 'body' | 'ctaBtn';

export type BessApplicationsContent = {
  head?: BessHead;
  cta?: BessCta;
  sideImage?: string;
  sideVideo?: string;
  sideImageAlt?: string;
  sideImageHidden?: boolean;
  sideImageRadius?: string;
  items?: BessApplicationItem[];
  itemStyle?: BessSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  styles?: BessStyles<BessApplicationsStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 5. bess_architecture (diagram + components + chemistry table)       */
/* ------------------------------------------------------------------ */

export type BessArchKey = 'batt' | 'pcs' | 'sw' | 'ems' | 'scada';

export const BESS_ARCH_KEYS: readonly BessArchKey[] = ['batt', 'pcs', 'sw', 'ems', 'scada'];

export type BessArchComponent = {
  key: BessArchKey;
  /** Card title in the selector list */
  title?: string;
  /** Card description in the selector list */
  body?: string;
  /** Diagram node primary label */
  diagramTitle?: string;
  /** Diagram node secondary lines (1–2) */
  diagramLines?: string[];
  hidden?: boolean;
};

export type BessArchSiteNode = {
  title?: string;
  lines?: string[];
};

export type BessChemColumn = {
  label: string;
  /** Highlighted "best" column (LFP by default) */
  best?: boolean;
};

export type BessChemRow = {
  label: string;
  /** One value per chemistry column, in column order */
  values: string[];
  hidden?: boolean;
};

export type BessChemistry = {
  hidden?: boolean;
  title?: string;
  body?: string;
  tableAriaLabel?: string;
  /** Header label for the first (row-label) column; empty by default */
  cornerLabel?: string;
  columns?: BessChemColumn[];
  rows?: BessChemRow[];
  note?: string;
  bestColor?: string;
  bestBg?: string;
  tableStyle?: BessSurfaceStyle;
};

export type BessArchitectureStyleKey =
  | 'compTitle'
  | 'compBody'
  | 'diagramLabel'
  | 'chemTitle'
  | 'chemBody'
  | 'chemHeader'
  | 'chemRowLabel'
  | 'chemCell'
  | 'chemNote';

export type BessArchitectureContent = {
  head?: BessHead;
  diagramAriaLabel?: string;
  /** Label on the DC link between battery racks and PCS */
  dcLabel?: string;
  /** Label on the AC link between PCS and switchgear */
  acLabel?: string;
  components?: BessArchComponent[];
  site?: BessArchSiteNode;
  /** Key highlighted on load */
  defaultKey?: BessArchKey;
  powerColor?: string;
  controlColor?: string;
  compStyle?: BessSurfaceStyle;
  diagramStyle?: BessSurfaceStyle;
  chemistry?: BessChemistry;
  styles?: BessStyles<BessArchitectureStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 6. bess_sizing                                                      */
/* ------------------------------------------------------------------ */

export type BessSizingFieldConfig = {
  label?: string;
  hint?: string;
  defaultValue?: number;
  min?: number;
  step?: number;
};

export type BessSizingParams = {
  /** Usable depth of discharge (0–1) */
  dod?: number;
  /** Inverter efficiency (0–1) */
  inverterEff?: number;
  /** Ageing allowance multiplier (e.g. 1.1 = +10%) */
  ageing?: number;
  /** PCS oversize multiplier */
  pcsOversize?: number;
  /** Round outputs to the nearest N; minimum result is N */
  roundTo?: number;
};

export type BessSizingOutputs = {
  batteryLabel?: string;
  pcsLabel?: string;
  usableLabel?: string;
  cRateLabel?: string;
};

export type BessSizingStyleKey =
  | 'fieldLabel'
  | 'fieldHint'
  | 'error'
  | 'outLabel'
  | 'outValue'
  | 'assumptions'
  | 'ctaBtn';

export type BessSizingContent = {
  head?: BessHead;
  loadField?: BessSizingFieldConfig;
  durationField?: BessSizingFieldConfig;
  params?: BessSizingParams;
  errorText?: string;
  outputs?: BessSizingOutputs;
  assumptions?: string;
  cta?: BessCta;
  panelStyle?: BessSurfaceStyle;
  styles?: BessStyles<BessSizingStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 7. bess_why                                                         */
/* ------------------------------------------------------------------ */

export type BessWhyItem = {
  num?: string;
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type BessWhyStyleKey = 'num' | 'title' | 'body';

export type BessWhyContent = {
  head?: BessHead;
  items?: BessWhyItem[];
  columns?: number;
  gap?: string;
  cardStyle?: BessSurfaceStyle;
  styles?: BessStyles<BessWhyStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 8. bess_process                                                     */
/* ------------------------------------------------------------------ */

export type BessProcessStep = {
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type BessProcessStyleKey = 'stepNum' | 'title' | 'body';

export type BessProcessContent = {
  head?: BessHead;
  steps?: BessProcessStep[];
  columns?: number;
  gap?: string;
  cardStyle?: BessSurfaceStyle;
  styles?: BessStyles<BessProcessStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 9. bess_faq                                                         */
/* ------------------------------------------------------------------ */

export type BessFaqItem = {
  question?: string;
  answer?: string;
  /** Open by default (first item in the HTML) */
  open?: boolean;
  hidden?: boolean;
};

export type BessFaqStyleKey = 'question' | 'answer';

export type BessFaqContent = {
  head?: BessHead;
  items?: BessFaqItem[];
  /** Emit FAQPage JSON-LD from these items */
  emitJsonLd?: boolean;
  itemStyle?: BessSurfaceStyle;
  styles?: BessStyles<BessFaqStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* 10. bess_cta                                                        */
/* ------------------------------------------------------------------ */

export type BessPairLink = {
  label?: string;
  tag?: string;
  href?: string;
  hidden?: boolean;
};

export type BessCtaStyleKey = 'title' | 'body' | 'pairsHeading' | 'pairLink' | 'pairTag';

export type BessCtaContent = {
  eyebrow?: BessEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  buttons?: CtaButton[];
  bgImage?: string;
  pairsHeading?: string;
  pairs?: BessPairLink[];
  pairsHidden?: boolean;
  pairsStyle?: BessSurfaceStyle;
  /** Mobile sticky call / quote bar (default on when call+quote buttons exist) */
  stickyCta?: boolean;
  stickyCallLabel?: string;
  stickyQuoteLabel?: string;
  styles?: BessStyles<BessCtaStyleKey>;
  box?: BessBox;
};

/* ------------------------------------------------------------------ */
/* Default builders                                                    */
/* ------------------------------------------------------------------ */

export function defaultBessHeroSlide(): BessHeroSlide {
  return {
    image: '/images/bess/hero-1.jpg',
    alt: 'Containerised battery storage at an industrial site',
    caption: 'Containerised BESS',
  };
}

export function defaultBessFieldItem(): BessFieldItem {
  return {
    image: '/images/bess/field-1.jpg',
    alt: 'BESS installation',
    caption: 'BESS installation',
    subCaption: 'Industrial site',
  };
}

export function defaultBessSolutionCard(): BessSolutionCard {
  return {
    icon: ICON_BATTERY,
    title: { text: 'New BESS Capability' },
    body: { text: 'Describe what this storage solution delivers.' },
    fitLabel: 'Good for:',
    fit: 'the sites this solution suits.',
  };
}

export function defaultBessApplicationItem(): BessApplicationItem {
  return {
    icon: ICON_PEAK_CHART,
    title: { text: 'New application' },
    body: { text: 'Explain the job the battery does for the site.' },
  };
}

export function defaultBessArchComponent(key: BessArchKey = 'batt'): BessArchComponent {
  switch (key) {
    case 'pcs':
      return {
        key: 'pcs',
        title: 'Power conversion system',
        body: 'A bi-directional inverter turns battery DC into AC for your site, and AC back into DC when charging.',
        diagramTitle: 'Power conversion',
        diagramLines: ['bi-directional inverter', 'DC ⇄ AC'],
      };
    case 'sw':
      return {
        key: 'sw',
        title: 'Switchgear and protection',
        body: 'Breakers, transformer and relays connect the system to your network safely and isolate any fault.',
        diagramTitle: 'Switchgear',
        diagramLines: ['transformer and', 'protection relays'],
      };
    case 'ems':
      return {
        key: 'ems',
        title: 'Energy Management System',
        body: 'The control brain. It runs peak shaving, solar shifting and backup priority automatically.',
        diagramTitle: 'Energy Management System',
        diagramLines: ['decides when to charge and discharge'],
      };
    case 'scada':
      return {
        key: 'scada',
        title: 'SCADA and monitoring',
        body: 'Live state of charge, alarms and performance reports, available to your team from anywhere.',
        diagramTitle: 'SCADA',
        diagramLines: ['remote monitoring'],
      };
    case 'batt':
    default:
      return {
        key: 'batt',
        title: 'Battery racks and BMS',
        body: 'Cells sit in racks. The Battery Management System watches every cell for voltage, temperature and balance.',
        diagramTitle: 'Battery racks',
        diagramLines: ['cells + BMS', 'thermal and fire safety'],
      };
  }
}

export function defaultBessChemistry(): BessChemistry {
  return {
    title: 'Choosing the battery chemistry',
    body: 'The right chemistry depends on how often the battery cycles, the space you have and your safety requirements. For daily-cycling commercial and industrial storage, lithium iron phosphate is the usual starting point.',
    tableAriaLabel: 'Battery chemistry comparison',
    cornerLabel: '',
    columns: [
      { label: 'Lithium iron phosphate (LFP)', best: true },
      { label: 'Nickel manganese cobalt (NMC)' },
      { label: 'Lead-acid (VRLA)' },
    ],
    rows: [
      { label: 'Cycle life to 80% capacity', values: ['3,000–6,000+', '1,000–3,000', '300–1,200'] },
      { label: 'Thermal stability', values: ['High', 'Moderate', 'Moderate'] },
      { label: 'Energy density', values: ['Medium', 'High', 'Low'] },
      {
        label: 'Usually chosen for',
        values: [
          'Daily cycling, peak shaving, solar shifting',
          'Tight spaces, mobile and EV applications',
          'Short backup, low cycling',
        ],
      },
    ],
    note: 'Typical ranges for stationary use. Actual figures vary by manufacturer, depth of discharge and operating temperature.',
  };
}

export function defaultBessWhyItem(): BessWhyItem {
  return {
    num: '07',
    title: { text: 'New reason' },
    body: { text: 'Explain why customers choose Zigma for this.' },
  };
}

export function defaultBessProcessStep(): BessProcessStep {
  return {
    title: { text: 'Step' },
    body: { text: 'Describe what happens during this step.' },
  };
}

export function defaultBessFaqItem(): BessFaqItem {
  return {
    question: 'New question?',
    answer: 'Write the answer here.',
  };
}

export function defaultBessDemoConfig(): BessDemoConfig {
  return {
    title: 'One day at a factory, with and without storage',
    withoutLabel: 'Without battery',
    withLabel: 'With battery',
    defaultOn: true,
    groupAriaLabel: 'Show chart with or without battery',
    chartAriaLabel:
      'Chart of electricity demand over 24 hours. With the battery on, the demand peak is cut down to the cap you choose.',
    hourAxisLabel: 'Hour of day',
    kwAxisLabel: 'kW',
    capLineLabel: 'Demand cap',
    peakLabel: 'Peak',
    batteryChargeLabel: 'Battery charge',
    legend: [
      { label: 'Site load', color: '#9FB3D1', kind: 'line-dashed' },
      { label: 'Demand from grid', color: '#34D58E', kind: 'line' },
      { label: 'Battery discharging', color: 'rgba(255,138,61,.5)', kind: 'block' },
      { label: 'Battery charging', color: 'rgba(76,201,240,.4)', kind: 'block' },
    ],
    capLabel: 'Demand cap',
    load: [...BESS_DEMO_LOAD],
    powerKw: BESS_DEMO_DEFAULTS.powerKw,
    energyKwh: BESS_DEMO_DEFAULTS.energyKwh,
    efficiency: BESS_DEMO_DEFAULTS.efficiency,
    reserveFraction: BESS_DEMO_DEFAULTS.reserveFraction,
    initialSoc: BESS_DEMO_DEFAULTS.initialSoc,
    capMin: BESS_DEMO_DEFAULTS.capMin,
    capMax: BESS_DEMO_DEFAULTS.capMax,
    capStep: BESS_DEMO_DEFAULTS.capStep,
    capDefault: BESS_DEMO_DEFAULTS.capDefault,
    kpiPeakLabel: 'Peak demand',
    kpiCutLabel: 'Peak reduced by',
    kpiUsedLabel: 'Battery energy used',
    kpiUsedSub: 'in one day',
    kpiNoBatteryText: 'no battery',
    statusOffText:
      'Without storage, the grid has to supply the full {peak} kW peak, and your maximum demand is set by it.',
    statusWarnText:
      'Cap too low: from {hour}:00 the battery runs out of energy and the peak comes back. Raise the cap or add battery capacity.',
    statusOkText: 'The battery holds demand at {cap} kW all day. It recharges when the site is below the cap.',
    footnote:
      'Illustrative load profile. Battery: 500 kW / 1,000 kWh, 10% reserve, 90% round-trip efficiency.',
  };
}

export function defaultBessHeroContent(): BessHeroContent {
  return {
    autoplayMs: 6500,
    showDots: true,
    showPlayPause: true,
    showFacts: false,
    heroHeight: 'full-1',
    slidesAriaLabel: 'BESS project photos',
    eyebrow: { text: 'Energy storage for industry', tone: 'green' },
    title: { text: '<em>Battery Energy Storage</em> Systems (BESS)' },
    lead: { text: 'Cut peak demand, keep operations running and use more of your own solar.' },
    sub: {
      text: 'We design, supply, install, integrate and maintain advanced BESS for commercial, industrial and utility-scale sites. One team is responsible from the first load study to the last service visit.',
    },
    primaryCta: { label: 'Get a BESS proposal', href: BESS_CONSULT_HREF, variant: 'primary' },
    secondaryCta: { label: 'Estimate battery size', href: '#sizing', variant: 'ghost' },
    note: {
      before: 'Call ',
      phoneLabel: '+91 95901 37666',
      phoneHref: 'tel:+919590137666',
      after: ' · Mon–Sat, 9:30–18:30 IST',
    },
    slides: [
      {
        image: '/images/bess/hero-1.jpg',
        alt: 'Containerised battery storage at an industrial site',
        caption: 'Containerised BESS',
      },
      {
        image: '/images/bess/hero-2.jpg',
        alt: 'Solar plant with battery storage at sunset',
        caption: 'Hybrid solar + BESS',
      },
      {
        image: '/images/bess/hero-3.jpg',
        alt: 'Engineers commissioning a battery system',
        caption: 'Commissioning and monitoring',
      },
    ],
    demo: defaultBessDemoConfig(),
    facts: [
      { value: '20+', label: 'Years of power engineering, since 2006' },
      { value: '1500+', label: 'Projects delivered across India' },
      { value: '100+', label: 'Certified engineers' },
      { value: '24×7', label: 'Service and support' },
    ],
  };
}

export function defaultBessStatItem(): BessStatItem {
  return { value: 100, suffix: '+', label: 'New statistic' };
}

export function defaultBessStatsContent(): BessStatsContent {
  return {
    animateCount: true,
    durationMs: 1600,
    columns: 4,
    items: [
      { value: 20, suffix: '+', label: 'Years of power engineering, since 2006' },
      { value: 1500, suffix: '+', label: 'Projects delivered across India' },
      { value: 100, suffix: '+', label: 'Certified engineers' },
      { value: 24, suffix: '×7', label: 'Service and support' },
    ],
    box: { bg: '#050E22' },
  };
}

export function defaultBessFieldContent(): BessFieldContent {
  return {
    head: {
      align: 'center',
      eyebrow: { text: 'In the field', tone: 'green' },
      title: { text: 'Storage that looks as solid as it <em>performs</em>' },
      body: { text: 'Real Zigma installations, from containerised systems to control rooms.' },
    },
    items: [
      {
        image: '/images/bess/field-1.jpg',
        alt: 'Containerised BESS installation',
        caption: 'Containerised BESS',
        subCaption: 'Industrial site, Karnataka',
      },
      {
        image: '/images/bess/field-2.jpg',
        alt: 'BESS control room with SCADA screens',
        caption: 'Control room',
        subCaption: 'EMS and SCADA monitoring',
      },
      {
        image: '/images/bess/field-3.jpg',
        alt: 'Battery racks inside an enclosure',
        caption: 'Battery racks',
        subCaption: 'Cells, BMS and thermal safety',
      },
    ],
  };
}

export function defaultBessSolutionsContent(): BessSolutionsContent {
  return {
    columns: 4,
    head: {
      align: 'center',
      eyebrow: { text: 'What we deliver', tone: 'green' },
      title: { text: 'Intelligent storage, <em>built around your load</em>' },
      body: {
        text: 'Whether you need to flatten a demand peak, ride through an outage or soak up midday solar, the battery is sized and controlled for that job.',
      },
    },
    cards: [
      {
        icon: ICON_BATTERY,
        title: { text: 'Commercial & Industrial BESS' },
        body: {
          text: 'Turnkey battery storage sized for facility loads, backup requirements and utility-scale deployments.',
        },
        fitLabel: 'Good for:',
        fit: 'factories, hospitals, campuses and warehouses.',
      },
      {
        icon: ICON_SOLAR_BATTERY,
        title: { text: 'Hybrid Solar + BESS' },
        body: {
          text: 'Combined solar generation and storage for maximum renewable utilization and greater grid independence.',
        },
        fitLabel: 'Good for:',
        fit: 'sites with rooftop or ground-mount solar and loads that run after sunset.',
      },
      {
        icon: ICON_PEAK_CHART,
        title: { text: 'Peak Shaving & Load Management' },
        body: { text: 'Reduce peak demand charges and shift loads intelligently to cut your energy costs.' },
        fitLabel: 'Good for:',
        fit: 'sites whose tariff includes a maximum-demand charge.',
      },
      {
        icon: ICON_CHIP,
        title: { text: 'BMS, EMS & SCADA Integration' },
        body: {
          text: 'Battery Management Systems, Energy Management Systems and remote SCADA monitoring are built in from day one.',
        },
        fitLabel: 'Good for:',
        fit: 'remote sites and teams that manage several locations.',
      },
    ],
  };
}

export function defaultBessApplicationsContent(): BessApplicationsContent {
  return {
    head: {
      align: 'left',
      eyebrow: { text: 'Where storage pays back', tone: 'green' },
      title: { text: 'Six jobs a battery can do <em>for your site</em>' },
      body: {
        text: 'Most projects are built around one main job, with the others as a bonus. We start by finding which one matters most for you.',
      },
    },
    cta: { label: 'Size a battery for your load', href: '#sizing', variant: 'line' },
    sideImage: '/images/bess/applications.jpg',
    sideImageAlt: 'Factory with rooftop solar and battery storage',
    items: [
      {
        icon: ICON_PEAK_CHART,
        title: { text: 'Peak shaving' },
        body: {
          text: 'The battery discharges when demand spikes, so the grid sees a flatter load and your maximum demand falls.',
        },
      },
      {
        icon: ICON_SHIELD_CHECK,
        title: { text: 'Backup and power continuity' },
        body: {
          text: 'When the grid drops, the battery takes over in milliseconds, so critical loads keep running without a break.',
        },
      },
      {
        icon: ICON_SUN,
        title: { text: 'Solar time-shifting' },
        body: {
          text: 'Store surplus midday solar and use it in the evening, instead of exporting it or switching to grid power.',
        },
      },
      {
        icon: ICON_GENERATOR,
        title: { text: 'Less diesel generator running' },
        body: {
          text: 'Let the battery cover short outages and load steps, so the generator starts less often and runs closer to its best load.',
        },
      },
      {
        icon: ICON_BOLT,
        title: { text: 'EV charging support' },
        body: {
          text: 'Fast chargers create sharp peaks. A battery buffers them so you do not need a bigger grid connection.',
        },
      },
      {
        icon: ICON_WAVE,
        title: { text: 'Power quality and smoother output' },
        body: { text: 'Fast-reacting storage evens out voltage dips and sudden swings in solar output.' },
      },
    ],
  };
}

export function defaultBessArchitectureContent(): BessArchitectureContent {
  return {
    defaultKey: 'batt',
    dcLabel: 'DC',
    acLabel: 'AC',
    powerColor: '#FF6B1A',
    controlColor: '#4CC9F0',
    diagramAriaLabel:
      'Block diagram: battery racks with BMS connect by DC to the power conversion system, then by AC through switchgear and protection to the grid, solar and loads. The energy management system controls them and reports to SCADA.',
    head: {
      align: 'center',
      eyebrow: { text: 'Inside a BESS', tone: 'cyan' },
      title: { text: 'Five parts, <em>one controlled system</em>' },
      body: {
        text: 'Select a part to see where it sits and what it does. The orange line shows power flow, the dashed cyan lines show control.',
      },
    },
    components: [
      defaultBessArchComponent('batt'),
      defaultBessArchComponent('pcs'),
      defaultBessArchComponent('sw'),
      defaultBessArchComponent('ems'),
      defaultBessArchComponent('scada'),
    ],
    site: { title: 'Your site', lines: ['grid · solar · loads'] },
    chemistry: defaultBessChemistry(),
    box: { tone: 'dark' },
  };
}

export function defaultBessSizingContent(): BessSizingContent {
  return {
    head: {
      align: 'left',
      eyebrow: { text: 'Quick sizing', tone: 'green' },
      title: { text: 'How big a battery <em>do you need?</em>' },
      body: {
        text: 'Enter the load you want to cover and for how long. You will get a first estimate of battery size and inverter rating. A final design needs your actual load data.',
      },
    },
    loadField: {
      label: 'Load to cover (kW)',
      hint: 'Backup load, or the peak you want to shave',
      defaultValue: BESS_SIZING_DEFAULTS.loadKw,
      min: BESS_SIZING_DEFAULTS.loadMin,
      step: BESS_SIZING_DEFAULTS.loadStep,
    },
    durationField: {
      label: 'Duration (hours)',
      hint: 'How long the battery must carry it',
      defaultValue: BESS_SIZING_DEFAULTS.durationHr,
      min: BESS_SIZING_DEFAULTS.durationMin,
      step: BESS_SIZING_DEFAULTS.durationStep,
    },
    params: {
      dod: BESS_SIZING_DEFAULTS.dod,
      inverterEff: BESS_SIZING_DEFAULTS.inverterEff,
      ageing: BESS_SIZING_DEFAULTS.ageing,
      pcsOversize: BESS_SIZING_DEFAULTS.pcsOversize,
      roundTo: BESS_SIZING_DEFAULTS.roundTo,
    },
    errorText: 'Enter a load and a duration greater than zero.',
    outputs: {
      batteryLabel: 'Battery to install (nameplate)',
      pcsLabel: 'Inverter (PCS) rating',
      usableLabel: 'Energy you can use',
      cRateLabel: 'Discharge rate',
    },
    assumptions:
      'Assumes 90% usable depth of discharge, 96% inverter efficiency and 10% extra for ageing. This is an estimate, not a quotation.',
    cta: { label: 'Ask for exact sizing', href: BESS_CONSULT_HREF, variant: 'primary' },
  };
}

export function defaultBessWhyContent(): BessWhyContent {
  return {
    columns: 3,
    head: {
      align: 'center',
      eyebrow: { text: 'Why Zigma', tone: 'green' },
      title: { text: 'One partner. <em>One responsibility.</em>' },
      body: {
        text: 'Power infrastructure is more reliable when every system works as one. Zigma brings solar, UPS, battery storage, engineering and 24×7 service under one roof.',
      },
    },
    items: [
      {
        num: '01',
        title: { text: '20-Year Engineering Bench' },
        body: { text: 'Teams who’ve solved this exact failure before, not first-time installers.' },
      },
      {
        num: '02',
        title: { text: 'One Partner Accountability' },
        body: { text: 'Design, supply, install, and maintain: one contract, one escalation path.' },
      },
      {
        num: '03',
        title: { text: 'OEM-Aligned Delivery' },
        body: { text: 'Authorized partnerships and certified processes for critical infrastructure.' },
      },
      {
        num: '04',
        title: { text: '24×7 Response Culture' },
        body: { text: 'Mission-critical support when downtime is not an option.' },
      },
      {
        num: '05',
        title: { text: 'Built for Scale' },
        body: { text: 'From a single rooftop system to multi-MW industrial EPC, without changing partners.' },
      },
      {
        num: '06',
        title: { text: 'Lifecycle Thinking' },
        body: { text: 'CapEx decisions tied to OpEx reality: AMC, monitoring, and upgrade paths included.' },
      },
    ],
  };
}

export function defaultBessProcessContent(): BessProcessContent {
  return {
    columns: 3,
    head: {
      align: 'center',
      eyebrow: { text: 'How Zigma delivers', tone: 'green' },
      title: { text: 'From load study to <em>lifetime support</em>' },
      body: {
        text: 'One contract and one escalation path across design, supply, installation and maintenance.',
      },
    },
    steps: [
      {
        title: { text: 'Study' },
        body: { text: 'Site survey, load profile and tariff review to decide what the battery should do.' },
      },
      {
        title: { text: 'Design' },
        body: {
          text: 'Sizing, single-line diagram, layout and safety design, checked before anything is ordered.',
        },
      },
      {
        title: { text: 'Supply' },
        body: { text: 'Batteries, inverter, EMS and enclosures sourced and quality-checked.' },
      },
      {
        title: { text: 'Install' },
        body: { text: 'Installation and commissioning by our engineers, with grid approvals handled.' },
      },
      {
        title: { text: 'Monitor' },
        body: { text: 'EMS and SCADA go live with alarms and regular performance reports.' },
      },
      {
        title: { text: 'Maintain' },
        body: { text: 'AMC visits, health checks and upgrade paths as your load changes.' },
      },
    ],
  };
}

export function defaultBessFaqContent(): BessFaqContent {
  return {
    emitJsonLd: true,
    head: {
      align: 'center',
      eyebrow: { text: 'Questions', tone: 'green' },
      title: { text: 'BESS questions <em>we hear most</em>' },
    },
    items: [
      {
        question: 'What is a Battery Energy Storage System?',
        answer:
          'A BESS is a set of batteries with an inverter and control software. It charges when power is cheap or plentiful, such as surplus solar or low-demand hours, and discharges when you need it: during a demand peak, an outage or the evening.',
        open: true,
      },
      {
        question: 'How does a BESS reduce my electricity bill?',
        answer:
          'If your tariff includes a maximum-demand charge, the battery supplies the short spikes so the grid never sees them, and that lowers the demand you are billed for. It can also store solar for evening use and reduce diesel generator running. The saving depends on your tariff and load profile, which is why we study both first.',
      },
      {
        question: 'Which battery chemistry do you recommend?',
        answer:
          'For daily cycling in commercial and industrial sites, lithium iron phosphate (LFP) is the usual choice because of its long cycle life and good thermal stability. The final choice depends on your duty cycle, available space, safety requirements and budget.',
      },
      {
        question: 'How do I know what size I need?',
        answer:
          'Size comes from what the battery must do. For backup it is the load times the hours of autonomy. For peak shaving it depends on the shape of your demand curve, and interval data from your meter or DISCOM is very useful. Use the estimator above for a first figure; we confirm it with your real data.',
      },
      {
        question: 'Can a battery be added to an existing solar plant?',
        answer:
          'Often yes. A battery can usually be added alongside an existing solar plant, but it depends on your inverter type, the grid connection rules and your existing protection design. Our engineers check this during the site survey.',
      },
      {
        question: 'How long does a BESS last, and what maintenance does it need?',
        answer:
          'Life depends on how often it cycles, how deeply it discharges and the operating temperature. Warranties vary by manufacturer. Maintenance is mostly monitoring, periodic inspection, thermal checks and software updates, which we cover under an AMC with remote monitoring.',
      },
      {
        question: 'How is a BESS made safe?',
        answer:
          'A well-engineered system layers its protection: cell-level monitoring by the BMS, thermal management, fire detection and suppression suited to the enclosure, and properly coordinated electrical protection. Suppliers typically test to standards such as IEC 62619 and UL 9540A, and we design the installation around the applicable requirements.',
      },
    ],
  };
}

export function defaultBessCtaContent(): BessCtaContent {
  return {
    title: { text: 'Ready to cut peak demand and <em>protect your uptime?</em>' },
    body: {
      text: 'Share your site details and electricity bill. Our engineers will study your load and come back with a battery storage proposal.',
    },
    buttons: [
      { label: 'Get a BESS proposal', href: BESS_CONSULT_HREF, variant: 'primary' },
      { label: 'Call +91 95901 37666', href: 'tel:+919590137666', variant: 'ghost' },
    ],
    bgImage: '/images/bess/cta-bg.jpg',
    pairsHeading: 'Pairs well with',
    pairs: [
      { label: 'Solar EPC and O&M', tag: 'Generate', href: '/solar_solution' },
      { label: 'UPS and power continuity', tag: 'Protect', href: '/power_solution' },
      { label: 'EV charging infrastructure', tag: 'Charge', href: '/products?category=ev-charging' },
    ],
  };
}

export function defaultBessSectionContent(type: string): Record<string, unknown> | null {
  switch (type) {
    case 'bess_hero':
      return defaultBessHeroContent() as Record<string, unknown>;
    case 'bess_stats':
      return defaultBessStatsContent() as Record<string, unknown>;
    case 'bess_field':
      return defaultBessFieldContent() as Record<string, unknown>;
    case 'bess_solutions':
      return defaultBessSolutionsContent() as Record<string, unknown>;
    case 'bess_applications':
      return defaultBessApplicationsContent() as Record<string, unknown>;
    case 'bess_architecture':
      return defaultBessArchitectureContent() as Record<string, unknown>;
    case 'bess_sizing':
      return defaultBessSizingContent() as Record<string, unknown>;
    case 'bess_why':
      return defaultBessWhyContent() as Record<string, unknown>;
    case 'bess_process':
      return defaultBessProcessContent() as Record<string, unknown>;
    case 'bess_faq':
      return defaultBessFaqContent() as Record<string, unknown>;
    case 'bess_cta':
      return defaultBessCtaContent() as Record<string, unknown>;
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

export function withBessDefaults<T extends object>(type: BessSectionType, raw: unknown): T {
  const rec = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const base = defaultBessSectionContent(type) || {};
  return mergeRecord(base, rec) as T;
}

/* ------------------------------------------------------------------ */
/* Page seed for /bess                                                 */
/* ------------------------------------------------------------------ */

export const BESS_SLUG = 'bess';

export const BESS_PAGE_META = {
  title: 'Battery Energy Storage Systems (BESS)',
  meta_title: 'Battery Energy Storage Systems (BESS) | Commercial & Industrial | Zigma Technologies',
  meta_description:
    'Zigma Technologies designs, supplies, installs, integrates and maintains Battery Energy Storage Systems (BESS) for commercial, industrial and utility-scale sites across India: peak shaving, hybrid solar + BESS, backup power, BMS, EMS and SCADA.',
};

export const BESS_SEED_SECTIONS = [
  {
    type: 'bess_hero' as const,
    section_key: 'top',
    title: 'Hero — Battery Energy Storage Systems',
    content_json: defaultBessHeroContent() as Record<string, unknown>,
  },
  {
    type: 'bess_stats' as const,
    section_key: 'stats',
    title: 'Stats bar',
    content_json: defaultBessStatsContent() as Record<string, unknown>,
  },
  {
    type: 'bess_field' as const,
    section_key: 'field',
    title: 'In the Field — Gallery',
    content_json: defaultBessFieldContent() as Record<string, unknown>,
  },
  {
    type: 'bess_solutions' as const,
    section_key: 'solutions',
    title: 'What We Deliver — BESS Solutions',
    content_json: defaultBessSolutionsContent() as Record<string, unknown>,
  },
  {
    type: 'bess_applications' as const,
    section_key: 'applications',
    title: 'Applications — Where Storage Pays Back',
    content_json: defaultBessApplicationsContent() as Record<string, unknown>,
  },
  {
    type: 'bess_architecture' as const,
    section_key: 'inside',
    title: 'Inside a BESS — Architecture & Chemistry',
    content_json: defaultBessArchitectureContent() as Record<string, unknown>,
  },
  {
    type: 'bess_sizing' as const,
    section_key: 'sizing',
    title: 'Quick Sizing Estimator',
    content_json: defaultBessSizingContent() as Record<string, unknown>,
  },
  {
    type: 'bess_why' as const,
    section_key: 'why',
    title: 'Why Zigma',
    content_json: defaultBessWhyContent() as Record<string, unknown>,
  },
  {
    type: 'bess_process' as const,
    section_key: 'process',
    title: 'How Zigma Delivers — Process',
    content_json: defaultBessProcessContent() as Record<string, unknown>,
  },
  {
    type: 'bess_faq' as const,
    section_key: 'faq',
    title: 'FAQ — BESS Questions',
    content_json: defaultBessFaqContent() as Record<string, unknown>,
  },
  {
    type: 'bess_cta' as const,
    section_key: 'contact',
    title: 'CTA — Get a BESS Proposal',
    content_json: defaultBessCtaContent() as Record<string, unknown>,
  },
];
