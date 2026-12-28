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
  BESS_DEMO_DEFAULTS,
  BESS_DEMO_LOAD,
  BESS_SIZING_DEFAULTS,
  defaultBessArchComponent,
  withBessDefaults,
  type BessApplicationsContent,
  type BessArchComponent,
  type BessArchitectureContent,
  type BessArchKey,
  type BessBox,
  type BessCta,
  type BessCtaContent,
  type BessDemoConfig,
  type BessEyebrow,
  type BessFaqContent,
  type BessFieldContent,
  type BessHead,
  type BessHeroContent,
  type BessHeroStyleKey,
  type BessProcessContent,
  type BessSectionType,
  type BessSizingContent,
  type BessSolutionsContent,
  type BessStatsContent,
  type BessStatsStyleKey,
  type BessStyles,
  type BessSurfaceStyle,
  type BessWhyContent,
} from '@/lib/bess-sections';
import { heroHeightClass } from '@/lib/hero-height';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

type SectionProps = { content: Record<string, unknown>; sectionKey?: string | null };

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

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

function numFmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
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

function BessAnchor({
  href,
  className,
  style,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <a href={href} className={className} style={style} onClick={(e) => scrollToHash(e, href)}>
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
  return `.bess-page [id="${id.replace(/["\\\]\n\r]/g, '')}"]`;
}

function hoverRule(selector: string, s?: BessSurfaceStyle): string {
  if (!s) return '';
  const decl: string[] = [];
  if (clean(s.hoverBackground)) decl.push(`background:${safeVal(s.hoverBackground!)}!important`);
  if (s.hoverLift) decl.push('transform:translateY(-4px)');
  return decl.length ? `${selector}:hover{${decl.join(';')}}` : '';
}

function desktopRule(minWidth: number, selector: string, decl: string): string {
  return `@media (min-width:${minWidth}px){${selector}{${decl}}}`;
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

function hasBackdrop(box?: BessBox): boolean {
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

function boxStyle(box?: BessBox): CSSProperties {
  if (!box) return {};
  const css = { ...sectionBoxCss(box) } as Record<string, unknown>;
  for (const k of Object.keys(css)) if (k.startsWith('--az-')) delete css[k];
  if (clean(box.bg)) css.background = box.bg!.trim();
  if (clean(box.paddingTop)) css.paddingTop = box.paddingTop!.trim();
  if (clean(box.paddingBottom)) css.paddingBottom = box.paddingBottom!.trim();
  if (clean(box.accentPrimary)) css['--orange'] = box.accentPrimary!.trim();
  if (clean(box.accentSecondary)) {
    css['--green'] = box.accentSecondary!.trim();
    css['--green-lt'] = box.accentSecondary!.trim();
    css['--green-dk'] = box.accentSecondary!.trim();
  }
  if (clean(box.accentHighlight)) css['--cyan'] = box.accentHighlight!.trim();
  if (clean(box.fontDisplay)) css['--f-display'] = box.fontDisplay!.trim();
  if (clean(box.fontBody)) css['--f-body'] = box.fontBody!.trim();
  if (clean(box.fontMono)) css['--f-mono'] = box.fontMono!.trim();
  if (clean(box.glassBlur)) css['--bess-glass-blur'] = box.glassBlur!.trim();
  if (hasBackdrop(box)) {
    css.position = 'relative';
    // clip (not hidden) keeps position:sticky working inside the section
    css.overflow = 'clip';
  }
  return css as CSSProperties;
}

/** Mobile padding / bg-position overrides and glass blur, scoped to this section's id. */
function boxCss(id: string, box?: BessBox): string {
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
    out.push(`${scope(id)} .demo,${scope(id)} .pairs{backdrop-filter:${b};-webkit-backdrop-filter:${b}}`);
  }
  return out.join('\n');
}

function wrapStyle(box?: BessBox, layer = true): CSSProperties | undefined {
  const css: CSSProperties = {};
  if (clean(box?.containerMaxWidth)) css.maxWidth = box!.containerMaxWidth!.trim();
  if (layer && hasBackdrop(box)) {
    css.position = 'relative';
    css.zIndex = 2;
  }
  return Object.keys(css).length ? css : undefined;
}

function BessBackdrop({ box }: { box?: BessBox }) {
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

type ToneBase = '' | 'dark' | 'ice';

function toneClass(box: BessBox | undefined, base: ToneBase): ToneBase {
  const t = box?.tone;
  if (t === 'dark') return 'dark';
  if (t === 'light') return base === 'dark' ? '' : base;
  return base;
}

/**
 * Every section renders as `<div class="bess-page"><section id=sectionKey>…</section></div>`.
 * (`.bess-page` adds 64px bottom padding on phones for the sticky CTA — only the CTA section keeps it.)
 */
function Frame({
  id,
  box,
  baseClass,
  className,
  tone = '',
  css = '',
  reserveSticky = false,
  after,
  children,
}: {
  id: string;
  box?: BessBox;
  baseClass: 'hero' | 'sec' | 'cta' | 'facts';
  className?: string;
  tone?: ToneBase;
  css?: string;
  reserveSticky?: boolean;
  after?: ReactNode;
  children: ReactNode;
}) {
  const tc = baseClass === 'sec' ? toneClass(box, tone) : '';
  const cls = [baseClass, tc, className].filter(Boolean).join(' ');
  return (
    <div className="bess-page" style={reserveSticky ? undefined : { paddingBottom: 0 }}>
      <section id={id} className={cls} style={boxStyle(box)}>
        <ScopedCss css={[boxCss(id, box), css].filter(Boolean).join('\n')} />
        <BessBackdrop box={box} />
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

function hasSurfaceMedia(s?: BessSurfaceStyle): boolean {
  return !!s && (!!mediaSrc(s.bgVideo) || !!clean(s.overlay));
}

function surfaceCss(s?: BessSurfaceStyle): CSSProperties {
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

function SurfaceMedia({ s }: { s?: BessSurfaceStyle }) {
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

function eyebrowColor(tone: BessEyebrow['tone'], dark: boolean, forceGreen: boolean): string | undefined {
  switch (tone) {
    case 'orange':
      return dark ? '#FF8A3D' : 'var(--orange)';
    case 'cyan':
      return dark ? 'var(--cyan)' : '#0E8AAE';
    case 'blue':
      return dark ? '#7FB0FF' : '#2563EB';
    default:
      return forceGreen ? 'var(--green-lt)' : undefined;
  }
}

function Eyebrow({
  el,
  cls = 'kicker',
  dark = false,
  forceGreen = false,
  base,
}: {
  el?: BessEyebrow;
  cls?: 'kicker' | 'tag';
  dark?: boolean;
  forceGreen?: boolean;
  base?: ElementStyle;
}) {
  if (!el || !el.text) return null;
  const merged = mergeStyle(base, el.style);
  if (merged.hidden) return null;
  const color = eyebrowColor(el.tone, dark, forceGreen);
  const style = { ...(color ? { color } : null), ...elStyle(merged) };
  return (
    <div className={cls} data-tone={el.tone || 'green'} style={Object.keys(style).length ? style : undefined}>
      {el.text}
    </div>
  );
}

function variantClass(v?: BessCta['variant'], fallback: 'primary' | 'ghost' | 'line' = 'primary'): string {
  const variant = v || fallback;
  if (variant === 'ghost') return 'btn btn-ghost';
  if (variant === 'line') return 'btn btn-line';
  return 'btn btn-primary';
}

function BtnLink({
  cta,
  base,
  fallbackVariant = 'primary',
  fallbackHref = '#',
  css,
}: {
  cta?: BessCta;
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
    <BessAnchor
      href={hrefOf(cta.href, fallbackHref)}
      className={variantClass(cta.variant, fallbackVariant)}
      style={Object.keys(style).length ? style : undefined}
    >
      {cta.label}
    </BessAnchor>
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
  return <div className="ico" style={st} dangerouslySetInnerHTML={{ __html: svgMarkup(svg) }} />;
}

function Head({
  head,
  dark = false,
  children,
}: {
  head?: BessHead;
  dark?: boolean;
  children?: ReactNode;
}) {
  if (!head && !children) return null;
  const center = head?.align === 'center';
  const pCss: CSSProperties | undefined = center ? { marginLeft: 'auto', marginRight: 'auto' } : undefined;
  return (
    <div
      className="head"
      style={center ? { marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' } : undefined}
    >
      <Eyebrow el={head?.eyebrow} dark={dark} />
      <Txt el={head?.title} tag="h2" html allowTag />
      <Txt el={head?.strap} tag="p" cls="strap" css={pCss} />
      <Txt el={head?.body} tag="p" css={pCss} />
      {children}
    </div>
  );
}

/* ---- placeholder + media (`.ph`) ---- */

function Ph({
  as = 'figure',
  className,
  slot,
  src,
  video,
  alt = '',
  eager = false,
  dataTitle,
  style,
  ariaHidden,
  children,
}: {
  as?: 'figure' | 'div';
  className?: string;
  slot: string;
  src?: string;
  video?: string;
  alt?: string;
  eager?: boolean;
  dataTitle?: string;
  style?: CSSProperties;
  ariaHidden?: boolean;
  children?: ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const Tag = as as ElementType;
  const imgSrc = mediaSrc(src);
  const vidSrc = mediaSrc(video);
  const showVid = !!vidSrc && !failed;
  const showImg = !!imgSrc && !vidSrc && !failed;
  const has = loaded && (showImg || showVid);

  const imgRef = (el: HTMLImageElement | null) => {
    if (!el || !el.complete) return;
    // Image finished (or failed) before React attached its handlers.
    if (el.naturalWidth > 0) {
      if (!loaded) setLoaded(true);
    } else if (el.currentSrc && !failed) {
      setFailed(true);
    }
  };

  return (
    <Tag
      className={`${className ?? ''} ph${has ? ' has' : ''}`.trim()}
      data-slot={slot}
      data-title={dataTitle}
      style={style}
      aria-hidden={ariaHidden ? true : undefined}
    >
      {showVid ? (
        <video
          src={vidSrc}
          poster={imgSrc || undefined}
          autoPlay={!reduced}
          muted
          loop
          playsInline
          aria-label={alt || undefined}
          onLoadedData={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {showImg ? (
        <img
          ref={imgRef}
          src={imgSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* 1. bess_hero — slideshow, copy, peak-shaving demo, facts            */
/* ------------------------------------------------------------------ */

type DemoSim = { net: number[]; soc: number[]; dis: number[]; chg: number[] };

/** Faithful port of `sim(cap)` from the page script (two passes so the battery starts the day in steady state). */
function simulate(
  load: number[],
  cap: number,
  P: number,
  E: number,
  EFF: number,
  RES: number,
  soc0: number
): DemoSim {
  let soc = soc0;
  let r: DemoSim = { net: [], soc: [], dis: [], chg: [] };
  for (let pass = 0; pass < 2; pass++) {
    const net: number[] = [];
    const socA: number[] = [];
    const dis: number[] = [];
    const chg: number[] = [];
    for (let i = 0; i < load.length; i++) {
      const L = load[i];
      let d = 0;
      let c = 0;
      if (L > cap) {
        d = Math.max(0, Math.min(L - cap, P, (soc - RES) * EFF));
        soc -= d / EFF;
      } else {
        c = Math.max(0, Math.min(P, cap - L, (E - soc) / EFF));
        soc += c * EFF;
      }
      net.push(L - d + c);
      socA.push(soc);
      dis.push(d);
      chg.push(c);
    }
    r = { net, soc: socA, dis, chg };
  }
  return r;
}

/** Round y-axis grid step so the chart shows at most ~3 grid lines (500 for the default 1,100 kW axis). */
function gridStep(maxKw: number): number {
  for (let mag = 1; mag <= 1e7; mag *= 10) {
    for (const m of [1, 2, 2.5, 5]) {
      const step = m * mag;
      if (maxKw / step <= 2.5) return step;
    }
  }
  return maxKw;
}

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
}

function PeakShavingDemo({
  demo,
  st,
}: {
  demo: BessDemoConfig;
  st?: BessStyles<BessHeroStyleKey>;
}) {
  const uid = useId();
  const capId = `${uid}-cap`;
  const statusId = `${uid}-status`;

  const rawLoad = (demo.load || []).map(Number).filter((n) => Number.isFinite(n)).map((n) => Math.max(0, n));
  const load = rawLoad.length >= 2 ? rawLoad : BESS_DEMO_LOAD;
  const N = load.length;
  const P = Math.max(1, num(demo.powerKw, BESS_DEMO_DEFAULTS.powerKw));
  const E = Math.max(1, num(demo.energyKwh, BESS_DEMO_DEFAULTS.energyKwh));
  const EFF = Math.min(1, Math.max(0.01, num(demo.efficiency, BESS_DEMO_DEFAULTS.efficiency)));
  const RES = Math.min(E, Math.max(0, num(demo.reserveFraction, BESS_DEMO_DEFAULTS.reserveFraction))) * E;
  const SOC0 = Math.min(1, Math.max(0, num(demo.initialSoc, BESS_DEMO_DEFAULTS.initialSoc))) * E;
  const capMin = num(demo.capMin, BESS_DEMO_DEFAULTS.capMin);
  const capMax = Math.max(capMin + 1, num(demo.capMax, BESS_DEMO_DEFAULTS.capMax));
  const capStep = Math.max(1, num(demo.capStep, BESS_DEMO_DEFAULTS.capStep));

  const [on, setOn] = useState(demo.defaultOn !== false);
  const [capRaw, setCapRaw] = useState(num(demo.capDefault, BESS_DEMO_DEFAULTS.capDefault));
  const cap = Math.min(capMax, Math.max(capMin, capRaw));

  const sim = simulate(load, cap, P, E, EFF, RES, SOC0);
  const peak0 = Math.max(...load);

  // chart geometry (viewBox 0 0 640 322)
  const W = 640;
  const ML = 44;
  const MR = 14;
  const T = 14;
  const B = 214;
  const S0 = 240;
  const S1 = 288;
  const MAXKW = Math.max(1100, Math.ceil((peak0 * 1.1) / 100) * 100);
  const X = (h: number) => ML + (h * (W - ML - MR)) / N;
  const Y = (kw: number) => B - (kw / MAXKW) * (B - T);
  const stepPath = (v: number[]) => {
    let d = '';
    for (let i = 0; i < N; i++) {
      d += `${i ? 'V' : 'M'}${i ? '' : `${X(0)} `}${Y(v[i]).toFixed(1)}H${X(i + 1).toFixed(1)}`;
    }
    return d;
  };

  let peak1 = peak0;
  let used = 0;
  let fail = -1;
  if (on) {
    peak1 = Math.max(...sim.net);
    for (let i = 0; i < N; i++) {
      used += sim.dis[i];
      if (fail < 0 && sim.net[i] > cap + 1) fail = i;
    }
  }

  const gStep = gridStep(MAXKW);
  const gridValues: number[] = [];
  for (let k = 0; k <= MAXKW; k += gStep) gridValues.push(k);
  const tickStep = N === 24 ? 3 : Math.max(1, Math.round(N / 8));
  const hourTicks: number[] = [];
  for (let q = 0; q <= N; q += tickStep) hourTicks.push(q);

  const capLineLabel = demo.capLineLabel || demo.capLabel || 'Demand cap';

  const chart = (
    <>
      {gridValues.map((k) => (
        <g key={`grid-${k}`}>
          <line x1={ML} x2={W - MR} y1={Y(k)} y2={Y(k)} stroke="rgba(255,255,255,.12)" strokeWidth={1} />
          <text x={ML - 8} y={Y(k) + 4} textAnchor="end">
            {k}
          </text>
        </g>
      ))}
      {hourTicks.map((q) => (
        <text key={`hr-${q}`} x={X(q)} y={B + 16} textAnchor="middle">
          {q}
        </text>
      ))}
      <text x={W - MR} y={B + 30} textAnchor="end">
        {demo.hourAxisLabel || 'Hour of day'}
      </text>
      <text x={ML - 8} y={T - 4} textAnchor="end">
        {demo.kwAxisLabel || 'kW'}
      </text>
      {on ? (
        <>
          {load.map((L, i) => (
            <g key={`band-${i}`}>
              {sim.dis[i] > 0.5 ? (
                <rect
                  x={X(i)}
                  width={X(i + 1) - X(i)}
                  y={Y(L)}
                  height={Math.max(0, Y(sim.net[i]) - Y(L))}
                  fill="rgba(255,138,61,.45)"
                />
              ) : null}
              {sim.chg[i] > 0.5 ? (
                <rect
                  x={X(i)}
                  width={X(i + 1) - X(i)}
                  y={Y(sim.net[i])}
                  height={Math.max(0, Y(L) - Y(sim.net[i]))}
                  fill="rgba(76,201,240,.3)"
                />
              ) : null}
            </g>
          ))}
          <path d={`${stepPath(sim.net)}V${B}H${X(0)}Z`} fill="rgba(52,213,142,.13)" stroke="none" />
          <path d={stepPath(load)} fill="none" stroke="#9FB3D1" strokeWidth={1.5} strokeDasharray="4 4" />
          <path d={stepPath(sim.net)} fill="none" stroke="#34D58E" strokeWidth={2.6} strokeLinejoin="round" />
          <line
            x1={ML}
            x2={W - MR}
            y1={Y(cap)}
            y2={Y(cap)}
            stroke="#FF8A3D"
            strokeWidth={1.6}
            strokeDasharray="7 5"
          />
          <text x={ML + 6} y={Y(cap) - 6} className="cap-label">
            {`${capLineLabel} ${numFmt(cap)} kW`}
          </text>
          <line x1={ML} x2={W - MR} y1={S1} y2={S1} stroke="rgba(255,255,255,.14)" />
          <path
            d={(() => {
              let sd = `M${X(0)} ${S1}`;
              for (let j = 0; j < N; j++) {
                const yy = S1 - (sim.soc[j] / E) * (S1 - S0);
                sd += `V${yy.toFixed(1)}H${X(j + 1).toFixed(1)}`;
              }
              return `${sd}V${S1}Z`;
            })()}
            fill="rgba(76,201,240,.28)"
            stroke="#4CC9F0"
            strokeWidth={1.4}
          />
          <text x={ML + 4} y={S0 + 12} className="strip-label">
            {demo.batteryChargeLabel || 'Battery charge'}
          </text>
        </>
      ) : (
        <>
          <path d={`${stepPath(load)}V${B}H${X(0)}Z`} fill="rgba(255,255,255,.07)" stroke="none" />
          <path d={stepPath(load)} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinejoin="round" />
          {(() => {
            const pk = load.indexOf(peak0);
            return (
              <>
                <circle cx={X(pk + 0.5)} cy={Y(peak0)} r={5} fill="#FF8A3D" />
                <text x={X(pk + 0.5) - 10} y={Y(peak0) - 9} textAnchor="end" className="cap-label">
                  {`${demo.peakLabel || 'Peak'} ${numFmt(peak0)} kW`}
                </text>
              </>
            );
          })()}
        </>
      )}
    </>
  );

  let statusCls = 'status';
  let statusText: string;
  if (!on) {
    statusText = fillTemplate(demo.statusOffText || '', { peak: numFmt(peak0) });
  } else if (fail >= 0) {
    statusCls = 'status warn';
    statusText = fillTemplate(demo.statusWarnText || '', { hour: String(fail).padStart(2, '0') });
  } else {
    statusCls = 'status ok';
    statusText = fillTemplate(demo.statusOkText || '', { cap: numFmt(cap) });
  }

  const kpiHidden = (i: number) => !!demo.kpis?.[i]?.hidden;
  const kpiLabel = (i: number, fallback?: string) => demo.kpis?.[i]?.label || fallback || '';

  return (
    <div className={`demo`} id={`${uid}-demo`} style={surfaceCss(demo.surface)}>
      <SurfaceMedia s={demo.surface} />
      <div className="demo-top">
        {demo.title ? <h2 style={elStyle(st?.demoTitle)}>{demo.title}</h2> : <span />}
        <div className="seg" role="group" aria-label={demo.groupAriaLabel || 'Show chart with or without battery'}>
          <button
            type="button"
            aria-pressed={!on}
            style={elStyle(st?.demoToggle)}
            onClick={() => setOn(false)}
          >
            {demo.withoutLabel || 'Without battery'}
          </button>
          <button
            type="button"
            aria-pressed={on}
            style={elStyle(st?.demoToggle)}
            onClick={() => setOn(true)}
          >
            {demo.withLabel || 'With battery'}
          </button>
        </div>
      </div>
      <svg className="bess-chart" viewBox="0 0 640 322" role="img" aria-label={demo.chartAriaLabel || undefined}>
        {chart}
      </svg>
      {(demo.legend?.length ?? 0) > 0 ? (
        <div className="legend" aria-hidden="true" style={elStyle(st?.demoLegend)}>
          {demo.legend!.map((item, i) => (
            <span key={i}>
              {item.kind === 'block' ? (
                <span className="b" style={{ background: item.color }} />
              ) : (
                <i
                  style={{
                    borderColor: item.color,
                    ...(item.kind === 'line-dashed' ? { borderTopStyle: 'dashed' as const } : null),
                  }}
                />
              )}
              {item.label}
            </span>
          ))}
        </div>
      ) : null}
      <div className="ctl">
        <label htmlFor={capId}>{demo.capLabel || 'Demand cap'}</label>
        <input
          type="range"
          id={capId}
          min={capMin}
          max={capMax}
          step={capStep}
          value={cap}
          disabled={!on}
          aria-describedby={statusId}
          onChange={(e) => setCapRaw(Number(e.target.value))}
        />
        <output htmlFor={capId}>{on ? `${numFmt(cap)} kW` : '–'}</output>
      </div>
      <div className="kpis">
        {!kpiHidden(0) ? (
          <div className="kpi">
            <small style={elStyle(st?.demoKpiLabel)}>{kpiLabel(0, demo.kpiPeakLabel)}</small>
            <b style={elStyle(st?.demoKpiValue)}>{numFmt(peak1)} kW</b>
            <em>{on ? `was ${numFmt(peak0)} kW` : demo.kpiNoBatteryText || 'no battery'}</em>
          </div>
        ) : null}
        {!kpiHidden(1) ? (
          <div className="kpi">
            <small style={elStyle(st?.demoKpiLabel)}>{kpiLabel(1, demo.kpiCutLabel)}</small>
            <b className="bess-kcut" style={elStyle(st?.demoKpiValue)}>
              {numFmt(peak0 - peak1)} kW
            </b>
            <em>{Math.round(((peak0 - peak1) / peak0) * 100)}%</em>
          </div>
        ) : null}
        {!kpiHidden(2) ? (
          <div className="kpi">
            <small style={elStyle(st?.demoKpiLabel)}>{kpiLabel(2, demo.kpiUsedLabel)}</small>
            <b style={elStyle(st?.demoKpiValue)}>{numFmt(used)} kWh</b>
            <em>{demo.kpis?.[2]?.sub ?? demo.kpiUsedSub ?? ''}</em>
          </div>
        ) : null}
      </div>
      <p id={statusId} className={statusCls} role="status" aria-live="polite" style={elStyle(st?.demoStatus)}>
        {statusText}
      </p>
      {demo.footnote ? (
        <p
          className="fine"
          style={{ marginTop: '.2rem', fontSize: '.74rem', color: '#7F93B0', ...elStyle(st?.demoFootnote) }}
        >
          {demo.footnote}
        </p>
      ) : null}
    </div>
  );
}

function HeroSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessHeroContent>('bess_hero', content), [content]);
  const id = sectionKey || 'top';
  const st = c.styles;
  const slides = useMemo(() => (c.slides || []).filter((s) => !s.hidden), [c.slides]);
  const count = slides.length;
  const autoplayMs = Math.max(2500, num(c.autoplayMs, 6500));
  const reduced = useReducedMotion();

  const [cur, setCur] = useState(0);
  const [userPlay, setUserPlay] = useState<boolean | null>(null);
  const play = userPlay ?? !reduced; // respect prefers-reduced-motion until the visitor chooses
  const idx = count ? cur % count : 0;

  useEffect(() => {
    if (!play || count < 2) return;
    const t = window.setTimeout(() => setCur((idx + 1) % count), autoplayMs);
    return () => window.clearTimeout(t);
  }, [play, count, autoplayMs, idx]);

  const go = (k: number) => {
    if (!count) return;
    setCur(((k % count) + count) % count);
  };

  const facts = (c.facts || []).filter((f) => !f.hidden);
  const demo = c.demo && !c.demo.hidden ? c.demo : null;
  const note = c.note && !c.note.hidden && (c.note.before || c.note.phoneLabel || c.note.after) ? c.note : null;
  const showControls = count > 1;
  const activeSlide = slides[idx];

  return (
    <Frame id={id} box={c.box} baseClass="hero" className={heroHeightClass(c.heroHeight, 'full-1')}>
      <div
        className="hero-slides"
        aria-roledescription="carousel"
        aria-label={c.slidesAriaLabel || 'Project photos'}
      >
        {slides.map((s, i) => (
          <Ph
            key={`${i}-${s.image ?? ''}-${s.video ?? ''}`}
            as="div"
            className={`slide${i === idx ? ' on' : ''}`}
            slot={`Hero image ${i + 1}${s.image ? `: ${s.image}` : ''}`}
            src={s.image}
            video={s.video}
            alt={s.alt}
            eager={i === 0}
            dataTitle={s.caption}
          />
        ))}
      </div>

      <div className="wrap" style={wrapStyle(c.box, false)}>
        <div className="hero-grid" style={demo ? undefined : { gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <div>
            <Eyebrow el={c.eyebrow} cls="tag" dark base={st?.tag} />
            <Txt el={c.title} tag="h1" html allowTag base={st?.title} />
            <Txt el={c.lead} tag="p" cls="lead" base={st?.lead} />
            <Txt el={c.sub} tag="p" cls="sub" base={st?.sub} />
            {(c.primaryCta && !c.primaryCta.hidden && c.primaryCta.label) ||
            (c.secondaryCta && !c.secondaryCta.hidden && c.secondaryCta.label) ? (
              <div className="hero-btns">
                <BtnLink cta={c.primaryCta} base={st?.primaryBtn} fallbackVariant="primary" fallbackHref="/contact" />
                <BtnLink cta={c.secondaryCta} base={st?.secondaryBtn} fallbackVariant="ghost" fallbackHref="#sizing" />
              </div>
            ) : null}
            {note ? (
              <p className="hero-note" style={elStyle(st?.note)}>
                {note.before}
                {note.phoneLabel ? (
                  <a
                    href={hrefOf(note.phoneHref, '#')}
                    style={{ color: '#DCE8F8', fontWeight: 600 }}
                  >
                    {note.phoneLabel}
                  </a>
                ) : null}
                {note.after}
              </p>
            ) : null}
          </div>
          {demo ? <PeakShavingDemo demo={demo} st={st} /> : null}
        </div>

        {count > 0 ? (
          <div className="slidebar">
            {showControls && c.showDots !== false ? (
              <div className="dots" role="group" aria-label="Choose slide">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    aria-current={i === idx}
                    onClick={() => {
                      go(i);
                    }}
                  />
                ))}
              </div>
            ) : null}
            {showControls && c.showPlayPause !== false ? (
              <button
                type="button"
                className="pp"
                aria-label={play ? 'Pause slideshow' : 'Play slideshow'}
                onClick={() => setUserPlay(!play)}
              >
                {play ? '❚❚' : '▶'}
              </button>
            ) : null}
            <span className="cap" aria-live="off" style={elStyle(st?.slideCaption)}>
              {activeSlide?.caption ? <b>{activeSlide.caption}</b> : null}
              {` \u00a0${idx + 1} / ${count}`}
            </span>
          </div>
        ) : null}

        {c.showFacts === true && facts.length ? (
          <div className="facts facts--embedded">
            <ul>
              {facts.map((f, i) => (
                <li key={i}>
                  <b style={elStyle(st?.factValue)}>{f.value}</b>
                  <span style={elStyle(st?.factLabel)}>{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 2. bess_stats — standalone count-up bar                             */
/* ------------------------------------------------------------------ */

function StatsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessStatsContent>('bess_stats', content), [content]);
  const id = sectionKey || 'stats';
  const st = c.styles as BessStyles<BessStatsStyleKey> | undefined;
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
/* 3. bess_field — gallery                                             */
/* ------------------------------------------------------------------ */

function FieldSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessFieldContent>('bess_field', content), [content]);
  const id = sectionKey || 'field';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden);
  const n = items.length;

  // The design is a 1 big + 2 small mosaic; adapt the grid for other counts (desktop only).
  let layoutCss = '';
  if (n === 1) {
    layoutCss = desktopRule(
      901,
      `${scope(id)} .gal`,
      'grid-template-columns:1fr;grid-template-rows:none;height:auto'
    ) + `\n${scope(id)} .gal .ph{aspect-ratio:16/9;grid-row:auto!important}`;
  } else if (n === 2) {
    layoutCss = desktopRule(
      901,
      `${scope(id)} .gal`,
      'grid-template-columns:1fr 1fr;grid-template-rows:none;height:auto'
    ) + `\n${scope(id)} .gal .ph{aspect-ratio:4/3;grid-row:auto!important}`;
  } else if (n > 3) {
    layoutCss = desktopRule(
      901,
      `${scope(id)} .gal`,
      `height:auto;grid-template-rows:repeat(${n - 1},minmax(220px,1fr))`
    );
  }

  const galStyle: CSSProperties | undefined = clean(c.gap) ? { gap: c.gap!.trim() } : undefined;
  const radius = clean(c.imageRadius);

  return (
    <Frame id={id} box={c.box} baseClass="sec" css={layoutCss}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="gal" style={galStyle}>
          {items.map((it, i) => (
            <Ph
              key={`${i}-${it.image ?? ''}-${it.video ?? ''}`}
              className=""
              slot={it.image ? `Add image: ${it.image}` : 'Add image'}
              src={it.image}
              video={it.video}
              alt={it.alt || it.caption || ''}
              style={{ ...surfaceCss(c.imageStyle), ...(radius ? { borderRadius: radius } : null) }}
            >
              {it.caption || it.subCaption ? (
                <figcaption style={elStyle(st?.caption)}>
                  {it.caption}
                  {it.subCaption ? <small style={elStyle(st?.subCaption)}>{it.subCaption}</small> : null}
                </figcaption>
              ) : null}
            </Ph>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 3. bess_solutions — offer cards                                     */
/* ------------------------------------------------------------------ */

function SolutionsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessSolutionsContent>('bess_solutions', content), [content]);
  const id = sectionKey || 'solutions';
  const st = c.styles;
  const cards = (c.cards || []).filter((card) => !card.hidden);

  const sel = scope(id);
  const cssParts: string[] = [hoverRule(`${sel} .card`, c.cardStyle)];
  // Default (4) keeps the designed bento layout (wide 1st & 4th card); any other value is a uniform grid.
  const cols = num(c.columns, 4);
  if (cols > 0 && cols !== 4) {
    cssParts.push(
      desktopRule(1081, `${sel} .offer`, `grid-template-columns:repeat(${Math.round(cols)},minmax(0,1fr))`),
      desktopRule(1081, `${sel} .offer .card`, 'grid-column:auto!important')
    );
  }
  const offerStyle: CSSProperties | undefined = clean(c.gap) ? { gap: c.gap!.trim() } : undefined;

  return (
    <Frame id={id} box={c.box} baseClass="sec" css={cssParts.filter(Boolean).join('\n')}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="offer" style={offerStyle}>
          {cards.map((card, i) => {
            const accent = clean(card.accentColor);
            const style: CSSProperties = {
              ...surfaceCss(c.cardStyle),
              ...(accent
                ? ({ '--green': accent, '--green-dk': accent, '--green-lt': accent } as CSSProperties)
                : null),
            };
            return (
              <article key={i} className="card" style={Object.keys(style).length ? style : undefined}>
                <SurfaceMedia s={c.cardStyle} />
                <Icon
                  svg={card.icon}
                  image={card.iconImage}
                  bg={c.iconBg}
                  color={c.iconColor}
                  radius={c.iconRadius}
                />
                <Txt el={card.title} tag="h3" base={st?.title} />
                <Txt el={card.body} tag="p" base={st?.body} />
                {card.fit ? (
                  <p className="fit" style={elStyle(st?.fit)}>
                    {card.fitLabel ? <b style={elStyle(st?.fitLabel)}>{card.fitLabel}</b> : null}
                    {card.fitLabel ? ' ' : ''}
                    {card.fit}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
        {c.cta && !c.cta.hidden && c.cta.label ? (
          <div style={{ marginTop: '2.4rem', textAlign: 'center' }}>
            <BtnLink cta={c.cta} fallbackVariant="line" fallbackHref="#contact" />
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 4. bess_applications — sticky head + list                           */
/* ------------------------------------------------------------------ */

function ApplicationsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessApplicationsContent>('bess_applications', content), [content]);
  const id = sectionKey || 'applications';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden);
  const showSide = !c.sideImageHidden && (!!mediaSrc(c.sideImage) || !!mediaSrc(c.sideVideo));
  const radius = clean(c.sideImageRadius);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone="ice"
      css={hoverRule(`${scope(id)} .app-list li`, c.itemStyle)}
    >
      <div className="wrap apps" style={wrapStyle(c.box)}>
        <Head head={c.head}>
          {c.cta && !c.cta.hidden && c.cta.label ? (
            <BtnLink
              cta={c.cta}
              base={st?.ctaBtn}
              fallbackVariant="line"
              fallbackHref="#sizing"
              css={{ marginTop: '1.6rem' }}
            />
          ) : null}
          {showSide ? (
            <Ph
              className="side-ph"
              slot={c.sideImage ? `Add image: ${c.sideImage}` : 'Add image'}
              src={c.sideImage}
              video={c.sideVideo}
              alt={c.sideImageAlt || ''}
              style={radius ? { borderRadius: radius } : undefined}
            />
          ) : null}
        </Head>
        <ul className="app-list">
          {items.map((it, i) => (
            <li key={i} style={surfaceCss(c.itemStyle)}>
              <SurfaceMedia s={c.itemStyle} />
              <Icon svg={it.icon} image={it.iconImage} bg={c.iconBg} color={c.iconColor} radius={c.iconRadius} />
              <div>
                <Txt el={it.title} tag="h3" base={st?.title} />
                <Txt el={it.body} tag="p" base={st?.body} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 5. bess_architecture — diagram + component selector + chemistry     */
/* ------------------------------------------------------------------ */

type NodeGeom = { x: number; y: number; w: number; h: number; cx: number; titleY: number; lineY: number[] };

const ARCH_GEOM: Record<BessArchKey, NodeGeom> = {
  ems: { x: 245, y: 52, w: 420, h: 60, cx: 455, titleY: 80, lineY: [98] },
  scada: { x: 730, y: 52, w: 160, h: 60, cx: 810, titleY: 80, lineY: [98] },
  batt: { x: 10, y: 170, w: 180, h: 130, cx: 100, titleY: 226, lineY: [246, 264] },
  pcs: { x: 250, y: 170, w: 170, h: 130, cx: 335, titleY: 226, lineY: [246, 264] },
  sw: { x: 490, y: 170, w: 170, h: 130, cx: 575, titleY: 226, lineY: [246, 264] },
};
const SITE_GEOM: NodeGeom = { x: 720, y: 170, w: 170, h: 130, cx: 805, titleY: 226, lineY: [246, 264] };

function svgTextStyle(s?: ElementStyle): CSSProperties | undefined {
  const css = elStyle(s);
  if (!css) return undefined;
  return { ...css, ...(css.color ? { fill: css.color } : null) };
}

function ArchitectureSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessArchitectureContent>('bess_architecture', content), [content]);
  const id = sectionKey || 'inside';
  const st = c.styles;
  const tone = toneClass(c.box, 'dark');
  const dark = tone === 'dark';
  const comps = c.components || [];
  const visibleComps = comps.filter((k) => !k.hidden);
  const [active, setActive] = useState<BessArchKey>(c.defaultKey || 'batt');

  const compByKey = (key: BessArchKey): BessArchComponent => {
    const found = comps.find((k) => k.key === key);
    const def = defaultBessArchComponent(key);
    return {
      ...def,
      ...found,
      diagramTitle: found?.diagramTitle ?? def.diagramTitle,
      diagramLines: found?.diagramLines?.length ? found.diagramLines : def.diagramLines,
    };
  };

  const power = clean(c.powerColor);
  const control = clean(c.controlColor);
  const wireFlow: CSSProperties | undefined = power ? { stroke: power } : undefined;
  const wireCtl: CSSProperties | undefined = control ? { stroke: control } : undefined;

  const renderNode = (key: BessArchKey) => {
    const k = compByKey(key);
    const g = ARCH_GEOM[key];
    const lines = (k.diagramLines || []).slice(0, g.lineY.length);
    return (
      <g
        key={key}
        className={`dn${active === key ? ' on' : ''}`}
        data-n={key}
        style={{ cursor: 'pointer' }}
        onClick={() => setActive(key)}
        onMouseEnter={() => setActive(key)}
      >
        <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.h > 100 ? 14 : 12} />
        <text className="t1" x={g.cx} y={g.titleY} textAnchor="middle" style={svgTextStyle(st?.diagramLabel)}>
          {k.diagramTitle}
        </text>
        {lines.map((ln, i) => (
          <text key={i} className="t2" x={g.cx} y={g.lineY[i]} textAnchor="middle">
            {ln}
          </text>
        ))}
      </g>
    );
  };

  const site = c.site || {};
  const siteLines = (site.lines || []).slice(0, 2);
  const chem = c.chemistry && !c.chemistry.hidden ? c.chemistry : null;
  const chemCols = chem?.columns || [];
  const chemRows = (chem?.rows || []).filter((r) => !r.hidden);
  const bestStyle: CSSProperties | undefined =
    chem && (clean(chem.bestBg) || clean(chem.bestColor))
      ? {
          ...(clean(chem.bestBg) ? { background: chem.bestBg!.trim() } : null),
          ...(clean(chem.bestColor) ? { color: chem.bestColor!.trim() } : null),
        }
      : undefined;

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone="dark"
      css={hoverRule(`${scope(id)} .comp`, c.compStyle)}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={dark} />
        <div className="arch">
          <div className="diagram" style={surfaceCss(c.diagramStyle)}>
            <SurfaceMedia s={c.diagramStyle} />
            <svg viewBox="0 0 900 350" role="img" aria-label={c.diagramAriaLabel || undefined}>
              {/* control wires */}
              <path className="wire ctl-w" d="M335 112V150" style={wireCtl} />
              <path className="wire ctl-w" d="M575 112V150" style={wireCtl} />
              <path className="wire ctl-w" d="M245 82H100V170" style={wireCtl} />
              <path className="wire ctl-w" d="M665 82H730" style={wireCtl} />
              {/* power wires */}
              <path className="wire flow" d="M190 235H250" style={wireFlow} />
              <path className="wire flow" d="M420 235H490" style={wireFlow} />
              <path className="wire flow" d="M660 235H720" style={wireFlow} />
              {c.dcLabel ? (
                <text className="lbl" x={204} y={224}>
                  {c.dcLabel}
                </text>
              ) : null}
              {c.acLabel ? (
                <text className="lbl" x={444} y={224}>
                  {c.acLabel}
                </text>
              ) : null}
              {renderNode('ems')}
              {renderNode('scada')}
              {renderNode('batt')}
              {renderNode('pcs')}
              {renderNode('sw')}
              <g className="dn static">
                <rect x={SITE_GEOM.x} y={SITE_GEOM.y} width={SITE_GEOM.w} height={SITE_GEOM.h} rx={14} />
                <text className="t1" x={SITE_GEOM.cx} y={SITE_GEOM.titleY} textAnchor="middle" style={svgTextStyle(st?.diagramLabel)}>
                  {site.title}
                </text>
                {siteLines.map((ln, i) => (
                  <text key={i} className="t2" x={SITE_GEOM.cx} y={SITE_GEOM.lineY[i]} textAnchor="middle">
                    {ln}
                  </text>
                ))}
              </g>
            </svg>
          </div>
          <div className="comps">
            {visibleComps.map((k) => (
              <button
                key={k.key}
                type="button"
                className="comp"
                data-n={k.key}
                aria-pressed={active === k.key}
                style={surfaceCss(c.compStyle)}
                onClick={() => setActive(k.key)}
                onMouseEnter={() => setActive(k.key)}
                onFocus={() => setActive(k.key)}
              >
                <SurfaceMedia s={c.compStyle} />
                <h3 style={elStyle(st?.compTitle)}>{k.title}</h3>
                {k.body ? <p style={elStyle(st?.compBody)}>{k.body}</p> : null}
              </button>
            ))}
          </div>
        </div>

        {chem ? (
          <div className="chem">
            {chem.title ? <h3 style={elStyle(st?.chemTitle)}>{chem.title}</h3> : null}
            {chem.body ? <p style={elStyle(st?.chemBody)}>{chem.body}</p> : null}
            <div
              className="tbl"
              tabIndex={0}
              role="region"
              aria-label={chem.tableAriaLabel || undefined}
              style={surfaceCss(chem.tableStyle)}
            >
              <SurfaceMedia s={chem.tableStyle} />
              <table>
                <thead>
                  <tr>
                    <th scope="col" style={elStyle(st?.chemHeader)}>
                      {chem.cornerLabel}
                    </th>
                    {chemCols.map((col, i) => (
                      <th
                        key={i}
                        scope="col"
                        className={col.best ? 'best' : undefined}
                        style={{ ...(col.best ? bestStyle : null), ...elStyle(st?.chemHeader) }}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chemRows.map((row, ri) => (
                    <tr key={ri}>
                      <th scope="row" style={elStyle(st?.chemRowLabel)}>
                        {row.label}
                      </th>
                      {chemCols.map((col, ci) => (
                        <td
                          key={ci}
                          className={col.best ? 'best' : undefined}
                          style={{ ...(col.best ? bestStyle : null), ...elStyle(st?.chemCell) }}
                        >
                          {row.values?.[ci] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {chem.note ? (
              <p className="fine" style={elStyle(st?.chemNote)}>
                {chem.note}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 6. bess_sizing — estimator                                          */
/* ------------------------------------------------------------------ */

function SizingSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessSizingContent>('bess_sizing', content), [content]);
  const id = sectionKey || 'sizing';
  const uid = useId();
  const st = c.styles;
  const lf = c.loadField || {};
  const df = c.durationField || {};
  const out = c.outputs || {};

  const [kwStr, setKwStr] = useState(String(num(lf.defaultValue, BESS_SIZING_DEFAULTS.loadKw)));
  const [hrStr, setHrStr] = useState(String(num(df.defaultValue, BESS_SIZING_DEFAULTS.durationHr)));

  const p = c.params || {};
  const pos = (v: unknown, fb: number) => {
    const n = num(v, fb);
    return n > 0 ? n : fb;
  };
  const dod = pos(p.dod, BESS_SIZING_DEFAULTS.dod);
  const invEff = pos(p.inverterEff, BESS_SIZING_DEFAULTS.inverterEff);
  const ageing = pos(p.ageing, BESS_SIZING_DEFAULTS.ageing);
  const pcsOversize = pos(p.pcsOversize, BESS_SIZING_DEFAULTS.pcsOversize);
  const roundTo = pos(p.roundTo, BESS_SIZING_DEFAULTS.roundTo);
  const roundN = (n: number) => Math.max(roundTo, Math.round(n / roundTo) * roundTo);

  const kw = parseFloat(kwStr);
  const hr = parseFloat(hrStr);
  const valid = kw > 0 && hr > 0;

  let oKwh = '–';
  let oPcs = '–';
  let oUse = '–';
  let oC = '–';
  if (valid) {
    const use = kw * hr;
    const name = (use / (dod * invEff)) * ageing;
    oKwh = `${numFmt(roundN(name))} kWh`;
    oPcs = `${numFmt(roundN(kw * pcsOversize))} kW`;
    oUse = `${numFmt(use)} kWh`;
    const cr = kw / name;
    oC = `${cr >= 1 ? cr.toFixed(1) : cr.toFixed(2)}C`;
  }

  const kwId = `${uid}-kw`;
  const hrId = `${uid}-hr`;

  return (
    <Frame id={id} box={c.box} baseClass="sec">
      <div className="wrap est" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="panel" style={surfaceCss(c.panelStyle)}>
          <SurfaceMedia s={c.panelStyle} />
          <div className="fields">
            <div className="field">
              <label htmlFor={kwId} style={elStyle(st?.fieldLabel)}>
                {lf.label}
              </label>
              <input
                id={kwId}
                type="number"
                inputMode="decimal"
                min={num(lf.min, BESS_SIZING_DEFAULTS.loadMin)}
                step={num(lf.step, BESS_SIZING_DEFAULTS.loadStep)}
                value={kwStr}
                onChange={(e) => setKwStr(e.target.value)}
              />
              {lf.hint ? <small style={elStyle(st?.fieldHint)}>{lf.hint}</small> : null}
            </div>
            <div className="field">
              <label htmlFor={hrId} style={elStyle(st?.fieldLabel)}>
                {df.label}
              </label>
              <input
                id={hrId}
                type="number"
                inputMode="decimal"
                min={num(df.min, BESS_SIZING_DEFAULTS.durationMin)}
                step={num(df.step, BESS_SIZING_DEFAULTS.durationStep)}
                value={hrStr}
                onChange={(e) => setHrStr(e.target.value)}
              />
              {df.hint ? <small style={elStyle(st?.fieldHint)}>{df.hint}</small> : null}
            </div>
          </div>
          <p className="err" role="alert" style={elStyle(st?.error)}>
            {valid ? '' : c.errorText}
          </p>
          <div className="out" aria-live="polite">
            <div className="main">
              <small style={elStyle(st?.outLabel)}>{out.batteryLabel}</small>
              <b style={elStyle(st?.outValue)}>{oKwh}</b>
            </div>
            <div>
              <small style={elStyle(st?.outLabel)}>{out.pcsLabel}</small>
              <b style={elStyle(st?.outValue)}>{oPcs}</b>
            </div>
            <div>
              <small style={elStyle(st?.outLabel)}>{out.usableLabel}</small>
              <b style={elStyle(st?.outValue)}>{oUse}</b>
            </div>
            <div>
              <small style={elStyle(st?.outLabel)}>{out.cRateLabel}</small>
              <b style={elStyle(st?.outValue)}>{oC}</b>
            </div>
          </div>
          {c.assumptions ? (
            <p className="assume" style={elStyle(st?.assumptions)}>
              {c.assumptions}
            </p>
          ) : null}
          <BtnLink cta={c.cta} base={st?.ctaBtn} fallbackVariant="primary" fallbackHref="/contact" />
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 7. bess_why                                                         */
/* ------------------------------------------------------------------ */

function WhySection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessWhyContent>('bess_why', content), [content]);
  const id = sectionKey || 'why';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden);
  const sel = scope(id);
  const cols = num(c.columns, 3);
  const css = [
    hoverRule(`${sel} .why li`, c.cardStyle),
    cols > 0 && cols !== 3
      ? desktopRule(1081, `${sel} .why`, `grid-template-columns:repeat(${Math.round(cols)},minmax(0,1fr))`)
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone="ice" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <ul className="why" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {items.map((it, i) => (
            <li key={i} style={surfaceCss(c.cardStyle)}>
              <SurfaceMedia s={c.cardStyle} />
              <b style={elStyle(st?.num)}>{it.num || String(i + 1).padStart(2, '0')}</b>
              <Txt el={it.title} tag="h3" base={st?.title} />
              <Txt el={it.body} tag="p" base={st?.body} />
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 8. bess_process                                                     */
/* ------------------------------------------------------------------ */

function ProcessSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessProcessContent>('bess_process', content), [content]);
  const id = sectionKey || 'process';
  const st = c.styles;
  const steps = (c.steps || []).filter((s) => !s.hidden);
  const sel = scope(id);

  // Design shows every step in one row (6); the seeded `columns: 3` means "use the design layout".
  const cfgCols = num(c.columns, 3);
  const cols = cfgCols > 0 && cfgCols !== 3 ? Math.round(cfgCols) : Math.min(Math.max(steps.length, 1), 6);
  const numCss = cssText(elStyle(st?.stepNum));
  const css = [
    cols !== 6
      ? desktopRule(1081, `${sel} .steps`, `grid-template-columns:repeat(${cols},minmax(0,1fr))`)
      : '',
    numCss ? `${sel} .steps li::before{${numCss}}` : '',
    hoverRule(`${sel} .steps li`, c.cardStyle),
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Frame id={id} box={c.box} baseClass="sec" css={css}>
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
/* 9. bess_faq (+ FAQPage JSON-LD)                                     */
/* ------------------------------------------------------------------ */

function FaqSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withBessDefaults<BessFaqContent>('bess_faq', content), [content]);
  const id = sectionKey || 'faq';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden && it.question);

  const jsonLd =
    c.emitJsonLd !== false && items.length
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: items.map((it) => ({
            '@type': 'Question',
            name: it.question,
            acceptedAnswer: { '@type': 'Answer', text: it.answer || '' },
          })),
        }).replace(/</g, '\\u003c')
      : '';

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      css={hoverRule(`${scope(id)} .faq details`, c.itemStyle)}
      after={
        jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /> : null
      }
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="faq">
          {items.map((it, i) => (
            <details key={i} open={it.open ? true : undefined} style={surfaceCss(c.itemStyle)}>
              <summary style={elStyle(st?.question)}>{it.question}</summary>
              {it.answer ? <p style={elStyle(st?.answer)}>{it.answer}</p> : null}
            </details>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 10. bess_cta (+ optional sticky mobile CTA)                         */
/* ------------------------------------------------------------------ */

/** Optional extras read from the CTA content JSON (all default on / to the HTML labels). */
type BessCtaExtras = {
  /** Set to `false` to disable the fixed mobile call / quote bar. */
  stickyCta?: boolean;
  stickyCallLabel?: string;
  stickyQuoteLabel?: string;
};

function BessSticky({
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
    <div className="bess-sticky">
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
  const c = useMemo(
    () => withBessDefaults<BessCtaContent & BessCtaExtras>('bess_cta', content),
    [content]
  );
  const id = sectionKey || 'contact';
  const st = c.styles;
  const buttons = (c.buttons || []).filter((b) => b && b.label && !b.style?.hidden);
  const pairs = (c.pairs || []).filter((p) => !p.hidden && p.label);
  const showPairs = !c.pairsHidden && pairs.length > 0;

  const isTel = (href?: string) => /^tel:/i.test((href || '').trim());
  const call = buttons.find((b) => isTel(b.href));
  const quote = buttons.find((b) => !isTel(b.href));
  const stickyOn = c.stickyCta !== false && !!(call || quote);

  const btnClass = (v?: string) =>
    v === 'ghost' ? 'btn btn-ghost' : v === 'ghost-dark' ? 'btn btn-line' : 'btn btn-primary';

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="cta"
      reserveSticky={stickyOn}
      css={hoverRule(`${scope(id)} .pairs a`, c.pairsStyle)}
    >
      {mediaSrc(c.bgImage) ? (
        <Ph className="cta-bg" slot="" src={c.bgImage} alt="" ariaHidden />
      ) : null}
      <div className="wrap cta-grid" style={{ ...wrapStyle(c.box), ...(showPairs ? null : { gridTemplateColumns: 'minmax(0, 1fr)' }) }}>
        <div>
          <Eyebrow el={c.eyebrow} dark forceGreen />
          <Txt el={c.title} tag="h2" html allowTag base={st?.title} />
          <Txt el={c.body} tag="p" base={st?.body} />
          {buttons.length ? (
            <div className="cta-btns">
              {buttons.map((b, i) => (
                <BessAnchor
                  key={i}
                  href={hrefOf(b.href, '/contact')}
                  className={btnClass(b.variant)}
                  style={elStyle(b.style)}
                >
                  {b.label}
                </BessAnchor>
              ))}
            </div>
          ) : null}
        </div>
        {showPairs ? (
          <div className="pairs" style={surfaceCss(c.pairsStyle)}>
            <SurfaceMedia s={c.pairsStyle} />
            {c.pairsHeading ? <h3 style={elStyle(st?.pairsHeading)}>{c.pairsHeading}</h3> : null}
            {pairs.map((p, i) => (
              <BessAnchor key={i} href={hrefOf(p.href, '#')} style={elStyle(st?.pairLink)}>
                {p.label}
                {p.tag ? <span style={elStyle(st?.pairTag)}>{p.tag}</span> : null}
              </BessAnchor>
            ))}
          </div>
        ) : null}
      </div>
      {stickyOn ? (
        <BessSticky
          callHref={call ? hrefOf(call.href) : undefined}
          quoteHref={quote ? hrefOf(quote.href, '/contact') : undefined}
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

export function renderBessSection(
  type: BessSectionType,
  props: { key: number | string; content: Record<string, unknown>; sectionKey?: string | null }
): ReactNode {
  const { key, content, sectionKey } = props;
  switch (type) {
    case 'bess_hero':
      return <HeroSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_stats':
      return <StatsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_field':
      return <FieldSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_solutions':
      return <SolutionsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_applications':
      return <ApplicationsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_architecture':
      return <ArchitectureSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_sizing':
      return <SizingSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_why':
      return <WhySection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_process':
      return <ProcessSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_faq':
      return <FaqSection key={key} content={content} sectionKey={sectionKey} />;
    case 'bess_cta':
      return <CtaSection key={key} content={content} sectionKey={sectionKey} />;
    default:
      return null;
  }
}
