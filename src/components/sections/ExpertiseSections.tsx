'use client';

/* eslint-disable @next/next/no-img-element */

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ElementType,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { AzVideo } from '@/components/sections/AboutSections';
import { LgBackground } from '@/components/sections/LegacySections';
import {
  elementCss,
  mediaSrc,
  mergeStyle,
  orbCss,
  sanitizeSvg,
  sectionBoxCss,
  svgMarkup,
  type ElementStyle,
  type TextEl,
} from '@/lib/about-sections';
import { appHref } from '@/lib/base-path';
import {
  defaultExpertiseLevels,
  withExpertiseDefaults,
  type ExpertiseBox,
  type ExpertiseCapabilitiesContent,
  type ExpertiseConsultationContent,
  type ExpertiseCta,
  type ExpertiseCtaContent,
  type ExpertiseEyebrow,
  type ExpertiseFoundationContent,
  type ExpertiseHead,
  type ExpertiseHeroContent,
  type ExpertiseHeroStyleKey,
  type ExpertiseLevel,
  type ExpertiseOrbit,
  type ExpertiseOrbitChipPosition,
  type ExpertiseProblemsContent,
  type ExpertiseProcessContent,
  type ExpertiseSectionType,
  type ExpertiseStatsContent,
  type ExpertiseStatsStyleKey,
  type ExpertiseStyles,
  type ExpertiseSurfaceStyle,
} from '@/lib/expertise-sections';
import { heroHeightClass } from '@/lib/hero-height';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

type SectionProps = { content: Record<string, unknown>; sectionKey?: string | null };

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const EXPERTISE_FALLBACK_HREF = '/contact';

function clean(v?: string | null): string | undefined {
  const s = (v ?? '').trim();
  return s || undefined;
}

/** Number from JSON content (accepts numeric strings); falls back when missing / not finite. */
function num(v: unknown, fallback: number): number {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : fallback;
}

function hrefOf(value: unknown, fallback = '#'): string {
  const s = String(value ?? '').trim();
  if (!s) return fallback;
  if (s.startsWith('#') || s.startsWith('tel:') || s.startsWith('mailto:') || /^https?:\/\//i.test(s)) {
    return s;
  }
  return appHref(s);
}

function elStyle(s?: ElementStyle): CSSProperties | undefined {
  if (!s) return undefined;
  const css = elementCss(s);
  return css && Object.keys(css).length ? css : undefined;
}

/** Admin HTML (title `<em>` etc.): strip scripts, inline handlers, javascript: links and embeds. */
function safeHtml(html: string): string {
  return sanitizeSvg(html).replace(/<\/?(iframe|object|embed|link|meta|style)\b[^>]*>/gi, '');
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(REDUCED_MOTION_QUERY);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  );
}

function useDocumentHidden(): boolean {
  return useSyncExternalStore(
    (cb) => {
      document.addEventListener('visibilitychange', cb);
      return () => document.removeEventListener('visibilitychange', cb);
    },
    () => document.hidden,
    () => false
  );
}

function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

/** In-page `#anchor` links scroll smoothly (instant for reduced-motion users). */
function scrollToHash(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (!href.startsWith('#') || href.length < 2) return;
  let target: HTMLElement | null = null;
  try {
    target = document.getElementById(decodeURIComponent(href.slice(1)));
  } catch {
    target = null;
  }
  if (!target) return;
  e.preventDefault();
  const reduce = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  try {
    window.history.replaceState(null, '', href);
  } catch {
    /* ignore */
  }
}

function ExpAnchor({
  href,
  className,
  style,
  newTab = false,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  newTab?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      style={style}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      onClick={(e) => scrollToHash(e, href)}
    >
      {children}
    </a>
  );
}

/* ---- scoped CSS (hover states, mobile padding, column overrides) ---- */

function safeVal(v: string): string {
  return v.replace(/[{}<>;]/g, '').trim();
}

function cssText(css?: CSSProperties | Record<string, unknown>): string {
  if (!css) return '';
  return Object.entries(css)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => {
      const prop = k.startsWith('--') ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      return `${prop}:${safeVal(String(v))}`;
    })
    .join(';');
}

function scope(id: string): string {
  return `.exp-page [id="${id.replace(/["\\\]\n\r]/g, '')}"]`;
}

function hoverRule(selector: string, s?: ExpertiseSurfaceStyle): string {
  if (!s) return '';
  const decl: string[] = [];
  if (clean(s.hoverBackground)) decl.push(`background:${safeVal(s.hoverBackground!)}!important`);
  if (s.hoverLift) decl.push('transform:translateY(-4px)');
  return decl.length ? `${selector}:hover{${decl.join(';')}}` : '';
}

function desktopRule(minWidth: number, selector: string, decl: string): string {
  return `@media (min-width:${minWidth}px){${selector}{${decl}}}`;
}

function columnsRule(sel: string, cols: number, designCols: number): string {
  return cols > 0 && cols !== designCols
    ? desktopRule(1081, sel, `grid-template-columns:repeat(${Math.round(cols)},minmax(0,1fr))`)
    : '';
}

function ScopedCss({ css }: { css: string }) {
  if (!css.trim()) return null;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

/* ---- section box / backdrop ---- */

const PATTERN_CLASS: Record<string, string> = {
  grid: ' az-pattern-grid',
  'grid-fade': ' az-pattern-grid-fade',
  'grid-fade-top': ' az-pattern-grid-fade-top',
};

function hasBackdrop(box?: ExpertiseBox): boolean {
  if (!box) return false;
  if (mediaSrc(box.bgVideo)) return true;
  if (
    box.bgMedia &&
    !box.bgMedia.hidden &&
    ((box.bgMedia.items?.length ?? 0) > 0 || (box.bgMedia.mobileItems?.length ?? 0) > 0)
  ) {
    return true;
  }
  if (box.pattern && box.pattern !== 'none') return true;
  if ((box.orbs?.length ?? 0) > 0) return true;
  return false;
}

function boxStyle(box?: ExpertiseBox): CSSProperties {
  if (!box) return {};
  const css = { ...sectionBoxCss(box) } as Record<string, unknown>;
  for (const k of Object.keys(css)) if (k.startsWith('--az-')) delete css[k];
  if (clean(box.bg)) css.background = box.bg!.trim();
  if (clean(box.paddingTop)) css.paddingTop = box.paddingTop!.trim();
  if (clean(box.paddingBottom)) css.paddingBottom = box.paddingBottom!.trim();
  if (clean(box.accentPrimary)) css['--orange'] = box.accentPrimary!.trim();
  if (clean(box.accentSecondary)) {
    css['--accent'] = box.accentSecondary!.trim();
    css['--accent-lt'] = box.accentSecondary!.trim();
    css['--accent-dk'] = box.accentSecondary!.trim();
  }
  if (clean(box.accentHighlight)) css['--cyan'] = box.accentHighlight!.trim();
  if (clean(box.fontDisplay)) css['--f-display'] = box.fontDisplay!.trim();
  if (clean(box.fontBody)) css['--f-body'] = box.fontBody!.trim();
  if (clean(box.fontMono)) css['--f-mono'] = box.fontMono!.trim();
  if (hasBackdrop(box)) {
    css.position = 'relative';
    css.overflow = 'clip';
  }
  return css as CSSProperties;
}

/** Mobile padding / bg-position overrides and glass blur, scoped to this section's id. */
function boxCss(id: string, box?: ExpertiseBox): string {
  if (!box) return '';
  const out: string[] = [];
  const mob: string[] = [];
  const pt = clean(box.paddingTopMobile);
  const pb = clean(box.paddingBottomMobile);
  if (pt) mob.push(`padding-top:${safeVal(pt)}!important`);
  if (pb) mob.push(`padding-bottom:${safeVal(pb)}!important`);
  if (clean(box.bgPositionMobile) && mediaSrc(box.bgImage)) {
    mob.push(`background-position:${safeVal(box.bgPositionMobile!)}!important`);
  }
  if (mob.length) out.push(`@media (max-width:760px){${scope(id)}{${mob.join(';')}}}`);
  if (clean(box.glassBlur)) {
    const b = `blur(${safeVal(box.glassBlur!)})`;
    out.push(`${scope(id)} .fchip,${scope(id)} .pairs{backdrop-filter:${b};-webkit-backdrop-filter:${b}}`);
  }
  return out.join('\n');
}

function wrapStyle(box?: ExpertiseBox, layer = true): CSSProperties | undefined {
  const css: CSSProperties = {};
  if (clean(box?.containerMaxWidth)) css.maxWidth = box!.containerMaxWidth!.trim();
  if (layer && hasBackdrop(box)) {
    css.position = 'relative';
    css.zIndex = 2;
  }
  return Object.keys(css).length ? css : undefined;
}

function ExpBackdrop({ box }: { box?: ExpertiseBox }) {
  if (!box) return null;
  const video = mediaSrc(box.bgVideo);
  const pattern = box.pattern && box.pattern !== 'none' ? box.pattern : null;
  const orbs = box.orbs || [];
  return (
    <>
      {video ? (
        <div aria-hidden="true" className="az-bg-video">
          <AzVideo src={video} poster={mediaSrc(box.bgImage)} />
          {clean(box.bgGradient) ? (
            <span className="az-bg-video-overlay" style={{ background: box.bgGradient }} />
          ) : null}
        </div>
      ) : null}
      <LgBackground bg={box.bgMedia} />
      {pattern ? (
        <div
          aria-hidden="true"
          className={`az-pattern${PATTERN_CLASS[pattern] ?? ''}`}
          style={
            {
              ...(box.patternColor ? { '--az-pattern-color': box.patternColor } : null),
              ...(box.patternSize ? { '--az-pattern-size': box.patternSize } : null),
            } as CSSProperties
          }
        />
      ) : null}
      {orbs.map((orb, i) => (
        <div key={i} aria-hidden="true" className={`az-orb${orb.drift ? ' az-orb--drift' : ''}`} style={orbCss(orb)} />
      ))}
    </>
  );
}

/** Section tone class: `box.tone` dark wins; light clears a dark design default. */
function toneClass(box: ExpertiseBox | undefined, base: string): string {
  const t = box?.tone;
  if (t === 'dark') return 'dark';
  if (t === 'light') return base === 'dark' ? '' : base;
  return base;
}

/**
 * Every section renders as `<div class="exp-page"><section id=sectionKey>…</section></div>`.
 * (`.exp-page` adds 64px bottom padding on phones for the sticky CTA — only the CTA section keeps it.)
 */
function Frame({
  id,
  box,
  baseClass,
  className,
  tone = '',
  css = '',
  reserveSticky = false,
  sectionProps,
  after,
  children,
}: {
  id: string;
  box?: ExpertiseBox;
  baseClass: 'hero' | 'sec' | 'zp' | 'cta' | 'facts';
  className?: string;
  tone?: string;
  css?: string;
  reserveSticky?: boolean;
  sectionProps?: {
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    onBlur?: (e: FocusEvent<HTMLElement>) => void;
  };
  after?: ReactNode;
  children: ReactNode;
}) {
  const tc = baseClass === 'sec' || baseClass === 'zp' ? toneClass(box, tone) : tone;
  const cls = [baseClass, tc, className].filter(Boolean).join(' ');
  return (
    <div className="exp-page" style={reserveSticky ? undefined : { paddingBottom: 0 }}>
      <section id={id} className={cls} style={boxStyle(box)} {...sectionProps}>
        <ScopedCss css={[boxCss(id, box), css].filter(Boolean).join('\n')} />
        <ExpBackdrop box={box} />
        {children}
      </section>
      {after}
    </div>
  );
}

function styleHidden(s?: ElementStyle): boolean {
  return Boolean(s?.hidden);
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(REDUCED_MOTION_QUERY).matches;
}

function useCountUp(ref: RefObject<HTMLElement | null>, enabled: boolean, durationMs: number): number {
  const [progress, setProgress] = useState(1);
  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    if (prefersReducedMotion() || navigator.webdriver || typeof IntersectionObserver === 'undefined') {
      raf = requestAnimationFrame(() => setProgress(1));
      return () => cancelAnimationFrame(raf);
    }
    const run = () => {
      const s = performance.now();
      const tick = (now: number) => {
        const g = Math.min((now - s) / durationMs, 1);
        setProgress(g);
        if (g < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        run();
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, enabled, durationMs]);
  return enabled ? progress : 1;
}

/* ---- surfaces (cards / panels) ---- */

function hasSurfaceMedia(s?: ExpertiseSurfaceStyle): boolean {
  return !!s && (!!mediaSrc(s.bgVideo) || !!clean(s.overlay));
}

function surfaceCss(s?: ExpertiseSurfaceStyle): CSSProperties {
  if (!s) return {};
  const css: Record<string, unknown> = {};
  const img = mediaSrc(s.bgImage);
  const layers: string[] = [];
  if (clean(s.bgGradient)) layers.push(s.bgGradient!.trim());
  if (img) layers.push(`url("${img.replace(/"/g, '%22')}") center/cover no-repeat`);
  if (layers.length) css.background = layers.join(', ');
  else if (clean(s.background)) css.background = s.background!.trim();
  if (clean(s.border)) css.border = s.border!.trim();
  if (clean(s.radius)) css.borderRadius = s.radius!.trim();
  if (clean(s.padding)) css.padding = s.padding!.trim();
  if (clean(s.shadow)) css.boxShadow = s.shadow!.trim();
  if (clean(s.backdropBlur)) {
    css.backdropFilter = `blur(${s.backdropBlur!.trim()})`;
    css.WebkitBackdropFilter = `blur(${s.backdropBlur!.trim()})`;
  }
  if (clean(s.textColor)) css.color = s.textColor!.trim();
  if (hasSurfaceMedia(s)) {
    css.position = 'relative';
    css.isolation = 'isolate';
    css.overflow = 'hidden';
  }
  if (s.hoverLift || clean(s.hoverBackground)) {
    css.transition = 'transform .25s, background .25s, box-shadow .25s, border-color .25s';
  }
  return css as CSSProperties;
}

function SurfaceMedia({ s }: { s?: ExpertiseSurfaceStyle }) {
  if (!s) return null;
  const vid = mediaSrc(s.bgVideo);
  if (!vid && !clean(s.overlay)) return null;
  const fill: CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    zIndex: -1,
    pointerEvents: 'none',
  };
  return (
    <>
      {vid ? (
        <video
          src={vid}
          poster={mediaSrc(s.bgImage) || undefined}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          style={{ ...fill, objectFit: 'cover' }}
        />
      ) : null}
      {clean(s.overlay) ? <span aria-hidden="true" style={{ ...fill, background: s.overlay }} /> : null}
    </>
  );
}

/* ---- text / eyebrow / buttons / icons ---- */

function Txt({
  el,
  tag,
  cls,
  base,
  css,
  html = false,
  allowTag = false,
}: {
  el?: TextEl;
  tag: ElementType;
  cls?: string;
  base?: ElementStyle;
  css?: CSSProperties;
  html?: boolean;
  allowTag?: boolean;
}) {
  if (!el || !el.text) return null;
  const merged = mergeStyle(base, el.style);
  if (merged.hidden) return null;
  const Tag = ((allowTag && el.tag) || tag) as ElementType;
  const style = { ...css, ...elStyle(merged) };
  const props = { className: cls, style: Object.keys(style).length ? style : undefined };
  return html ? (
    <Tag {...props} dangerouslySetInnerHTML={{ __html: safeHtml(el.text) }} />
  ) : (
    <Tag {...props}>{el.text}</Tag>
  );
}

function eyebrowColor(tone: ExpertiseEyebrow['tone'], dark: boolean): string | undefined {
  switch (tone) {
    case 'orange':
      return dark ? '#FF8A3D' : 'var(--orange)';
    case 'blue':
      return dark ? '#7FB0FF' : '#2563EB';
    case 'navy':
      return dark ? '#DCE8F8' : 'var(--navy-900)';
    default:
      return undefined;
  }
}

function Eyebrow({
  el,
  cls = 'kicker',
  dark = false,
  base,
}: {
  el?: ExpertiseEyebrow;
  cls?: 'kicker' | 'tag';
  dark?: boolean;
  base?: ElementStyle;
}) {
  if (!el || !el.text) return null;
  const merged = mergeStyle(base, el.style);
  if (merged.hidden) return null;
  const color = eyebrowColor(el.tone, dark);
  const style = { ...(color ? { color } : null), ...elStyle(merged) };
  return (
    <div className={cls} data-tone={el.tone || 'cyan'} style={Object.keys(style).length ? style : undefined}>
      {el.text}
    </div>
  );
}

function variantClass(v?: ExpertiseCta['variant'], fallback: 'primary' | 'ghost' | 'line' = 'primary'): string {
  const variant = v || fallback;
  if (variant === 'ghost') return 'btn btn-ghost';
  if (variant === 'line') return 'btn btn-line';
  return 'btn btn-primary';
}

function visibleCtas(list?: ExpertiseCta[]): ExpertiseCta[] {
  return (list || []).filter((b) => b && !b.hidden && b.label && !b.style?.hidden);
}

function BtnLink({
  cta,
  base,
  fallbackVariant = 'primary',
  fallbackHref = '#',
  css,
}: {
  cta?: ExpertiseCta;
  base?: ElementStyle;
  fallbackVariant?: 'primary' | 'ghost' | 'line';
  fallbackHref?: string;
  css?: CSSProperties;
}) {
  if (!cta || cta.hidden || !cta.label) return null;
  const merged = mergeStyle(base, cta.style);
  if (merged.hidden) return null;
  const style = { ...css, ...elStyle(merged) };
  return (
    <ExpAnchor
      href={hrefOf(cta.href, fallbackHref)}
      className={variantClass(cta.variant, fallbackVariant)}
      style={Object.keys(style).length ? style : undefined}
      newTab={cta.newTab}
    >
      {cta.label}
    </ExpAnchor>
  );
}

/** Buttons whose primary / non-primary variants take separate base styles. */
function BtnRow({
  buttons,
  className,
  primaryBase,
  otherBase,
}: {
  buttons?: ExpertiseCta[];
  className: string;
  primaryBase?: ElementStyle;
  otherBase?: ElementStyle;
}) {
  const list = visibleCtas(buttons);
  if (!list.length) return null;
  return (
    <div className={className}>
      {list.map((b, i) => (
        <BtnLink
          key={i}
          cta={b}
          base={(b.variant || 'primary') === 'primary' ? primaryBase : otherBase}
          fallbackHref={EXPERTISE_FALLBACK_HREF}
        />
      ))}
    </div>
  );
}

function Icon({
  svg,
  image,
  bg,
  color,
  radius,
}: {
  svg?: string;
  image?: string;
  bg?: string;
  color?: string;
  radius?: string;
}) {
  const style: CSSProperties = {
    ...(clean(bg) ? { background: bg!.trim() } : null),
    ...(clean(color) ? { color: color!.trim() } : null),
    ...(clean(radius) ? { borderRadius: radius!.trim() } : null),
  };
  const st = Object.keys(style).length ? style : undefined;
  const img = mediaSrc(image);
  if (img) {
    return (
      <div className="ico" style={st}>
        <img src={img} alt="" style={{ width: '60%', height: '60%', objectFit: 'contain' }} />
      </div>
    );
  }
  const html = svgMarkup(svg);
  if (!html) return null;
  return <div className="ico" style={st} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Head({
  head,
  dark = false,
  children,
}: {
  head?: ExpertiseHead;
  dark?: boolean;
  children?: ReactNode;
}) {
  if (!head && !children) return null;
  if (!head?.eyebrow?.text && !head?.title?.text && !head?.body?.text && !children) return null;
  const center = head?.align === 'center';
  const pCss: CSSProperties | undefined = center ? { marginLeft: 'auto', marginRight: 'auto' } : undefined;
  return (
    <div
      className="head"
      style={center ? { marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' } : undefined}
    >
      <Eyebrow el={head?.eyebrow} dark={dark} />
      <Txt el={head?.title} tag="h2" html allowTag />
      <Txt el={head?.body} tag="p" css={pCss} />
      {children}
    </div>
  );
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
}

/** CSS string literal for `content:` (strips quotes, backslashes and newlines). */
function cssString(v: string): string {
  return `"${v.replace(/["\\\n\r]/g, '')}"`;
}

/* ------------------------------------------------------------------ */
/* 1. expertise_hero — text slideshow, orbit diagram (legacy facts)    */
/* ------------------------------------------------------------------ */

const ORBIT_PATH = 'M110,260 a170,170 0 1,1 340,0 a170,170 0 1,1 -340,0';
const ORBIT_POS = [
  { x: 280, y: 90, ly: 30 },
  { x: 450, y: 260, ly: 330 },
  { x: 280, y: 430, ly: 497 },
  { x: 110, y: 260, ly: 330 },
];

const CHIP_POS_CLASS: Record<ExpertiseOrbitChipPosition, string> = {
  'top-right': 'pos-tr',
  'top-left': 'pos-tl',
  'bottom-right': 'pos-br',
  'bottom-left': 'pos-bl',
};

function OrbitSvg({ orbit, highlight, animate }: { orbit: ExpertiseOrbit; highlight: number; animate: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ring = clean(orbit.ringColor) || '#4CC9F0';
  const core = clean(orbit.coreColor) || '#1E6FD9';
  const dotA = clean(orbit.dotColorA) || '#4CC9F0';
  const dotB = clean(orbit.dotColorB) || '#FF8A3D';
  const nodeFill = clean(orbit.nodeFill) || '#0B1B3C';
  const labelColor = clean(orbit.labelColor) || '#C9D6EA';
  const nodes = (orbit.nodes || []).slice(0, 4);
  const coreId = `${uid}-core`;
  const glowId = `${uid}-glow`;

  return (
    <svg viewBox="0 0 560 520" role="img" aria-label={orbit.ariaLabel || undefined}>
      <defs>
        <radialGradient id={coreId} cx="50%" cy="40%" r="65%">
          <stop offset="0" stopColor={ring} />
          <stop offset=".55" stopColor={core} />
          <stop offset="1" stopColor="#0F1F3D" />
        </radialGradient>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor={ring} stopOpacity=".45" />
          <stop offset="1" stopColor={ring} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="280" cy="260" r="250" fill={`url(#${glowId})`} />
      <circle
        className="spin"
        cx="280"
        cy="260"
        r="235"
        fill="none"
        stroke="#fff"
        strokeOpacity=".14"
        strokeDasharray="3 12"
        strokeWidth="2"
      />
      <circle
        className="spin r"
        cx="280"
        cy="260"
        r="115"
        fill="none"
        stroke={ring}
        strokeOpacity=".5"
        strokeDasharray="40 14 4 14"
        strokeWidth="1.6"
      />
      <path d={ORBIT_PATH} fill="none" stroke={ring} strokeWidth="3" strokeOpacity=".55" />
      {animate ? (
        <>
          <path
            d={ORBIT_PATH}
            fill="none"
            stroke="#fff"
            strokeOpacity=".9"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="26 1040"
          >
            <animate attributeName="stroke-dashoffset" from="0" to="-1068" dur="5s" repeatCount="indefinite" />
          </path>
          <circle r="7" fill={dotA}>
            <animateMotion dur="8s" repeatCount="indefinite" path={ORBIT_PATH} />
          </circle>
          <circle r="7" fill={dotB}>
            <animateMotion dur="8s" begin="-4s" repeatCount="indefinite" path={ORBIT_PATH} />
          </circle>
        </>
      ) : (
        <>
          <circle cx="110" cy="260" r="7" fill={dotA} />
          <circle cx="450" cy="260" r="7" fill={dotB} />
        </>
      )}
      <g className="pulse">
        <circle cx="280" cy="260" r="68" fill={`url(#${coreId})`} stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
        <path
          d="M238 262 q10.5-34 21 0 t21 0 t21 0 t21 0"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="6 5"
        >
          {animate ? (
            <animate attributeName="stroke-dashoffset" from="0" to="-22" dur="1s" repeatCount="indefinite" />
          ) : null}
        </path>
        {orbit.coreTitle ? (
          <text
            x="280"
            y="244"
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            letterSpacing="2"
            fill="#fff"
            fillOpacity=".85"
          >
            {orbit.coreTitle}
          </text>
        ) : null}
        {orbit.coreSub ? (
          <text x="280" y="296" textAnchor="middle" fontSize="11" fill="#fff" fillOpacity=".8">
            {orbit.coreSub}
          </text>
        ) : null}
      </g>
      {nodes.map((n, i) => {
        if (n.hidden) return null;
        const p = ORBIT_POS[i];
        const color = clean(n.color) || ring;
        return (
          <g key={i} className={`node${highlight === i ? ' hl' : ''}`}>
            <circle cx={p.x} cy={p.y} r="40" fill={nodeFill} stroke={color} strokeWidth="2" />
            <circle cx={p.x} cy={p.y} r="46" fill="none" stroke={color} strokeOpacity=".3" />
            {n.code ? (
              <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">
                {n.code}
              </text>
            ) : null}
            {n.label ? (
              <text x={p.x} y={p.ly} textAnchor="middle" fontSize="13" fontWeight="600" fill={labelColor}>
                {n.label}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

function Orbit({
  orbit,
  highlight,
  reduced,
  st,
}: {
  orbit: ExpertiseOrbit;
  highlight: number;
  reduced: boolean;
  st?: ExpertiseStyles<ExpertiseHeroStyleKey>;
}) {
  const animate = orbit.animate !== false && !reduced;
  const custom = clean(orbit.customSvg);
  const img = mediaSrc(orbit.image);
  const chips = (orbit.chips || []).filter((ch) => !ch.hidden && (ch.value || ch.label));
  const style = {
    ...(clean(orbit.maxWidth) ? { maxWidth: orbit.maxWidth!.trim() } : null),
    ...(clean(orbit.highlightColor) ? { '--exp-hl': orbit.highlightColor!.trim() } : null),
  } as CSSProperties;

  return (
    <div className={`orbit${animate ? '' : ' still'}`} style={Object.keys(style).length ? style : undefined}>
      {custom ? (
        <div
          className="orbit-custom"
          role="img"
          aria-label={orbit.ariaLabel || undefined}
          dangerouslySetInnerHTML={{ __html: svgMarkup(custom) }}
        />
      ) : img ? (
        <img className="orbit-img" src={img} alt={orbit.imageAlt || orbit.ariaLabel || ''} />
      ) : (
        <OrbitSvg orbit={orbit} highlight={highlight} animate={animate} />
      )}
      {chips.map((ch, i) => (
        <div
          key={i}
          className={`fchip ${CHIP_POS_CLASS[ch.position || (i % 2 ? 'bottom-left' : 'top-right')]}`}
          style={surfaceCss(orbit.chipStyle)}
        >
          <span>
            {ch.value ? <b style={elStyle(st?.orbitChipValue)}>{ch.value}</b> : null}
            {ch.label ? <span style={elStyle(st?.orbitChipLabel)}>{ch.label}</span> : null}
          </span>
        </div>
      ))}
    </div>
  );
}

function HeroSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withExpertiseDefaults<ExpertiseHeroContent>('expertise_hero', content), [content]);
  const id = sectionKey || 'top';
  const st = c.styles;
  const slides = useMemo(() => (c.slides || []).filter((s) => !s.hidden), [c.slides]);
  const count = slides.length;
  const autoplayMs = Math.max(2500, num(c.autoplayMs, 7000));
  const reduced = useReducedMotion();
  const docHidden = useDocumentHidden();

  const [cur, setCur] = useState(0);
  const [hold, setHold] = useState(false);
  const [cycle, setCycle] = useState(0);
  const idx = count ? cur % count : 0;
  const autoplay = c.autoplay !== false && !reduced && count > 1;
  const running = autoplay && !hold && !docHidden;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setCur((idx + 1) % count), autoplayMs);
    return () => window.clearTimeout(t);
  }, [running, idx, cycle, count, autoplayMs]);

  const go = (k: number) => {
    if (!count) return;
    setCur(((k % count) + count) % count);
    setCycle((n) => n + 1);
  };
  const pauseOn = c.pauseOnHover !== false;
  const pause = () => {
    if (pauseOn) setHold(true);
  };
  const resume = () => {
    if (!hold) return;
    setHold(false);
    setCycle((n) => n + 1);
  };

  const facts = (c.facts || []).filter((f) => !f.hidden && (f.value || f.label));
  const note = c.note && !c.note.hidden && (c.note.before || c.note.phoneLabel || c.note.after) ? c.note : null;
  const orbit = c.orbit && !c.orbit.hidden ? c.orbit : null;
  const active = slides[idx];
  const highlight = Math.round(num(active?.highlightNode, -1));

  const css: string[] = [];
  if (clean(c.photoOverlay)) css.push(`${scope(id)} .hero-bg::after{background:${safeVal(c.photoOverlay!)}}`);
  const bgStyle =
    c.photoOpacity !== undefined && c.photoOpacity !== null
      ? ({ '--exp-photo-opacity': String(Math.min(1, Math.max(0, num(c.photoOpacity, 0.62)))) } as CSSProperties)
      : undefined;

  const seo = c.seo;
  const jsonLd =
    seo?.emitServiceJsonLd && seo.serviceName
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: seo.serviceName,
          serviceType: seo.serviceType || undefined,
          description: seo.serviceDescription || undefined,
          areaServed: seo.areaServed || undefined,
          provider: {
            '@type': 'Organization',
            name: 'Zigma Technologies',
            telephone: c.note?.phoneLabel || undefined,
          },
        }).replace(/</g, '\\u003c')
      : '';

  const showControls = count > 1 && (c.showArrows !== false || c.showDots !== false || c.showCount !== false);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="hero"
      className={heroHeightClass(c.heroHeight, 'full-1')}
      css={css.join('\n')}
      sectionProps={{
        onMouseEnter: pause,
        onMouseLeave: resume,
        onFocus: pause,
        onBlur: (e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) resume();
        },
      }}
      after={jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /> : null}
    >
      <div className="hero-bg" aria-hidden="true" style={bgStyle}>
        {slides.map((s, i) => {
          const img = mediaSrc(s.image);
          const vid = mediaSrc(s.video);
          return (
            <div key={`${i}-${s.image ?? ''}-${s.video ?? ''}`} className={`bg${i === idx ? ' on' : ''}`}>
              {vid ? (
                <video className="ph" src={vid} poster={img || undefined} autoPlay={!reduced} muted loop playsInline />
              ) : img ? (
                <img className="ph" src={img} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="wrap" style={wrapStyle(c.box, false)}>
        <div className="hero-grid" style={orbit ? undefined : { gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <div className="slides-col">
            <div className="slides" aria-roledescription="carousel" aria-label={c.slidesAriaLabel || undefined}>
              {slides.map((s, i) => {
                const on = i === idx;
                return (
                  <article
                    key={i}
                    className={`slide${on ? ' on' : ''}`}
                    aria-hidden={!on}
                    inert={!on}
                    aria-roledescription="slide"
                  >
                    <Eyebrow el={s.eyebrow} cls="tag" dark base={st?.tag} />
                    <Txt el={s.title} tag={i === 0 ? 'h1' : 'h2'} cls="st" html allowTag base={st?.title} />
                    <Txt el={s.lead} tag="p" cls="lead" base={st?.lead} />
                    <Txt el={s.sub} tag="p" cls="sub" base={st?.sub} />
                    <BtnRow
                      buttons={s.buttons}
                      className="hero-btns"
                      primaryBase={st?.primaryBtn}
                      otherBase={st?.ghostBtn}
                    />
                    {(s.chips || []).some((ch) => !ch.hidden && ch.label) ? (
                      <ul className="chiplist">
                        {(s.chips || [])
                          .filter((ch) => !ch.hidden && ch.label)
                          .map((ch, k) => (
                            <li key={k} style={elStyle(st?.chip)}>
                              {ch.label}
                            </li>
                          ))}
                      </ul>
                    ) : null}
                  </article>
                );
              })}
            </div>

            {showControls ? (
              <div
                className={`sl-ctl${autoplay && !running ? ' paused' : ''}`}
                role="group"
                aria-label={c.slidesAriaLabel || 'Hero slides'}
              >
                {c.showArrows !== false ? (
                  <button type="button" className="arr" aria-label={c.prevLabel || 'Previous slide'} onClick={() => go(idx - 1)}>
                    ←
                  </button>
                ) : null}
                {c.showDots !== false ? (
                  <div className="dots">
                    {slides.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`dot${i === idx ? ' on' : ''}${autoplay ? '' : ' static'}`}
                        aria-label={s.dotLabel || `Slide ${i + 1}`}
                        aria-current={i === idx ? 'true' : undefined}
                        onClick={() => go(i)}
                      >
                        <i>
                          {i === idx ? (
                            <span key={`${idx}-${cycle}`} style={{ animationDuration: `${autoplayMs}ms` }} />
                          ) : null}
                        </i>
                      </button>
                    ))}
                  </div>
                ) : null}
                {c.showArrows !== false ? (
                  <button type="button" className="arr" aria-label={c.nextLabel || 'Next slide'} onClick={() => go(idx + 1)}>
                    →
                  </button>
                ) : null}
                {c.showCount !== false ? (
                  <span className="cnt" style={elStyle(st?.count)}>
                    <b>{pad2(idx + 1)}</b> / {pad2(count)}
                  </span>
                ) : null}
              </div>
            ) : null}

            {note ? (
              <p className="hero-note" style={elStyle(st?.note)}>
                {note.before}
                {note.phoneLabel ? <a href={hrefOf(note.phoneHref, '#')}>{note.phoneLabel}</a> : null}
                {note.after}
              </p>
            ) : null}
          </div>
          {orbit ? <Orbit orbit={orbit} highlight={highlight} reduced={reduced} st={st} /> : null}
        </div>
      </div>

      {c.showFacts === true && facts.length ? (
        <div className="facts facts--embedded" style={surfaceCss(c.factsStyle)}>
          <SurfaceMedia s={c.factsStyle} />
          <div className="wrap" style={wrapStyle(c.box, false)}>
            <ul style={{ gridTemplateColumns: `repeat(${Math.min(facts.length, 6)}, minmax(0, 1fr))` }}>
              {facts.map((f, i) => (
                <li key={i}>
                  <b style={elStyle(st?.factValue)}>
                    {f.value}
                    {f.suffix ? <i style={elStyle(st?.factSuffix)}>{f.suffix}</i> : null}
                  </b>
                  {f.label ? <span style={elStyle(st?.factLabel)}>{f.label}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 2. expertise_stats — standalone count-up bar                        */
/* ------------------------------------------------------------------ */

function StatsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withExpertiseDefaults<ExpertiseStatsContent>('expertise_stats', content), [content]);
  const id = sectionKey || 'stats';
  const st = c.styles as ExpertiseStyles<ExpertiseStatsStyleKey> | undefined;
  const items = (c.items || []).filter((it) => it && !it.hidden);
  const gridRef = useRef<HTMLUListElement | null>(null);
  const g = useCountUp(gridRef, c.animateCount !== false, Math.max(200, num(c.durationMs, 1600)));
  const cols = Math.max(1, Math.min(6, Math.round(num(c.columns, items.length || 4))));
  const divider = clean(c.dividerColor);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="facts"
      css={[
        hoverRule(`${scope(id)} li`, c.itemStyle),
        divider ? `${scope(id)} li + li{border-left:1px solid ${safeVal(divider)}}` : '',
      ]
        .filter(Boolean)
        .join('\n')}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <ul
          ref={gridRef}
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            ...(clean(c.gap) ? { gap: c.gap!.trim() } : null),
          }}
        >
          {items.map((it, i) => {
            const target = num(it.value, 0);
            const shown = g >= 1 ? target : Math.floor(g * target);
            return (
              <li key={i} style={surfaceCss(c.itemStyle)}>
                <SurfaceMedia s={c.itemStyle} />
                {!styleHidden(st?.value) ? (
                  <b style={elStyle(st?.value)}>
                    {it.prefix || ''}
                    {shown}
                    {it.suffix && !styleHidden(st?.suffix) ? <i style={elStyle(st?.suffix)}>{it.suffix}</i> : null}
                  </b>
                ) : null}
                {it.label && !styleHidden(st?.label) ? <span style={elStyle(st?.label)}>{it.label}</span> : null}
              </li>
            );
          })}
        </ul>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 3. expertise_problems — accordion with WhatsApp links               */
/* ------------------------------------------------------------------ */

function whatsappHref(numberRaw: string | undefined, prefix: string | undefined, question: string): string {
  const digits = (numberRaw || '').replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(`${prefix || ''}${question}`)}`;
}

function ProblemsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withExpertiseDefaults<ExpertiseProblemsContent>('expertise_problems', content), [content]);
  const id = sectionKey || 'problems';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden && it.question);
  const warning = c.warning && !c.warning.hidden && c.warning.text ? c.warning : null;
  const footer = c.footer && !c.footer.hidden ? c.footer : null;
  const newTab = c.linksNewTab !== false;
  const inner: CSSProperties | undefined = clean(c.maxWidth) ? { maxWidth: c.maxWidth!.trim() } : undefined;
  const linkStyle = elStyle(st?.link);

  return (
    <Frame id={id} box={c.box} baseClass="zp" css={hoverRule(`${scope(id)} details`, c.itemStyle)}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <div className="zp-inner" style={inner}>
          <Head head={c.head} />
          {items.map((it, i) => {
            const href = clean(it.linkHref) || whatsappHref(c.whatsappNumber, c.whatsappPrefix, it.question || '');
            const external = /^https?:\/\//i.test(href);
            return (
              <details key={i} open={it.open ? true : undefined} style={surfaceCss(c.itemStyle)}>
                <summary style={elStyle(st?.question)}>{it.question}</summary>
                {it.causes ? (
                  <p style={elStyle(st?.text)}>
                    {it.causesLabel ? <b style={elStyle(st?.label)}>{it.causesLabel}</b> : null}
                    {it.causesLabel ? ' ' : ''}
                    {it.causes}
                  </p>
                ) : null}
                {it.note ? (
                  <p style={elStyle(st?.text)}>
                    {it.noteLabel ? <b style={elStyle(st?.label)}>{it.noteLabel}</b> : null}
                    {it.noteLabel ? ' ' : ''}
                    {it.note}
                  </p>
                ) : null}
                {it.linkLabel && href ? (
                  <p>
                    <ExpAnchor href={hrefOf(href)} className="zp-link" style={linkStyle} newTab={newTab && external}>
                      {it.linkLabel}
                    </ExpAnchor>
                  </p>
                ) : null}
              </details>
            );
          })}
          {warning ? (
            <p className="warn" role="note" style={{ ...surfaceCss(c.warningStyle), ...elStyle(mergeStyle(st?.warning, warning.style)) }}>
              {warning.text}
            </p>
          ) : null}
          {footer && (footer.linkLabel || footer.phoneLabel || footer.before || footer.after) ? (
            <p className="zp-foot" style={elStyle(st?.footer)}>
              {footer.before}
              {footer.linkLabel ? (
                <ExpAnchor href={hrefOf(footer.linkHref, '#consultation')} style={linkStyle}>
                  {footer.linkLabel}
                </ExpAnchor>
              ) : null}
              {footer.middle}
              {footer.phoneLabel ? (
                <a href={hrefOf(footer.phoneHref, '#')} style={linkStyle}>
                  {footer.phoneLabel}
                </a>
              ) : null}
              {footer.after}
            </p>
          ) : null}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 4. expertise_capabilities — four compact cards with scope lists     */
/* ------------------------------------------------------------------ */

function CapabilitiesSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(
    () => withExpertiseDefaults<ExpertiseCapabilitiesContent>('expertise_capabilities', content),
    [content]
  );
  const id = sectionKey || 'capabilities';
  const st = c.styles;
  const cards = (c.cards || []).filter((card) => !card.hidden);
  const sel = scope(id);
  const numCss = cssText(elStyle(st?.number));
  const css = [
    hoverRule(`${sel} .card`, c.cardStyle),
    columnsRule(`${sel} .offer`, num(c.columns, 4), 4),
    numCss ? `${sel} .offer .card::after{${numCss}}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const offerStyle = {
    ...(clean(c.gap) ? { gap: c.gap!.trim() } : null),
    ...(clean(c.scopeMarker) ? { '--exp-mark': cssString(c.scopeMarker!.trim()) } : null),
    ...(clean(c.scopeMarkerColor) ? { '--exp-mark-color': c.scopeMarkerColor!.trim() } : null),
  } as CSSProperties;

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone="caps" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div
          className={`offer${c.showNumbers === false ? '' : ' numbered'}`}
          style={Object.keys(offerStyle).length ? offerStyle : undefined}
        >
          {cards.map((card, i) => {
            const accent = clean(card.accentColor);
            const style: CSSProperties = {
              ...surfaceCss(c.cardStyle),
              ...(accent
                ? ({ '--accent': accent, '--accent-dk': accent, '--accent-lt': accent } as CSSProperties)
                : null),
            };
            const scopeItems = (card.scope || []).filter((s) => !s.hidden && s.label);
            return (
              <article key={i} className="card" style={Object.keys(style).length ? style : undefined}>
                <SurfaceMedia s={c.cardStyle} />
                <Icon svg={card.icon} image={card.iconImage} bg={c.iconBg} color={c.iconColor} radius={c.iconRadius} />
                <Txt el={card.title} tag="h3" base={st?.title} />
                <Txt el={card.body} tag="p" base={st?.body} />
                {scopeItems.length ? (
                  <ul className="scope">
                    {scopeItems.map((s, k) => (
                      <li key={k} style={elStyle(st?.scope)}>
                        {s.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            );
          })}
        </div>
        <BtnRow buttons={c.buttons} className="zmid" primaryBase={st?.button} otherBase={st?.button} />
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 5. expertise_foundation — conversion stage cards + key              */
/* ------------------------------------------------------------------ */

function levelOf(v: unknown): 0 | 1 | 2 {
  const n = Math.round(num(v, 0));
  return n >= 2 ? 2 : n <= 0 ? 0 : 1;
}

function FoundationSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(
    () => withExpertiseDefaults<ExpertiseFoundationContent>('expertise_foundation', content),
    [content]
  );
  const id = sectionKey || 'foundation';
  const st = c.styles;
  const tone = toneClass(c.box, 'dark');
  const dark = tone === 'dark';
  const systems = c.systems || [];
  const total = systems.length;
  const stages = (c.stages || []).filter((s) => !s.hidden);
  const defaults = defaultExpertiseLevels();
  const levels: ExpertiseLevel[] = [0, 1, 2].map((i) => ({ ...defaults[i], ...(c.levels?.[i] || {}) }));
  const sel = scope(id);
  const css = [hoverRule(`${sel} .stage`, c.stageStyle), columnsRule(`${sel} .stages`, num(c.columns, 2), 2)]
    .filter(Boolean)
    .join('\n');
  const codeStyle: CSSProperties = {
    ...(clean(c.codeBg) ? { background: c.codeBg!.trim() } : null),
    ...(clean(c.codeColor) ? { color: c.codeColor!.trim() } : null),
    ...elStyle(st?.code),
  };

  const chipStyle = (lv: ExpertiseLevel): CSSProperties => ({
    ...(clean(lv.chipBg) ? { background: lv.chipBg!.trim() } : null),
    ...(clean(lv.chipBorder) ? { border: lv.chipBorder!.trim() } : null),
    ...(clean(lv.chipColor) ? { color: lv.chipColor!.trim() } : null),
    ...elStyle(st?.chip),
  });

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone="dark" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={dark} />
        <div className="stages" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {stages.map((stage, si) => {
            const lv = systems.map((_, i) => levelOf(stage.levels?.[i]));
            const used = lv.filter((l) => l > 0).length;
            const usedIn =
              clean(stage.usedIn) ||
              (c.usedInTemplate ? fillTemplate(c.usedInTemplate, { n: String(used), total: String(total) }) : '');
            return (
              <article key={si} className="stage" style={surfaceCss(c.stageStyle)}>
                <SurfaceMedia s={c.stageStyle} />
                <div className="st-top">
                  {stage.code ? (
                    <span className="code" style={Object.keys(codeStyle).length ? codeStyle : undefined}>
                      {stage.code}
                    </span>
                  ) : null}
                  <div>
                    {stage.title ? <h3 style={elStyle(st?.title)}>{stage.title}</h3> : null}
                    {stage.sub ? <p style={elStyle(st?.sub)}>{stage.sub}</p> : null}
                  </div>
                </div>
                {c.showMeter !== false && total ? (
                  <div
                    className="meter"
                    aria-hidden="true"
                    style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
                  >
                    {lv.map((l, k) => (
                      <i
                        key={k}
                        className={`s${l}`}
                        style={clean(levels[l].meterColor) ? { background: levels[l].meterColor!.trim() } : undefined}
                      />
                    ))}
                  </div>
                ) : null}
                {usedIn ? (
                  <p className="used-in" style={elStyle(st?.usedIn)}>
                    {usedIn}
                  </p>
                ) : null}
                {total ? (
                  <div className="chips">
                    {systems.map((sys, k) => {
                      const l = lv[k];
                      const cfg = levels[l];
                      const inner = (
                        <>
                          {cfg.symbol ? <span aria-hidden="true">{cfg.symbol}</span> : null} {sys.label}
                          {cfg.label ? <span className="sr"> – {cfg.label}</span> : null}
                        </>
                      );
                      const href = clean(sys.href);
                      return l > 0 && href ? (
                        <ExpAnchor key={k} href={hrefOf(href)} className={`chip c${l}`} style={chipStyle(cfg)}>
                          {inner}
                        </ExpAnchor>
                      ) : (
                        <span key={k} className={`chip c${l}`} style={chipStyle(cfg)}>
                          {inner}
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
        {c.showKey !== false ? (
          <div className="key" aria-hidden="true" style={elStyle(st?.key)}>
            {[2, 1, 0].map((l) =>
              levels[l].label ? (
                <span key={l}>
                  <b style={clean(levels[l].keyColor) ? { color: levels[l].keyColor!.trim() } : undefined}>
                    {levels[l].symbol}
                  </b>
                  {levels[l].label}
                </span>
              ) : null
            )}
          </div>
        ) : null}
        {c.fine ? (
          <p className="fine" style={elStyle(st?.fine)}>
            {c.fine}
          </p>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 6. expertise_process — numbered step cards                          */
/* ------------------------------------------------------------------ */

function ProcessSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withExpertiseDefaults<ExpertiseProcessContent>('expertise_process', content), [content]);
  const id = sectionKey || 'process';
  const st = c.styles;
  const steps = (c.steps || []).filter((s) => !s.hidden);
  const sel = scope(id);
  const cols = num(c.columns, 6);
  const numCss = cssText({
    ...(clean(c.numberBg) ? { background: c.numberBg!.trim() } : null),
    ...(clean(c.numberColor) ? { color: c.numberColor!.trim() } : null),
    ...elStyle(st?.stepNum),
  });
  const css = [
    columnsRule(`${sel} .steps`, cols, 6),
    numCss ? `${sel} .steps li::before{${numCss}}` : '',
    hoverRule(`${sel} .steps li`, c.cardStyle),
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone="ice" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <ol className="steps" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {steps.map((s, i) => (
            <li key={i} style={surfaceCss(c.cardStyle)}>
              <SurfaceMedia s={c.cardStyle} />
              <Txt el={s.title} tag="h3" base={st?.title} />
              <Txt el={s.body} tag="p" base={st?.body} />
            </li>
          ))}
        </ol>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 7. expertise_consultation — expertise cards + consult band          */
/* ------------------------------------------------------------------ */

function ConsultationSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(
    () => withExpertiseDefaults<ExpertiseConsultationContent>('expertise_consultation', content),
    [content]
  );
  const id = sectionKey || 'consultation';
  const st = c.styles;
  const cards = (c.cards || []).filter((card) => !card.hidden);
  const band = c.band && !c.band.hidden ? c.band : null;
  const bandSteps = (band?.steps || []).filter((s) => !s.hidden && (s.title || s.body));
  const sel = scope(id);
  const numCss = cssText(elStyle(st?.number));
  const css = [
    hoverRule(`${sel} .xp .card`, c.cardStyle),
    columnsRule(`${sel} .xp`, num(c.columns, 3), 3),
    numCss ? `${sel} .xp .card::after{${numCss}}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const tagCss: CSSProperties = { ...surfaceCss(c.tagStyle), ...elStyle(st?.tag) };

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone="soft" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div
          className={`xp${c.showNumbers === false ? '' : ' numbered'}`}
          style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}
        >
          {cards.map((card, i) => {
            const accent = clean(card.accentColor);
            const style: CSSProperties = {
              ...surfaceCss(c.cardStyle),
              ...(accent
                ? ({ '--accent': accent, '--accent-dk': accent, '--accent-lt': accent } as CSSProperties)
                : null),
            };
            const tags = (card.tags || []).filter((t) => !t.hidden && t.label);
            return (
              <article key={i} className="card" style={Object.keys(style).length ? style : undefined}>
                <SurfaceMedia s={c.cardStyle} />
                <Icon svg={card.icon} image={card.iconImage} bg={c.iconBg} color={c.iconColor} radius={c.iconRadius} />
                <Txt el={card.title} tag="h3" base={st?.title} />
                <Txt el={card.body} tag="p" base={st?.body} />
                {tags.length ? (
                  <div className="xtags">
                    {tags.map((t, k) => (
                      <span key={k} style={Object.keys(tagCss).length ? tagCss : undefined}>
                        {t.label}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>

        {band ? (
          <div className="consult" style={surfaceCss(band.surface)}>
            <SurfaceMedia s={band.surface} />
            <div className="cs-main">
              {band.title ? <h3 style={elStyle(st?.bandTitle)}>{band.title}</h3> : null}
              {band.body ? <p style={elStyle(st?.bandBody)}>{band.body}</p> : null}
              {bandSteps.length ? (
                <ol
                  className="cs-steps"
                  style={{ gridTemplateColumns: `repeat(${Math.min(bandSteps.length, 4)}, minmax(0, 1fr))` }}
                >
                  {bandSteps.map((s, k) => (
                    <li key={k}>
                      {s.title ? <b style={elStyle(st?.stepTitle)}>{s.title}</b> : null}
                      {s.body ? <span style={elStyle(st?.stepBody)}>{s.body}</span> : null}
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
            {visibleCtas(band.buttons).length || band.note ? (
              <div className="cs-act">
                {visibleCtas(band.buttons).map((b, k) => (
                  <BtnLink key={k} cta={b} fallbackHref={EXPERTISE_FALLBACK_HREF} />
                ))}
                {band.note ? <small style={elStyle(st?.bandNote)}>{band.note}</small> : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 8. expertise_cta (+ sticky mobile CTA)                              */
/* ------------------------------------------------------------------ */

function ExpSticky({
  callHref,
  quoteHref,
  callLabel,
  quoteLabel,
}: {
  callHref?: string;
  quoteHref?: string;
  callLabel: string;
  quoteLabel: string;
}) {
  const mounted = useMounted();
  if (!mounted || (!callHref && !quoteHref)) return null;
  return createPortal(
    <div className="exp-sticky">
      {callHref ? (
        <a href={callHref} className="call">
          {callLabel}
        </a>
      ) : null}
      {quoteHref ? (
        <a href={quoteHref} className="quote" onClick={(e) => scrollToHash(e, quoteHref)}>
          {quoteLabel}
        </a>
      ) : null}
    </div>,
    document.body
  );
}

function CtaSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withExpertiseDefaults<ExpertiseCtaContent>('expertise_cta', content), [content]);
  const id = sectionKey || 'contact';
  const st = c.styles;
  const buttons = visibleCtas(c.buttons);
  const pairs = (c.pairs || []).filter((p) => !p.hidden && p.label);
  const showPairs = !c.pairsHidden && pairs.length > 0;

  const isTel = (href?: string) => /^tel:/i.test((href || '').trim());
  const callSrc = clean(c.stickyCallHref) || buttons.find((b) => isTel(b.href))?.href;
  const quoteSrc = clean(c.stickyQuoteHref) || buttons.find((b) => !isTel(b.href))?.href;
  const stickyOn = c.stickyCta !== false && !!(callSrc || quoteSrc);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="cta"
      tone={c.showGrid === false ? 'no-grid' : ''}
      reserveSticky={stickyOn}
      css={hoverRule(`${scope(id)} .pairs a`, c.pairsStyle)}
    >
      {mediaSrc(c.bgImage) ? (
        <div className="cta-bg" aria-hidden="true">
          <img src={mediaSrc(c.bgImage)} alt="" loading="lazy" />
        </div>
      ) : null}
      <div
        className="wrap cta-grid"
        style={{ ...wrapStyle(c.box), ...(showPairs ? null : { gridTemplateColumns: 'minmax(0, 1fr)' }) }}
      >
        <div>
          <Eyebrow el={c.eyebrow} dark />
          <Txt el={c.title} tag="h2" html allowTag base={st?.title} />
          <Txt el={c.body} tag="p" base={st?.body} />
          <BtnRow buttons={buttons} className="cta-btns" />
        </div>
        {showPairs ? (
          <div className="pairs" style={surfaceCss(c.pairsStyle)}>
            <SurfaceMedia s={c.pairsStyle} />
            {c.pairsHeading ? <h3 style={elStyle(st?.pairsHeading)}>{c.pairsHeading}</h3> : null}
            {pairs.map((p, i) => (
              <ExpAnchor key={i} href={hrefOf(p.href, '#')} style={elStyle(st?.pairLink)}>
                {p.label}
                {p.tag ? <span style={elStyle(st?.pairTag)}>{p.tag}</span> : null}
              </ExpAnchor>
            ))}
          </div>
        ) : null}
      </div>
      {stickyOn ? (
        <ExpSticky
          callHref={callSrc ? hrefOf(callSrc) : undefined}
          quoteHref={quoteSrc ? hrefOf(quoteSrc, EXPERTISE_FALLBACK_HREF) : undefined}
          callLabel={c.stickyCallLabel || 'Call now'}
          quoteLabel={c.stickyQuoteLabel || 'Get a quote'}
        />
      ) : null}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export function renderExpertiseSection(
  type: ExpertiseSectionType,
  props: { key: number | string; content: Record<string, unknown>; sectionKey?: string | null }
): ReactNode {
  const { key, content, sectionKey } = props;
  switch (type) {
    case 'expertise_hero':
      return <HeroSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_stats':
      return <StatsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_problems':
      return <ProblemsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_capabilities':
      return <CapabilitiesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_foundation':
      return <FoundationSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_process':
      return <ProcessSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_consultation':
      return <ConsultationSection key={key} content={content} sectionKey={sectionKey} />;
    case 'expertise_cta':
      return <CtaSection key={key} content={content} sectionKey={sectionKey} />;
    default:
      return null;
  }
}
