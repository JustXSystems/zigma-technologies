import type { CtaButton, ElementStyle, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { LegacyBgMedia, LegacyCardStyle } from '@/lib/legacy-sections';

/**
 * EV Charging (`/evcharging`) configurable section family.
 * Every element of every section matches `EV_Page.html` and can be edited in
 * Admin → Pages → EV Charging. Mirrors the `bess-sections.ts` patterns.
 */

export const EV_SECTION_TYPES = [
  'ev_hero',
  'ev_stats',
  'ev_vehicles',
  'ev_types',
  'ev_station',
  'ev_planner',
  'ev_energy',
  'ev_where',
  'ev_amc',
  'ev_process',
  'ev_cta',
] as const;

export type EvSectionType = (typeof EV_SECTION_TYPES)[number];

export function isEvSectionType(type: string): type is EvSectionType {
  return (EV_SECTION_TYPES as readonly string[]).includes(type);
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type EvEyebrowTone = 'orange' | 'green' | 'blue' | 'cyan';

export type EvEyebrow = TextEl & { tone?: EvEyebrowTone };

export type EvHead = {
  eyebrow?: EvEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  align?: 'center' | 'left';
};

/** Section background preset matching the mock's `.sec`, `.sec.ice` and `.sec.dark`. */
export type EvSectionVariant = 'white' | 'ice' | 'dark';

export type EvBox = SectionBox & {
  /** Background preset; empty uses the section's design default */
  variant?: EvSectionVariant;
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

export type EvSurfaceStyle = LegacyCardStyle & {
  bgGradient?: string;
  bgImage?: string;
  bgVideo?: string;
  overlay?: string;
  textColor?: string;
  backdropBlur?: string;
};

export type EvCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: 'primary' | 'ghost' | 'line';
  /** Open in a new tab (WhatsApp / external links) */
  newTab?: boolean;
  style?: ElementStyle;
};

/** Per-element style overrides keyed by element name. */
export type EvStyles<K extends string> = Partial<Record<K, ElementStyle>>;

export const EV_WHATSAPP_NUMBER = '919590137666';
export const EV_EMAIL = 'info@zigma-technologies.com';

/* ------------------------------------------------------------------ */
/* Icon presets                                                        */
/* ------------------------------------------------------------------ */

export type EvIconPreset = { label: string; svg: string };

const ICON_CAMPUS = '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-4h4v4"/>';
const ICON_APARTMENT = '<path d="M5 21V8l7-5 7 5v13M3 21h18"/><path d="M9 11h2M13 11h2M9 15h2M13 15h2"/>';
const ICON_HIGHWAY = '<path d="M8 3L5 21M16 3l3 18M12 4v3M12 11v3M12 18v3"/>';
const ICON_FLEET = '<path d="M2 6h12v10H2zM14 9h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>';
const ICON_MALL = '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2"/>';
const ICON_BUSINESS = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>';
const ICON_HOTEL = '<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>';
const ICON_PARKING = '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M10 17V8h3a2.5 2.5 0 010 5h-3"/>';
const ICON_FACTORY = '<path d="M3 21V10l6 4v-4l6 4V5h4v16zM8 18h1M13 18h1"/>';
const ICON_FUEL =
  '<path d="M5 21V5a1 1 0 011-1h7a1 1 0 011 1v16M4 21h11M7 8h5M14 9h2.5a1.5 1.5 0 011.5 1.5V16a1.5 1.5 0 003 0V9l-2.5-2.5"/>';
const ICON_PULSE = '<path d="M3 12h4l3-8 4 16 3-8h4"/>';
const ICON_MONITOR = '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>';
const ICON_WRENCH = '<path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z"/>';
const ICON_CALENDAR = '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M16 3v4M8 3v4M4 11h16"/>';
const ICON_BOLT = '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>';
const ICON_PLUG = '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 01-12 0zM12 18v4"/>';

export const EV_ICON_PRESETS: EvIconPreset[] = [
  { label: 'Corporate campus / IT park', svg: ICON_CAMPUS },
  { label: 'Apartment / residential', svg: ICON_APARTMENT },
  { label: 'Highway / corridor', svg: ICON_HIGHWAY },
  { label: 'Fleet depot / truck', svg: ICON_FLEET },
  { label: 'Mall / retail bag', svg: ICON_MALL },
  { label: 'Commercial building / briefcase', svg: ICON_BUSINESS },
  { label: 'Hotel / resort bed', svg: ICON_HOTEL },
  { label: 'Public parking (P)', svg: ICON_PARKING },
  { label: 'Industrial / factory', svg: ICON_FACTORY },
  { label: 'Fuel station / rest stop', svg: ICON_FUEL },
  { label: 'Load management / pulse', svg: ICON_PULSE },
  { label: 'Remote monitoring / screen', svg: ICON_MONITOR },
  { label: 'Repair / wrench', svg: ICON_WRENCH },
  { label: 'AMC / calendar', svg: ICON_CALENDAR },
  { label: 'Lightning bolt', svg: ICON_BOLT },
  { label: 'Plug / connector', svg: ICON_PLUG },
];

/* ------------------------------------------------------------------ */
/* 1. ev_hero                                                          */
/* ------------------------------------------------------------------ */

export type EvHeroSlide = {
  eyebrow?: EvEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  chips?: string[];
  cta?: EvCta;
  image?: string;
  video?: string;
  alt?: string;
  /** Background glow colors (`--c1` right / `--c2` bottom-left) */
  glow1?: string;
  glow2?: string;
  dotLabel?: string;
  hidden?: boolean;
};

export type EvLiveMixItem = {
  label: string;
  /** Percent bar width (0–100) */
  value?: number;
  color?: string;
  hidden?: boolean;
};

export type EvLiveKpi = {
  value: string;
  label: string;
  hidden?: boolean;
};

export type EvLivePanel = {
  hidden?: boolean;
  ariaLabel?: string;
  topLabel?: string;
  statusLabel?: string;
  /** Battery % the ring fills to */
  targetSoc?: number;
  socLabel?: string;
  ringFrom?: string;
  ringTo?: string;
  mix?: EvLiveMixItem[];
  kpis?: EvLiveKpi[];
  surface?: EvSurfaceStyle;
};

export type EvHeroStat = {
  value: string;
  label: string;
  hidden?: boolean;
};

export type EvHeroStyleKey =
  | 'eyebrow'
  | 'title'
  | 'body'
  | 'chip'
  | 'cta'
  | 'liveTop'
  | 'liveStatus'
  | 'liveSoc'
  | 'liveSocLabel'
  | 'liveMix'
  | 'kpiValue'
  | 'kpiLabel'
  | 'statValue'
  | 'statLabel';

export type EvHeroContent = {
  slides?: EvHeroSlide[];
  slidesAriaLabel?: string;
  autoplay?: boolean;
  autoplayMs?: number;
  pauseOnHover?: boolean;
  showDots?: boolean;
  /** Photo opacity over the glow backdrop (0–1, default .62) */
  photoOpacity?: number;
  /** Overrides the left-to-right darkening scrim over the photos */
  photoOverlay?: string;
  live?: EvLivePanel;
  /**
   * Legacy embedded stats strip (kept for parity with other families). Public layout uses the
   * standalone `ev_stats` section instead — leave `showStats` off.
   */
  stats?: EvHeroStat[];
  showStats?: boolean;
  /** Viewport height mode; default `full-1` (hero + next section). */
  heroHeight?: HeroHeight;
  styles?: EvStyles<EvHeroStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 2. ev_stats                                                         */
/* ------------------------------------------------------------------ */

export type EvStatItem = {
  value?: number;
  suffix?: string;
  prefix?: string;
  label?: string;
  hidden?: boolean;
};

export type EvStatsStyleKey = 'value' | 'suffix' | 'label';

export type EvStatsContent = {
  items?: EvStatItem[];
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  itemStyle?: EvSurfaceStyle;
  dividerColor?: string;
  styles?: EvStyles<EvStatsStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 3. ev_vehicles                                                      */
/* ------------------------------------------------------------------ */

export type EvVehicleFact = {
  label?: string;
  value?: string;
  note?: string;
  hidden?: boolean;
};

export type EvVehicleTab = {
  /** Tab button label */
  label?: string;
  eyebrow?: string;
  title?: TextEl;
  body?: TextEl;
  bullets?: string[];
  facts?: EvVehicleFact[];
  hidden?: boolean;
};

export type EvVehiclesStyleKey =
  | 'tab'
  | 'panelEyebrow'
  | 'panelTitle'
  | 'panelBody'
  | 'bullet'
  | 'factLabel'
  | 'factValue'
  | 'factNote';

export type EvVehiclesContent = {
  head?: EvHead;
  tabs?: EvVehicleTab[];
  tabsAriaLabel?: string;
  defaultTab?: number;
  panelStyle?: EvSurfaceStyle;
  factStyle?: EvSurfaceStyle;
  styles?: EvStyles<EvVehiclesStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 4. ev_types                                                         */
/* ------------------------------------------------------------------ */

export type EvTypeCard = {
  eyebrow?: string;
  title?: TextEl;
  body?: TextEl;
  bullets?: string[];
  accentColor?: string;
  hidden?: boolean;
};

export type EvTableRow = {
  /** One cell per column; the first cell is bold */
  cells: string[];
  hidden?: boolean;
};

export type EvTable = {
  hidden?: boolean;
  ariaLabel?: string;
  columns?: string[];
  rows?: EvTableRow[];
  surface?: EvSurfaceStyle;
};

export type EvTypesStyleKey =
  | 'cardEyebrow'
  | 'cardTitle'
  | 'cardBody'
  | 'cardBullet'
  | 'tableHead'
  | 'tableCell'
  | 'note';

export type EvTypesContent = {
  head?: EvHead;
  cards?: EvTypeCard[];
  columns?: number;
  gap?: string;
  cardStyle?: EvSurfaceStyle;
  table?: EvTable;
  note?: string;
  styles?: EvStyles<EvTypesStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 5. ev_station                                                       */
/* ------------------------------------------------------------------ */

export type EvScopeItem = {
  title?: string;
  body?: string;
  hidden?: boolean;
};

export type EvLegendItem = {
  label: string;
  color?: string;
  hidden?: boolean;
};

export type EvStationDiagram = {
  hidden?: boolean;
  ariaLabel?: string;
  /** Optional replacement image (overrides the built-in station drawing) */
  image?: string;
  /** Optional custom SVG markup (overrides the built-in drawing when no image is set) */
  svg?: string;
  legend?: EvLegendItem[];
  surface?: EvSurfaceStyle;
};

export type EvStationStyleKey = 'chip' | 'scopeTitle' | 'scopeBody' | 'legend';

export type EvStationContent = {
  head?: EvHead;
  chips?: string[];
  scope?: EvScopeItem[];
  scopeColumns?: number;
  scopeStyle?: EvSurfaceStyle;
  chipStyle?: EvSurfaceStyle;
  diagram?: EvStationDiagram;
  /** Put the diagram on the left on desktop */
  diagramFirst?: boolean;
  styles?: EvStyles<EvStationStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 6. ev_planner                                                       */
/* ------------------------------------------------------------------ */

export type EvVehicleClass = '2W' | '4W' | 'Both';

export type EvPlannerCharger = {
  id: string;
  label: string;
  kw: number;
  /** Vehicle choices that list this charger */
  vehicles?: EvVehicleClass[];
  hidden?: boolean;
};

export type EvDeliverable = {
  title?: string;
  body?: string;
  hidden?: boolean;
};

export type EvPlannerStyleKey =
  | 'fieldLabel'
  | 'option'
  | 'resultEyebrow'
  | 'resultLabel'
  | 'resultValue'
  | 'resultNote'
  | 'button'
  | 'delivTitle'
  | 'delivBody';

export type EvPlannerContent = {
  head?: EvHead;
  chargers?: EvPlannerCharger[];
  vehicleLabel?: string;
  vehicle2WLabel?: string;
  vehicle4WLabel?: string;
  vehicleBothLabel?: string;
  defaultVehicle?: EvVehicleClass;
  chargerLabel?: string;
  qtyLabel?: string;
  defaultQty?: number;
  minQty?: number;
  maxQty?: number;
  brandLabel?: string;
  brandPlaceholder?: string;
  solarLabel?: string;
  /** kVA = ceil(kW / powerFactor) */
  powerFactor?: number;
  resultEyebrow?: string;
  loadLabel?: string;
  supplyLabel?: string;
  resultNote?: string;
  solarNote?: string;
  buttonLabel?: string;
  /** WhatsApp number (digits, with country code) the plan is sent to */
  whatsappNumber?: string;
  messageTitle?: string;
  brandFallback?: string;
  deliverables?: EvDeliverable[];
  deliverableColumns?: number;
  formStyle?: EvSurfaceStyle;
  resultStyle?: EvSurfaceStyle;
  deliverableStyle?: EvSurfaceStyle;
  styles?: EvStyles<EvPlannerStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 7. ev_energy                                                        */
/* ------------------------------------------------------------------ */

export type EvPillar = {
  title?: string;
  body?: string;
  hidden?: boolean;
};

export type EvEnergyNodeKey = 'solar' | 'bess' | 'grid' | 'ems' | 'chg' | 'car';

export type EvEnergySim = {
  hidden?: boolean;
  ariaLabel?: string;
  liveLabel?: string;
  /** Solar array peak (kWp) */
  solarKwp?: number;
  /** Battery power (kW) */
  bessKw?: number;
  /** Grid import limit (kW) */
  gridKw?: number;
  /** Power per charger / vehicle (kW) */
  chargerKw?: number;
  defaultVehicles?: number;
  maxVehicles?: number;
  /** Start hour (6–22) */
  defaultTime?: number;
  /** Cloudy weather multiplies solar output by this factor */
  cloudFactor?: number;
  /** Hour the off-peak tariff ends */
  offPeakUntil?: number;
  /** Hour the standard tariff ends (peak after) */
  standardUntil?: number;
  offPeakPrice?: number;
  standardPrice?: number;
  peakPrice?: number;
  offPeakLabel?: string;
  standardLabel?: string;
  peakLabel?: string;
  currency?: string;
  /** kg CO₂ avoided per kWh of solar / battery energy */
  co2Factor?: number;
  solarLabel?: string;
  bessLabel?: string;
  gridLabel?: string;
  emsLabel?: string;
  emsSub?: string;
  chargerLabel?: string;
  vehicleSingular?: string;
  vehiclePlural?: string;
  idleLabel?: string;
  /** Caption shown while hovering / focusing a node */
  info?: Partial<Record<EvEnergyNodeKey, string>>;
  loadStatLabel?: string;
  costStatLabel?: string;
  co2StatLabel?: string;
  timeLabel?: string;
  weatherLabel?: string;
  sunnyLabel?: string;
  cloudyLabel?: string;
  vehiclesLabel?: string;
  playLabel?: string;
  pauseLabel?: string;
  /** Start the day-cycle animation when the widget scrolls into view */
  autoplayOnView?: boolean;
  note?: string;
  surface?: EvSurfaceStyle;
};

export type EvEnergyStyleKey = 'pillarTitle' | 'pillarBody' | 'caption' | 'statLabel' | 'statValue' | 'note';

export type EvEnergyContent = {
  head?: EvHead;
  pillars?: EvPillar[];
  pillarStyle?: EvSurfaceStyle;
  sim?: EvEnergySim;
  styles?: EvStyles<EvEnergyStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 8. ev_where                                                         */
/* ------------------------------------------------------------------ */

export type EvWhereItem = {
  icon?: string;
  iconImage?: string;
  title?: string;
  hidden?: boolean;
};

export type EvWhereStyleKey = 'title';

export type EvWhereContent = {
  head?: EvHead;
  items?: EvWhereItem[];
  ariaLabel?: string;
  /** Seconds for one full loop */
  speedSec?: number;
  direction?: 'right' | 'left';
  pauseOnHover?: boolean;
  itemStyle?: EvSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  styles?: EvStyles<EvWhereStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 9. ev_amc                                                           */
/* ------------------------------------------------------------------ */

export type EvAmcFeature = {
  icon?: string;
  iconImage?: string;
  title?: string;
  body?: string;
  hidden?: boolean;
};

export type EvAmcStyleKey = 'featTitle' | 'featBody';

export type EvAmcContent = {
  head?: EvHead;
  image?: string;
  video?: string;
  imageAlt?: string;
  imageHidden?: boolean;
  imageRadius?: string;
  imageSide?: 'left' | 'right';
  features?: EvAmcFeature[];
  featureStyle?: EvSurfaceStyle;
  iconBg?: string;
  iconColor?: string;
  cta?: EvCta;
  styles?: EvStyles<EvAmcStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 10. ev_process                                                      */
/* ------------------------------------------------------------------ */

export type EvProcessStep = {
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type EvProcessStyleKey = 'stepNum' | 'title' | 'body';

export type EvProcessContent = {
  head?: EvHead;
  steps?: EvProcessStep[];
  columns?: number;
  gap?: string;
  showNumbers?: boolean;
  cardStyle?: EvSurfaceStyle;
  styles?: EvStyles<EvProcessStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* 11. ev_cta                                                          */
/* ------------------------------------------------------------------ */

export type EvWhatsapp = {
  hidden?: boolean;
  label?: string;
  /** Digits with country code, e.g. 919590137666 */
  number?: string;
  message?: string;
  style?: ElementStyle;
};

export type EvEmailLink = {
  hidden?: boolean;
  before?: string;
  label?: string;
  address?: string;
  subject?: string;
};

export type EvCtaStyleKey = 'title' | 'body' | 'emailNote' | 'emailLink';

export type EvCtaContent = {
  eyebrow?: EvEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  whatsapp?: EvWhatsapp;
  email?: EvEmailLink;
  /** Extra buttons under the WhatsApp button */
  buttons?: CtaButton[];
  styles?: EvStyles<EvCtaStyleKey>;
  box?: EvBox;
};

/* ------------------------------------------------------------------ */
/* Default builders                                                    */
/* ------------------------------------------------------------------ */

export function defaultEvHeroSlide(): EvHeroSlide {
  return {
    eyebrow: { text: '◆ New slide', tone: 'green' },
    title: { text: 'New headline with an <em>accent</em>' },
    body: { text: 'Describe this slide.' },
    chips: ['Chip'],
    cta: { label: 'Learn more →', href: '#types', variant: 'primary' },
    image: '/images/ev/hero-1.jpg',
    alt: '',
    glow1: 'rgba(18,183,106,.35)',
    glow2: 'rgba(76,201,240,.22)',
  };
}

export function defaultEvLivePanel(): EvLivePanel {
  return {
    ariaLabel: 'Charging session illustration',
    topLabel: 'LIVE SESSION · DEMO',
    statusLabel: '● CHARGING',
    targetSoc: 78,
    socLabel: 'BATTERY',
    ringFrom: '#34D58E',
    ringTo: '#4CC9F0',
    mix: [
      { label: 'Solar', value: 46, color: '#FF6B1A' },
      { label: 'BESS', value: 24, color: '#34D58E' },
      { label: 'Grid', value: 30, color: '#4CC9F0' },
    ],
    kpis: [
      { value: '60 kW', label: 'Output' },
      { value: 'OCPP 1.6', label: 'Protocol' },
      { value: '24×7', label: 'Monitoring' },
    ],
  };
}

export function defaultEvHeroContent(): EvHeroContent {
  return {
    autoplay: true,
    autoplayMs: 6500,
    pauseOnHover: true,
    showDots: true,
    showStats: false,
    heroHeight: 'full-1',
    slidesAriaLabel: 'EV charging highlights',
    slides: [
      {
        eyebrow: { text: '◆ EV charging infrastructure', tone: 'green' },
        title: { text: "Charge India's Future with <em>Reliable EV Charging</em>" },
        body: {
          text: 'Empowering India’s transition to electric mobility with scalable, intelligent AC & DC charging infrastructure for campuses, fleets, highways and public sites.',
        },
        chips: ['AC & DC Stations', 'Fleet Depots', 'Highway Charging', 'Public Deployment'],
        cta: { label: 'Explore Charging Solutions →', href: '#types', variant: 'primary' },
        image: '/images/ev/hero-1.jpg',
        alt: 'EV charging station',
        glow1: 'rgba(18,183,106,.35)',
        glow2: 'rgba(76,201,240,.22)',
      },
      {
        eyebrow: { text: '◆ Solar + EV + BESS', tone: 'green' },
        title: { text: 'Drive on <em>Sunshine</em>, Stored Smartly' },
        body: {
          text: 'Charging networks that draw from solar generation and battery storage, cutting running costs and easing grid demand at every site.',
        },
        chips: ['Solar Carports', 'Battery Storage', 'Peak Shaving', 'Lower Running Cost'],
        cta: { label: 'See the Energy Flow →', href: '#energy', variant: 'primary' },
        image: '/images/ev/hero-2.jpg',
        alt: 'Solar carport with EV chargers',
        glow1: 'rgba(255,107,26,.3)',
        glow2: 'rgba(76,201,240,.2)',
      },
      {
        eyebrow: { text: '◆ Smart OCPP charging & AMC', tone: 'green' },
        title: { text: 'Always-On Chargers, <em>Backed by Service</em>' },
        body: {
          text: 'OCPP-based load management, remote monitoring, charger repair and annual maintenance contracts so every charger stays ready to deliver.',
        },
        chips: ['OCPP Management', 'Remote Monitoring', 'Charger Repair', 'Annual AMC'],
        cta: { label: 'Explore OCPP & AMC →', href: '#amc', variant: 'primary' },
        image: '/images/ev/hero-3.jpg',
        alt: 'Technician servicing an EV charger',
        glow1: 'rgba(76,201,240,.32)',
        glow2: 'rgba(18,183,106,.25)',
      },
    ],
    live: defaultEvLivePanel(),
    stats: [
      { value: '20+', label: 'Years of experience' },
      { value: '1500+', label: 'Projects delivered' },
      { value: '25+', label: 'Industries served' },
      { value: '24×7', label: 'Response culture' },
    ],
  };
}

export function defaultEvStatItem(): EvStatItem {
  return { value: 100, suffix: '+', label: 'New statistic' };
}

export function defaultEvStatsContent(): EvStatsContent {
  return {
    animateCount: true,
    durationMs: 1600,
    columns: 4,
    items: [
      { value: 20, suffix: '+', label: 'Years of experience' },
      { value: 1500, suffix: '+', label: 'Projects delivered' },
      { value: 25, suffix: '+', label: 'Industries served' },
      { value: 24, suffix: '×7', label: 'Response culture' },
    ],
  };
}

export function defaultEvVehicleFact(): EvVehicleFact {
  return { label: 'Label', value: 'Value', note: 'Short note' };
}

export function defaultEvVehicleTab(): EvVehicleTab {
  return {
    label: 'New vehicle',
    eyebrow: 'Vehicle class',
    title: { text: 'Charging plan headline' },
    body: { text: 'Explain how charging is planned for this vehicle class.' },
    bullets: ['Where it fits'],
    facts: [defaultEvVehicleFact()],
  };
}

export function defaultEvVehiclesContent(): EvVehiclesContent {
  return {
    defaultTab: 0,
    tabsAriaLabel: 'Vehicle type',
    head: {
      align: 'left',
      eyebrow: { text: 'EV for every vehicle', tone: 'orange' },
      title: { text: 'Two-Wheeler & <em>Four-Wheeler</em> Charging' },
      body: {
        text: 'Different vehicles need different chargers. We plan the charger type, power level and quantity around the vehicles that will actually use your site.',
      },
    },
    tabs: [
      {
        label: 'Two-Wheeler',
        eyebrow: '2W · E-scooters & e-bikes',
        title: { text: 'Compact, high-count charging' },
        body: {
          text: 'Two-wheelers have small batteries and park in large numbers, so the plan is about many bays, shared power and simple, low-cost points.',
        },
        bullets: [
          'Apartments, hostels and gated communities',
          'Delivery hubs and last-mile rider fleets',
          'Offices, campuses and industrial gates',
          'Multiple points sharing one managed supply',
        ],
        facts: [
          { label: 'Typical battery', value: 'About 2–4 kWh', note: 'E-scooters and e-bikes' },
          { label: 'Charger', value: 'Light-EV AC points', note: 'Low-power, multi-bay layouts' },
          { label: 'Connector', value: 'LECCS', note: 'Light EV combined charging' },
          { label: 'Best fit', value: 'Long-stay parking', note: 'Overnight and workday charging' },
        ],
      },
      {
        label: 'Four-Wheeler',
        eyebrow: '4W · Cars, SUVs & cabs',
        title: { text: 'From overnight AC to rapid DC' },
        body: {
          text: 'Cars range from compact EVs to large SUVs, so we mix slower AC bays for long stays with DC fast chargers where turnaround matters.',
        },
        bullets: [
          'Corporate campuses, hotels and malls',
          'Highway and public fast-charging stations',
          'Cab, staff-transport and fleet depots',
          'Residential societies and commercial complexes',
        ],
        facts: [
          { label: 'Typical battery', value: 'About 25–80 kWh', note: 'Compact EVs to large SUVs' },
          { label: 'Charger', value: 'AC & DC fast', note: '7.4 kW up to DC high power' },
          { label: 'Connector', value: 'Type 2 · CCS2', note: 'AC and DC respectively' },
          { label: 'Best fit', value: 'Mixed sites', note: 'AC for dwell, DC for turnaround' },
        ],
      },
    ],
  };
}

export function defaultEvTypeCard(): EvTypeCard {
  return {
    eyebrow: 'Type',
    title: { text: 'New charger type' },
    body: { text: 'Describe where this charger fits.' },
    bullets: ['Typical power', 'Where it fits'],
  };
}

export function defaultEvTypesContent(): EvTypesContent {
  return {
    columns: 3,
    head: {
      align: 'left',
      eyebrow: { text: 'Charger types', tone: 'orange' },
      title: { text: 'The Right Charger for <em>Every Site</em>' },
      body: {
        text: 'From overnight destination charging to rapid highway top-ups, we match charger type, power level and quantity to how your vehicles and users actually park.',
      },
    },
    cards: [
      {
        eyebrow: 'AC · Slow',
        title: { text: 'AC Charging' },
        body: { text: 'Cost-effective charging for vehicles that stay parked for hours.' },
        bullets: ['Typically 3.3 kW to 22 kW', 'Apartments & residential societies', 'Offices, hotels, malls & destinations'],
      },
      {
        eyebrow: 'DC · Fast',
        title: { text: 'DC Fast Charging' },
        body: { text: 'High-power charging for quick turnaround and high-utilisation sites.' },
        bullets: ['Typically 30 kW and above', 'Highway & public stations', 'Fleet, commercial & forecourt sites'],
      },
      {
        eyebrow: 'Hybrid · Smart',
        title: { text: 'Solar + BESS Charging' },
        body: { text: 'Charging powered by on-site solar with battery storage behind it.' },
        bullets: ['Solar carports & rooftops', 'Peak shaving & load control', 'Backup-ready charging hubs'],
      },
    ],
    table: {
      ariaLabel: 'Charger and connector comparison',
      columns: ['Charger', 'Connector', 'Vehicles', 'Typical power', 'Where it fits'],
      rows: [
        { cells: ['Light-EV AC', 'LECCS', '2W, 3W', 'Low power', 'Apartments, hubs, campuses'] },
        { cells: ['AC charger', 'Type 2', '4W', '7.4 – 22 kW', 'Offices, malls, societies, hotels'] },
        { cells: ['DC fast charger', 'CCS2', '4W', '30 – 240 kW', 'Highways, fleets, charging hubs'] },
        { cells: ['Other DC standards', 'CHAdeMO / GB/T', 'Select 4W models', 'DC', 'On request, by vehicle model'] },
      ],
    },
    note: 'Connector and power availability depends on the vehicle models in use. We confirm the exact mix during the site survey.',
    box: { variant: 'ice' },
  };
}

export function defaultEvStationContent(): EvStationContent {
  return {
    scopeColumns: 2,
    head: {
      align: 'left',
      eyebrow: { text: 'Turnkey charging station', tone: 'green' },
      title: { text: 'A Complete Station, Built Around <em>Your Brand</em> by Zigma' },
      body: {
        text: 'Already decided on a charger brand? Tell us. We set up the full station around it, or recommend a suitable option if you have no preference.',
      },
    },
    chips: ['Your preferred charger brand', 'Zigma-recommended', 'Mixed AC + DC', 'Optional Solar + BESS'],
    scope: [
      { title: 'Charger supply', body: 'Chargers of your specified brand and rating.' },
      { title: 'Electrical works', body: 'Panels, cabling, earthing and protection.' },
      { title: 'Civil & layout', body: 'Bays, canopy, markings and signage.' },
      { title: 'Network & billing', body: 'OCPP backend, monitoring and payments setup.' },
      { title: 'Commissioning', body: 'Testing, handover and operator training.' },
      { title: 'AMC & support', body: 'Preventive care and fast repair after go-live.' },
    ],
    diagram: {
      ariaLabel:
        'Top view of an EV charging station: solar canopy, six parking bays with chargers, panel and EMS, transformer, battery storage and entry and exit road',
      legend: [
        { label: 'Charging vehicle', color: '#34D58E' },
        { label: 'Power feed', color: '#4CC9F0' },
        { label: 'Solar', color: '#FF9A4D' },
        { label: 'Charger', color: '#EAF0F9' },
      ],
    },
    box: { variant: 'dark' },
  };
}

export function defaultEvPlannerCharger(): EvPlannerCharger {
  return { id: `c${Date.now().toString(36)}`, label: 'New charger', kw: 7.4, vehicles: ['4W', 'Both'] };
}

export function defaultEvDeliverable(): EvDeliverable {
  return { title: 'New deliverable', body: 'Describe what this covers.' };
}

export function defaultEvPlannerContent(): EvPlannerContent {
  return {
    head: {
      align: 'left',
      eyebrow: { text: 'Budget & design planning', tone: 'orange' },
      title: { text: 'Plan Your Station <em>Before You Build</em>' },
      body: {
        text: 'Choose what you need and get a quick idea of the connected load and supply you will need. Our engineers then confirm it with a site survey and a detailed design.',
      },
    },
    chargers: [
      { id: 'ac33', label: 'AC 3.3 kW (two-wheeler)', kw: 3.3, vehicles: ['2W', 'Both'] },
      { id: 'ac74', label: 'AC 7.4 kW', kw: 7.4, vehicles: ['4W', 'Both'] },
      { id: 'ac11', label: 'AC 11 kW', kw: 11, vehicles: ['4W', 'Both'] },
      { id: 'ac22', label: 'AC 22 kW', kw: 22, vehicles: ['4W', 'Both'] },
      { id: 'dc30', label: 'DC fast 30 kW', kw: 30, vehicles: ['4W', 'Both'] },
      { id: 'dc60', label: 'DC fast 60 kW', kw: 60, vehicles: ['4W', 'Both'] },
      { id: 'dc120', label: 'DC fast 120 kW', kw: 120, vehicles: ['4W', 'Both'] },
    ],
    vehicleLabel: 'Vehicles',
    vehicle2WLabel: 'Two-wheeler',
    vehicle4WLabel: 'Four-wheeler',
    vehicleBothLabel: 'Both',
    defaultVehicle: '4W',
    chargerLabel: 'Charger',
    qtyLabel: 'Number of chargers',
    defaultQty: 4,
    minQty: 1,
    maxQty: 100,
    brandLabel: 'Preferred charger brand (optional)',
    brandPlaceholder: 'Type a brand, or leave blank for our recommendation',
    solarLabel: 'Add Solar + BESS to the design',
    powerFactor: 0.9,
    resultEyebrow: 'Your indicative plan',
    loadLabel: 'Total connected load',
    supplyLabel: 'Suggested supply',
    resultNote: 'Final design and quotation after site survey.',
    solarNote: 'Solar + BESS is sized separately.',
    buttonLabel: 'Send this plan to Zigma →',
    whatsappNumber: EV_WHATSAPP_NUMBER,
    messageTitle: 'EV Charging Station Plan',
    brandFallback: 'Zigma to recommend',
    deliverableColumns: 3,
    deliverables: [
      {
        title: 'Site survey & load assessment',
        body: 'Available power, transformer capacity, parking pattern and future expansion.',
      },
      { title: 'Electrical design', body: 'Single-line diagram, cable sizing, protection and earthing.' },
      { title: 'Layout & civil plan', body: 'Bay layout, vehicle flow, canopy, markings and signage.' },
      { title: 'Solar & BESS sizing', body: 'Generation and storage sized to your charging profile.' },
      { title: 'Network design', body: 'OCPP backend, load management, billing and monitoring.' },
      { title: 'Detailed budget', body: 'Itemised BOQ and phased costs, ready for approval.' },
    ],
  };
}

export function defaultEvEnergySim(): EvEnergySim {
  return {
    ariaLabel:
      'Interactive energy flow from solar, battery and grid through the Smart EMS to an EV charger and vehicles',
    liveLabel: 'Live dispatch simulation',
    solarKwp: 120,
    bessKw: 100,
    gridKw: 150,
    chargerKw: 30,
    defaultVehicles: 4,
    maxVehicles: 8,
    defaultTime: 13,
    cloudFactor: 0.3,
    offPeakUntil: 9,
    standardUntil: 18,
    offPeakPrice: 5.5,
    standardPrice: 7.5,
    peakPrice: 11,
    offPeakLabel: 'OFF-PEAK',
    standardLabel: 'STANDARD',
    peakLabel: 'PEAK',
    currency: '₹',
    co2Factor: 0.71,
    solarLabel: 'Solar PV',
    bessLabel: 'BESS',
    gridLabel: 'Grid',
    emsLabel: 'Smart EMS',
    emsSub: 'OCPP load management',
    chargerLabel: 'EV Charger',
    vehicleSingular: 'vehicle',
    vehiclePlural: 'vehicles',
    idleLabel: 'Idle',
    info: {
      solar: 'Solar PV: on-site generation feeds the chargers first, because it is the cheapest energy you have.',
      bess: 'Battery storage (BESS): soaks up surplus solar and cheap off-peak power, then discharges to avoid peak-tariff import.',
      grid: 'Grid: the backstop. The EMS caps import at your sanctioned load so the site never overloads the transformer.',
      ems: 'Smart EMS: continuously decides the source mix and sends OCPP charging limits to every connector.',
      chg: 'EV charger: receives a power limit per connector from the EMS through OCPP smart charging.',
      car: 'Vehicles: charge at the rate the EMS allows, so a full parking bay never trips the site.',
    },
    loadStatLabel: 'Charging load',
    costStatLabel: 'Energy cost',
    co2StatLabel: 'CO₂ avoided',
    timeLabel: 'Time of day',
    weatherLabel: 'Weather',
    sunnyLabel: 'Sunny',
    cloudyLabel: 'Cloudy',
    vehiclesLabel: 'Vehicles plugged in',
    playLabel: '▶ Play',
    pauseLabel: '❚❚ Pause',
    autoplayOnView: true,
    note: 'Illustrative simulation: 120 kWp solar, 200 kWh / 100 kW battery, 150 kW grid limit, 30 kW DC chargers, sample time-of-use tariff. Your design is sized to your site and load profile.',
  };
}

export function defaultEvEnergyContent(): EvEnergyContent {
  return {
    head: {
      align: 'left',
      eyebrow: { text: 'Zigma expertise · Solar + EV + BESS', tone: 'orange' },
      title: { text: 'One Energy System, <em>Not Three</em>' },
      body: {
        text: 'Zigma designs, installs and services solar, battery storage and EV charging together, so the charger always draws from the cheapest available source.',
      },
    },
    pillars: [
      { title: 'Solar', body: 'EPC, AMC and inverter service' },
      { title: 'EV', body: 'AC and DC charging with OCPP' },
      { title: 'BESS', body: 'Storage that shaves peak cost' },
      { title: 'EMS', body: 'One brain for all three' },
    ],
    sim: defaultEvEnergySim(),
    box: { variant: 'ice' },
  };
}

export function defaultEvWhereItem(): EvWhereItem {
  return { icon: ICON_CAMPUS, title: 'New site type' };
}

export function defaultEvWhereContent(): EvWhereContent {
  return {
    ariaLabel: 'Where Zigma deploys EV charging',
    speedSec: 60,
    direction: 'right',
    pauseOnHover: true,
    head: {
      align: 'left',
      eyebrow: { text: 'Where Zigma Deploys', tone: 'orange' },
      title: { text: 'Charging Where <em>People & Fleets Park</em>' },
    },
    items: [
      { icon: ICON_CAMPUS, title: 'Corporate Campuses & IT Parks' },
      { icon: ICON_APARTMENT, title: 'Apartments & Residential Societies' },
      { icon: ICON_HIGHWAY, title: 'Highways & Transit Corridors' },
      { icon: ICON_FLEET, title: 'Fleet Depots & Logistics Hubs' },
      { icon: ICON_MALL, title: 'Shopping Malls & Retail Centres' },
      { icon: ICON_BUSINESS, title: 'Commercial Buildings & Business Parks' },
      { icon: ICON_HOTEL, title: 'Hotels & Resorts' },
      { icon: ICON_PARKING, title: 'Public Parking & Urban Spaces' },
      { icon: ICON_FACTORY, title: 'Industrial & Manufacturing Facilities' },
      { icon: ICON_FUEL, title: 'Fuel Stations & Highway Rest Stops' },
    ],
  };
}

export function defaultEvAmcFeature(): EvAmcFeature {
  return { icon: ICON_BOLT, title: 'New feature', body: 'Describe this service.' };
}

export function defaultEvAmcContent(): EvAmcContent {
  return {
    image: '/images/ev/amc.jpg',
    imageAlt: 'Zigma technician servicing a charger panel',
    imageSide: 'left',
    head: {
      align: 'left',
      eyebrow: { text: 'Smart OCPP charging & AMC', tone: 'green' },
      title: { text: 'Uptime That Keeps <em>Drivers Coming Back</em>' },
      body: {
        text: 'A charger that is down earns nothing. We pair smart software with hands-on engineering support across the full lifecycle.',
      },
    },
    features: [
      {
        icon: ICON_PULSE,
        title: 'OCPP Load Management',
        body: 'Balance charger loads against site capacity and tariffs automatically.',
      },
      {
        icon: ICON_MONITOR,
        title: 'Remote Monitoring',
        body: 'Track status, faults and sessions across every charger from one place.',
      },
      {
        icon: ICON_WRENCH,
        title: 'Charger Repair',
        body: 'Diagnosis and repair of AC and DC chargers by experienced power electronics engineers.',
      },
      {
        icon: ICON_CALENDAR,
        title: 'Annual Maintenance Contracts',
        body: 'Scheduled inspections and priority support under flexible AMC plans.',
      },
    ],
    cta: { label: '', href: '#contact', variant: 'primary', hidden: true },
    box: { variant: 'dark' },
  };
}

export function defaultEvProcessStep(): EvProcessStep {
  return { title: { text: 'Step' }, body: { text: 'Describe what happens during this step.' } };
}

export function defaultEvProcessContent(): EvProcessContent {
  return {
    columns: 5,
    showNumbers: true,
    head: {
      align: 'left',
      eyebrow: { text: 'How Zigma Work', tone: 'orange' },
      title: { text: 'From Site Survey to <em>Live Chargers</em>' },
      body: { text: 'One partner, one responsibility, from first visit to long-term support.' },
    },
    steps: [
      { title: { text: 'Site Survey' }, body: { text: 'Load, parking pattern, power availability and civil requirements.' } },
      { title: { text: 'Design' }, body: { text: 'Charger mix, electrical design, solar and BESS sizing.' } },
      { title: { text: 'Install' }, body: { text: 'Supply, civil, electrical works and charger installation.' } },
      { title: { text: 'Commission' }, body: { text: 'Testing, OCPP backend connection and handover.' } },
      { title: { text: 'Monitor & AMC' }, body: { text: 'Remote monitoring, preventive care and fast repair.' } },
    ],
  };
}

export function defaultEvCtaContent(): EvCtaContent {
  return {
    eyebrow: { text: 'Get started', tone: 'orange' },
    title: { text: 'Plan Your <em>EV Charging</em> Project' },
    body: { text: 'Message us about your site. Our engineers will reply with a recommended setup.' },
    whatsapp: {
      label: 'Send Enquiry on WhatsApp →',
      number: EV_WHATSAPP_NUMBER,
      message: "EV Charging Enquiry\nHi Zigma, I'd like to plan an EV charging project.",
    },
    email: {
      before: 'Prefer email?',
      label: 'Write to us',
      address: EV_EMAIL,
      subject: 'EV Charging Enquiry',
    },
    buttons: [],
    box: { variant: 'ice' },
  };
}

export function defaultEvSectionContent(type: string): Record<string, unknown> | null {
  switch (type) {
    case 'ev_hero':
      return defaultEvHeroContent() as Record<string, unknown>;
    case 'ev_stats':
      return defaultEvStatsContent() as Record<string, unknown>;
    case 'ev_vehicles':
      return defaultEvVehiclesContent() as Record<string, unknown>;
    case 'ev_types':
      return defaultEvTypesContent() as Record<string, unknown>;
    case 'ev_station':
      return defaultEvStationContent() as Record<string, unknown>;
    case 'ev_planner':
      return defaultEvPlannerContent() as Record<string, unknown>;
    case 'ev_energy':
      return defaultEvEnergyContent() as Record<string, unknown>;
    case 'ev_where':
      return defaultEvWhereContent() as Record<string, unknown>;
    case 'ev_amc':
      return defaultEvAmcContent() as Record<string, unknown>;
    case 'ev_process':
      return defaultEvProcessContent() as Record<string, unknown>;
    case 'ev_cta':
      return defaultEvCtaContent() as Record<string, unknown>;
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

export function withEvDefaults<T extends object>(type: EvSectionType, raw: unknown): T {
  const rec = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const base = defaultEvSectionContent(type) || {};
  return mergeRecord(base, rec) as T;
}

/* ------------------------------------------------------------------ */
/* Page seed for /evcharging                                           */
/* ------------------------------------------------------------------ */

export const EV_SLUG = 'evcharging';

export const EV_PAGE_META = {
  title: 'EV Charging Infrastructure',
  meta_title: 'EV Charging Infrastructure | AC & DC Chargers, OCPP & AMC | Zigma Technologies',
  meta_description:
    'Zigma Technologies plans, installs and maintains AC and DC EV charging stations across India for campuses, fleets, highways, apartments and public sites, with Solar + BESS integration, OCPP load management and annual maintenance contracts.',
};

export const EV_SEED_SECTIONS = [
  {
    type: 'ev_hero' as const,
    section_key: 'top',
    title: 'Hero — EV Charging Infrastructure',
    content_json: defaultEvHeroContent() as Record<string, unknown>,
  },
  {
    type: 'ev_stats' as const,
    section_key: 'stats',
    title: 'Stats bar',
    content_json: defaultEvStatsContent() as Record<string, unknown>,
  },
  {
    type: 'ev_vehicles' as const,
    section_key: 'vehicles',
    title: 'Two-Wheeler & Four-Wheeler Charging',
    content_json: defaultEvVehiclesContent() as Record<string, unknown>,
  },
  {
    type: 'ev_types' as const,
    section_key: 'types',
    title: 'Charger Types & Connector Table',
    content_json: defaultEvTypesContent() as Record<string, unknown>,
  },
  {
    type: 'ev_station' as const,
    section_key: 'station',
    title: 'Turnkey Charging Station',
    content_json: defaultEvStationContent() as Record<string, unknown>,
  },
  {
    type: 'ev_planner' as const,
    section_key: 'planner',
    title: 'Budget & Design Planner',
    content_json: defaultEvPlannerContent() as Record<string, unknown>,
  },
  {
    type: 'ev_energy' as const,
    section_key: 'energy',
    title: 'Solar + EV + BESS Energy Flow',
    content_json: defaultEvEnergyContent() as Record<string, unknown>,
  },
  {
    type: 'ev_where' as const,
    section_key: 'where',
    title: 'Where Zigma Deploys',
    content_json: defaultEvWhereContent() as Record<string, unknown>,
  },
  {
    type: 'ev_amc' as const,
    section_key: 'amc',
    title: 'Smart OCPP Charging & AMC',
    content_json: defaultEvAmcContent() as Record<string, unknown>,
  },
  {
    type: 'ev_process' as const,
    section_key: 'process',
    title: 'How Zigma Works — Process',
    content_json: defaultEvProcessContent() as Record<string, unknown>,
  },
  {
    type: 'ev_cta' as const,
    section_key: 'contact',
    title: 'CTA — Plan Your EV Charging Project',
    content_json: defaultEvCtaContent() as Record<string, unknown>,
  },
];
