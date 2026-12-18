import type { CtaButton, ElementStyle, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { LegacyBgMedia, LegacyCardStyle } from '@/lib/legacy-sections';
import type { PowerGuideArtKey, PowerHeroSlideArtKey } from '@/lib/power-illustrations';

/**
 * Power Continuity Solutions (`/power_solution`) configurable section family.
 * Every element of every section matches `Power Continuity Solutions.html` and can
 * be edited in Admin → Pages → Power Solution.
 */

export const POWER_SECTION_TYPES = [
  'power_hero',
  'power_stats',
  'power_lanes',
  'power_e2e',
  'power_guide',
  'power_amc_table',
  'power_solutions',
  'power_expertise',
  'power_industries',
  'power_cta',
] as const;

export type PowerSectionType = (typeof POWER_SECTION_TYPES)[number];

export function isPowerSectionType(type: string): type is PowerSectionType {
  return (POWER_SECTION_TYPES as readonly string[]).includes(type);
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type PowerEyebrowTone = 'orange' | 'green' | 'blue' | 'cyan';

export type PowerEyebrow = TextEl & { tone?: PowerEyebrowTone };

export type PowerHead = {
  eyebrow?: PowerEyebrow;
  title?: TextEl;
  strap?: TextEl;
  body?: TextEl;
  align?: 'center' | 'left';
};

export type PowerBox = SectionBox & {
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

export type PowerSurfaceStyle = LegacyCardStyle & {
  bgGradient?: string;
  bgImage?: string;
  bgVideo?: string;
  overlay?: string;
  textColor?: string;
  backdropBlur?: string;
};

export type PowerCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: 'primary' | 'ghost';
  style?: ElementStyle;
};

export type PowerOrb = {
  color?: string;
  size?: string;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  opacity?: number;
  hidden?: boolean;
};

export type PowerIconPreset = { label: string; svg: string };

export const POWER_ALL_ICON_PRESETS: PowerIconPreset[] = [
  {
    label: 'UPS unit',
    svg: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><rect x="8.5" y="5" width="7" height="4" rx="1"/><path d="M9 13h6M9 16h6"/>',
  },
  {
    label: 'AMC calendar',
    svg: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M9 15l2 2 4-4"/>',
  },
  {
    label: 'Calendar',
    svg: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  },
  {
    label: 'Lightning bolt',
    svg: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  },
  {
    label: 'Search / Assess',
    svg: '<circle cx="10" cy="10" r="6"/><path d="M14.8 14.8L20 20"/>',
  },
  {
    label: 'Layers / Architecture',
    svg: '<path d="M12 2l9 4.5-9 4.5-9-4.5L12 2z"/><path d="M3 6.5v11L12 22l9-4.5v-11"/>',
  },
  {
    label: 'Supply / Briefcase',
    svg: '<rect x="3" y="9" width="18" height="10" rx="1.5"/><path d="M8 9V7a2 2 0 012-2h4a2 2 0 012 2v2"/>',
  },
  {
    label: 'Wrench / Install',
    svg: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.4 2.4-2.6-.6-.6-2.6 2.6-2.2z"/>',
  },
  {
    label: 'Clipboard check',
    svg: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M8.5 13l2 2 4.5-4.5"/>',
  },
  {
    label: 'Clipboard list',
    svg: '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5"/>',
  },
  {
    label: 'Headset / Support',
    svg: '<path d="M4 13a8 8 0 0116 0"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/>',
  },
  {
    label: 'Hospital cross',
    svg: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M12 9v8M8 13h8"/>',
  },
  {
    label: 'Office / Retail',
    svg: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18"/>',
  },
  {
    label: 'Factory / Industrial',
    svg: '<path d="M3 20V10l5 3.5V10l5 3.5V10l6-3.5V20z"/><path d="M3 20h18"/>',
  },
  {
    label: 'Shield check',
    svg: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
  },
  {
    label: 'Monitor / Dashboard',
    svg: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 3 2 4-4"/>',
  },
  {
    label: 'Thermometer / Inspect',
    svg: '<path d="M14 14.8V5a2 2 0 00-4 0v9.8a4 4 0 104 0z"/><path d="M12 9v7"/>',
  },
  {
    label: 'Bar chart / Report',
    svg: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  },
  {
    label: 'Document / Audit',
    svg: '<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  },
  {
    label: 'Battery',
    svg: '<rect x="2.5" y="8" width="17" height="9" rx="1.8"/><path d="M22 11v3M6 11v3M10 11v3"/>',
  },
];

/* ------------------------------------------------------------------ */
/* 1. power_hero                                                       */
/* ------------------------------------------------------------------ */

export type PowerHeroSlide = {
  pill?: string;
  titleBefore?: string;
  titleAccent?: string;
  titleAfter?: string;
  chips?: string[];
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  sizingLabel?: string;
  sizingAction?: 'modal' | 'link';
  sizingHref?: string;
  textLinkLabel?: string;
  textLinkHref?: string;
  artKey?: PowerHeroSlideArtKey;
  image?: string;
  video?: string;
  artFit?: 'cover' | 'contain';
  customSvg?: string;
  /** Optional per-slide full-bleed background image / video / overlay */
  bgImage?: string;
  bgVideo?: string;
  bgOverlay?: string;
  hidden?: boolean;
};

export type PowerHeroReading = {
  label?: string;
  okValue?: string;
  failValue?: string;
  isStatic?: boolean;
};

export type PowerHeroPanel = {
  hidden?: boolean;
  ariaLabel?: string;
  badgeText?: string;
  liveText?: string;
  statusOkText?: string;
  statusFailText?: string;
  customSvg?: string;
  customImage?: string;
  customVideo?: string;
  accentColor?: string;
  readings?: PowerHeroReading[];
};

export type PowerHeroStat = {
  value: number;
  suffix?: string;
  label: string;
  hidden?: boolean;
};

export type PowerHeroStyles = {
  pill?: ElementStyle;
  title?: ElementStyle;
  titleAccent?: ElementStyle;
  chip?: ElementStyle;
  description?: ElementStyle;
  primaryBtn?: ElementStyle;
  sizingBtn?: ElementStyle;
  textLink?: ElementStyle;
  statValue?: ElementStyle;
  statLabel?: ElementStyle;
  panelTitle?: ElementStyle;
  panelLive?: ElementStyle;
  readingLabel?: ElementStyle;
  readingValue?: ElementStyle;
};

export type PowerHeroContent = {
  slides?: PowerHeroSlide[];
  autoplayMs?: number;
  showDots?: boolean;
  panel?: PowerHeroPanel;
  panelStyle?: PowerSurfaceStyle;
  /**
   * Legacy embedded stats strip (kept for backward compat). Public layout defaults to
   * the standalone `power_stats` section instead — leave `showStats` off.
   */
  stats?: PowerHeroStat[];
  showStats?: boolean;
  /** Viewport height mode; default `full-1` (hero + next section). */
  heroHeight?: HeroHeight;
  styles?: PowerHeroStyles;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 2. power_stats                                                      */
/* ------------------------------------------------------------------ */

export type PowerStatItem = {
  value?: number;
  suffix?: string;
  prefix?: string;
  label?: string;
  hidden?: boolean;
};

export type PowerStatsStyles = {
  value?: ElementStyle;
  suffix?: ElementStyle;
  label?: ElementStyle;
};

export type PowerStatsContent = {
  items?: PowerStatItem[];
  /** Count up from 0 when scrolled into view */
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  styles?: PowerStatsStyles;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 3. power_lanes                                                      */
/* ------------------------------------------------------------------ */

export type PowerLaneCard = {
  num?: string;
  icon?: string;
  iconImage?: string;
  accentColor?: string;
  bgImage?: string;
  bgGradient?: string;
  textColor?: string;
  title?: string;
  subtitle?: string;
  bullets?: string[];
  linkLabel?: string;
  linkHref?: string;
  hidden?: boolean;
};

export type PowerLanesStyles = {
  num?: ElementStyle;
  title?: ElementStyle;
  subtitle?: ElementStyle;
  bullet?: ElementStyle;
  link?: ElementStyle;
  note?: ElementStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
};

export type PowerLanesContent = {
  head?: PowerHead;
  lanes?: PowerLaneCard[];
  columns?: number;
  gap?: string;
  cardStyle?: PowerSurfaceStyle;
  noteStrong?: string;
  noteBody?: string;
  noteHidden?: boolean;
  noteStyle?: PowerSurfaceStyle;
  styles?: PowerLanesStyles;
  cta?: PowerCta;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 3. power_e2e (chevrons | dial | stepper)                            */
/* ------------------------------------------------------------------ */

export type PowerE2eVariant = 'chevrons' | 'dial' | 'stepper';

export type PowerE2eStatPill = {
  value?: string;
  label?: string;
};

export type PowerE2eStep = {
  title?: string;
  tabLabel?: string;
  description?: string;
  icon?: string;
  color?: string;
  chips?: string[];
  getLabel?: string;
  getText?: string;
  hidden?: boolean;
};

export type PowerE2eStyles = {
  statValue?: ElementStyle;
  statLabel?: ElementStyle;
  stepNum?: ElementStyle;
  stepTitle?: ElementStyle;
  stepDesc?: ElementStyle;
  chip?: ElementStyle;
  getText?: ElementStyle;
  promiseHeading?: ElementStyle;
  promiseItem?: ElementStyle;
};

export type PowerE2eContent = {
  variant?: PowerE2eVariant;
  anchorAlias?: string;
  accentColor?: string;
  head?: PowerHead;
  stats?: PowerE2eStatPill[];
  showStats?: boolean;
  showTrack?: boolean;
  steps?: PowerE2eStep[];
  autoplayMs?: number;
  dialAriaLabel?: string;
  promiseHeading?: string;
  promisePoints?: string[];
  promiseHidden?: boolean;
  cardStyle?: PowerSurfaceStyle;
  promiseStyle?: PowerSurfaceStyle;
  styles?: PowerE2eStyles;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 4. power_guide (Selection Guide + UPS Sizing Tool modal)            */
/* ------------------------------------------------------------------ */

export type PowerGuideSpec = {
  label?: string;
  value?: string;
};

export type PowerGuideItem = {
  num?: string;
  icon?: string;
  tabTitle?: string;
  tabSubtitle?: string;
  artKey?: PowerGuideArtKey;
  image?: string;
  video?: string;
  artFit?: 'cover' | 'contain';
  customSvg?: string;
  badge?: string;
  kicker?: string;
  title?: string;
  description?: string;
  specs?: PowerGuideSpec[];
  tags?: string[];
  ctaLabel?: string;
  ctaHref?: string;
  hidden?: boolean;
};

export type PowerSizingModalConfig = {
  badge?: string;
  title?: string;
  subtitle?: string;
  loadLabel?: string;
  loadUnit?: string;
  defaultLoad?: number;
  pfLabel?: string;
  pfUnit?: string;
  pfOptions?: Array<{ value: string; label: string }>;
  defaultPf?: string;
  timeLabel?: string;
  timeUnit?: string;
  defaultTime?: number;
  calcLabel?: string;
  errorText?: string;
  kpiRatingLabel?: string;
  kpiLoadKvaLabel?: string;
  kpiBatteryLabel?: string;
  kpiTimeLabel?: string;
  summaryText?: string;
  ctaLabel?: string;
  ctaHref?: string;
  assumptions?: string;
  headroomFactor?: number;
  inverterEfficiency?: number;
  usableBatteryFactor?: number;
};

export type PowerSizingBanner = {
  hidden?: boolean;
  anchorId?: string;
  badge?: string;
  title?: string;
  description?: string;
  points?: string[];
  icon?: string;
  buttonLabel?: string;
  orb?: PowerOrb;
  modal?: PowerSizingModalConfig;
};

export type PowerGuideStyles = {
  tabTitle?: ElementStyle;
  tabSubtitle?: ElementStyle;
  badge?: ElementStyle;
  kicker?: ElementStyle;
  title?: ElementStyle;
  description?: ElementStyle;
  specLabel?: ElementStyle;
  specValue?: ElementStyle;
  tag?: ElementStyle;
  itemCta?: ElementStyle;
  bannerTitle?: ElementStyle;
  bannerDesc?: ElementStyle;
  bannerPoint?: ElementStyle;
  bannerBtn?: ElementStyle;
};

export type PowerGuideContent = {
  head?: PowerHead;
  items?: PowerGuideItem[];
  autoplayMs?: number;
  stageStyle?: PowerSurfaceStyle;
  bannerStyle?: PowerSurfaceStyle;
  modalStyle?: PowerSurfaceStyle;
  styles?: PowerGuideStyles;
  sizer?: PowerSizingBanner;
  cta?: PowerCta;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 5. power_amc_table                                                  */
/* ------------------------------------------------------------------ */

export type PowerAmcRow = {
  feature?: string;
  values?: string[]; // 'yes' | 'no' | 'optional' | custom label
  hidden?: boolean;
};

export type PowerAmcTableStyles = {
  headerBg?: string;
  headerText?: ElementStyle;
  featureText?: ElementStyle;
  cellText?: ElementStyle;
  yesColor?: string;
  optColor?: string;
  noColor?: string;
  rowHoverBg?: string;
  rowBorder?: string;
};

export type PowerAmcTableContent = {
  head?: PowerHead;
  columns?: string[];
  rows?: PowerAmcRow[];
  tableStyle?: PowerSurfaceStyle;
  styles?: PowerAmcTableStyles;
  cta?: PowerCta;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 6. power_solutions                                                  */
/* ------------------------------------------------------------------ */

export type PowerSolutionCard = {
  num?: string;
  icon?: string;
  iconImage?: string;
  accentColor?: string;
  bgImage?: string;
  bgGradient?: string;
  title?: string;
  bullets?: string[];
  hidden?: boolean;
};

export type PowerSolutionsStyles = {
  num?: ElementStyle;
  title?: ElementStyle;
  bullet?: ElementStyle;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
};

export type PowerSolutionsContent = {
  head?: PowerHead;
  cards?: PowerSolutionCard[];
  columns?: number;
  gap?: string;
  cardStyle?: PowerSurfaceStyle;
  styles?: PowerSolutionsStyles;
  cta?: PowerCta;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 7. power_expertise                                                  */
/* ------------------------------------------------------------------ */

export type PowerExpertiseCard = {
  num?: string;
  title?: string;
  description?: string;
  hidden?: boolean;
};

export type PowerExpertiseStyles = {
  cardNum?: ElementStyle;
  cardTitle?: ElementStyle;
  cardDesc?: ElementStyle;
  chip?: ElementStyle;
  chipHoverColor?: string;
  caption?: ElementStyle;
};

export type PowerExpertiseContent = {
  eyebrow?: PowerEyebrow;
  title?: TextEl;
  description?: TextEl;
  photo?: string;
  photoVideo?: string;
  photoAlt?: string;
  photoCaption?: string;
  photoHidden?: boolean;
  photoFit?: 'cover' | 'contain';
  photoPosition?: string;
  photoRadius?: string;
  photoOverlay?: string;
  photoFilter?: string;
  photoBorder?: string;
  photoShadow?: string;
  bgImage?: string;
  cards?: PowerExpertiseCard[];
  columns?: number;
  gap?: string;
  cardStyle?: PowerSurfaceStyle;
  techChips?: string[];
  styles?: PowerExpertiseStyles;
  cta?: PowerCta;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 8. power_industries                                                 */
/* ------------------------------------------------------------------ */

export type PowerIndustriesStyles = {
  pill?: ElementStyle;
  pillShadow?: string;
};

export type PowerIndustriesContent = {
  head?: PowerHead;
  items?: string[];
  durationSec?: number;
  direction?: 'left' | 'right';
  pauseOnHover?: boolean;
  gap?: string;
  maskFade?: boolean;
  styles?: PowerIndustriesStyles;
  cta?: PowerCta;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* 9. power_cta                                                        */
/* ------------------------------------------------------------------ */

export type PowerCtaContent = {
  eyebrow?: PowerEyebrow;
  title?: TextEl;
  body?: TextEl;
  buttons?: CtaButton[];
  align?: 'left' | 'center' | 'right';
  maxWidth?: string;
  glassCard?: PowerSurfaceStyle;
  orb?: PowerOrb;
  box?: PowerBox;
};

/* ------------------------------------------------------------------ */
/* Default builders                                                    */
/* ------------------------------------------------------------------ */

export function defaultPowerHeroSlide(): PowerHeroSlide {
  return {
    pill: 'PROTECT · UPS POWER SOLUTIONS',
    titleBefore: 'Power That Never ',
    titleAccent: 'Pauses',
    titleAfter: '',
    chips: ['Supply', 'Install', 'Maintain', 'Protect'],
    description:
      'End-to-end power continuity solutions designed to keep your business running without interruption.',
    primaryLabel: 'Get a UPS Quotation →',
    primaryHref: '#contact',
    sizingLabel: 'Free UPS Sizing Tool',
    sizingAction: 'modal',
    sizingHref: '#sizing',
    textLinkLabel: 'Explore Our Solutions →',
    textLinkHref: '#ups',
    artKey: 'ups_room',
  };
}

export function defaultPowerLaneCard(): PowerLaneCard {
  return {
    num: '04',
    icon: POWER_ALL_ICON_PRESETS[0].svg,
    accentColor: '#FF6B1A',
    title: 'New Power Capability',
    subtitle: 'Short one-line description of this capability.',
    bullets: ['Key deliverable one', 'Key deliverable two', 'Key deliverable three'],
    linkLabel: 'Explore →',
    linkHref: '#contact',
  };
}

export function defaultPowerE2eStep(): PowerE2eStep {
  return {
    title: 'Stage',
    tabLabel: 'Stage',
    description: 'Describe what happens during this stage.',
    icon: POWER_ALL_ICON_PRESETS[4].svg,
    color: '#FF6B1A',
    chips: ['Deliverable 1', 'Deliverable 2'],
    getLabel: 'You get:',
    getText: 'Clear written outcome',
  };
}

export function defaultPowerGuideItem(): PowerGuideItem {
  return {
    num: '06',
    icon: POWER_ALL_ICON_PRESETS[0].svg,
    tabTitle: 'Custom application',
    tabSubtitle: 'Short application summary',
    artKey: 'online_double_conversion',
    badge: 'RECOMMENDED',
    kicker: 'FOR CUSTOM SITES',
    title: 'Online UPS solution',
    description: 'Tailored to your critical load and runtime requirements.',
    specs: [
      { label: 'TOPOLOGY', value: 'Online double-conversion' },
      { label: 'REDUNDANCY', value: 'N+1' },
      { label: 'BATTERY', value: 'Custom autonomy' },
      { label: 'TYPICAL LOAD', value: 'Critical 3-phase' },
    ],
    tags: ['Online', 'Reliable'],
    ctaLabel: 'Get Quotation',
    ctaHref: '#contact',
  };
}

export function defaultPowerAmcRow(): PowerAmcRow {
  return {
    feature: 'New AMC service item',
    values: ['yes', 'yes', 'yes'],
  };
}

export function defaultPowerSolutionCard(): PowerSolutionCard {
  return {
    num: '04',
    icon: POWER_ALL_ICON_PRESETS[19].svg,
    accentColor: '#FF6B1A',
    title: 'Power Solution',
    bullets: ['Included capability 1', 'Included capability 2'],
  };
}

export function defaultPowerExpertiseCard(): PowerExpertiseCard {
  return {
    num: '10',
    title: 'Engineering strength',
    description: 'Explain why critical sites trust Zigma for this capability.',
  };
}

export function defaultPowerStatItem(): PowerStatItem {
  return { value: 100, suffix: '+', label: 'New statistic' };
}

export function defaultPowerStatsContent(): PowerStatsContent {
  return {
    animateCount: true,
    durationMs: 1400,
    columns: 4,
    items: [
      { value: 20, suffix: '+', label: 'Years of power engineering' },
      { value: 1500, suffix: '+', label: 'Projects delivered' },
      { value: 150, suffix: '+', label: 'Certified engineers & experts' },
      { value: 24, suffix: '×7', label: 'Emergency support' },
    ],
    box: { bg: '#050E22' },
  };
}

export function defaultPowerHeroContent(): PowerHeroContent {
  return {
    autoplayMs: 6500,
    showDots: true,
    showStats: false,
    heroHeight: 'full-1',
    slides: [
      {
        pill: 'PROTECT · UPS POWER SOLUTIONS',
        titleBefore: 'Power That Never ',
        titleAccent: 'Pauses',
        chips: ['Supply', 'Install', 'Maintain', 'Protect'],
        description:
          'End-to-end power continuity solutions designed to keep your business running without interruption — from UPS supply and installation to preventive maintenance, breakdown support, battery management and AMC.',
        primaryLabel: 'Get a UPS Quotation →',
        primaryHref: '#contact',
        sizingLabel: 'Free UPS Sizing Tool',
        sizingAction: 'modal',
        textLinkLabel: 'Explore Our Solutions →',
        textLinkHref: '#ups',
        artKey: 'ups_room',
      },
      {
        pill: 'UPS SALES & SOLUTIONS',
        titleBefore: 'The Right UPS, ',
        titleAccent: 'Sized Right',
        chips: ['Assess', 'Select', 'Install', 'Commission'],
        description:
          'Online UPS from 1 kVA to 1200 kVA+, plus modular, industrial and parallel / redundant configurations — matched to your critical load after a site assessment and load analysis.',
        primaryLabel: 'Get a UPS Quotation →',
        primaryHref: '#contact',
        sizingLabel: 'Free UPS Sizing Tool',
        sizingAction: 'modal',
        textLinkLabel: 'See the Selection Guide →',
        textLinkHref: '#guide',
        artKey: 'data_centre',
      },
      {
        pill: 'UPS AMC & POWER SOLUTIONS',
        titleBefore: 'Uptime You Can ',
        titleAccent: 'Count On',
        chips: ['Monitor', 'Test', 'Fix', 'Improve'],
        description:
          'Preventive maintenance, UPS health checks and diagnostics, remote monitoring support and 24×7 priority breakdown response keep your backup power ready when it matters most.',
        primaryLabel: 'Get a UPS Quotation →',
        primaryHref: '#contact',
        sizingLabel: 'Free UPS Sizing Tool',
        sizingAction: 'modal',
        textLinkLabel: 'Explore UPS AMC →',
        textLinkHref: '#amc',
        artKey: 'city_grid',
      },
      {
        pill: 'HEALTHCARE & CRITICAL CARE',
        titleBefore: 'Care That Never ',
        titleAccent: 'Loses Power',
        chips: ['Design', 'Redundancy', 'Protect', 'Respond'],
        description:
          'ICUs, operation theatres and diagnostic labs cannot wait for power to return — we design redundant UPS and battery systems that keep care running through every outage.',
        primaryLabel: 'Get a UPS Quotation →',
        primaryHref: '#contact',
        sizingLabel: 'Free UPS Sizing Tool',
        sizingAction: 'modal',
        textLinkLabel: 'See the Selection Guide →',
        textLinkHref: '#guide',
        artKey: 'hospital_care',
      },
      {
        pill: 'INDUSTRIAL & PROCESS PLANTS',
        titleBefore: 'Keep Production ',
        titleAccent: 'Running',
        chips: ['Engineer', 'Protect', 'Maintain', 'Support'],
        description:
          'Industrial UPS solutions, battery banks and power-quality protection keep lines, controls and data alive through voltage dips and outages.',
        primaryLabel: 'Get a UPS Quotation →',
        primaryHref: '#contact',
        sizingLabel: 'Free UPS Sizing Tool',
        sizingAction: 'modal',
        textLinkLabel: 'Explore Power Solutions →',
        textLinkHref: '#power',
        artKey: 'industrial_plant',
      },
    ],
    panel: {
      ariaLabel: 'Illustration: a UPS keeping a critical load running during a mains failure',
      badgeText: 'UPS-01 · ONLINE',
      liveText: 'LIVE VIEW · ILLUSTRATIVE',
      statusOkText: '● Mains healthy — battery on float charge',
      statusFailText: '▲ Mains failure — load running on battery, no interruption',
      readings: [
        { label: 'INPUT', okValue: '415 V', failValue: '0 V' },
        { label: 'OUTPUT', okValue: '415 V', isStatic: true },
        { label: 'BATTERY', okValue: 'Float', failValue: 'Discharging' },
        { label: 'TRANSFER', okValue: 'Standby', failValue: '0 ms' },
      ],
    },
    stats: [
      { value: 20, suffix: '+', label: 'Years of power engineering' },
      { value: 1500, suffix: '+', label: 'Projects delivered' },
      { value: 150, suffix: '+', label: 'Certified engineers & experts' },
      { value: 24, suffix: '×7', label: 'Emergency support' },
    ],
  };
}

export function defaultPowerLanesContent(): PowerLanesContent {
  return {
    head: {
      align: 'center',
      eyebrow: { text: 'WHAT WE DELIVER', tone: 'orange' },
      title: { text: 'Power Continuity Solutions' },
      strap: {
        text: 'Reliable UPS Sales, Service & Maintenance Solutions for Mission-Critical Applications',
      },
      body: {
        text: 'At Zigma Technologies, we deliver end-to-end power continuity solutions designed to keep your business running without interruption. From UPS system supply and installation to preventive maintenance, breakdown support, battery management, and Annual Maintenance Contracts (AMC), our certified engineers ensure maximum uptime for your critical infrastructure.',
      },
    },
    lanes: [
      {
        num: '01',
        icon: POWER_ALL_ICON_PRESETS[0].svg,
        accentColor: 'var(--orange)',
        title: 'UPS Solutions',
        subtitle: 'UPS sales and installation — from a single 1 kVA unit to large systems.',
        bullets: [
          'Online UPS from 1kVA to 1200kVA+',
          'Modular & industrial UPS solutions',
          'Parallel & redundant configurations',
          'Site assessment & load analysis',
          'Commissioning & testing',
        ],
        linkLabel: 'Explore UPS Solutions',
        linkHref: '#ups',
      },
      {
        num: '02',
        icon: POWER_ALL_ICON_PRESETS[1].svg,
        accentColor: 'var(--green)',
        title: 'UPS AMC Services & Sales',
        subtitle: 'UPS service, technical support and Annual Maintenance Contracts.',
        bullets: [
          'Preventive maintenance services',
          '24×7 emergency breakdown support',
          'UPS health check & diagnostics',
          'Remote monitoring support',
          'Comprehensive AMC plans with spare-parts options',
        ],
        linkLabel: 'Explore AMC & Service',
        linkHref: '#amc',
      },
      {
        num: '03',
        icon: POWER_ALL_ICON_PRESETS[3].svg,
        accentColor: 'var(--blue)',
        title: 'Power Solutions — Industrial & All',
        subtitle: 'Batteries, critical power infrastructure and power-quality protection.',
        bullets: [
          'VRLA, SMF, Tubular & Lithium-ion batteries',
          'Battery capacity & IR testing, with reports',
          'Distribution, isolation transformers & STS',
          'Harmonic analysis & surge protection',
          'Voltage stabilization & power conditioning',
        ],
        linkLabel: 'Explore Power Solutions',
        linkHref: '#power',
      },
    ],
    noteStrong: 'Buying, maintaining or both?',
    noteBody:
      " Many clients buy a UPS from us and add an AMC at the same time, while others bring us in to maintain what they already run. Tell us your situation and we'll recommend the right mix.",
    cta: { label: 'Get Quotation →', href: '#contact' },
  };
}

export function defaultPowerE2eContent(variant: PowerE2eVariant = 'chevrons'): PowerE2eContent {
  if (variant === 'dial') {
    return {
      variant: 'dial',
      anchorAlias: 'amc',
      accentColor: 'var(--blue)',
      autoplayMs: 3200,
      dialAriaLabel: 'Six-step UPS AMC dial: onboard, monitor, inspect, test, fix, report and plan',
      head: {
        align: 'center',
        eyebrow: { text: 'END-TO-END WITH ZIGMA', tone: 'green' },
        title: { text: 'How Zigma manages UPS AMC, end to end' },
        body: {
          text: 'A continuous loop — onboard, monitor, inspect, test, fix, plan — run by one team that knows your UPS.',
        },
      },
      steps: [
        {
          title: 'Onboard',
          description: 'UPS and battery audit, baseline readings and a documented maintenance plan.',
          chips: ['UPS audit', 'Battery baseline', 'Maintenance plan'],
          icon: POWER_ALL_ICON_PRESETS[9].svg,
        },
        {
          title: 'Monitor',
          description:
            'Remote monitoring support — alarms, load and battery status tracked so issues surface early.',
          chips: ['Remote monitoring', 'Alarm alerts', 'Load & battery status'],
          icon: POWER_ALL_ICON_PRESETS[15].svg,
        },
        {
          title: 'Inspect',
          description:
            'Preventive service visits covering connections, capacitors, fans and operating conditions.',
          chips: ['Preventive visits', 'Connections', 'Capacitors & fans'],
          icon: POWER_ALL_ICON_PRESETS[16].svg,
        },
        {
          title: 'Test',
          description:
            'UPS health check and diagnostics, plus battery capacity and IR testing that prove it will hold.',
          chips: ['Health check', 'Diagnostics', 'Battery capacity & IR test'],
          icon: POWER_ALL_ICON_PRESETS[3].svg,
        },
        {
          title: 'Fix',
          description:
            '24×7 priority breakdown response, with spare-parts coverage options to cut downtime.',
          chips: ['24×7 priority response', 'Spare-parts options', 'OEM coordination'],
          icon: POWER_ALL_ICON_PRESETS[7].svg,
        },
        {
          title: 'Report & Plan',
          description:
            'Performance and reliability reporting, with replacement planning so nothing is a surprise.',
          chips: ['Performance report', 'Reliability report', 'Replacement plan'],
          icon: POWER_ALL_ICON_PRESETS[17].svg,
        },
      ],
      promiseHeading: 'What this means for you',
      promisePoints: [
        'A named engineer accountable for your UPS systems',
        'Battery health tracked so replacements are planned, not surprises',
        'A 24×7 emergency line for the alarms that cannot wait',
      ],
    };
  }

  if (variant === 'stepper') {
    return {
      variant: 'stepper',
      anchorAlias: 'power',
      accentColor: '#0EA5E9',
      autoplayMs: 2200,
      head: {
        align: 'center',
        eyebrow: { text: 'END-TO-END WITH ZIGMA', tone: 'orange' },
        title: { text: 'How Zigma manages power solutions, end to end' },
        body: {
          text: 'From auditing your risks to maintaining the protection we install — handled by the same engineers throughout.',
        },
      },
      steps: [
        {
          tabLabel: 'Audit',
          title: 'Audit',
          description:
            'We review loads, distribution and power-quality issues — including harmonic analysis — before proposing anything.',
          getLabel: 'You get:',
          getText: 'A clear picture of your risks',
          icon: POWER_ALL_ICON_PRESETS[18].svg,
        },
        {
          tabLabel: 'Design',
          title: 'Design',
          description:
            'Critical power design and engineering — topology, redundancy and battery autonomy matched to your critical loads.',
          getLabel: 'You get:',
          getText: 'A design you can review and sign off',
          icon: POWER_ALL_ICON_PRESETS[5].svg,
        },
        {
          tabLabel: 'Supply',
          title: 'Supply',
          description:
            'Batteries, isolation transformers, static transfer switches and power-conditioning equipment sourced and quality-checked.',
          getLabel: 'You get:',
          getText: 'Certified equipment, spares planned',
          icon: POWER_ALL_ICON_PRESETS[6].svg,
        },
        {
          tabLabel: 'Install',
          title: 'Install',
          description: 'Our own engineers integrate everything with your electrical backbone safely.',
          getLabel: 'You get:',
          getText: 'Neat, labelled, tested installation',
          icon: POWER_ALL_ICON_PRESETS[7].svg,
        },
        {
          tabLabel: 'Protect',
          title: 'Protect',
          description:
            'Surge protection, voltage stabilization and electrical protection systems commissioned and verified.',
          getLabel: 'You get:',
          getText: 'Protection proven under test',
          icon: POWER_ALL_ICON_PRESETS[14].svg,
        },
        {
          tabLabel: 'Maintain',
          title: 'Maintain',
          description:
            'Battery testing, replacement management and scheduled care keep protection dependable.',
          getLabel: 'You get:',
          getText: 'Regular care with written findings',
          icon: POWER_ALL_ICON_PRESETS[2].svg,
        },
      ],
      promiseHeading: 'What this means for you',
      promisePoints: [
        'The same team from audit through to maintenance',
        'Engineering depth across UPS, batteries, solar, BESS and EV charging',
        '24×7 response when protection is put to the test',
      ],
    };
  }

  return {
    variant: 'chevrons',
    anchorAlias: 'ups',
    accentColor: 'var(--orange)',
    showStats: true,
    showTrack: true,
    head: {
      align: 'center',
      eyebrow: { text: 'END-TO-END WITH ZIGMA', tone: 'orange' },
      title: { text: 'How Zigma manages UPS supply, start to finish' },
      body: {
        text: 'One team owns every stage — so nothing falls between vendors, and one phone number answers for the whole project.',
      },
    },
    stats: [
      { value: '6', label: 'stages' },
      { value: '1', label: 'accountable team' },
      { value: '1', label: 'point of contact' },
    ],
    steps: [
      {
        title: 'Assess Load',
        description: 'Site assessment and load analysis of critical loads, runtime and redundancy needs.',
        color: '#FF6B1A',
        icon: POWER_ALL_ICON_PRESETS[4].svg,
      },
      {
        title: 'Select & Size',
        description: 'Online, modular or industrial UPS from 1 kVA to 1200 kVA+, with parallel options.',
        color: '#D26130',
        icon: POWER_ALL_ICON_PRESETS[5].svg,
      },
      {
        title: 'Supply',
        description: 'Certified UPS and battery systems sourced and quality-checked.',
        color: '#A55747',
        icon: POWER_ALL_ICON_PRESETS[6].svg,
      },
      {
        title: 'Install',
        description: 'Our certified engineers integrate with your distribution and earthing.',
        color: '#784E5D',
        icon: POWER_ALL_ICON_PRESETS[7].svg,
      },
      {
        title: 'Commission',
        description: 'Commissioning and testing — load, transfer and battery-backup — before handover.',
        color: '#4B4474',
        icon: POWER_ALL_ICON_PRESETS[8].svg,
      },
      {
        title: 'Train & Support',
        description: 'Operator training, warranty support and an AMC plan.',
        color: '#1E3A8A',
        icon: POWER_ALL_ICON_PRESETS[10].svg,
      },
    ],
    promiseHeading: 'What this means for you',
    promisePoints: [
      'One team from load study to commissioning',
      'Sizing that allows for growth and the runtime you need',
      'Handover with training, documentation and AMC options',
    ],
  };
}

export function defaultPowerGuideContent(): PowerGuideContent {
  return {
    autoplayMs: 5200,
    head: {
      align: 'center',
      eyebrow: { text: 'UPS SALES · SELECTION GUIDE', tone: 'orange' },
      title: { text: 'Which UPS fits your site?' },
      body: {
        text: 'A quick guide to how we usually match sites to UPS systems. We confirm the final choice after a load assessment.',
      },
    },
    items: [
      {
        num: '01',
        icon: POWER_ALL_ICON_PRESETS[11].svg,
        tabTitle: 'Hospitals, ICUs & data rooms',
        tabSubtitle: 'Zero tolerance for interruption',
        artKey: 'online_double_conversion',
        badge: 'RECOMMENDED',
        kicker: 'FOR HOSPITALS, ICUS & DATA ROOMS',
        title: 'Online double-conversion UPS',
        description:
          'with N+1 redundancy and extended battery autonomy, so critical care and critical data never see an outage.',
        specs: [
          { label: 'TOPOLOGY', value: 'Online double-conversion' },
          { label: 'REDUNDANCY', value: 'N+1 / parallel' },
          { label: 'BATTERY', value: 'Extended autonomy' },
          { label: 'TYPICAL LOAD', value: 'Critical 3-phase' },
        ],
        tags: ['Online', 'Redundant'],
        ctaLabel: 'Get Quotation',
        ctaHref: '#contact',
      },
      {
        num: '02',
        icon: POWER_ALL_ICON_PRESETS[12].svg,
        tabTitle: 'Offices, retail & small IT',
        tabSubtitle: 'Protect PCs, POS and network gear',
        artKey: 'compact_online',
        badge: 'RECOMMENDED',
        kicker: 'FOR OFFICES, RETAIL & SMALL IT',
        title: 'Compact online UPS (from 1 kVA)',
        description:
          'sized for your connected load, giving clean power and enough backup time to ride through or shut down safely.',
        specs: [
          { label: 'TOPOLOGY', value: 'Online UPS' },
          { label: 'RANGE', value: 'From 1 kVA' },
          { label: 'BATTERY', value: 'Short to medium runtime' },
          { label: 'TYPICAL LOAD', value: 'PCs, POS, network' },
        ],
        tags: ['Compact', 'From 1 kVA'],
        ctaLabel: 'Get Quotation',
        ctaHref: '#contact',
      },
      {
        num: '03',
        icon: POWER_ALL_ICON_PRESETS[13].svg,
        tabTitle: 'Industrial plants & process lines',
        tabSubtitle: 'Heavy, inductive and 3-phase loads',
        artKey: 'industrial_3phase',
        badge: 'RECOMMENDED',
        kicker: 'FOR INDUSTRIAL PLANTS & PROCESS LINES',
        title: 'Industrial 3-phase online UPS',
        description:
          'with a rugged design and a dedicated battery bank, built for plant conditions and demanding loads.',
        specs: [
          { label: 'TOPOLOGY', value: 'Industrial 3-phase online' },
          { label: 'BUILD', value: 'Rugged, high capacity' },
          { label: 'BATTERY', value: 'Dedicated bank' },
          { label: 'TYPICAL LOAD', value: 'Controls, drives, process' },
        ],
        tags: ['3-phase', 'Rugged'],
        ctaLabel: 'Get Quotation',
        ctaHref: '#contact',
      },
      {
        num: '04',
        icon: POWER_ALL_ICON_PRESETS[5].svg,
        tabTitle: 'Growing facilities & campuses',
        tabSubtitle: 'Load that expands over time',
        artKey: 'modular_ups',
        badge: 'RECOMMENDED',
        kicker: 'FOR GROWING FACILITIES & CAMPUSES',
        title: 'Modular UPS',
        description:
          'that scales by adding power modules as you grow, with module-level servicing that keeps downtime out of maintenance.',
        specs: [
          { label: 'TOPOLOGY', value: 'Modular online' },
          { label: 'SCALING', value: 'Add power modules' },
          { label: 'SERVICE', value: 'Module-level' },
          { label: 'TYPICAL LOAD', value: 'Expanding IT / campus' },
        ],
        tags: ['Scalable', 'Easy servicing'],
        ctaLabel: 'Get Quotation',
        ctaHref: '#contact',
      },
      {
        num: '05',
        icon: POWER_ALL_ICON_PRESETS[14].svg,
        tabTitle: 'Mission-critical continuity',
        tabSubtitle: 'No single point of failure allowed',
        artKey: 'parallel_redundant',
        badge: 'RECOMMENDED',
        kicker: 'FOR MISSION-CRITICAL CONTINUITY',
        title: 'Parallel / redundant UPS configuration',
        description:
          'so one unit can be serviced or fail without an outage — the right choice where downtime is not acceptable.',
        specs: [
          { label: 'TOPOLOGY', value: 'Parallel / redundant' },
          { label: 'REDUNDANCY', value: 'N+1 or 2N' },
          { label: 'MAINTENANCE', value: 'Concurrent' },
          { label: 'TYPICAL LOAD', value: 'Banks, hospitals, data' },
        ],
        tags: ['N+1', 'Concurrent maintenance'],
        ctaLabel: 'Get Quotation',
        ctaHref: '#contact',
      },
    ],
    sizer: {
      anchorId: 'sizing',
      badge: 'FREE TOOL',
      title: 'Free UPS Sizing Tool',
      description:
        'Enter your load and the backup time you need — get an indicative UPS rating and battery capacity in seconds. No sign-up needed.',
      points: ['Indicative kVA rating', 'Battery capacity estimate', 'Takes 10 seconds'],
      icon: POWER_ALL_ICON_PRESETS[0].svg,
      buttonLabel: 'Size My UPS →',
      orb: {
        color: 'var(--orange)',
        size: '300px',
        top: '-120px',
        right: '-60px',
        opacity: 0.25,
      },
      modal: {
        badge: 'FREE',
        title: 'UPS Sizing Tool',
        subtitle: 'Three inputs, one indicative result.',
        loadLabel: 'Connected load',
        loadUnit: 'kW',
        defaultLoad: 20,
        pfLabel: 'Load power factor',
        pfUnit: 'kW ÷ kVA',
        pfOptions: [
          { value: '0.8', label: '0.8' },
          { value: '0.9', label: '0.9' },
          { value: '1', label: '1.0' },
        ],
        defaultPf: '0.9',
        timeLabel: 'Backup time needed',
        timeUnit: 'minutes',
        defaultTime: 30,
        calcLabel: 'Calculate',
        errorText: 'Please enter a load and a backup time greater than zero.',
        kpiRatingLabel: 'Indicative UPS rating',
        kpiLoadKvaLabel: 'Load in kVA',
        kpiBatteryLabel: 'Battery capacity',
        kpiTimeLabel: 'Backup time',
        summaryText:
          'For critical loads we usually recommend N+1 redundancy, so one unit can be serviced or fail without an outage. We will confirm sizing after a short load assessment.',
        ctaLabel: 'Get an Exact Quotation →',
        ctaHref: '#contact',
        assumptions:
          'Indicative estimate only, not a design. Assumes 25% headroom on load, 92% inverter efficiency and 80% usable battery capacity. Final sizing depends on load type, redundancy and battery technology.',
        headroomFactor: 1.25,
        inverterEfficiency: 0.92,
        usableBatteryFactor: 0.8,
      },
    },
    cta: { label: 'Get Quotation →', href: '#contact' },
  };
}

export function defaultPowerAmcTableContent(): PowerAmcTableContent {
  return {
    head: {
      align: 'center',
      eyebrow: { text: 'AMC MODELS', tone: 'orange' },
      title: { text: 'Comprehensive AMC plans, tailored to your site' },
      body: {
        text: 'Preventive visits, priority breakdown response and spare-parts coverage options — we tailor the scope to your UPS fleet.',
      },
    },
    columns: ['Preventive AMC', 'Comprehensive AMC', 'Comprehensive + Spares'],
    rows: [
      { feature: 'Preventive service visits', values: ['yes', 'yes', 'yes'] },
      { feature: 'UPS health check & diagnostics', values: ['yes', 'yes', 'yes'] },
      { feature: '24×7 priority breakdown response', values: ['optional', 'yes', 'yes'] },
      { feature: 'Remote monitoring support', values: ['optional', 'optional', 'yes'] },
      { feature: 'Spare parts coverage options', values: ['no', 'optional', 'yes'] },
      { feature: 'Performance & reliability reporting', values: ['yes', 'yes', 'yes'] },
    ],
    cta: { label: 'Get Quotation →', href: '#contact' },
  };
}

export function defaultPowerSolutionsContent(): PowerSolutionsContent {
  return {
    head: {
      align: 'center',
      eyebrow: { text: 'ALL POWER SOLUTIONS', tone: 'orange' },
      title: { text: 'Beyond the UPS — protecting the whole electrical backbone' },
      body: {
        text: 'Batteries, critical power infrastructure and power-quality protection — the layers around your UPS that stop one fault from taking your operation down.',
      },
    },
    cards: [
      {
        num: '01',
        icon: POWER_ALL_ICON_PRESETS[19].svg,
        accentColor: 'var(--orange)',
        title: 'Battery Solutions',
        bullets: [
          'VRLA, SMF, Tubular & Lithium-Ion Batteries',
          'Battery Bank Design & Sizing',
          'Capacity Testing & Health Analysis',
          'Battery IR test & reports',
          'Battery Replacement & Disposal Management',
        ],
      },
      {
        num: '02',
        icon: POWER_ALL_ICON_PRESETS[5].svg,
        accentColor: 'var(--blue)',
        title: 'Critical Power Infrastructure',
        bullets: [
          'Power Distribution Systems',
          'Isolation Transformers',
          'Static Transfer Switches (STS)',
          'Critical Power Design & Engineering',
          'Data Center & Industrial Power Solutions',
        ],
      },
      {
        num: '03',
        icon: POWER_ALL_ICON_PRESETS[14].svg,
        accentColor: 'var(--green)',
        title: 'Power Quality & Energy Protection',
        bullets: [
          'Harmonic Analysis',
          'Surge Protection Solutions',
          'Voltage Stabilization',
          'Power Conditioning Equipment',
          'Electrical Protection Systems',
        ],
      },
    ],
    cta: { label: 'Get Quotation →', href: '#contact' },
  };
}

export function defaultPowerExpertiseContent(): PowerExpertiseContent {
  return {
    eyebrow: { text: 'ZIGMA EXPERTISE', tone: 'orange' },
    title: { text: 'Why critical sites trust Zigma with their power' },
    description: {
      text: 'Two decades of electrical and power engineering sit behind every UPS and protection system we deliver.',
    },
    photo: '/images/power/expertise-panel.jpg',
    photoAlt: 'Zigma engineer inspecting a power distribution panel line-up',
    photoCaption: 'On-site inspection of a power distribution line-up',
    bgImage: 'linear-gradient(135deg,#102A5C,#0A1630 60%,#1A3470)',
    cards: [
      {
        num: '01',
        title: 'Certified engineers',
        description:
          'Our certified engineers design, install and maintain your power systems to keep critical infrastructure at maximum uptime.',
      },
      {
        num: '02',
        title: 'Critical-load experience',
        description:
          'Mission-critical applications — hospitals, data centres and plants — where downtime is not an option.',
      },
      {
        num: '03',
        title: 'Battery know-how',
        description:
          'VRLA, SMF, Tubular and Lithium-ion batteries: design, sizing, testing, replacement and disposal management.',
      },
      {
        num: '04',
        title: 'Own field teams',
        description:
          'Trained installers and technicians on our own payroll for consistent quality and safety.',
      },
      {
        num: '05',
        title: 'Safety & standards',
        description:
          'IS/IEC-aligned practices and an ISO-aligned quality process on every engagement.',
      },
      {
        num: '06',
        title: 'Lifecycle accountability',
        description:
          'The team that supplies your UPS is the team that maintains it — no hand-offs.',
      },
      {
        num: '07',
        title: 'Testing & diagnostics',
        description:
          'Health checks, capacity and IR testing, and commissioning that prove the system works.',
      },
      {
        num: '08',
        title: 'Critical power engineering',
        description:
          'Distribution, isolation transformers and static transfer switches engineered into one dependable chain.',
      },
      {
        num: '09',
        title: '24×7 response',
        description:
          'Emergency breakdown support around the clock, so a fault is a short pause, not a long outage.',
      },
    ],
    techChips: [
      'Online UPS 1–1200 kVA+',
      'Modular UPS',
      'Industrial UPS',
      'Parallel & redundant',
      'VRLA · SMF · Tubular · Li-ion',
      'STS',
      'Isolation transformers',
      'Harmonic analysis',
      'Surge protection',
      'Remote monitoring',
    ],
    cta: { label: 'Get Quotation →', href: '#contact' },
  };
}

export function defaultPowerIndustriesContent(): PowerIndustriesContent {
  return {
    durationSec: 80,
    head: {
      align: 'center',
      eyebrow: { text: 'WHO WE PROTECT', tone: 'orange' },
      title: { text: 'Power continuity for every critical operation' },
      body: {
        text: 'Wherever an outage costs money, data or safety, we help keep the lights — and the systems — on.',
      },
    },
    items: [
      'Hospitals & Healthcare',
      'Data Centres & IT',
      'Banking & Finance',
      'Manufacturing Plants',
      'Pharma & Laboratories',
      'Telecom & Networks',
      'Commercial Buildings',
      'Education Campuses',
      'Retail & Malls',
      'Government & Public Buildings',
      'Process Industries',
      'Warehouses & Logistics',
      'Hotels & Hospitality',
      'Airports & Transport',
      'Research Facilities',
    ],
    cta: { label: 'Get Quotation →', href: '#contact' },
  };
}

export function defaultPowerCtaContent(): PowerCtaContent {
  return {
    title: { text: 'Ready to protect your operation from power interruptions?' },
    body: {
      text: 'Share your load and site details and our engineers will come back with a tailored UPS and power-protection proposal.',
    },
    buttons: [
      { label: 'Get a UPS Quotation →', href: '/contact', variant: 'primary' },
      { label: 'Call +91 95901 37666', href: 'tel:+919590137666', variant: 'ghost' },
    ],
    orb: {
      color: 'var(--orange)',
      size: '420px',
      bottom: '-180px',
      right: '-80px',
      opacity: 0.22,
    },
  };
}

export function defaultPowerSectionContent(type: string): Record<string, unknown> | null {
  switch (type) {
    case 'power_hero':
      return defaultPowerHeroContent() as Record<string, unknown>;
    case 'power_stats':
      return defaultPowerStatsContent() as Record<string, unknown>;
    case 'power_lanes':
      return defaultPowerLanesContent() as Record<string, unknown>;
    case 'power_e2e':
      return defaultPowerE2eContent('chevrons') as Record<string, unknown>;
    case 'power_guide':
      return defaultPowerGuideContent() as Record<string, unknown>;
    case 'power_amc_table':
      return defaultPowerAmcTableContent() as Record<string, unknown>;
    case 'power_solutions':
      return defaultPowerSolutionsContent() as Record<string, unknown>;
    case 'power_expertise':
      return defaultPowerExpertiseContent() as Record<string, unknown>;
    case 'power_industries':
      return defaultPowerIndustriesContent() as Record<string, unknown>;
    case 'power_cta':
      return defaultPowerCtaContent() as Record<string, unknown>;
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

export function withPowerDefaults<T extends object>(type: PowerSectionType, raw: unknown): T {
  const rec = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  let base: Record<string, unknown>;
  if (type === 'power_e2e') {
    const v = rec.variant === 'dial' || rec.variant === 'stepper' ? rec.variant : 'chevrons';
    base = defaultPowerE2eContent(v) as Record<string, unknown>;
  } else {
    base = defaultPowerSectionContent(type) || {};
  }
  return mergeRecord(base, rec) as T;
}

/* ------------------------------------------------------------------ */
/* Page seed for /power_solution                                       */
/* ------------------------------------------------------------------ */

export const POWER_SOLUTION_SLUG = 'power_solution';

export const POWER_SOLUTION_PAGE_META = {
  title: 'Power Continuity Solutions',
  meta_title: 'UPS Power Solutions | UPS Sales, AMC & Power Continuity | Zigma Technologies',
  meta_description:
    'Zigma Technologies: online UPS from 1kVA to 1200kVA+, modular, industrial and redundant UPS, UPS service and AMC, battery solutions, critical power infrastructure and power-quality protection across India.',
};

export const POWER_SOLUTION_SEED_SECTIONS = [
  {
    type: 'power_hero' as const,
    section_key: 'top',
    title: 'Hero — Power That Never Pauses',
    content_json: defaultPowerHeroContent() as Record<string, unknown>,
  },
  {
    type: 'power_stats' as const,
    section_key: 'stats',
    title: 'Stats bar',
    content_json: defaultPowerStatsContent() as Record<string, unknown>,
  },
  {
    type: 'power_lanes' as const,
    section_key: 'services',
    title: 'What We Deliver — Power Continuity Solutions',
    content_json: defaultPowerLanesContent() as Record<string, unknown>,
  },
  {
    type: 'power_e2e' as const,
    section_key: 'ups-e2e',
    title: 'End-to-End — UPS Supply',
    content_json: defaultPowerE2eContent('chevrons') as Record<string, unknown>,
  },
  {
    type: 'power_guide' as const,
    section_key: 'guide',
    title: 'UPS Selection Guide & Sizing Tool',
    content_json: defaultPowerGuideContent() as Record<string, unknown>,
  },
  {
    type: 'power_e2e' as const,
    section_key: 'amc-e2e',
    title: 'End-to-End — UPS AMC Dial',
    content_json: defaultPowerE2eContent('dial') as Record<string, unknown>,
  },
  {
    type: 'power_amc_table' as const,
    section_key: 'amc-detail',
    title: 'AMC Models — Comparison Table',
    content_json: defaultPowerAmcTableContent() as Record<string, unknown>,
  },
  {
    type: 'power_e2e' as const,
    section_key: 'pwr-e2e',
    title: 'End-to-End — Power Solutions Stepper',
    content_json: defaultPowerE2eContent('stepper') as Record<string, unknown>,
  },
  {
    type: 'power_solutions' as const,
    section_key: 'solutions',
    title: 'All Power Solutions',
    content_json: defaultPowerSolutionsContent() as Record<string, unknown>,
  },
  {
    type: 'power_expertise' as const,
    section_key: 'expertise',
    title: 'Zigma Expertise',
    content_json: defaultPowerExpertiseContent() as Record<string, unknown>,
  },
  {
    type: 'power_industries' as const,
    section_key: 'industries',
    title: 'Who We Protect — Industries Marquee',
    content_json: defaultPowerIndustriesContent() as Record<string, unknown>,
  },
  {
    type: 'power_cta' as const,
    section_key: 'contact',
    title: 'CTA — Get a UPS Quotation',
    content_json: defaultPowerCtaContent() as Record<string, unknown>,
  },
];
