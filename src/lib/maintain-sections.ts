import type { CtaButton, ElementStyle, SectionBox, TextEl } from '@/lib/about-sections';
import type { HeroHeight } from '@/lib/hero-height';
import type { LegacyBgMedia, LegacyCardStyle } from '@/lib/legacy-sections';

/**
 * Maintain / AMC (`/maintain`) configurable section family.
 * Every element of every section matches `MAINTAIN_Page.html` and can be edited in
 * Admin → Pages → Maintain. Mirrors the `bess-sections.ts` / `power-sections.ts` patterns.
 */

export const MAINTAIN_SECTION_TYPES = [
  'maintain_hero',
  'maintain_stats',
  'maintain_services',
  'maintain_assets',
  'maintain_field',
  'maintain_process',
  'maintain_testimonial',
  'maintain_why',
  'maintain_faq',
  'maintain_cta',
] as const;

export type MaintainSectionType = (typeof MAINTAIN_SECTION_TYPES)[number];

export function isMaintainSectionType(type: string): type is MaintainSectionType {
  return (MAINTAIN_SECTION_TYPES as readonly string[]).includes(type);
}

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type MaintainEyebrowTone = 'orange' | 'green' | 'blue' | 'cyan';

export type MaintainEyebrow = TextEl & { tone?: MaintainEyebrowTone };

export type MaintainHead = {
  eyebrow?: MaintainEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  strap?: TextEl;
  body?: TextEl;
  align?: 'center' | 'left';
};

export type MaintainBox = SectionBox & {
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

export type MaintainSurfaceStyle = LegacyCardStyle & {
  bgGradient?: string;
  bgImage?: string;
  bgVideo?: string;
  overlay?: string;
  textColor?: string;
  backdropBlur?: string;
};

export type MaintainCta = {
  label?: string;
  href?: string;
  hidden?: boolean;
  variant?: 'primary' | 'ghost' | 'line';
  style?: ElementStyle;
};

/** Per-element style overrides keyed by element name. */
export type MaintainStyles<K extends string> = Partial<Record<K, ElementStyle>>;

/** Relative consult link (opens the consult modal with the AMC & O&M subject). */
export const MAINTAIN_CONSULT_HREF = '/?consult=1&consult_subject=AMC%20%26%20O%26M';

/** Media from MAINTAIN_Page.html (Unsplash). Local /images/maintain/* paths were never shipped. */
export const MAINTAIN_MEDIA = {
  hero: 'https://images.unsplash.com/photo-1758101755915-462eddc23f57?auto=format&fit=crop&w=1400&q=70',
  serviceOm: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=900&q=70',
  serviceAmc: 'https://images.unsplash.com/photo-1581092583537-20d51b4b4f1b?auto=format&fit=crop&w=900&q=70',
  serviceMonitoring: 'https://images.unsplash.com/photo-1768224656445-33d078c250b7?auto=format&fit=crop&w=900&q=70',
  serviceEngineering: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=70',
  field1: 'https://images.unsplash.com/photo-1660330589693-99889d60181e?auto=format&fit=crop&w=900&q=70',
  field2: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=70',
  field3: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=70',
} as const;

const MAINTAIN_PLACEHOLDER_REMAP: Record<string, string> = {
  '/images/maintain/hero.jpg': MAINTAIN_MEDIA.hero,
  '/images/maintain/service-om.jpg': MAINTAIN_MEDIA.serviceOm,
  '/images/maintain/service-amc.jpg': MAINTAIN_MEDIA.serviceAmc,
  '/images/maintain/service-monitoring.jpg': MAINTAIN_MEDIA.serviceMonitoring,
  '/images/maintain/service-engineering.jpg': MAINTAIN_MEDIA.serviceEngineering,
  '/images/maintain/field-1.jpg': MAINTAIN_MEDIA.field1,
  '/images/maintain/field-2.jpg': MAINTAIN_MEDIA.field2,
  '/images/maintain/field-3.jpg': MAINTAIN_MEDIA.field3,
  '/images/maintain/cta-bg.jpg': '',
};

/* ------------------------------------------------------------------ */
/* Icon presets                                                        */
/* ------------------------------------------------------------------ */

export type MaintainIconPreset = { label: string; svg: string };

const ICON_OM_CHECK = '<circle cx="12" cy="12" r="8"/><path d="M8.5 12l2.5 2.5 4.5-5"/>';
const ICON_AMC_CALENDAR = '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>';
const ICON_MONITORING =
  '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>';
const ICON_WRENCH = '<path d="M14.5 6.5a4 4 0 005 5L10 21l-3-3 9.5-9.5"/><path d="M14 4l2 2"/>';
const ICON_SOLAR =
  '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
const ICON_UPS_BATTERY = '<rect x="3" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M7 10v4M11 10v4M15 10v4"/>';
const ICON_BOLT = '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>';
const ICON_EV_CHARGER =
  '<path d="M5 20V6a2 2 0 012-2h6a2 2 0 012 2v14M5 20h10M15 10h2a2 2 0 012 2v4a1.5 1.5 0 003 0V9l-2-2"/>';
const ICON_BUILDING = '<path d="M3 20h18M6 20V9l6-5 6 5v11M10 20v-6h4v6"/>';
const ICON_CHIP =
  '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>';

export const MAINTAIN_ICON_PRESETS: MaintainIconPreset[] = [
  { label: 'O&M / check circle', svg: ICON_OM_CHECK },
  { label: 'AMC / calendar', svg: ICON_AMC_CALENDAR },
  { label: 'Monitoring / sensor', svg: ICON_MONITORING },
  { label: 'Engineering / wrench', svg: ICON_WRENCH },
  { label: 'Solar plant / sun', svg: ICON_SOLAR },
  { label: 'UPS & batteries', svg: ICON_UPS_BATTERY },
  { label: 'Lightning bolt / BESS', svg: ICON_BOLT },
  { label: 'EV charger', svg: ICON_EV_CHARGER },
  { label: 'Electrical infrastructure / building', svg: ICON_BUILDING },
  { label: 'Power electronics / chip', svg: ICON_CHIP },
  {
    label: 'Shield check / reliability',
    svg: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  },
  {
    label: 'Clipboard / audit report',
    svg: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  },
  {
    label: 'Clock / 24×7',
    svg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  },
  {
    label: 'Monitor / SCADA',
    svg: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 3 2 4-4"/>',
  },
];

/* ------------------------------------------------------------------ */
/* Process art + demo constants (from the Maintain page script)        */
/* ------------------------------------------------------------------ */

/** Inner SVG markup (viewBox 0 0 120 72) for the three AMC step illustrations. */
const ART_SETUP =
  '<rect x="34" y="8" width="52" height="60" rx="7"/><rect class="f" x="48" y="4" width="24" height="10" rx="3"/><path class="draw" d="M43 27l4 4 7-8"/><path d="M61 28h16"/><path class="draw d2" d="M43 42l4 4 7-8"/><path d="M61 43h16"/><path class="draw d3" d="M43 57l4 4 7-8"/><path d="M61 58h16"/>';
const ART_VISIT =
  '<rect x="24" y="12" width="60" height="52" rx="7"/><path d="M24 26h60M39 6v12M69 6v12"/><path class="blink" d="M35 37h6"/><path class="blink b2" d="M51 37h6"/><path class="blink b3" d="M35 51h6"/><path class="blink b4" d="M51 51h6"/><circle class="f" cx="88" cy="52" r="17"/><path class="w" d="M80 52l6 6 10-11"/>';
const ART_WATCH =
  '<rect x="14" y="10" width="92" height="52" rx="7"/><path d="M48 70h24M60 62v8"/><path class="trace" d="M22 38h18l7-16 11 30 9-22 5 8h26"/><circle class="f ping" cx="100" cy="14" r="7"/>';

/** Fault-example flow animation timing (ms) — `i * 700 + 100` in the HTML script. */
export const MAINTAIN_FAULT_DEFAULTS = {
  stepDelayMs: 700,
  startDelayMs: 100,
} as const;

/** Ticket overlay animation timing (ms) — items fade in `.4s, .9s, 1.4s, 1.9s`. */
export const MAINTAIN_TICKET_DEFAULTS = {
  startDelayMs: 400,
  stepDelayMs: 500,
} as const;

/* ------------------------------------------------------------------ */
/* 1. maintain_hero                                                    */
/* ------------------------------------------------------------------ */

export type MaintainPillar = {
  icon?: string;
  iconImage?: string;
  label?: string;
  /** In-page anchor (e.g. `#om`) or any relative URL */
  href?: string;
  hidden?: boolean;
};

export type MaintainHeroNote = {
  before?: string;
  phoneLabel?: string;
  phoneHref?: string;
  after?: string;
  hidden?: boolean;
};

export type MaintainHeroPhoto = {
  image?: string;
  video?: string;
  alt?: string;
  /** Offset block colour behind the photo (orange in the HTML) */
  offsetColor?: string;
  /** CSS aspect-ratio, e.g. `759/643` */
  aspectRatio?: string;
  hidden?: boolean;
};

export type MaintainTicketItem = {
  /** Clock time shown in mono, e.g. `02:04` */
  time?: string;
  text?: string;
  hidden?: boolean;
};

export type MaintainTicket = {
  hidden?: boolean;
  ariaLabel?: string;
  title?: string;
  items?: MaintainTicketItem[];
  footnote?: string;
  /** Animate the items in sequence */
  animate?: boolean;
  startDelayMs?: number;
  stepDelayMs?: number;
  surface?: MaintainSurfaceStyle;
};

export type MaintainHeroFact = {
  value: string;
  label: string;
  hidden?: boolean;
};

export type MaintainHeroStyleKey =
  | 'eyebrow'
  | 'title'
  | 'lead'
  | 'sub'
  | 'pillar'
  | 'primaryBtn'
  | 'secondaryBtn'
  | 'note'
  | 'ticketTitle'
  | 'ticketTime'
  | 'ticketText'
  | 'ticketFootnote'
  | 'factValue'
  | 'factLabel';

export type MaintainHeroContent = {
  eyebrow?: MaintainEyebrow;
  /** HTML allowed — `O&amp;M, AMC<br><em>&amp; Service</em>` */
  title?: TextEl;
  lead?: TextEl;
  sub?: TextEl;
  pillars?: MaintainPillar[];
  pillarsHidden?: boolean;
  pillarStyle?: MaintainSurfaceStyle;
  primaryCta?: MaintainCta;
  secondaryCta?: MaintainCta;
  note?: MaintainHeroNote;
  photo?: MaintainHeroPhoto;
  ticket?: MaintainTicket;
  /**
   * Legacy embedded facts strip (kept for backward compat). Public layout defaults to
   * the standalone `maintain_stats` section instead — leave `showFacts` off.
   */
  facts?: MaintainHeroFact[];
  showFacts?: boolean;
  factsStyle?: MaintainSurfaceStyle;
  /** Viewport height mode; default `full-1` (hero + next section). */
  heroHeight?: HeroHeight;
  styles?: MaintainStyles<MaintainHeroStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 2. maintain_stats                                                   */
/* ------------------------------------------------------------------ */

export type MaintainStatItem = {
  /** Numeric target the counter animates to */
  value?: number;
  /** Shown after the number, e.g. `+` or `×7` */
  suffix?: string;
  prefix?: string;
  label?: string;
  hidden?: boolean;
};

export type MaintainStatsStyleKey = 'value' | 'suffix' | 'label';

export type MaintainStatsContent = {
  items?: MaintainStatItem[];
  /** Count up from 0 when scrolled into view */
  animateCount?: boolean;
  durationMs?: number;
  columns?: number;
  gap?: string;
  itemStyle?: MaintainSurfaceStyle;
  dividerColor?: string;
  styles?: MaintainStyles<MaintainStatsStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 3. maintain_services                                                */
/* ------------------------------------------------------------------ */

export type MaintainServiceCard = {
  /** Anchor id (`om`, `amc`, `monitoring`, `engineering`) targeted by hero pillar links */
  id?: string;
  /** Badge over the photo, e.g. `01` */
  no?: string;
  image?: string;
  video?: string;
  alt?: string;
  icon?: string;
  iconImage?: string;
  /** Per-card accent colour (border, icon, tags, link) */
  accentColor?: string;
  title?: TextEl;
  body?: TextEl;
  tags?: string[];
  /** Link text, e.g. `Enquire about this service` */
  askLabel?: string;
  /** Relative consult / page URL */
  askHref?: string;
  hidden?: boolean;
};

export type MaintainServicesStyleKey =
  | 'no'
  | 'title'
  | 'body'
  | 'tag'
  | 'ask'
  | 'primaryBtn'
  | 'secondaryBtn';

export type MaintainServicesContent = {
  head?: MaintainHead;
  cards?: MaintainServiceCard[];
  columns?: number;
  gap?: string;
  cardStyle?: MaintainSurfaceStyle;
  imageHeight?: string;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  buttons?: MaintainCta[];
  styles?: MaintainStyles<MaintainServicesStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 3. maintain_assets                                                  */
/* ------------------------------------------------------------------ */

export type MaintainAssetItem = {
  icon?: string;
  iconImage?: string;
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type MaintainAssetsStyleKey = 'title' | 'body';

export type MaintainAssetsContent = {
  head?: MaintainHead;
  items?: MaintainAssetItem[];
  columns?: number;
  /** Dark rounded panel that wraps the heading + grid */
  panelStyle?: MaintainSurfaceStyle;
  panelRadius?: string;
  itemDividerColor?: string;
  iconBg?: string;
  iconColor?: string;
  iconRadius?: string;
  styles?: MaintainStyles<MaintainAssetsStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 4. maintain_field                                                   */
/* ------------------------------------------------------------------ */

export type MaintainFieldItem = {
  image?: string;
  video?: string;
  alt?: string;
  caption?: string;
  subCaption?: string;
  hidden?: boolean;
};

export type MaintainFieldStyleKey = 'caption' | 'subCaption';

export type MaintainFieldContent = {
  head?: MaintainHead;
  items?: MaintainFieldItem[];
  columns?: number;
  gap?: string;
  /** CSS aspect-ratio for each photo, e.g. `3/4` */
  aspectRatio?: string;
  imageRadius?: string;
  imageStyle?: MaintainSurfaceStyle;
  styles?: MaintainStyles<MaintainFieldStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 5. maintain_process (AMC plan + interactive extras)                 */
/* ------------------------------------------------------------------ */

export type MaintainProcessCheck = {
  /** Bold lead-in, e.g. `Site survey` */
  title?: string;
  body?: string;
  hidden?: boolean;
};

export type MaintainProcessExtra = 'none' | 'visits' | 'fault';

export type MaintainProcessStep = {
  num?: string;
  /** Small label above the title, e.g. `At the start` */
  kicker?: string;
  title?: TextEl;
  checks?: MaintainProcessCheck[];
  /** Inner SVG markup (viewBox 0 0 120 72) for the animated step illustration */
  art?: string;
  artHidden?: boolean;
  /** Which interactive block renders at the bottom of the card */
  extra?: MaintainProcessExtra;
  accentColor?: string;
  hidden?: boolean;
};

export type MaintainVisitItem = {
  /** Button label, e.g. `Visit 1` */
  label?: string;
  /** Text shown under the buttons when this visit is selected */
  say?: string;
  hidden?: boolean;
};

export type MaintainVisitsConfig = {
  hidden?: boolean;
  /** `aria-label` on the visit button group */
  ariaLabel?: string;
  items?: MaintainVisitItem[];
  /** Index (0-based) selected on load */
  defaultIndex?: number;
  activeColor?: string;
  buttonBg?: string;
  buttonColor?: string;
};

export type MaintainFaultConfig = {
  hidden?: boolean;
  /** Button label, e.g. `▶ See a fault example` */
  tryLabel?: string;
  /** `aria-label` / live region label for the flow */
  flowAriaLabel?: string;
  /** Flow step labels lit up in sequence */
  steps?: string[];
  startDelayMs?: number;
  stepDelayMs?: number;
  buttonBg?: string;
  buttonColor?: string;
};

export type MaintainProcessStyleKey =
  | 'stepNum'
  | 'kicker'
  | 'title'
  | 'checkTitle'
  | 'checkBody'
  | 'visitButton'
  | 'visitSay'
  | 'tryButton'
  | 'flowStep'
  | 'note';

export type MaintainProcessContent = {
  head?: MaintainHead;
  steps?: MaintainProcessStep[];
  columns?: number;
  gap?: string;
  cardStyle?: MaintainSurfaceStyle;
  visits?: MaintainVisitsConfig;
  fault?: MaintainFaultConfig;
  /** Footnote under the steps, e.g. "Illustrative plan…" */
  note?: TextEl;
  styles?: MaintainStyles<MaintainProcessStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 6. maintain_testimonial                                             */
/* ------------------------------------------------------------------ */

export type MaintainTestimonialStyleKey = 'quote' | 'author' | 'role';

export type MaintainTestimonialContent = {
  /** Quote text (no surrounding quote marks; the opening mark is decorative) */
  quote?: TextEl;
  author?: string;
  /** Role · company, shown after the author name */
  role?: string;
  /** Decorative opening-quote colour */
  quoteMarkColor?: string;
  ariaLabel?: string;
  styles?: MaintainStyles<MaintainTestimonialStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 7. maintain_why                                                     */
/* ------------------------------------------------------------------ */

export type MaintainWhyItem = {
  num?: string;
  title?: TextEl;
  body?: TextEl;
  hidden?: boolean;
};

export type MaintainWhyStyleKey = 'num' | 'title' | 'body';

export type MaintainWhyContent = {
  head?: MaintainHead;
  items?: MaintainWhyItem[];
  columns?: number;
  gap?: string;
  /** Border colour of the rule above each reason */
  ruleColor?: string;
  cardStyle?: MaintainSurfaceStyle;
  styles?: MaintainStyles<MaintainWhyStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 8. maintain_faq                                                     */
/* ------------------------------------------------------------------ */

export type MaintainFaqItem = {
  question?: string;
  answer?: string;
  /** Open by default (first item in the HTML) */
  open?: boolean;
  hidden?: boolean;
};

export type MaintainServiceSchema = {
  /** Emit a `Service` JSON-LD block alongside the FAQPage */
  enabled?: boolean;
  name?: string;
  serviceType?: string;
  description?: string;
  areaServed?: string;
};

export type MaintainFaqStyleKey = 'question' | 'answer';

export type MaintainFaqContent = {
  head?: MaintainHead;
  items?: MaintainFaqItem[];
  /** Heading column stays pinned while the accordion scrolls */
  stickyHead?: boolean;
  /** Emit FAQPage JSON-LD from these items */
  emitJsonLd?: boolean;
  serviceSchema?: MaintainServiceSchema;
  itemStyle?: MaintainSurfaceStyle;
  styles?: MaintainStyles<MaintainFaqStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* 9. maintain_cta                                                     */
/* ------------------------------------------------------------------ */

export type MaintainPairLink = {
  label?: string;
  tag?: string;
  href?: string;
  hidden?: boolean;
};

export type MaintainCtaStyleKey = 'title' | 'body' | 'pairsHeading' | 'pairLink' | 'pairTag';

export type MaintainCtaContent = {
  eyebrow?: MaintainEyebrow;
  /** HTML allowed — wrap the accent words in `<em>…</em>` */
  title?: TextEl;
  body?: TextEl;
  buttons?: CtaButton[];
  bgImage?: string;
  pairsHeading?: string;
  pairs?: MaintainPairLink[];
  pairsHidden?: boolean;
  pairsStyle?: MaintainSurfaceStyle;
  /** Mobile sticky call / quote bar */
  stickyCta?: boolean;
  stickyCallLabel?: string;
  stickyCallHref?: string;
  stickyQuoteLabel?: string;
  stickyQuoteHref?: string;
  styles?: MaintainStyles<MaintainCtaStyleKey>;
  box?: MaintainBox;
};

/* ------------------------------------------------------------------ */
/* Default builders                                                    */
/* ------------------------------------------------------------------ */

export function defaultMaintainPillar(): MaintainPillar {
  return { icon: ICON_OM_CHECK, label: 'New service pillar', href: '#services' };
}

export function defaultMaintainTicketItem(): MaintainTicketItem {
  return { time: '00:00', text: 'New ticket event' };
}

export function defaultMaintainServiceCard(): MaintainServiceCard {
  return {
    id: '',
    no: '05',
    image: MAINTAIN_MEDIA.serviceOm,
    alt: '',
    icon: ICON_OM_CHECK,
    accentColor: '#B84608',
    title: { text: 'New service' },
    body: { text: 'Describe what this service covers.' },
    tags: ['Tag one', 'Tag two'],
    askLabel: 'Enquire about this service',
    askHref: MAINTAIN_CONSULT_HREF,
  };
}

export function defaultMaintainAssetItem(): MaintainAssetItem {
  return {
    icon: ICON_BUILDING,
    title: { text: 'New asset type' },
    body: { text: 'Explain how Zigma maintains this equipment.' },
  };
}

export function defaultMaintainFieldItem(): MaintainFieldItem {
  return {
    image: MAINTAIN_MEDIA.field1,
    alt: 'Zigma engineer at work on site',
    caption: 'Field service',
    subCaption: 'On-site visit',
  };
}

export function defaultMaintainProcessCheck(): MaintainProcessCheck {
  return { title: 'Check', body: 'Describe what happens here.' };
}

export function defaultMaintainProcessStep(): MaintainProcessStep {
  return {
    num: '4',
    kicker: 'New phase',
    title: { text: 'New step' },
    checks: [defaultMaintainProcessCheck()],
    art: ART_SETUP,
    extra: 'none',
    accentColor: '#B84608',
  };
}

export function defaultMaintainVisitItem(): MaintainVisitItem {
  return { label: 'Visit', say: 'Describe this visit.' };
}

export function defaultMaintainWhyItem(): MaintainWhyItem {
  return {
    num: '07',
    title: { text: 'New reason' },
    body: { text: 'Explain why customers choose Zigma for this.' },
  };
}

export function defaultMaintainFaqItem(): MaintainFaqItem {
  return { question: 'New question?', answer: 'Write the answer here.' };
}

export function defaultMaintainTicket(): MaintainTicket {
  return {
    ariaLabel: 'Example service ticket',
    title: 'Example service ticket',
    items: [
      { time: '02:04', text: 'Alarm raised: inverter fault' },
      { time: '02:06', text: 'Engineer assigned' },
      { time: '02:41', text: 'On site, fault found' },
      { time: '03:15', text: 'Back online' },
    ],
    footnote: 'Illustrative timeline',
    animate: true,
    startDelayMs: MAINTAIN_TICKET_DEFAULTS.startDelayMs,
    stepDelayMs: MAINTAIN_TICKET_DEFAULTS.stepDelayMs,
  };
}

export function defaultMaintainVisits(): MaintainVisitsConfig {
  return {
    ariaLabel: 'Choose a visit',
    defaultIndex: 0,
    items: [
      { label: 'Visit 1', say: 'Visit 1: months 1 to 3, then your first report.' },
      { label: 'Visit 2', say: 'Visit 2: months 4 to 6, then your second report.' },
      { label: 'Visit 3', say: 'Visit 3: months 7 to 9, then your third report.' },
      { label: 'Visit 4', say: 'Visit 4: months 10 to 12, then your fourth report.' },
    ],
  };
}

export function defaultMaintainFault(): MaintainFaultConfig {
  return {
    tryLabel: '▶ See a fault example',
    flowAriaLabel: 'Fault response flow',
    steps: ['Alarm', 'Engineer assigned', 'Fixed'],
    startDelayMs: MAINTAIN_FAULT_DEFAULTS.startDelayMs,
    stepDelayMs: MAINTAIN_FAULT_DEFAULTS.stepDelayMs,
  };
}

export function defaultMaintainHeroContent(): MaintainHeroContent {
  return {
    showFacts: false,
    heroHeight: 'full-1',
    eyebrow: { text: 'Engineering Operations & Lifecycle Services', tone: 'cyan' },
    title: { text: 'O&amp;M, AMC<br><em>&amp; Service</em>' },
    lead: { text: 'Keep every system reliable, from the first day to the last.' },
    pillars: [
      { icon: ICON_OM_CHECK, label: 'Operations & Maintenance (O&M)', href: '#om' },
      { icon: ICON_AMC_CALENDAR, label: 'Annual Maintenance Contracts (AMC)', href: '#amc' },
      { icon: ICON_MONITORING, label: 'Remote Monitoring', href: '#monitoring' },
      { icon: ICON_WRENCH, label: 'Engineering Support', href: '#engineering' },
    ],
    primaryCta: { label: 'Request For AMC - O&M Support', href: MAINTAIN_CONSULT_HREF, variant: 'primary' },
    secondaryCta: { label: 'Call an engineer', href: 'tel:+919590137666', variant: 'ghost' },
    note: {
      before: 'Call ',
      phoneLabel: '+91 95901 37666',
      phoneHref: 'tel:+919590137666',
      after: ' · Mon–Sat, 9:30–18:30 IST',
    },
    photo: {
      image: MAINTAIN_MEDIA.hero,
      alt: 'Electrician testing an electrical panel with a multimeter',
      offsetColor: '#FF6B1A',
      aspectRatio: '759/643',
    },
    ticket: defaultMaintainTicket(),
    facts: [
      { value: '20+', label: 'Years of power engineering, since 2006' },
      { value: '1500+', label: 'Projects delivered across India' },
      { value: '100+', label: 'Certified engineers' },
      { value: '24×7', label: 'Service and support' },
    ],
  };
}

export function defaultMaintainStatItem(): MaintainStatItem {
  return { value: 100, suffix: '+', label: 'New statistic' };
}

export function defaultMaintainStatsContent(): MaintainStatsContent {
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
  };
}

export function defaultMaintainServicesContent(): MaintainServicesContent {
  return {
    columns: 2,
    head: {
      align: 'center',
      eyebrow: { text: 'Our services', tone: 'cyan' },
      title: { text: 'Four services, <em>one accountable team</em>' },
      body: {
        text: 'Choose a single service or combine them in one contract with one escalation path.',
      },
    },
    cards: [
      {
        id: 'om',
        no: '01',
        image: MAINTAIN_MEDIA.serviceOm,
        alt: 'Technician performing operations and maintenance on industrial equipment',
        icon: ICON_OM_CHECK,
        accentColor: '#B84608',
        title: { text: 'Operations & Maintenance (O&M)' },
        body: {
          text: 'Preventive and corrective maintenance for solar plants, electrical infrastructure, UPS systems, and industrial assets.',
        },
        tags: ['Preventive', 'Corrective', 'Solar & UPS'],
        askLabel: 'Enquire about this service',
        askHref: '/?consult=1&consult_subject=O%26M%20Support',
      },
      {
        id: 'amc',
        no: '02',
        image: MAINTAIN_MEDIA.serviceAmc,
        alt: 'Engineer inspecting equipment under an annual maintenance contract',
        icon: ICON_AMC_CALENDAR,
        accentColor: '#087352',
        title: { text: 'Annual Maintenance Contracts (AMC)' },
        body: {
          text: 'Flexible AMC programs providing scheduled inspections, maintenance, and priority technical support.',
        },
        tags: ['Scheduled inspections', 'Maintenance', 'Priority support'],
        askLabel: 'Enquire about this service',
        askHref: '/?consult=1&consult_subject=Annual%20Maintenance%20Contract',
      },
      {
        id: 'monitoring',
        no: '03',
        image: MAINTAIN_MEDIA.serviceMonitoring,
        alt: 'Remote monitoring screens showing system health',
        icon: ICON_MONITORING,
        accentColor: '#076A8D',
        title: { text: 'Remote Monitoring & Diagnostics' },
        body: {
          text: '24×7 system monitoring, predictive maintenance, fault detection, and performance reporting.',
        },
        tags: ['24×7 monitoring', 'Fault detection', 'Reports'],
        askLabel: 'Enquire about this service',
        askHref: '/?consult=1&consult_subject=Remote%20Monitoring',
      },
      {
        id: 'engineering',
        no: '04',
        image: MAINTAIN_MEDIA.serviceEngineering,
        alt: 'Engineering support technician working on electrical systems',
        icon: ICON_WRENCH,
        accentColor: '#5B4BD6',
        title: { text: 'Engineering Support Services' },
        body: {
          text: 'Technical audits, troubleshooting, modernization, retrofits, documentation, and lifecycle engineering support.',
        },
        tags: ['Audits', 'Retrofits', 'Documentation'],
        askLabel: 'Enquire about this service',
        askHref: '/?consult=1&consult_subject=Engineering%20Support',
      },
    ],
    buttons: [
      { label: 'Request For AMC - O&M Support', href: MAINTAIN_CONSULT_HREF, variant: 'primary' },
      { label: 'Contact our team', href: '/contact', variant: 'line' },
    ],
    box: { tone: 'dark' },
  };
}

export function defaultMaintainAssetsContent(): MaintainAssetsContent {
  return {
    columns: 3,
    head: {
      align: 'left',
      eyebrow: { text: 'What we maintain', tone: 'cyan' },
      title: { text: 'Every system on your site, <em>under one contract</em>' },
      body: {
        text: 'From solar roofs to UPS rooms, we service the equipment that keeps your operation running.',
      },
    },
    items: [
      {
        icon: ICON_SOLAR,
        title: { text: 'Solar plants' },
        body: {
          text: 'Performance monitoring, cleaning schedules, inverter checks and yield reports for rooftop and ground-mount plants.',
        },
      },
      {
        icon: ICON_UPS_BATTERY,
        title: { text: 'UPS systems and batteries' },
        body: {
          text: 'Scheduled servicing, battery testing and replacement, so backup power works when the grid does not.',
        },
      },
      {
        icon: ICON_BOLT,
        title: { text: 'Battery energy storage' },
        body: {
          text: 'Health checks, thermal inspections and software updates for BESS, with remote monitoring.',
        },
      },
      {
        icon: ICON_EV_CHARGER,
        title: { text: 'EV chargers' },
        body: {
          text: 'Charger repair, OCPP load management and remote monitoring for campus, fleet and public sites.',
        },
      },
      {
        icon: ICON_BUILDING,
        title: { text: 'Electrical infrastructure' },
        body: { text: 'Panels, protection and distribution, inspected and tested on a planned schedule.' },
      },
      {
        icon: ICON_CHIP,
        title: { text: 'Industrial power electronics' },
        body: { text: 'Rectifiers, converters and drives, with diagnostics, repair and retrofit support.' },
      },
    ],
  };
}

export function defaultMaintainFieldContent(): MaintainFieldContent {
  return {
    columns: 3,
    aspectRatio: '3/4',
    head: {
      align: 'left',
      eyebrow: { text: 'In the field', tone: 'cyan' },
      title: { text: 'Engineers on site, <em>systems under watch</em>' },
      body: { text: 'Preventive visits, live monitoring and fast repair.' },
    },
    items: [
      {
        image: MAINTAIN_MEDIA.field1,
        alt: 'Technician working on an electrical panel with a screwdriver',
        caption: 'Preventive maintenance',
        subCaption: 'Scheduled inspection visit',
      },
      {
        image: MAINTAIN_MEDIA.field2,
        alt: 'Performance graphs on a laptop screen',
        caption: 'Remote monitoring',
        subCaption: '24×7 diagnostics',
      },
      {
        image: MAINTAIN_MEDIA.field3,
        alt: 'Technician in a hard hat doing electrical installation',
        caption: 'Corrective repair',
        subCaption: 'Fault fixing on site',
      },
    ],
    box: { bgColor: '#F0F7FB' },
  };
}

export function defaultMaintainProcessContent(): MaintainProcessContent {
  return {
    columns: 3,
    head: {
      align: 'center',
      eyebrow: { text: 'How an AMC works', tone: 'cyan' },
      title: { text: 'Your AMC year in <em>three simple steps</em>' },
      body: {
        text: 'We set it up once, service your site every three months, and stay on call all year.',
      },
    },
    steps: [
      {
        num: '1',
        kicker: 'At the start',
        title: { text: 'We set up your contract' },
        accentColor: '#B84608',
        art: ART_SETUP,
        extra: 'none',
        checks: [
          { title: 'Site survey', body: 'We list your equipment and record its condition.' },
          { title: 'Agreed plan', body: 'You approve what is covered and how fast we respond.' },
        ],
      },
      {
        num: '2',
        kicker: 'Every 3 months',
        title: { text: 'We visit and report' },
        accentColor: '#087352',
        art: ART_VISIT,
        extra: 'visits',
        checks: [
          { title: 'Preventive visit', body: 'Certified engineers inspect and service your equipment.' },
          { title: 'Service report', body: 'You get findings and upgrade advice.' },
        ],
      },
      {
        num: '3',
        kicker: 'Any time, 24×7',
        title: { text: 'We watch and respond' },
        accentColor: '#2F6FE4',
        art: ART_WATCH,
        extra: 'fault',
        checks: [
          { title: 'Remote monitoring', body: 'System alarms are tracked day and night.' },
          { title: 'Fault response', body: 'When something fails, you get priority repair.' },
        ],
      },
    ],
    visits: defaultMaintainVisits(),
    fault: defaultMaintainFault(),
    note: {
      text: 'Illustrative plan. Visit frequency, scope and response times are agreed in your AMC.',
    },
    box: { bgColor: '#D3E6F6' },
  };
}

export function defaultMaintainTestimonialContent(): MaintainTestimonialContent {
  return {
    ariaLabel: 'Customer testimonial',
    quote: {
      text: 'When our UPS failed at 2 AM, Zigma’s engineer was on-site before our own maintenance team could even respond. That’s twenty years of reliability, not luck.',
    },
    author: 'Rajesh Iyer',
    role: 'Plant Head, Precision Auto Components',
    quoteMarkColor: '#FF6B1A',
    box: { tone: 'dark' },
  };
}

export function defaultMaintainWhyContent(): MaintainWhyContent {
  return {
    columns: 2,
    head: {
      align: 'left',
      eyebrow: { text: 'Why Zigma', tone: 'cyan' },
      title: { text: 'One partner. <em>One responsibility.</em>' },
      body: { text: 'Power infrastructure is more reliable when every system works as one.' },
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
    ruleColor: '#C3D3E0',
    box: { bgColor: '#F0F7FB' },
  };
}

export function defaultMaintainFaqContent(): MaintainFaqContent {
  return {
    emitJsonLd: true,
    stickyHead: true,
    serviceSchema: {
      enabled: true,
      name: 'AMC, O&M and Engineering Support Services',
      serviceType: 'Operations, maintenance, remote monitoring and engineering support',
      description:
        'Zigma Technologies provides operations and maintenance, annual maintenance contracts, 24×7 remote monitoring and engineering support for solar plants, UPS, BESS, EV chargers and industrial electrical systems across India.',
      areaServed: 'IN',
    },
    head: {
      align: 'left',
      eyebrow: { text: 'Questions', tone: 'cyan' },
      title: { text: 'AMC and O&M questions <em>we hear most</em>' },
      body: { text: 'Can’t find yours? Call +91 95901 37666.' },
    },
    items: [
      {
        question: 'What is an Annual Maintenance Contract (AMC)?',
        answer:
          'An AMC is a yearly service agreement. It covers scheduled inspections, preventive maintenance and priority technical support for your equipment, so problems are found and fixed before they stop production.',
        open: true,
      },
      {
        question: 'Which equipment do you maintain?',
        answer:
          'We maintain solar plants, UPS systems and battery banks, battery energy storage systems, EV chargers, electrical infrastructure and industrial power electronics. Ask us about other equipment on your site.',
      },
      {
        question: 'What is the difference between O&M and AMC?',
        answer:
          'O&M is the day-to-day operation and upkeep of an asset, including preventive and corrective work. An AMC is the contract that sets the schedule, scope and response terms for that work over a year.',
      },
      {
        question: 'Can you monitor my systems remotely?',
        answer:
          'Yes. Remote monitoring and diagnostics give 24×7 visibility of system health, with fault detection, predictive maintenance and performance reports. What can be monitored depends on your equipment and its communication ports.',
      },
      {
        question: 'Do you maintain equipment you did not install?',
        answer:
          'Often yes. We start with a site survey and health check to record the condition of the equipment, then agree a maintenance scope around it.',
      },
      {
        question: 'How do I request AMC or O&M support?',
        answer:
          'Use the enquiry button or call +91 95901 37666. Share your equipment list and site location, and an engineer will come back with a scope and a proposal.',
      },
    ],
  };
}

export function defaultMaintainCtaContent(): MaintainCtaContent {
  return {
    title: { text: 'Ready to keep your plant running and <em>protect your uptime?</em>' },
    body: {
      text: 'Share your equipment list and site location. Our engineers will come back with a maintenance scope and proposal.',
    },
    buttons: [
      { label: 'Request For AMC - O&M Support', href: MAINTAIN_CONSULT_HREF, variant: 'primary' },
      { label: 'Call +91 95901 37666', href: 'tel:+919590137666', variant: 'ghost' },
    ],
    bgImage: '',
    pairsHeading: 'Pairs well with',
    pairs: [
      { label: 'Battery energy storage', tag: 'BESS', href: '/products?category=bess' },
      { label: 'Solar EPC and O&M', tag: 'Generate', href: '/solar_solution' },
      { label: 'UPS and power continuity', tag: 'Protect', href: '/power_solution' },
    ],
    stickyCta: true,
    stickyCallLabel: 'Call now',
    stickyCallHref: 'tel:+919590137666',
    stickyQuoteLabel: 'Get a quote',
    stickyQuoteHref: MAINTAIN_CONSULT_HREF,
    box: { tone: 'dark' },
  };
}

export function defaultMaintainSectionContent(type: string): Record<string, unknown> | null {
  switch (type) {
    case 'maintain_hero':
      return defaultMaintainHeroContent() as Record<string, unknown>;
    case 'maintain_stats':
      return defaultMaintainStatsContent() as Record<string, unknown>;
    case 'maintain_services':
      return defaultMaintainServicesContent() as Record<string, unknown>;
    case 'maintain_assets':
      return defaultMaintainAssetsContent() as Record<string, unknown>;
    case 'maintain_field':
      return defaultMaintainFieldContent() as Record<string, unknown>;
    case 'maintain_process':
      return defaultMaintainProcessContent() as Record<string, unknown>;
    case 'maintain_testimonial':
      return defaultMaintainTestimonialContent() as Record<string, unknown>;
    case 'maintain_why':
      return defaultMaintainWhyContent() as Record<string, unknown>;
    case 'maintain_faq':
      return defaultMaintainFaqContent() as Record<string, unknown>;
    case 'maintain_cta':
      return defaultMaintainCtaContent() as Record<string, unknown>;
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

/** Rewrite missing local placeholder paths so already-seeded DB rows still show HTML media. */
function remapMaintainPlaceholders(value: unknown): unknown {
  if (typeof value === 'string') {
    const key = value.trim();
    if (Object.prototype.hasOwnProperty.call(MAINTAIN_PLACEHOLDER_REMAP, key)) {
      return MAINTAIN_PLACEHOLDER_REMAP[key];
    }
    return value;
  }
  if (Array.isArray(value)) return value.map(remapMaintainPlaceholders);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = remapMaintainPlaceholders(v);
    }
    return out;
  }
  return value;
}

export function withMaintainDefaults<T extends object>(type: MaintainSectionType, raw: unknown): T {
  const rec = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const base = defaultMaintainSectionContent(type) || {};
  const merged = mergeRecord(base, rec);
  return remapMaintainPlaceholders(merged) as T;
}

/* ------------------------------------------------------------------ */
/* Page seed for /maintain                                             */
/* ------------------------------------------------------------------ */

export const MAINTAIN_SLUG = 'maintain';

export const MAINTAIN_PAGE_META = {
  title: 'O&M, AMC and Service',
  meta_title: 'O&M, AMC and Service | Zigma Technologies',
  meta_description:
    'Zigma Technologies provides operations and maintenance, annual maintenance contracts, 24×7 remote monitoring and engineering support for solar plants, UPS, BESS, EV chargers and industrial electrical systems across India.',
};

export const MAINTAIN_SEED_SECTIONS = [
  {
    type: 'maintain_hero' as const,
    section_key: 'top',
    title: 'Hero — O&M, AMC & Service',
    content_json: defaultMaintainHeroContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_stats' as const,
    section_key: 'stats',
    title: 'Stats bar',
    content_json: defaultMaintainStatsContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_services' as const,
    section_key: 'services',
    title: 'Our Services — O&M, AMC, Monitoring, Engineering',
    content_json: defaultMaintainServicesContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_assets' as const,
    section_key: 'applications',
    title: 'What We Maintain — Assets',
    content_json: defaultMaintainAssetsContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_field' as const,
    section_key: 'field',
    title: 'In the Field — Gallery',
    content_json: defaultMaintainFieldContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_process' as const,
    section_key: 'process',
    title: 'How an AMC Works — Process',
    content_json: defaultMaintainProcessContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_testimonial' as const,
    section_key: 'testimonial',
    title: 'Customer Testimonial',
    content_json: defaultMaintainTestimonialContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_why' as const,
    section_key: 'why',
    title: 'Why Zigma',
    content_json: defaultMaintainWhyContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_faq' as const,
    section_key: 'faq',
    title: 'FAQ — AMC and O&M Questions',
    content_json: defaultMaintainFaqContent() as Record<string, unknown>,
  },
  {
    type: 'maintain_cta' as const,
    section_key: 'contact',
    title: 'CTA — Request AMC - O&M Support',
    content_json: defaultMaintainCtaContent() as Record<string, unknown>,
  },
];
