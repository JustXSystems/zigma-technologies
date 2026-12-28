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
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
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
  EV_WHATSAPP_NUMBER,
  withEvDefaults,
  type EvAmcContent,
  type EvBox,
  type EvCta,
  type EvCtaContent,
  type EvEnergyContent,
  type EvEnergyNodeKey,
  type EvEnergySim,
  type EvEyebrow,
  type EvHead,
  type EvHeroContent,
  type EvHeroStyleKey,
  type EvLivePanel,
  type EvPlannerContent,
  type EvProcessContent,
  type EvSectionType,
  type EvStationContent,
  type EvStatsContent,
  type EvStyles,
  type EvSurfaceStyle,
  type EvTypesContent,
  type EvVehicleClass,
  type EvVehiclesContent,
  type EvWhereContent,
} from '@/lib/ev-sections';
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

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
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

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.(REDUCED_MOTION_QUERY).matches;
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
  target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  try {
    window.history.replaceState(null, '', href);
  } catch {
    /* ignore */
  }
}

function EvAnchor({
  href,
  className,
  style,
  newTab,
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

function scope(id: string): string {
  return `.ev-page [id="${id.replace(/["\\\]\n\r]/g, '')}"]`;
}

function hoverRule(selector: string, s?: EvSurfaceStyle): string {
  if (!s) return '';
  const decl: string[] = [];
  if (clean(s.hoverBackground)) decl.push(`background:${safeVal(s.hoverBackground!)}!important`);
  if (s.hoverLift) decl.push('transform:translateY(-4px)');
  return decl.length ? `${selector}:hover{${decl.join(';')}}` : '';
}

/** Desktop-only column override, so the phone layout from the stylesheet still applies. */
function columnsRule(selector: string, cols: number | undefined, minWidth = 981): string {
  const n = Math.round(num(cols, 0));
  if (n < 1) return '';
  return `@media (min-width:${minWidth}px){${selector}{grid-template-columns:repeat(${Math.min(6, n)},minmax(0,1fr))}}`;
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

function hasBackdrop(box?: EvBox): boolean {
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

function boxStyle(box?: EvBox): CSSProperties {
  if (!box) return {};
  const css = { ...sectionBoxCss(box) } as Record<string, unknown>;
  for (const k of Object.keys(css)) if (k.startsWith('--az-')) delete css[k];
  if (clean(box.bg)) css.background = box.bg!.trim();
  if (clean(box.paddingTop)) css.paddingTop = box.paddingTop!.trim();
  if (clean(box.paddingBottom)) css.paddingBottom = box.paddingBottom!.trim();
  if (clean(box.accentPrimary)) css['--orange'] = box.accentPrimary!.trim();
  if (clean(box.accentSecondary)) {
    css['--green'] = box.accentSecondary!.trim();
    css['--green2'] = box.accentSecondary!.trim();
  }
  if (clean(box.accentHighlight)) css['--cyan'] = box.accentHighlight!.trim();
  if (clean(box.fontDisplay)) css['--f-d'] = box.fontDisplay!.trim();
  if (clean(box.fontBody)) css['--f-b'] = box.fontBody!.trim();
  if (clean(box.fontMono)) css['--f-m'] = box.fontMono!.trim();
  if (clean(box.glassBlur)) css['--ev-glass-blur'] = box.glassBlur!.trim();
  if (hasBackdrop(box)) {
    css.position = 'relative';
    css.overflow = 'clip';
  }
  return css as CSSProperties;
}

/** Mobile padding / bg-position overrides, scoped to this section's id. */
function boxCss(id: string, box?: EvBox): string {
  if (!box) return '';
  const mob: string[] = [];
  const pt = clean(box.paddingTopMobile);
  const pb = clean(box.paddingBottomMobile);
  if (pt) mob.push(`padding-top:${safeVal(pt)}!important`);
  if (pb) mob.push(`padding-bottom:${safeVal(pb)}!important`);
  if (clean(box.bgPositionMobile) && mediaSrc(box.bgImage)) {
    mob.push(`background-position:${safeVal(box.bgPositionMobile!)}!important`);
  }
  return mob.length ? `@media (max-width:760px){${scope(id)}{${mob.join(';')}}}` : '';
}

function wrapStyle(box?: EvBox, layer = true): CSSProperties | undefined {
  const css: CSSProperties = {};
  if (clean(box?.containerMaxWidth)) css.maxWidth = box!.containerMaxWidth!.trim();
  if (layer && hasBackdrop(box)) {
    css.position = 'relative';
    css.zIndex = 2;
  }
  return Object.keys(css).length ? css : undefined;
}

function EvBackdrop({ box }: { box?: EvBox }) {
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

type Tone = '' | 'ice' | 'dark';

function toneClass(box: EvBox | undefined, base: Tone): Tone {
  const v = box?.variant;
  if (v === 'dark') return 'dark';
  if (v === 'ice') return 'ice';
  if (v === 'white') return '';
  const t = box?.tone;
  if (t === 'dark') return 'dark';
  if (t === 'light') return base === 'dark' ? '' : base;
  return base;
}

/** Every section renders as `<div class="ev-page"><section id=sectionKey>…</section></div>`. */
function Frame({
  id,
  box,
  baseClass,
  className,
  tone = '',
  css = '',
  sectionProps,
  children,
}: {
  id: string;
  box?: EvBox;
  baseClass: 'hero' | 'sec' | 'stats';
  className?: string;
  tone?: Tone;
  css?: string;
  sectionProps?: {
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    onBlur?: (e: FocusEvent<HTMLElement>) => void;
  };
  children: ReactNode;
}) {
  const cls = [baseClass, baseClass === 'sec' ? tone : '', className].filter(Boolean).join(' ');
  return (
    <div className="ev-page">
      <section id={id} className={cls} style={boxStyle(box)} {...sectionProps}>
        <ScopedCss css={[boxCss(id, box), css].filter(Boolean).join('\n')} />
        <EvBackdrop box={box} />
        {children}
      </section>
    </div>
  );
}

function styleHidden(s?: ElementStyle): boolean {
  return Boolean(s?.hidden);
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

function hasSurfaceMedia(s?: EvSurfaceStyle): boolean {
  return !!s && (!!mediaSrc(s.bgVideo) || !!clean(s.overlay));
}

function surfaceCss(s?: EvSurfaceStyle): CSSProperties {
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

function SurfaceMedia({ s }: { s?: EvSurfaceStyle }) {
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

function eyebrowColor(tone: EvEyebrow['tone'], dark: boolean): string | undefined {
  switch (tone) {
    case 'orange':
      return dark ? '#FF8A3D' : 'var(--orange)';
    case 'green':
      return dark ? 'var(--green2)' : '#0C8A50';
    case 'cyan':
      return dark ? 'var(--cyan)' : '#0E8AAE';
    case 'blue':
      return dark ? '#7FB0FF' : '#2563EB';
    default:
      return undefined;
  }
}

function Eyebrow({ el, dark = false, base }: { el?: EvEyebrow; dark?: boolean; base?: ElementStyle }) {
  if (!el || !el.text) return null;
  const merged = mergeStyle(base, el.style);
  if (merged.hidden) return null;
  const color = eyebrowColor(el.tone, dark);
  const style = { ...(color ? { color } : null), ...elStyle(merged) };
  return (
    <div className="eyebrow" data-tone={el.tone || undefined} style={Object.keys(style).length ? style : undefined}>
      {el.text}
    </div>
  );
}

function variantClass(v?: EvCta['variant'], fallback: 'primary' | 'ghost' | 'line' = 'primary'): string {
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
  className,
  css,
}: {
  cta?: EvCta;
  base?: ElementStyle;
  fallbackVariant?: 'primary' | 'ghost' | 'line';
  fallbackHref?: string;
  className?: string;
  css?: CSSProperties;
}) {
  if (!cta || cta.hidden || !cta.label) return null;
  const merged = mergeStyle(base, cta.style);
  if (merged.hidden) return null;
  const style = { ...css, ...elStyle(merged) };
  const href = hrefOf(cta.href, fallbackHref);
  return (
    <EvAnchor
      href={href}
      className={[variantClass(cta.variant, fallbackVariant), className].filter(Boolean).join(' ')}
      style={Object.keys(style).length ? style : undefined}
      newTab={cta.newTab ?? /^https?:\/\//i.test(href)}
    >
      {cta.label}
    </EvAnchor>
  );
}

function IconBox({
  cls,
  svg,
  image,
  bg,
  color,
}: {
  cls: string;
  svg?: string;
  image?: string;
  bg?: string;
  color?: string;
}) {
  const style: CSSProperties = {
    ...(clean(bg) ? { background: bg!.trim() } : null),
    ...(clean(color) ? { color: color!.trim() } : null),
  };
  const st = Object.keys(style).length ? style : undefined;
  const img = mediaSrc(image);
  if (img) {
    return (
      <span className={cls} style={st} aria-hidden="true">
        <img src={img} alt="" style={{ width: '60%', height: '60%', objectFit: 'contain' }} />
      </span>
    );
  }
  return <span className={cls} style={st} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svgMarkup(svg) }} />;
}

function Head({ head, dark = false, children }: { head?: EvHead; dark?: boolean; children?: ReactNode }) {
  if (!head && !children) return null;
  const center = head?.align === 'center';
  const pCss: CSSProperties | undefined = center ? { marginLeft: 'auto', marginRight: 'auto' } : undefined;
  return (
    <div className="head" style={center ? { textAlign: 'center', marginLeft: 'auto', marginRight: 'auto' } : undefined}>
      <Eyebrow el={head?.eyebrow} dark={dark} />
      <Txt el={head?.title} tag="h2" html allowTag />
      <Txt el={head?.body} tag="p" cls="lead" css={pCss} />
      {children}
    </div>
  );
}

function visible<T extends { hidden?: boolean }>(items?: T[]): T[] {
  return (items || []).filter((it) => it && !it.hidden);
}

/* ------------------------------------------------------------------ */
/* 1. ev_hero — slides + live charging panel                           */
/* ------------------------------------------------------------------ */

const RING_LEN = 502;

function LivePanel({ live, st }: { live: EvLivePanel; st?: EvStyles<EvHeroStyleKey> }) {
  const gid = `evrg-${useId().replace(/[^\w-]/g, '')}`;
  const target = clamp(Math.round(num(live.targetSoc, 78)), 0, 100);
  const [soc, setSoc] = useState(0);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    let iv = 0;
    const start = window.setTimeout(() => {
      setFilled(true);
      if (prefersReducedMotion()) {
        setSoc(target);
        return;
      }
      let v = 0;
      iv = window.setInterval(() => {
        v = Math.min(target, v + 1);
        setSoc(v);
        if (v >= target) window.clearInterval(iv);
      }, 22);
    }, 400);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(iv);
    };
  }, [target]);

  const mix = visible(live.mix);
  const kpis = visible(live.kpis);

  return (
    <aside className="live" aria-label={live.ariaLabel || undefined} style={surfaceCss(live.surface)}>
      <SurfaceMedia s={live.surface} />
      {live.topLabel || live.statusLabel ? (
        <div className="top">
          <span style={elStyle(st?.liveTop)}>{live.topLabel}</span>
          <i style={elStyle(st?.liveStatus)}>{live.statusLabel}</i>
        </div>
      ) : null}
      <div className="ring">
        <svg viewBox="0 0 180 180" width="190" height="190" aria-hidden="true">
          <defs>
            <linearGradient id={gid}>
              <stop offset="0" stopColor={live.ringFrom || '#34D58E'} />
              <stop offset="1" stopColor={live.ringTo || '#4CC9F0'} />
            </linearGradient>
          </defs>
          <circle className="t" cx="90" cy="90" r="80" />
          <circle
            className="p"
            cx="90"
            cy="90"
            r="80"
            stroke={`url(#${gid})`}
            style={{ strokeDashoffset: RING_LEN - (RING_LEN * soc) / 100 }}
          />
        </svg>
        <div>
          <b style={elStyle(st?.liveSoc)}>{soc}%</b>
          {live.socLabel ? <span style={elStyle(st?.liveSocLabel)}>{live.socLabel}</span> : null}
        </div>
      </div>
      {mix.length ? (
        <div className="mix" style={elStyle(st?.liveMix)}>
          {mix.map((m, i) => {
            const v = clamp(num(m.value, 0), 0, 100);
            return (
              <div key={i}>
                {m.label}
                <em>
                  <i style={{ background: m.color || 'var(--cyan)', width: filled ? `${v}%` : 0 }} />
                </em>
                <span>{Math.round(v)}%</span>
              </div>
            );
          })}
        </div>
      ) : null}
      {kpis.length ? (
        <div className="kw">
          {kpis.map((k, i) => (
            <div key={i}>
              <b style={elStyle(st?.kpiValue)}>{k.value}</b>
              <span style={elStyle(st?.kpiLabel)}>{k.label}</span>
            </div>
          ))}
        </div>
      ) : null}
    </aside>
  );
}

function HeroSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvHeroContent>('ev_hero', content), [content]);
  const id = sectionKey || 'top';
  const st = c.styles;
  const slides = useMemo(() => visible(c.slides), [c.slides]);
  const count = slides.length;
  const autoplayMs = Math.max(2500, num(c.autoplayMs, 6500));
  const reduced = useReducedMotion();

  const [cur, setCur] = useState(0);
  const [hold, setHold] = useState(false);
  const [cycle, setCycle] = useState(0);
  const idx = count ? cur % count : 0;
  const autoplay = c.autoplay !== false && !reduced && count > 1;
  const running = autoplay && !hold;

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

  const live = c.live && !c.live.hidden ? c.live : null;
  const stats = visible(c.stats);
  const css: string[] = [];
  if (clean(c.photoOverlay)) css.push(`${scope(id)} .hero-bg::after{background:${safeVal(c.photoOverlay!)}}`);
  const bgStyle =
    c.photoOpacity !== undefined && c.photoOpacity !== null
      ? ({ '--ev-photo-opacity': String(clamp(num(c.photoOpacity, 0.62), 0, 1)) } as CSSProperties)
      : undefined;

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
    >
      <div className="hero-bg" aria-hidden="true" style={bgStyle}>
        {slides.map((s, i) => {
          const img = mediaSrc(s.image);
          const vid = mediaSrc(s.video);
          return (
            <div
              key={`${i}-${s.image ?? ''}-${s.video ?? ''}`}
              className={`bg${i === idx ? ' on' : ''}`}
              style={
                {
                  ...(clean(s.glow1) ? { '--c1': s.glow1!.trim() } : null),
                  ...(clean(s.glow2) ? { '--c2': s.glow2!.trim() } : null),
                } as CSSProperties
              }
            >
              {vid ? (
                <video src={vid} poster={img || undefined} autoPlay={!reduced} muted loop playsInline />
              ) : img ? (
                <img src={img} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="wrap hero-grid" style={{ ...wrapStyle(c.box, false), ...(live ? null : { gridTemplateColumns: 'minmax(0, 1fr)' }) }}>
        <div className="hero-copy">
          <div className="stack" aria-roledescription="carousel" aria-label={c.slidesAriaLabel || undefined}>
            {slides.map((s, i) => {
              const on = i === idx;
              const chips = (s.chips || []).filter(Boolean);
              return (
                <article
                  key={i}
                  className={`sl${on ? ' on' : ''}`}
                  aria-hidden={!on}
                  inert={!on}
                  aria-roledescription="slide"
                >
                  <Eyebrow el={s.eyebrow} dark base={st?.eyebrow} />
                  <Txt el={s.title} tag={i === 0 ? 'h1' : 'h2'} cls="st" html allowTag base={st?.title} />
                  <Txt el={s.body} tag="p" cls="lead" base={st?.body} />
                  {chips.length ? (
                    <div className="chips">
                      {chips.map((ch, k) => (
                        <span key={k} style={elStyle(st?.chip)}>
                          {ch}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <BtnLink cta={s.cta} base={st?.cta} fallbackHref="#types" />
                </article>
              );
            })}
          </div>
          {count > 1 && c.showDots !== false ? (
            <div className="dots" role="group" aria-label={c.slidesAriaLabel || 'Choose slide'}>
              {slides.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  className={i === idx ? 'on' : undefined}
                  aria-label={s.dotLabel || `Slide ${i + 1}`}
                  aria-current={i === idx ? 'true' : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          ) : null}
        </div>
        {live ? <LivePanel live={live} st={st} /> : null}
      </div>

      {c.showStats === true && stats.length ? (
        <div className="hero-stats">
          <div className="wrap">
            {stats.map((s, i) => (
              <div key={i}>
                <b style={elStyle(st?.statValue)}>{s.value}</b>
                <span style={elStyle(st?.statLabel)}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 2. ev_stats — standalone count-up bar                               */
/* ------------------------------------------------------------------ */

function StatsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvStatsContent>('ev_stats', content), [content]);
  const id = sectionKey || 'stats';
  const st = c.styles;
  const items = visible(c.items);
  const gridRef = useRef<HTMLUListElement | null>(null);
  const g = useCountUp(gridRef, c.animateCount !== false, Math.max(200, num(c.durationMs, 1600)));
  const cols = clamp(Math.round(num(c.columns, items.length || 4)), 1, 6);
  const divider = clean(c.dividerColor);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="stats"
      css={[
        hoverRule(`${scope(id)} li`, c.itemStyle),
        divider ? `${scope(id)} li + li{border-left-color:${safeVal(divider)}}` : '',
        `@media (min-width:761px){${scope(id)} ul{grid-template-columns:repeat(${cols},minmax(0,1fr))}}`,
      ]
        .filter(Boolean)
        .join('\n')}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <ul ref={gridRef} style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {items.map((it, i) => {
            const target = num(it.value, 0);
            const shown = g >= 1 ? target : Math.floor(g * target);
            return (
              <li key={i} style={surfaceCss(c.itemStyle)}>
                <SurfaceMedia s={c.itemStyle} />
                {!styleHidden(st?.value) ? (
                  <b style={elStyle(st?.value)}>
                    {it.prefix || ''}
                    {shown.toLocaleString('en-IN')}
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
/* 3. ev_vehicles — 2W / 4W tabs                                       */
/* ------------------------------------------------------------------ */

function VehiclesSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvVehiclesContent>('ev_vehicles', content), [content]);
  const id = sectionKey || 'vehicles';
  const st = c.styles;
  const tabs = visible(c.tabs);
  const uid = useId().replace(/[^\w-]/g, '');
  const [sel, setSel] = useState(() => Math.round(num(c.defaultTab, 0)));
  const active = tabs.length ? clamp(sel, 0, tabs.length - 1) : 0;
  const tone = toneClass(c.box, '');
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (active + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    setSel(next);
    btnRefs.current[next]?.focus();
  };

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone={tone}
      css={[hoverRule(`${scope(id)} .fact`, c.factStyle), hoverRule(`${scope(id)} .vp .main`, c.panelStyle)].join('\n')}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={tone === 'dark'}>
          {tabs.length > 1 ? (
            <div className="tabs" role="tablist" aria-label={c.tabsAriaLabel || undefined}>
              {tabs.map((t, i) => (
                <button
                  key={i}
                  ref={(el) => {
                    btnRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${i}`}
                  aria-selected={i === active}
                  aria-controls={`${uid}-panel-${i}`}
                  tabIndex={i === active ? 0 : -1}
                  className={i === active ? 'on' : undefined}
                  style={elStyle(st?.tab)}
                  onClick={() => setSel(i)}
                  onKeyDown={onKey}
                >
                  {t.label}
                </button>
              ))}
            </div>
          ) : null}
        </Head>
        {tabs.map((t, i) => {
          const facts = visible(t.facts);
          const bullets = (t.bullets || []).filter(Boolean);
          return (
            <div
              key={i}
              className={`vp${i === active ? ' on' : ''}`}
              role={tabs.length > 1 ? 'tabpanel' : undefined}
              id={`${uid}-panel-${i}`}
              aria-labelledby={tabs.length > 1 ? `${uid}-tab-${i}` : undefined}
            >
              <div className="main" style={surfaceCss(c.panelStyle)}>
                <SurfaceMedia s={c.panelStyle} />
                {t.eyebrow && !styleHidden(st?.panelEyebrow) ? (
                  <div className="eyebrow" style={elStyle(st?.panelEyebrow)}>
                    {t.eyebrow}
                  </div>
                ) : null}
                <Txt el={t.title} tag="h3" html base={st?.panelTitle} />
                <Txt el={t.body} tag="p" base={st?.panelBody} />
                {bullets.length ? (
                  <ul>
                    {bullets.map((b, k) => (
                      <li key={k} style={elStyle(st?.bullet)}>
                        {b}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              {facts.length ? (
                <div className="facts">
                  {facts.map((f, k) => (
                    <div key={k} className="fact" style={surfaceCss(c.factStyle)}>
                      <SurfaceMedia s={c.factStyle} />
                      {f.label ? <span style={elStyle(st?.factLabel)}>{f.label}</span> : null}
                      {f.value ? <b style={elStyle(st?.factValue)}>{f.value}</b> : null}
                      {f.note ? <small style={elStyle(st?.factNote)}>{f.note}</small> : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 4. ev_types — charger type cards + connector table                  */
/* ------------------------------------------------------------------ */

function TypesSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvTypesContent>('ev_types', content), [content]);
  const id = sectionKey || 'types';
  const st = c.styles;
  const cards = visible(c.cards);
  const table = c.table && !c.table.hidden ? c.table : null;
  const cols = (table?.columns || []).filter((h) => h !== undefined);
  const rows = visible(table?.rows);
  const tone = toneClass(c.box, 'ice');

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone={tone}
      css={[
        columnsRule(`${scope(id)} .types`, c.columns),
        hoverRule(`${scope(id)} .type`, c.cardStyle),
      ].join('\n')}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={tone === 'dark'} />
        {cards.length ? (
          <div className="types" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
            {cards.map((card, i) => {
              const bullets = (card.bullets || []).filter(Boolean);
              return (
                <div
                  key={i}
                  className="type"
                  style={
                    {
                      ...surfaceCss(c.cardStyle),
                      ...(clean(card.accentColor) ? { '--ev-accent': card.accentColor!.trim() } : null),
                    } as CSSProperties
                  }
                >
                  <SurfaceMedia s={c.cardStyle} />
                  {card.eyebrow && !styleHidden(st?.cardEyebrow) ? (
                    <div className="eyebrow" style={elStyle(st?.cardEyebrow)}>
                      {card.eyebrow}
                    </div>
                  ) : null}
                  <Txt el={card.title} tag="h3" html base={st?.cardTitle} />
                  <Txt el={card.body} tag="p" base={st?.cardBody} />
                  {bullets.length ? (
                    <ul>
                      {bullets.map((b, k) => (
                        <li key={k} style={elStyle(st?.cardBullet)}>
                          {b}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
        {table && (cols.length || rows.length) ? (
          <div className="tw" style={surfaceCss(table.surface)}>
            <table aria-label={table.ariaLabel || undefined}>
              {cols.length ? (
                <thead>
                  <tr>
                    {cols.map((h, i) => (
                      <th key={i} scope="col" style={elStyle(st?.tableHead)}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              ) : null}
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {(r.cells || []).map((cell, k) => (
                      <td key={k} style={elStyle(st?.tableCell)}>
                        {k === 0 ? <b>{cell}</b> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {c.note && !styleHidden(st?.note) ? (
          <p className="note" style={elStyle(st?.note)}>
            {c.note}
          </p>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 5. ev_station — scope + station drawing                             */
/* ------------------------------------------------------------------ */

const BAY_X = [0, 1, 2, 3, 4, 5].map((k) => 48 + 88 * k);
const CARS: Array<{ bay: number; color: string }> = [
  { bay: 0, color: '#4CC9F0' },
  { bay: 2, color: '#FF9A4D' },
  { bay: 3, color: '#9BE7C4' },
  { bay: 5, color: '#A78BFA' },
];
const FREE_BAYS = [1, 4];
const CHARGER_X = [122, 298, 474];
const CABLES = [
  'M136 286 C125 286 102 280 102 250',
  'M312 286 C301 286 278 280 278 250',
  'M312 286 C323 286 346 280 346 250',
  'M488 286 C499 286 522 280 522 250',
];

/** Built-in top view of a charging station (port of the mock's inline SVG). */
function StationSvg({ ariaLabel }: { ariaLabel?: string }) {
  const p = `evs-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <svg viewBox="0 0 640 520" role="img" aria-label={ariaLabel || undefined}>
      <defs>
        <pattern id={`${p}-cells`} width="24" height="16" patternUnits="userSpaceOnUse">
          <rect width="24" height="16" fill="#12305F" />
          <path d="M0 0H24M0 0V16" stroke="#4CC9F0" strokeOpacity=".35" strokeWidth="1" />
        </pattern>
        <linearGradient id={`${p}-shine`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${p}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101F3B" />
          <stop offset="1" stopColor="#0B1730" />
        </linearGradient>
        <pattern id={`${p}-grid`} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" fill="none" stroke="#4CC9F0" strokeOpacity=".06" />
        </pattern>
      </defs>
      <rect width="640" height="520" rx="18" fill="#0A1628" />
      <rect width="640" height="520" rx="18" fill={`url(#${p}-grid)`} />
      {/* solar canopy */}
      <rect x="48" y="22" width="528" height="66" rx="10" fill={`url(#${p}-cells)`} stroke="#FF9A4D" strokeOpacity=".7" strokeWidth="1.6" />
      <rect x="48" y="22" width="528" height="66" rx="10" fill={`url(#${p}-shine)`} />
      <rect x="228" y="43" width="168" height="26" rx="13" fill="#0A1628" fillOpacity=".88" stroke="#FF9A4D" strokeOpacity=".6" />
      <text x="312" y="60.5" textAnchor="middle" className="tt" fill="#FFB27F" fontSize="12">
        SOLAR CANOPY
      </text>
      <path d="M72 88v22M552 88v22" stroke="#FF9A4D" strokeWidth="2" strokeOpacity=".9" />
      {/* bays */}
      <rect x="48" y="110" width="528" height="188" rx="6" fill="#0C1A33" stroke="#6F86AB" strokeOpacity=".4" />
      {[...BAY_X, 576].map((x, k) => (
        <line
          key={`l${k}`}
          x1={x}
          y1="112"
          x2={x}
          y2="296"
          stroke="#6F86AB"
          strokeOpacity=".5"
          strokeWidth="2"
          strokeDasharray={k === 0 || k === 6 ? undefined : '6 7'}
        />
      ))}
      {BAY_X.map((x, k) => (
        <text key={`n${k}`} x={x + 44} y="127" textAnchor="middle" className="t9" fill="#8FA6C8">
          {`0${k + 1}`}
        </text>
      ))}
      {CARS.map(({ bay, color }) => {
        const x = BAY_X[bay] + 17;
        return (
          <g key={`c${bay}`}>
            <rect x={x} y="150" width="54" height="100" rx="17" fill={color} />
            <rect x={x + 6} y="158" width="42" height="14" rx="6" fill="#0A1628" fillOpacity=".55" />
            <rect x={x + 5} y="176" width="44" height="28" rx="8" fill="#fff" fillOpacity=".22" />
            <rect x={x + 6} y="208" width="42" height="22" rx="7" fill="#0A1628" fillOpacity=".7" />
            <circle cx={x + 10} cy="243" r="3.4" fill="#FFF3B0" />
            <circle cx={x + 44} cy="243" r="3.4" fill="#FFF3B0" />
          </g>
        );
      })}
      {FREE_BAYS.map((bay) => {
        const x = BAY_X[bay];
        return (
          <g key={`f${bay}`}>
            <rect x={x + 17} y="150" width="54" height="100" rx="16" fill="none" stroke="#6F86AB" strokeOpacity=".45" strokeDasharray="5 6" />
            <text x={x + 44} y="205" textAnchor="middle" className="t9" fill="#6F86AB">
              FREE
            </text>
          </g>
        );
      })}
      {CABLES.map((d, k) => (
        <path key={`cb${k}`} d={d} className="fl" fill="none" stroke="#34D58E" strokeWidth="3" strokeLinecap="round" />
      ))}
      {CARS.map(({ bay }) => {
        const cx = BAY_X[bay] + 44;
        return (
          <g key={`p${bay}`} className="pulse">
            <circle cx={cx} cy="190" r="12" fill="#12B76A" />
            <path d={`M${cx + 2} 182l-7 11h5l-2 8 7-11h-5z`} fill="#fff" />
          </g>
        );
      })}
      {CHARGER_X.map((x) => (
        <g key={`ch${x}`}>
          <rect x={x} y="270" width="28" height="42" rx="7" fill="#EAF0F9" />
          <rect x={x + 5} y="276" width="18" height="13" rx="3" fill="#12B76A" />
          <path d={`M${x + 15} 278l-4 6h3l-1 4 4-6h-3z`} fill="#fff" />
          <rect x={x + 6} y="294" width="16" height="4" rx="2" fill="#9FB3D1" />
          <circle cx={x + 14} cy="304" r="2.4" fill="#FF6B1A" />
        </g>
      ))}
      {/* feeders */}
      <g fill="none" stroke="#4CC9F0" strokeWidth="3" strokeLinecap="round" className="fl">
        <path d="M236 352V336H516" />
        <path d="M136 336V312M312 336V312M488 336V312" />
        <path d="M376 352V336" />
        <path d="M516 352V336" />
        <path d="M156 392H176" />
      </g>
      <path d="M596 54V372H576" fill="none" stroke="#FF9A4D" strokeWidth="3" strokeLinecap="round" className="fl" />
      {/* equipment */}
      <rect x="48" y="352" width="108" height="80" rx="12" fill="#0F2140" stroke="#9FB3D1" strokeOpacity=".6" />
      <g fill="none" stroke="#9FB3D1" strokeWidth="2.2">
        <circle cx="90" cy="380" r="9" />
        <circle cx="106" cy="380" r="9" />
      </g>
      <text x="102" y="410" textAnchor="middle" className="tt" fill="#fff">
        Transformer
      </text>
      <text x="102" y="424" textAnchor="middle" className="ts" fill="#9FB3D1">
        Grid supply
      </text>
      <rect x="176" y="352" width="120" height="80" rx="12" fill="#FF6B1A" />
      <g fill="#fff">
        {[214, 226, 238, 250].map((x) => (
          <rect key={x} x={x} y="366" width="8" height="16" rx="2" />
        ))}
      </g>
      <text x="236" y="404" textAnchor="middle" className="tt" fill="#fff">
        Panel &amp; EMS
      </text>
      <text x="236" y="420" textAnchor="middle" className="ts" fill="#FFE3D2">
        Power + OCPP
      </text>
      <rect x="316" y="352" width="120" height="80" rx="12" fill="#0F2140" stroke="#34D58E" strokeOpacity=".8" />
      <g fill="#34D58E">
        <rect x="344" y="366" width="9" height="16" rx="2" />
        <rect x="357" y="366" width="9" height="16" rx="2" />
        <rect x="370" y="366" width="9" height="16" rx="2" fillOpacity=".6" />
        <rect x="383" y="366" width="9" height="16" rx="2" fillOpacity=".3" />
        <rect x="396" y="370" width="4" height="8" rx="1" />
      </g>
      <text x="376" y="404" textAnchor="middle" className="tt" fill="#fff">
        BESS
      </text>
      <text x="376" y="420" textAnchor="middle" className="ts" fill="#8FE9BE">
        Optional storage
      </text>
      <rect x="456" y="352" width="120" height="80" rx="12" fill="#0F2140" stroke="#FF9A4D" strokeOpacity=".8" />
      <path d="M490 376q8-14 16 0t16 0t16 0" fill="none" stroke="#FF9A4D" strokeWidth="2.4" />
      <text x="516" y="404" textAnchor="middle" className="tt" fill="#fff">
        Solar inverter
      </text>
      <text x="516" y="420" textAnchor="middle" className="ts" fill="#FFC9A3">
        Optional solar
      </text>
      {/* road */}
      <rect x="24" y="450" width="592" height="52" rx="10" fill={`url(#${p}-road)`} stroke="#6F86AB" strokeOpacity=".3" />
      <path d="M40 476H600" stroke="#9FB3D1" strokeOpacity=".5" strokeWidth="2" strokeDasharray="14 12" />
      <g className="drv">
        <rect x="0" y="459" width="46" height="22" rx="8" fill="#4CC9F0" />
        <rect x="26" y="463" width="12" height="14" rx="3" fill="#0A1628" fillOpacity=".7" />
      </g>
      <text x="40" y="497" className="tl" fill="#34D58E">
        ▶ ENTRY
      </text>
      <text x="600" y="497" textAnchor="end" className="tl" fill="#FF9A4D">
        EXIT ▶
      </text>
    </svg>
  );
}

function StationSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvStationContent>('ev_station', content), [content]);
  const id = sectionKey || 'station';
  const st = c.styles;
  const tone = toneClass(c.box, 'dark');
  const chips = (c.chips || []).filter(Boolean);
  const scopeItems = visible(c.scope);
  const diagram = c.diagram && !c.diagram.hidden ? c.diagram : null;
  const legend = visible(diagram?.legend);
  const img = mediaSrc(diagram?.image);
  const customSvg = clean(diagram?.svg);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone={tone}
      className="ev-station"
      css={[
        columnsRule(`${scope(id)} .scope`, c.scopeColumns, 601),
        hoverRule(`${scope(id)} .scope > div`, c.scopeStyle),
      ].join('\n')}
    >
      <div className={`wrap split${c.diagramFirst ? ' split--flip' : ''}`} style={wrapStyle(c.box)}>
        <div>
          <Head head={c.head} dark={tone === 'dark'} />
          {chips.length ? (
            <div className="bchips">
              {chips.map((ch, i) => (
                <span key={i} style={{ ...surfaceCss(c.chipStyle), ...elStyle(st?.chip) }}>
                  {ch}
                </span>
              ))}
            </div>
          ) : null}
          {scopeItems.length ? (
            <div className="scope">
              {scopeItems.map((s, i) => (
                <div key={i} style={surfaceCss(c.scopeStyle)}>
                  <SurfaceMedia s={c.scopeStyle} />
                  {s.title ? <h4 style={elStyle(st?.scopeTitle)}>{s.title}</h4> : null}
                  {s.body ? <p style={elStyle(st?.scopeBody)}>{s.body}</p> : null}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        {diagram ? (
          <div className="stn" style={surfaceCss(diagram.surface)}>
            <SurfaceMedia s={diagram.surface} />
            {img ? (
              <img src={img} alt={diagram.ariaLabel || ''} loading="lazy" />
            ) : customSvg ? (
              <div className="stn-custom" dangerouslySetInnerHTML={{ __html: svgMarkup(customSvg) }} />
            ) : (
              <StationSvg ariaLabel={diagram.ariaLabel} />
            )}
            {legend.length ? (
              <div className="lg" aria-hidden="true" style={elStyle(st?.legend)}>
                {legend.map((l, i) => (
                  <span key={i}>
                    <i style={{ background: l.color || '#4CC9F0' }} />
                    {l.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 6. ev_planner — budget & load planner                               */
/* ------------------------------------------------------------------ */

function PlannerSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvPlannerContent>('ev_planner', content), [content]);
  const id = sectionKey || 'planner';
  const st = c.styles;
  const uid = useId().replace(/[^\w-]/g, '');
  const tone = toneClass(c.box, '');
  const minQ = Math.max(1, Math.round(num(c.minQty, 1)));
  const maxQ = Math.max(minQ, Math.round(num(c.maxQty, 100)));
  const pf = clamp(num(c.powerFactor, 0.9), 0.1, 1);

  const [veh, setVeh] = useState<EvVehicleClass>(c.defaultVehicle || '4W');
  const [chargerId, setChargerId] = useState('');
  const [qty, setQty] = useState(String(clamp(Math.round(num(c.defaultQty, 4)), minQ, maxQ)));
  const [brand, setBrand] = useState('');
  const [solar, setSolar] = useState(false);

  const all = visible(c.chargers).filter((ch) => ch.id && ch.label);
  const options = all.filter((ch) => !ch.vehicles?.length || ch.vehicles.includes(veh));
  const charger = options.find((ch) => ch.id === chargerId) ?? options[0];
  const n = clamp(parseInt(qty, 10) || minQ, minQ, maxQ);
  const kw = charger ? n * num(charger.kw, 0) : 0;
  const kva = Math.ceil(kw / pf);
  const loadText = charger ? `${Math.round(kw * 10) / 10} kW` : '–';
  const supplyText = charger ? `≈ ${kva} kVA` : '–';
  const note = `${c.resultNote || ''}${solar && c.solarNote ? ` ${c.solarNote}` : ''}`.trim();

  const vehicleOpts: Array<{ value: EvVehicleClass; label: string }> = [
    { value: '2W', label: c.vehicle2WLabel || 'Two-wheeler' },
    { value: '4W', label: c.vehicle4WLabel || 'Four-wheeler' },
    { value: 'Both', label: c.vehicleBothLabel || 'Both' },
  ];

  const send = () => {
    if (!charger) return;
    const msg = [
      c.messageTitle || 'EV Charging Station Plan',
      `Vehicles: ${veh}`,
      `Charger: ${charger.label}`,
      `Quantity: ${n}`,
      `Brand: ${brand.trim() || c.brandFallback || 'Zigma to recommend'}`,
      `Solar + BESS: ${solar ? 'Yes' : 'No'}`,
      `Load: ${loadText}`,
      `Supply: ${supplyText}`,
    ].join('\n');
    const digits = (c.whatsappNumber || EV_WHATSAPP_NUMBER).replace(/\D/g, '');
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const deliverables = visible(c.deliverables);
  const labelStyle = elStyle(st?.fieldLabel);

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone={tone}
      css={[
        columnsRule(`${scope(id)} .dl`, c.deliverableColumns),
        hoverRule(`${scope(id)} .dl > div`, c.deliverableStyle),
      ].join('\n')}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={tone === 'dark'} />
        <div className="pl">
          <div className="pf" style={surfaceCss(c.formStyle)}>
            <SurfaceMedia s={c.formStyle} />
            <div className="row" role="radiogroup" aria-labelledby={`${uid}-veh`}>
              <span className="lbl" id={`${uid}-veh`} style={labelStyle}>
                {c.vehicleLabel}
              </span>
              <div className="opts">
                {vehicleOpts.map((o) => (
                  <label key={o.value}>
                    <input
                      type="radio"
                      name={`${uid}-veh`}
                      value={o.value}
                      checked={veh === o.value}
                      onChange={() => setVeh(o.value)}
                    />
                    <span style={elStyle(st?.option)}>{o.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="row">
              <label className="lbl" htmlFor={`${uid}-pc`} style={labelStyle}>
                {c.chargerLabel}
              </label>
              <select id={`${uid}-pc`} value={charger?.id ?? ''} onChange={(e) => setChargerId(e.target.value)}>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="row">
              <label className="lbl" htmlFor={`${uid}-pq`} style={labelStyle}>
                {c.qtyLabel}
              </label>
              <div className="qty">
                <button type="button" aria-label="Decrease" onClick={() => setQty(String(Math.max(minQ, n - 1)))}>
                  −
                </button>
                <input
                  id={`${uid}-pq`}
                  type="number"
                  min={minQ}
                  max={maxQ}
                  inputMode="numeric"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  onBlur={() => setQty(String(n))}
                />
                <button type="button" aria-label="Increase" onClick={() => setQty(String(Math.min(maxQ, n + 1)))}>
                  +
                </button>
              </div>
            </div>
            <div className="row">
              <label className="lbl" htmlFor={`${uid}-pb`} style={labelStyle}>
                {c.brandLabel}
              </label>
              <input
                id={`${uid}-pb`}
                value={brand}
                placeholder={c.brandPlaceholder || undefined}
                onChange={(e) => setBrand(e.target.value)}
              />
            </div>
            {c.solarLabel ? (
              <label className="chk">
                <input type="checkbox" checked={solar} onChange={(e) => setSolar(e.target.checked)} /> {c.solarLabel}
              </label>
            ) : null}
          </div>
          <div className="pr" aria-live="polite" style={surfaceCss(c.resultStyle)}>
            <SurfaceMedia s={c.resultStyle} />
            {c.resultEyebrow ? (
              <div className="eyebrow" style={elStyle(st?.resultEyebrow)}>
                {c.resultEyebrow}
              </div>
            ) : null}
            <dl>
              <div>
                <dt style={elStyle(st?.resultLabel)}>{c.loadLabel}</dt>
                <dd style={elStyle(st?.resultValue)}>{loadText}</dd>
              </div>
              <div>
                <dt style={elStyle(st?.resultLabel)}>{c.supplyLabel}</dt>
                <dd style={elStyle(st?.resultValue)}>{supplyText}</dd>
              </div>
            </dl>
            {note ? (
              <p className="sm" style={elStyle(st?.resultNote)}>
                {note}
              </p>
            ) : null}
            {c.buttonLabel ? (
              <button
                type="button"
                className="btn btn-primary btn-block"
                style={elStyle(st?.button)}
                disabled={!charger}
                onClick={send}
              >
                {c.buttonLabel}
              </button>
            ) : null}
          </div>
        </div>
        {deliverables.length ? (
          <div className="dl">
            {deliverables.map((d, i) => (
              <div key={i} style={surfaceCss(c.deliverableStyle)}>
                <SurfaceMedia s={c.deliverableStyle} />
                {d.title ? <h4 style={elStyle(st?.delivTitle)}>{d.title}</h4> : null}
                {d.body ? <p style={elStyle(st?.delivBody)}>{d.body}</p> : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 7. ev_energy — solar + BESS + grid dispatch simulation              */
/* ------------------------------------------------------------------ */

const FLOW_PATHS = {
  s: 'M180 49C262 49 262 149 340 149',
  b: 'M180 149H340',
  g: 'M180 249C262 249 262 149 340 149',
  o: 'M510 149H600',
} as const;
const FLOW_COLORS = { s: '#FF9A4D', b: '#34D58E', g: '#4CC9F0', o: '#FF6B1A' } as const;
const SOC_CURVE: Array<[number, number]> = [
  [6, 0.3],
  [12, 0.7],
  [16, 0.92],
  [18, 0.9],
  [22, 0.3],
];

function lerpCurve(p: Array<[number, number]>, t: number): number {
  for (let i = 1; i < p.length; i++) {
    if (t <= p[i][0]) {
      const a = p[i - 1];
      const b = p[i];
      return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
    }
  }
  return p[p.length - 1][1];
}

function fmtTime(t: number): string {
  let h = Math.floor(t);
  let m = Math.round((t - h) * 60);
  if (m === 60) {
    h += 1;
    m = 0;
  }
  const ap = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${m < 10 ? '0' : ''}${m} ${ap}`;
}

type Tariff = { k: 'off' | 'std' | 'peak'; p: number; l: string; c: string };

function dispatch(sim: EvEnergySim, t: number, cloud: boolean, n: number) {
  const chargerKw = Math.max(0, num(sim.chargerKw, 30));
  const solarKwp = Math.max(0, num(sim.solarKwp, 120));
  const bessKw = Math.max(0, num(sim.bessKw, 100));
  const gridKw = Math.max(0, num(sim.gridKw, 150));
  const cloudFactor = clamp(num(sim.cloudFactor, 0.3), 0, 1);
  const tf: Tariff =
    t < num(sim.offPeakUntil, 9)
      ? { k: 'off', p: num(sim.offPeakPrice, 5.5), l: sim.offPeakLabel || 'OFF-PEAK', c: '#12B76A' }
      : t < num(sim.standardUntil, 18)
        ? { k: 'std', p: num(sim.standardPrice, 7.5), l: sim.standardLabel || 'STANDARD', c: '#16294D' }
        : { k: 'peak', p: num(sim.peakPrice, 11), l: sim.peakLabel || 'PEAK', c: '#FF6B1A' };

  const D = n * chargerKw;
  const S = solarKwp * Math.pow(Math.max(0, Math.sin((Math.PI * (t - 6)) / 12)), 1.3) * (cloud ? cloudFactor : 1);
  let soc = lerpCurve(SOC_CURVE, t);
  if (cloud) soc = 0.2 + (soc - 0.2) * 0.4;
  const sU = Math.min(S, D);
  let R = D - sU;
  let b = 0;
  let bcS = 0;
  let bcG = 0;
  if (tf.k === 'peak' && soc > 0.2) {
    b = Math.min(R, bessKw);
    R -= b;
  }
  const g = Math.min(R, gridKw);
  const served = sU + b + g;
  const sur = S - sU;
  if (sur > 0.5 && soc < 0.95) bcS = Math.min(sur, bessKw);
  else if (tf.k === 'off' && soc < 0.8 && b < 0.5) bcG = Math.min(bessKw, gridKw - g);
  return { D, S, tf, soc, sU, b, g, bcS, bcG, sur, served, thr: served < D - 0.5 };
}

function FlowPath({ k, d, kw, rev = false }: { k: string; d: string; kw: number; rev?: boolean }) {
  const on = kw > 0.5;
  return (
    <path
      className="fl"
      d={d}
      fill="none"
      stroke={(FLOW_COLORS as Record<string, string>)[k] || '#FF6B1A'}
      strokeLinecap="round"
      style={{
        strokeWidth: on ? 2.2 : 0,
        strokeDasharray: '5 7',
        opacity: on ? 1 : 0,
        animationDirection: rev ? 'reverse' : 'normal',
      }}
    />
  );
}

function EnergySim({ sim, st }: { sim: EvEnergySim; st?: EvEnergyContent['styles'] }) {
  const maxN = clamp(Math.round(num(sim.maxVehicles, 8)), 1, 8);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const touched = useRef(false);
  const [t, setT] = useState(() => clamp(num(sim.defaultTime, 13), 6, 22));
  const [cloud, setCloud] = useState(false);
  const [n, setN] = useState(() => clamp(Math.round(num(sim.defaultVehicles, 4)), 1, maxN));
  const [playing, setPlaying] = useState(false);
  const [hover, setHover] = useState<EvEnergyNodeKey | null>(null);
  const r = Math.round;
  const cur = sim.currency ?? '₹';

  useEffect(() => {
    if (!playing) return;
    const iv = window.setInterval(() => {
      setT((prev) => {
        const next = Math.round((prev + 0.1) * 100) / 100;
        return next > 22 ? 6 : next;
      });
    }, 90);
    return () => window.clearInterval(iv);
  }, [playing]);

  useEffect(() => {
    if (sim.autoplayOnView === false || reduced) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || touched.current) return;
        io.disconnect();
        setT(6);
        setPlaying(true);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [sim.autoplayOnView, reduced]);

  const touch = () => {
    touched.current = true;
  };

  const nn = Math.min(n, maxN);
  const c = dispatch(sim, t, cloud, nn);
  const sv = c.served;
  const per = nn ? sv / nn : 0;
  const gTot = c.g + c.bcG;
  const bessLabel =
    c.b > 0.5 ? `${r(c.b)} kW out` : c.bcS + c.bcG > 0.5 ? `${r(c.bcS + c.bcG)} kW in` : sim.idleLabel || 'Idle';

  let caption: string;
  if (c.sU >= c.D - 0.5 && c.D > 0) caption = `Solar alone meets the ${r(c.D)} kW demand.`;
  else if (c.sU > 0.5)
    caption = `Solar delivers ${r(c.sU)} kW first; the rest comes from ${c.b > 0.5 ? 'the battery and grid' : 'the grid'}.`;
  else if (c.b > 0.5)
    caption = `No sun, so the battery discharges ${r(c.b)} kW instead of buying power at the ${c.tf.l.toLowerCase()} tariff.`;
  else caption = `No solar right now, so the grid supplies the load at ${cur}${c.tf.p}/kWh.`;
  if (c.b > 0.5 && c.sU > 0.5) caption += ' Peak tariff: the battery trims grid import.';
  if (c.bcS > 0.5) caption += ' Surplus solar is charging the battery.';
  else if (c.bcG > 0.5) caption += ' Cheap off-peak power is topping up the battery.';
  else if (c.sur > 0.5) caption += ' Excess solar is exported or curtailed.';
  if (c.thr) caption += ` Demand is above the site limit, so OCPP trims each vehicle to ${r(per)} kW.`;
  const shown = hover ? sim.info?.[hover] || caption : caption;

  const cars = Array.from({ length: nn }, (_, i) => 149 + (i - (nn - 1) / 2) * 36);

  const nodeProps = (k: EvEnergyNodeKey, label: string) => ({
    className: 'nd',
    tabIndex: 0,
    role: 'button' as const,
    'aria-label': label,
    onMouseEnter: () => setHover(k),
    onFocus: () => setHover(k),
    onClick: () => setHover(k),
    onMouseLeave: () => setHover(null),
    onBlur: () => setHover(null),
  });

  const vehiclesWord = nn > 1 ? sim.vehiclePlural || 'vehicles' : sim.vehicleSingular || 'vehicle';
  const display: CSSProperties = { fontFamily: 'var(--f-d)' };

  return (
    <div className="flow" ref={rootRef} style={surfaceCss(sim.surface)}>
      <SurfaceMedia s={sim.surface} />
      <div className="fs-head">
        <span className="fs-live">
          <i />
          {sim.liveLabel}
        </span>
        <span className="fs-time">{fmtTime(t)}</span>
      </div>
      <div className="fs-svgw">
        <svg viewBox="0 0 860 300" role="group" aria-label={sim.ariaLabel || undefined}>
          <g>
            {(Object.keys(FLOW_PATHS) as Array<keyof typeof FLOW_PATHS>).map((k) => (
              <path key={k} d={FLOW_PATHS[k]} fill="none" stroke="#E6EDF6" strokeWidth={3} strokeLinecap="round" />
            ))}
            {cars.map((y, i) => (
              <path
                key={`vt${i}`}
                d={`M712 149C730 149 730 ${y} 748 ${y}`}
                fill="none"
                stroke="#E6EDF6"
                strokeWidth={3}
                strokeLinecap="round"
              />
            ))}
          </g>
          <g>
            <FlowPath k="s" d={FLOW_PATHS.s} kw={c.sU + c.bcS} />
            <FlowPath k="g" d={FLOW_PATHS.g} kw={gTot} />
            <FlowPath k="b" d={FLOW_PATHS.b} kw={c.b > 0.5 ? c.b : c.bcS + c.bcG} rev={!(c.b > 0.5)} />
            <FlowPath k="o" d={FLOW_PATHS.o} kw={sv} />
            {cars.map((y, i) => (
              <FlowPath key={`v${i}`} k={`v${i}`} d={`M712 149C730 149 730 ${y} 748 ${y}`} kw={per} />
            ))}
          </g>
          <g fontSize="14" fontWeight="600" textAnchor="middle" style={display}>
            <g {...nodeProps('solar', sim.solarLabel || 'Solar PV')}>
              <rect x="30" y="20" width="150" height="58" rx="11" fill="#0A1628" />
              <circle cx="62" cy="49" r="8" fill="none" stroke="#FF9A4D" strokeWidth="2.2" />
              <path d="M62 33v5M62 60v5M46 49h5M73 49h5" stroke="#FF9A4D" strokeWidth="2.2" strokeLinecap="round" />
              <text x="122" y="45" fill="#fff">
                {sim.solarLabel}
              </text>
              <text className="mo" x="122" y="63" fill="#FF9A4D">
                {`${r(c.S)} kW`}
              </text>
            </g>
            <g {...nodeProps('bess', sim.bessLabel || 'Battery storage')}>
              <rect x="30" y="120" width="150" height="58" rx="11" fill="#0A1628" />
              <rect x="44" y="140" width="30" height="18" rx="3" fill="none" stroke="#34D58E" strokeWidth="2.2" />
              <rect x="46.5" y="142.5" width={(25 * c.soc).toFixed(1)} height="13" rx="1.5" fill="#34D58E" />
              <path d="M77 145v8" stroke="#34D58E" strokeWidth="2.6" strokeLinecap="round" />
              <text x="126" y="145" fill="#fff">
                {sim.bessLabel}
              </text>
              <text className="mo" x="126" y="163" fill="#34D58E">
                {bessLabel}
              </text>
            </g>
            <g {...nodeProps('grid', sim.gridLabel || 'Grid')}>
              <rect x="30" y="220" width="150" height="58" rx="11" fill="#0A1628" />
              <path
                d="M52 266l10-34 10 34M56 255h12M59 244h6"
                fill="none"
                stroke="#4CC9F0"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x="122" y="245" fill="#fff">
                {sim.gridLabel}
              </text>
              <text className="mo" x="122" y="263" fill="#4CC9F0">
                {`${r(gTot)} kW`}
              </text>
            </g>
            <g>
              <rect x="190" y="262" width="140" height="20" rx="10" fill={c.tf.c} />
              <text className="mo" x="260" y="276" fill="#fff">
                {`${cur}${c.tf.p}/kWh · ${c.tf.l}`}
              </text>
            </g>
            <g {...nodeProps('ems', sim.emsLabel || 'Smart EMS')}>
              <rect x="340" y="114" width="170" height="70" rx="13" fill="#FF6B1A" />
              <text x="425" y="145" fill="#fff" fontSize="16">
                {sim.emsLabel}
              </text>
              <text x="425" y="165" fill="#FFE3D2" fontSize="11.5" fontWeight="500">
                {sim.emsSub}
              </text>
            </g>
            <g {...nodeProps('chg', sim.chargerLabel || 'EV charger')}>
              <rect x="600" y="109" width="112" height="80" rx="11" fill="#0A1628" />
              <rect x="630" y="118" width="52" height="28" rx="4" fill="none" stroke="#34D58E" strokeWidth="2.2" />
              <path d="M658 123l-8 11h7l-3 9 9-12h-7z" fill="#34D58E" />
              <text x="656" y="163" fill="#fff" fontSize="12.5">
                {sim.chargerLabel}
              </text>
              <text className="mo" x="656" y="179" fill="#34D58E">
                {`${r(sv)} kW`}
              </text>
            </g>
            <g {...nodeProps('car', sim.vehiclePlural || 'Vehicles')}>
              {cars.map((y, i) => (
                <g key={`car${i}`}>
                  <rect x="748" y={y - 14} width="84" height="28" rx="8" fill="#12B76A" />
                  <path
                    d={`M756 ${y + 3}l3-7h12l3 7h2v4h-20zM760 ${y + 7}v2M772 ${y + 7}v2`}
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <text className="mo" x="806" y={y + 4} fill="#fff">
                    {`${r(per)} kW`}
                  </text>
                </g>
              ))}
            </g>
            <text className="mo" x="656" y="208" fill="#51607A">
              {`${nn} ${vehiclesWord}`}
            </text>
          </g>
        </svg>
      </div>
      <div className="fs-cap" aria-live="polite" style={elStyle(st?.caption)}>
        {shown}
      </div>
      <div className="fs-stats">
        <div>
          <small style={elStyle(st?.statLabel)}>{sim.loadStatLabel}</small>
          <strong style={elStyle(st?.statValue)}>{`${r(sv)} kW`}</strong>
        </div>
        <div>
          <small style={elStyle(st?.statLabel)}>{sim.costStatLabel}</small>
          <strong style={elStyle(st?.statValue)}>{`${cur}${(sv > 0 ? (c.g * c.tf.p) / sv : 0).toFixed(1)}/kWh`}</strong>
        </div>
        <div>
          <small style={elStyle(st?.statLabel)}>{sim.co2StatLabel}</small>
          <strong style={elStyle(st?.statValue)}>{`${r((c.sU + c.b) * num(sim.co2Factor, 0.71))} kg/h`}</strong>
        </div>
      </div>
      <div className="fs-ctl">
        <label className="fs-g">
          <span>{sim.timeLabel}</span>
          <input
            type="range"
            min={6}
            max={22}
            step={0.25}
            value={t}
            aria-label={sim.timeLabel || 'Time of day'}
            onChange={(e) => {
              touch();
              setPlaying(false);
              setT(parseFloat(e.target.value));
            }}
          />
        </label>
        <div className="fs-g">
          <span>{sim.weatherLabel}</span>
          <div className="fs-seg">
            <button
              type="button"
              aria-pressed={!cloud}
              onClick={() => {
                touch();
                setCloud(false);
              }}
            >
              {sim.sunnyLabel}
            </button>
            <button
              type="button"
              aria-pressed={cloud}
              onClick={() => {
                touch();
                setCloud(true);
              }}
            >
              {sim.cloudyLabel}
            </button>
          </div>
        </div>
        <div className="fs-g">
          <span>{sim.vehiclesLabel}</span>
          <div className="fs-seg">
            <button
              type="button"
              aria-label="Fewer vehicles"
              onClick={() => {
                touch();
                setN((v) => Math.max(1, v - 1));
              }}
            >
              −
            </button>
            <output>{nn}</output>
            <button
              type="button"
              aria-label="More vehicles"
              onClick={() => {
                touch();
                setN((v) => Math.min(maxN, v + 1));
              }}
            >
              +
            </button>
          </div>
        </div>
        <button
          type="button"
          className="btn fs-play"
          onClick={() => {
            touch();
            setPlaying((p) => !p);
          }}
        >
          {playing ? sim.pauseLabel || '❚❚ Pause' : sim.playLabel || '▶ Play'}
        </button>
      </div>
      {sim.note ? (
        <p className="fs-note" style={elStyle(st?.note)}>
          {sim.note}
        </p>
      ) : null}
    </div>
  );
}

function EnergySection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvEnergyContent>('ev_energy', content), [content]);
  const id = sectionKey || 'energy';
  const st = c.styles;
  const tone = toneClass(c.box, 'ice');
  const pillars = visible(c.pillars);
  const sim = c.sim && !c.sim.hidden ? c.sim : null;

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone={tone} css={hoverRule(`${scope(id)} .xp > div`, c.pillarStyle)}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={tone === 'dark'}>
          {pillars.length ? (
            <div className="xp">
              {pillars.map((p, i) => (
                <div key={i} style={surfaceCss(c.pillarStyle)}>
                  <SurfaceMedia s={c.pillarStyle} />
                  {p.title ? <b style={elStyle(st?.pillarTitle)}>{p.title}</b> : null}
                  {p.body ? <span style={elStyle(st?.pillarBody)}>{p.body}</span> : null}
                </div>
              ))}
            </div>
          ) : null}
        </Head>
        {sim ? <EnergySim sim={sim} st={st} /> : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 8. ev_where — site marquee                                          */
/* ------------------------------------------------------------------ */

function WhereSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvWhereContent>('ev_where', content), [content]);
  const id = sectionKey || 'where';
  const st = c.styles;
  const tone = toneClass(c.box, '');
  const items = visible(c.items).filter((it) => it.title);
  const speed = Math.max(5, num(c.speedSec, 60));

  const card = (it: (typeof items)[number], i: number, dup: boolean) => (
    <div key={`${dup ? 'd' : 'o'}${i}`} className="w" aria-hidden={dup ? true : undefined} style={surfaceCss(c.itemStyle)}>
      <SurfaceMedia s={c.itemStyle} />
      <IconBox cls="wi" svg={it.icon} image={it.iconImage} bg={c.iconBg} color={c.iconColor} />
      <h3 style={elStyle(st?.title)}>{it.title}</h3>
    </div>
  );

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone={tone} className="ev-where" css={hoverRule(`${scope(id)} .w`, c.itemStyle)}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={tone === 'dark'} />
        {items.length ? (
          <div className={`where${c.pauseOnHover === false ? ' no-pause' : ''}`} aria-label={c.ariaLabel || undefined}>
            <div
              className="wtrack"
              style={{
                animationDuration: `${speed}s`,
                animationDirection: c.direction === 'left' ? 'reverse' : 'normal',
              }}
            >
              {items.map((it, i) => card(it, i, false))}
              {items.map((it, i) => card(it, i, true))}
            </div>
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 9. ev_amc — photo + OCPP / AMC features                             */
/* ------------------------------------------------------------------ */

function AmcSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvAmcContent>('ev_amc', content), [content]);
  const id = sectionKey || 'amc';
  const st = c.styles;
  const tone = toneClass(c.box, 'dark');
  const features = visible(c.features);
  const img = mediaSrc(c.image);
  const vid = mediaSrc(c.video);
  const showPhoto = !c.imageHidden && (img || vid);
  const radius = clean(c.imageRadius);
  const reduced = useReducedMotion();

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone={tone} css={hoverRule(`${scope(id)} .feat > div`, c.featureStyle)}>
      <div
        className={`wrap amc${c.imageSide === 'right' ? ' amc--flip' : ''}`}
        style={{ ...wrapStyle(c.box), ...(showPhoto ? null : { gridTemplateColumns: 'minmax(0, 1fr)' }) }}
      >
        {showPhoto ? (
          <div className="photo" style={radius ? { borderRadius: radius } : undefined}>
            {vid ? (
              <video src={vid} poster={img || undefined} autoPlay={!reduced} muted loop playsInline aria-label={c.imageAlt || undefined} />
            ) : (
              <img src={img} alt={c.imageAlt || ''} loading="lazy" />
            )}
          </div>
        ) : null}
        <div>
          <Head head={c.head} dark={tone === 'dark'} />
          {features.length ? (
            <div className="feat">
              {features.map((f, i) => (
                <div key={i} style={surfaceCss(c.featureStyle)}>
                  <SurfaceMedia s={c.featureStyle} />
                  <IconBox cls="ico" svg={f.icon} image={f.iconImage} bg={c.iconBg} color={c.iconColor} />
                  <span>
                    {f.title ? <h4 style={elStyle(st?.featTitle)}>{f.title}</h4> : null}
                    {f.body ? <p style={elStyle(st?.featBody)}>{f.body}</p> : null}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
          {c.cta && !c.cta.hidden && c.cta.label ? (
            <div className="amc-cta">
              <BtnLink cta={c.cta} fallbackHref="#contact" />
            </div>
          ) : null}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 10. ev_process — numbered steps                                     */
/* ------------------------------------------------------------------ */

function ProcessSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvProcessContent>('ev_process', content), [content]);
  const id = sectionKey || 'process';
  const st = c.styles;
  const tone = toneClass(c.box, '');
  const steps = visible(c.steps);
  const numCss = st?.stepNum ? elStyle(st.stepNum) : undefined;

  return (
    <Frame
      id={id}
      box={c.box}
      baseClass="sec"
      tone={tone}
      css={[columnsRule(`${scope(id)} .steps`, c.columns), hoverRule(`${scope(id)} .step`, c.cardStyle)].join('\n')}
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark={tone === 'dark'} />
        {steps.length ? (
          <ol className={`steps${c.showNumbers === false ? ' no-num' : ''}`} style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
            {steps.map((s, i) => (
              <li key={i} className="step" style={surfaceCss(c.cardStyle)}>
                <SurfaceMedia s={c.cardStyle} />
                {c.showNumbers !== false && !styleHidden(st?.stepNum) ? (
                  <span className="num" style={numCss}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                ) : null}
                <Txt el={s.title} tag="h3" html base={st?.title} />
                <Txt el={s.body} tag="p" base={st?.body} />
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 11. ev_cta — WhatsApp + mailto                                      */
/* ------------------------------------------------------------------ */

function CtaSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEvDefaults<EvCtaContent>('ev_cta', content), [content]);
  const id = sectionKey || 'contact';
  const st = c.styles;
  const tone = toneClass(c.box, 'ice');
  const wa = c.whatsapp && !c.whatsapp.hidden && c.whatsapp.label ? c.whatsapp : null;
  const waDigits = (wa?.number || EV_WHATSAPP_NUMBER).replace(/\D/g, '');
  const waHref = wa ? `https://wa.me/${waDigits}${wa.message ? `?text=${encodeURIComponent(wa.message)}` : ''}` : '';
  const email = c.email && !c.email.hidden && c.email.address && c.email.label ? c.email : null;
  const mailHref = email
    ? `mailto:${email.address!.trim()}${email.subject ? `?subject=${encodeURIComponent(email.subject)}` : ''}`
    : '';
  const buttons = (c.buttons || []).filter((b) => b && b.label && !b.style?.hidden);
  const btnClass = (v?: string) =>
    v === 'ghost' ? 'btn btn-ghost' : v === 'ghost-dark' ? 'btn btn-line' : 'btn btn-primary';

  return (
    <Frame id={id} box={c.box} baseClass="sec" tone={tone} className="cta">
      <div className="wrap cta-grid" style={wrapStyle(c.box)}>
        <div>
          <Eyebrow el={c.eyebrow} dark={tone === 'dark'} />
          <Txt el={c.title} tag="h2" html allowTag base={st?.title} />
          <Txt el={c.body} tag="p" cls="lead" base={st?.body} />
        </div>
        {wa || email || buttons.length ? (
          <div className="cta-actions">
            {wa ? (
              <a
                className="btn btn-primary btn-lg"
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                style={elStyle(wa.style)}
              >
                {wa.label}
              </a>
            ) : null}
            {buttons.map((b, i) => (
              <EvAnchor
                key={i}
                href={hrefOf(b.href, '/contact')}
                className={btnClass(b.variant)}
                style={elStyle(b.style)}
                newTab={/^https?:\/\//i.test(b.href || '')}
              >
                {b.label}
              </EvAnchor>
            ))}
            {email ? (
              <p className="mail" style={elStyle(st?.emailNote)}>
                {email.before ? `${email.before} ` : null}
                <a href={mailHref} style={elStyle(st?.emailLink)}>
                  {email.label}
                </a>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export function renderEvSection(
  type: EvSectionType,
  props: { key: number | string; content: Record<string, unknown>; sectionKey?: string | null }
): ReactNode {
  const { key, content, sectionKey } = props;
  switch (type) {
    case 'ev_hero':
      return <HeroSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_stats':
      return <StatsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_vehicles':
      return <VehiclesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_types':
      return <TypesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_station':
      return <StationSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_planner':
      return <PlannerSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_energy':
      return <EnergySection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_where':
      return <WhereSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_amc':
      return <AmcSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_process':
      return <ProcessSection key={key} content={content} sectionKey={sectionKey} />;
    case 'ev_cta':
      return <CtaSection key={key} content={content} sectionKey={sectionKey} />;
    default:
      return null;
  }
}
