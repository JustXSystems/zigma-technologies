'use client';

/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ElementType,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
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
  type CtaButton,
  type ElementStyle,
  type TextEl,
} from '@/lib/about-sections';
import { appHref } from '@/lib/base-path';
import { heroHeightClass } from '@/lib/hero-height';
import {
  ENGINEERING_CONSULT_HREF,
  withEngineeringDefaults,
  type EngineeringApproachContent,
  type EngineeringBox,
  type EngineeringBriefContent,
  type EngineeringBriefField,
  type EngineeringCommitmentContent,
  type EngineeringCompareContent,
  type EngineeringCta,
  type EngineeringCtaContent,
  type EngineeringDeliverablesContent,
  type EngineeringEyebrow,
  type EngineeringHead,
  type EngineeringHeroContent,
  type EngineeringSectionType,
  type EngineeringServicesContent,
  type EngineeringStatsContent,
  type EngineeringStudioContent,
  type EngineeringStudioLayerKey,
  type EngineeringSurfaceStyle,
} from '@/lib/engineering-sections';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

type SectionProps = { content: Record<string, unknown>; sectionKey?: string | null };

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Studio "Request this drawing" → Brief: pre-selects the matching service option. */
const BRIEF_SELECT_EVENT = 'zigma:engineering-brief-select';

function clean(v?: string | null): string | undefined {
  const s = (v ?? '').trim();
  return s || undefined;
}

function num(v: unknown, fallback: number): number {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : fallback;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

function hrefOf(value: unknown, fallback = '#'): string {
  const s = String(value ?? '').trim();
  if (!s) return fallback.startsWith('/') ? appHref(fallback) : fallback;
  if (s.startsWith('#') || s.startsWith('tel:') || s.startsWith('mailto:') || /^https?:\/\//i.test(s)) {
    return s;
  }
  return appHref(s);
}

function isTel(href?: string): boolean {
  return (href ?? '').trim().toLowerCase().startsWith('tel:');
}

function elStyle(s?: ElementStyle): CSSProperties | undefined {
  if (!s) return undefined;
  const css = elementCss(s);
  return css && Object.keys(css).length ? css : undefined;
}

function hidden(s?: ElementStyle): boolean {
  return !!s?.hidden;
}

/** Admin HTML (title `<em>` etc.): strip scripts, inline handlers, javascript: links and embeds. */
function safeHtml(html: string): string {
  return sanitizeSvg(html).replace(/<\/?(iframe|object|embed|link|meta|style)\b[^>]*>/gi, '');
}

/** Strip XML prolog / doctype / comments so an SVG file can be inlined. */
function stripSvgProlog(raw: string): string {
  return raw
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

/** Studio sheets: embedded `<style>` would leak page-wide, the scoped CSS styles `.ln` / `.part` etc. */
function prepSheetSvg(raw: string): string {
  return sanitizeSvg(stripSvgProlog(raw).replace(/<style[\s\S]*?<\/style>/gi, ''));
}

/** Icon presets are bare stroke paths; full `<svg>` markup is used as-is. */
function iconSvg(svg?: string): string {
  const raw = (svg || '').trim();
  if (!raw) return '';
  if (/^<svg[\s>]/i.test(raw)) return svgMarkup(raw);
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sanitizeSvg(raw)}</svg>`;
}

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
}

function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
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

function EgAnchor({
  href,
  className,
  style,
  onClick,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      style={style}
      onClick={(e) => {
        onClick?.(e);
        scrollToHash(e, href);
      }}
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
  return `.eg-page [id="${id.replace(/["\\\]\n\r]/g, '')}"]`;
}

function hoverRule(selector: string, s?: EngineeringSurfaceStyle): string {
  if (!s) return '';
  const decl: string[] = [];
  if (clean(s.hoverBackground)) decl.push(`background:${safeVal(s.hoverBackground!)}!important`);
  if (s.hoverLift) decl.push('transform:translateY(-6px)');
  return decl.length ? `${selector}:hover{${decl.join(';')}}` : '';
}

function colsRule(selector: string, cols: unknown, minWidth = 1001): string {
  const n = Math.round(num(cols, 0));
  if (n < 1) return '';
  return `@media (min-width:${minWidth}px){${selector}{grid-template-columns:repeat(${clamp(n, 1, 8)},minmax(0,1fr))}}`;
}

function gapRule(selector: string, gap?: string): string {
  return clean(gap) ? `${selector}{gap:${safeVal(gap!)}}` : '';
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

function hasBackdrop(box?: EngineeringBox): boolean {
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

function boxStyle(box?: EngineeringBox): CSSProperties {
  if (!box) return {};
  const css = { ...sectionBoxCss(box) } as Record<string, unknown>;
  for (const k of Object.keys(css)) if (k.startsWith('--az-')) delete css[k];
  if (clean(box.bg)) css.background = box.bg!.trim();
  if (clean(box.paddingTop)) css.paddingTop = box.paddingTop!.trim();
  if (clean(box.paddingBottom)) css.paddingBottom = box.paddingBottom!.trim();
  if (clean(box.accentPrimary)) css['--orange'] = box.accentPrimary!.trim();
  if (clean(box.accentSecondary)) {
    css['--green'] = box.accentSecondary!.trim();
    css['--green-dim'] = box.accentSecondary!.trim();
  }
  if (clean(box.accentHighlight)) css['--cyan'] = box.accentHighlight!.trim();
  if (clean(box.fontDisplay)) css['--font-display'] = box.fontDisplay!.trim();
  if (clean(box.fontBody)) css['--font-body'] = box.fontBody!.trim();
  if (clean(box.fontMono)) css['--font-mono'] = box.fontMono!.trim();
  if (hasBackdrop(box)) {
    css.position = 'relative';
    // clip (not hidden) keeps position:sticky working inside the section
    css.overflow = 'clip';
  }
  return css as CSSProperties;
}

/** Mobile padding / bg-position overrides and glass blur, scoped to this section's id. */
function boxCss(id: string, box?: EngineeringBox): string {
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
    const s = scope(id);
    out.push(
      `${s} .eg-board,${s} .qs-card,${s} .qs-list>div,${s} .bf-sheet,${s} .qs-photo figcaption{backdrop-filter:${b};-webkit-backdrop-filter:${b}}`
    );
  }
  return out.join('\n');
}

function wrapStyle(box?: EngineeringBox): CSSProperties | undefined {
  const css: CSSProperties = {};
  if (clean(box?.containerMaxWidth)) css.maxWidth = box!.containerMaxWidth!.trim();
  if (hasBackdrop(box)) {
    css.position = 'relative';
    css.zIndex = 2;
  }
  return Object.keys(css).length ? css : undefined;
}

function Backdrop({ box }: { box?: EngineeringBox }) {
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

/** Staggered `.reveal` → `.is-visible` (same timing as the page script: index % 4 × 90ms). */
function useReveal(ref: RefObject<HTMLElement | null>, sig: unknown) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)'));
    if (!els.length) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const timers: number[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const idx = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el) as number;
          el.style.transitionDelay = `${(Math.max(0, idx) % 4) * 90}ms`;
          el.classList.add('is-visible');
          timers.push(window.setTimeout(() => (el.style.transitionDelay = ''), 1100));
          io.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [ref, sig]);
}

/**
 * Every section renders as `<div class="eg-page"><section id=sectionKey>…</section></div>`.
 * (`.eg-page` adds 64px bottom padding on phones for the sticky CTA — only the CTA section keeps it.)
 */
function Frame({
  id,
  box,
  className,
  css = '',
  reserveSticky = false,
  sig,
  after,
  children,
}: {
  id: string;
  box?: EngineeringBox;
  className: string;
  css?: string;
  reserveSticky?: boolean;
  sig?: unknown;
  after?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useReveal(ref, sig);
  return (
    <div className="eg-page" style={reserveSticky ? undefined : { paddingBottom: 0 }}>
      <section ref={ref} id={id} className={className} style={boxStyle(box)}>
        <ScopedCss css={[boxCss(id, box), css].filter(Boolean).join('\n')} />
        <Backdrop box={box} />
        {children}
      </section>
      {after}
    </div>
  );
}

/* ---- surfaces (cards / panels) ---- */

function hasSurfaceMedia(s?: EngineeringSurfaceStyle): boolean {
  return !!s && (!!mediaSrc(s.bgVideo) || !!clean(s.overlay));
}

function surfaceCss(s?: EngineeringSurfaceStyle): CSSProperties | undefined {
  if (!s) return undefined;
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
  return Object.keys(css).length ? (css as CSSProperties) : undefined;
}

function SurfaceMedia({ s }: { s?: EngineeringSurfaceStyle }) {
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

/* ---- text / eyebrow / buttons / media ---- */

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

function Eyebrow({ el, base }: { el?: EngineeringEyebrow; base?: ElementStyle }) {
  if (!el || !el.text) return null;
  const merged = mergeStyle(base, el.style);
  if (merged.hidden) return null;
  return (
    <div className={`eyebrow eyebrow-${el.tone || 'green'}`} style={elStyle(merged)}>
      {el.text}
    </div>
  );
}

function Head({ head }: { head?: EngineeringHead }) {
  if (!head) return null;
  const has = [head.eyebrow, head.title, head.strap, head.body].some((t) => t && t.text && !t.style?.hidden);
  if (!has) return null;
  const center = head.align === 'center';
  return (
    <div className={`section-head reveal${center ? ' center' : ''}`}>
      <Eyebrow el={head.eyebrow} />
      <Txt el={head.title} tag="h2" html allowTag />
      <Txt el={head.strap} tag="p" cls="strap" />
      <Txt el={head.body} tag="p" />
    </div>
  );
}

function variantClass(v?: EngineeringCta['variant'], fallback: 'primary' | 'ghost' | 'line' = 'primary'): string {
  const variant = v || fallback;
  if (variant === 'ghost') return 'btn btn-ghost';
  if (variant === 'line') return 'btn btn-ghost-dark';
  return 'btn btn-primary';
}

function BtnLink({
  cta,
  base,
  fallbackVariant = 'primary',
  fallbackHref = '#',
}: {
  cta?: EngineeringCta;
  base?: ElementStyle;
  fallbackVariant?: 'primary' | 'ghost' | 'line';
  fallbackHref?: string;
}) {
  if (!cta || cta.hidden || !cta.label) return null;
  const merged = mergeStyle(base, cta.style);
  if (merged.hidden) return null;
  return (
    <EgAnchor
      href={hrefOf(cta.href, fallbackHref)}
      className={variantClass(cta.variant, fallbackVariant)}
      style={elStyle(merged)}
    >
      {cta.label}
    </EgAnchor>
  );
}

/** SVG file / image via `<img>` (self-contained, animations included), or pasted `<svg>` markup inline. */
function SvgMedia({ src, alt, eager = false }: { src?: string; alt?: string; eager?: boolean }) {
  const raw = (src || '').trim();
  if (!raw) return null;
  if (raw.startsWith('<')) {
    return (
      <div
        className="svg-inline"
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        dangerouslySetInnerHTML={{ __html: sanitizeSvg(stripSvgProlog(raw)) }}
      />
    );
  }
  return (
    <img
      src={mediaSrc(raw)}
      alt={alt || ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}

function IconBox({
  cls,
  svg,
  image,
  style,
}: {
  cls: string;
  svg?: string;
  image?: string;
  style?: CSSProperties;
}) {
  const img = mediaSrc(image);
  if (img) {
    return (
      <span className={cls} style={style}>
        <img src={img} alt="" />
      </span>
    );
  }
  const markup = iconSvg(svg);
  if (!markup) return null;
  return <span className={cls} style={style} dangerouslySetInnerHTML={{ __html: markup }} />;
}

function iconStyle(bg?: string, color?: string, radius?: string): CSSProperties | undefined {
  const css: CSSProperties = {};
  if (clean(bg)) css.background = bg!.trim();
  if (clean(color)) css.color = color!.trim();
  if (clean(radius)) css.borderRadius = radius!.trim();
  return Object.keys(css).length ? css : undefined;
}

function accentVar(color?: string): CSSProperties | undefined {
  return clean(color) ? ({ '--c': color!.trim() } as CSSProperties) : undefined;
}

/* ------------------------------------------------------------------ */
/* 1. engineering_hero — slideshow, breadcrumb, copy, chips, SLD board */
/* ------------------------------------------------------------------ */

function HeroSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringHeroContent>('engineering_hero', content), [content]);
  const id = sectionKey || 'top';
  const st = c.styles;
  const show = c.slideshow || {};
  const slides = (c.slides || []).filter((s) => s && !s.hidden && (mediaSrc(s.image) || mediaSrc(s.video)));
  const n = slides.length;
  const autoplay = show.autoplay !== false && n > 1;
  const intervalMs = Math.max(1500, num(show.intervalMs, 6000));
  const transitionMs = Math.max(0, num(show.transitionMs, 1200));

  const [idx, setIdx] = useState(0);
  const [restart, setRestart] = useState(0);
  const cur = n ? idx % n : 0;

  useEffect(() => {
    if (!autoplay) return;
    let t = 0;
    const start = () => {
      window.clearInterval(t);
      t = window.setInterval(() => setIdx((i) => (i + 1) % n), intervalMs);
    };
    const onVis = () => (document.hidden ? window.clearInterval(t) : start());
    start();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [autoplay, n, intervalMs, restart]);

  const go = (k: number) => {
    setIdx(k);
    setRestart((r) => r + 1);
  };

  const crumbs = c.breadcrumbHidden ? [] : (c.breadcrumb || []).filter((b) => b && !b.hidden && b.label);
  const chips = c.chipsHidden ? [] : (c.chips || []).filter((ch) => ch && !ch.hidden && ch.label);
  const board = c.board;
  const showBoard = !!board && !board.hidden && !!clean(board.svgUrl);
  const pad = (v: number) => String(v).padStart(2, '0');

  return (
    <Frame id={id} box={c.box} className={`qs-hero ${heroHeightClass(c.heroHeight, 'full-1')}`} sig={content}>
      {n ? (
        <div
          className="hero-slides"
          style={{ '--eg-fade': `${transitionMs}ms` } as CSSProperties}
        >
          {slides.map((s, k) => {
            const img = mediaSrc(s.image);
            const vid = mediaSrc(s.video);
            return (
              <div
                key={k}
                className={`hero-slide${k === cur ? ' active' : ''}`}
                style={img ? { backgroundImage: `url("${img.replace(/"/g, '%22')}")` } : undefined}
                role={s.alt ? 'img' : undefined}
                aria-label={s.alt || undefined}
                aria-hidden={s.alt ? undefined : true}
              >
                {vid ? <video src={vid} poster={img || undefined} autoPlay muted loop playsInline aria-hidden="true" /> : null}
              </div>
            );
          })}
          <div className="hero-overlay" style={clean(show.overlay) ? { background: show.overlay } : undefined} />
        </div>
      ) : null}

      <div className={`container eg-hero${showBoard ? '' : ' solo'}`} style={wrapStyle(c.box)}>
        <div>
          {crumbs.length && !hidden(st?.breadcrumb) ? (
            <nav className="breadcrumb" aria-label="Breadcrumb" style={elStyle(st?.breadcrumb)}>
              {crumbs.map((b, i) => (
                <span key={i}>
                  {i ? <span className="sep" aria-hidden="true">/</span> : null}
                  {clean(b.href) ? (
                    <EgAnchor href={hrefOf(b.href)}>{b.label}</EgAnchor>
                  ) : (
                    <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{b.label}</span>
                  )}
                </span>
              ))}
            </nav>
          ) : null}
          <Txt el={c.title} tag="h1" html allowTag base={st?.title} />
          <Txt el={c.lead} tag="p" cls="lead" base={st?.lead} />
          {(c.primaryCta?.label && !c.primaryCta.hidden) || (c.secondaryCta?.label && !c.secondaryCta.hidden) ? (
            <div className="hero-go">
              <BtnLink cta={c.primaryCta} base={st?.primaryBtn} fallbackVariant="primary" fallbackHref="#studio" />
              <BtnLink cta={c.secondaryCta} base={st?.secondaryBtn} fallbackVariant="ghost" fallbackHref="#brief" />
            </div>
          ) : null}
          {chips.length && !hidden(st?.chip) ? (
            <div className="qs-chips">
              {chips.map((ch, i) => (
                <span key={i} style={{ ...surfaceCss(c.chipStyle), ...elStyle(st?.chip) }}>
                  {ch.label}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        {showBoard ? (
          <div className="eg-board" style={surfaceCss(board!.surface)}>
            <SurfaceMedia s={board!.surface} />
            <SvgMedia src={board!.svgUrl} alt={board!.alt} eager />
          </div>
        ) : null}
      </div>

      {n > 1 && (show.showDots !== false || show.showCount !== false) ? (
        <div className="container hero-ui">
          {show.showDots !== false ? (
            <div
              className={`hero-dots${autoplay ? '' : ' paused'}`}
              role="tablist"
              aria-label={show.dotsAriaLabel || 'Hero slides'}
              style={{ '--eg-dot-ms': `${intervalMs}ms` } as CSSProperties}
            >
              {slides.map((_, k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={k === cur}
                  aria-label={`Slide ${k + 1}`}
                  className={k === cur ? 'on' : undefined}
                  onClick={() => go(k)}
                />
              ))}
            </div>
          ) : null}
          {show.showCount !== false && !hidden(st?.count) ? (
            <span className="hero-count" style={elStyle(st?.count)}>
              {pad(cur + 1)} / {pad(n)}
            </span>
          ) : null}
        </div>
      ) : null}

      {c.credit && !c.credit.hidden && c.credit.text && !hidden(st?.credit) ? (
        <span className="credit" style={elStyle(st?.credit)}>
          {c.credit.text}
        </span>
      ) : null}
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 2. engineering_stats — count-up strip                               */
/* ------------------------------------------------------------------ */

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

function StatsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringStatsContent>('engineering_stats', content), [content]);
  const id = sectionKey || 'stats';
  const st = c.styles;
  const items = (c.items || []).filter((it) => it && !it.hidden);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const g = useCountUp(gridRef, c.animateCount !== false, Math.max(200, num(c.durationMs, 1600)));
  const s = scope(id);

  return (
    <Frame
      id={id}
      box={c.box}
      className="qs-stats"
      sig={content}
      css={[
        colsRule(`${s} .eg-stats-grid`, c.columns, 641),
        gapRule(`${s} .eg-stats-grid`, c.gap),
        hoverRule(`${s} .eg-stat`, c.itemStyle),
      ]
        .filter(Boolean)
        .join('\n')}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <div
          ref={gridRef}
          className="eg-stats-grid"
          style={clean(c.dividerColor) ? ({ '--eg-divider': c.dividerColor } as CSSProperties) : undefined}
        >
          {items.map((it, i) => {
            const target = num(it.value, 0);
            const shown = g >= 1 ? target : Math.floor(g * target);
            return (
              <div key={i} className="eg-stat" style={surfaceCss(c.itemStyle)}>
                <SurfaceMedia s={c.itemStyle} />
                {!hidden(st?.value) ? (
                  <div className="num" style={elStyle(st?.value)}>
                    {it.prefix || ''}
                    {shown}
                    {it.suffix && !hidden(st?.suffix) ? (
                      <span className="plus" style={elStyle(st?.suffix)}>
                        {it.suffix}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {it.label && !hidden(st?.label) ? (
                  <div className="label" style={elStyle(st?.label)}>
                    {it.label}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 3. engineering_studio — interactive drawing viewer                  */
/* ------------------------------------------------------------------ */

const svgCache = new Map<string, Promise<string>>();

function fetchSvg(url: string): Promise<string> {
  let p = svgCache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    });
    p.catch(() => svgCache.delete(url));
    svgCache.set(url, p);
  }
  return p;
}

type ViewBox = [number, number, number, number];

function parseViewBox(v: string | null): ViewBox | null {
  if (!v) return null;
  const n = v
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  return n.length === 4 && n.every((x) => Number.isFinite(x)) && n[2] > 0 && n[3] > 0
    ? [n[0], n[1], n[2], n[3]]
    : null;
}

const LAYER_KEYS: EngineeringStudioLayerKey[] = ['eq', 'wr', 'dm', 'tx'];

function StudioSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringStudioContent>('engineering_studio', content), [content]);
  const id = sectionKey || 'studio';
  const st = c.styles;
  const uid = useId();
  const sheets = (c.sheets || []).filter((s) => s && !s.hidden);
  const layers = (c.layers || []).filter((l) => l && LAYER_KEYS.includes(l.key));
  const zoomCfg = c.zoom || {};
  const info = c.info || {};
  const minZoom = Math.max(0.25, num(zoomCfg.minZoom, 1));
  const maxZoom = Math.max(minZoom, num(zoomCfg.maxZoom, 4));
  const step = Math.max(0.05, num(zoomCfg.step, 0.25));

  const [activeRaw, setActive] = useState(() => Math.max(0, Math.round(num(c.defaultSheet, 0))));
  const active = sheets.length ? Math.min(activeRaw, sheets.length - 1) : 0;
  const sheet = sheets[active];

  const [layerOff, setLayerOff] = useState<Partial<Record<EngineeringStudioLayerKey, boolean>>>(() => {
    const out: Partial<Record<EngineeringStudioLayerKey, boolean>> = {};
    for (const l of layers) out[l.key] = l.defaultOn === false;
    return out;
  });

  const [loaded, setLoaded] = useState<Record<string, string | null>>({});
  const [picked, setPicked] = useState<{ sheet: number; title: string; body: string } | null>(null);

  const viewRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const xyRef = useRef<HTMLSpanElement | null>(null);
  const baseVb = useRef<ViewBox>([0, 0, 960, 560]);
  const vb = useRef<ViewBox>([0, 0, 960, 560]);
  const zoomLvl = useRef(1);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const moved = useRef(false);
  const seen = useRef(false);

  const rawSrc = (sheet?.svgUrl || '').trim();
  const inline = rawSrc.startsWith('<');
  const url = inline ? '' : mediaSrc(rawSrc);
  const fetched = url ? loaded[url] : undefined;
  const html = inline ? prepSheetSvg(rawSrc) : fetched || '';
  const failed = !inline && !!url && fetched === null;

  useEffect(() => {
    if (!url || loaded[url] !== undefined) return;
    let dead = false;
    fetchSvg(url).then(
      (txt) => {
        if (!dead) setLoaded((p) => ({ ...p, [url]: prepSheetSvg(txt) }));
      },
      () => {
        if (!dead) setLoaded((p) => ({ ...p, [url]: null }));
      }
    );
    return () => {
      dead = true;
    };
  }, [url, loaded]);

  const getSvg = useCallback(() => canvasRef.current?.querySelector('svg') ?? null, []);

  const applyVb = useCallback(() => {
    getSvg()?.setAttribute('viewBox', vb.current.map((v) => +v.toFixed(2)).join(' '));
  }, [getSvg]);

  const redraw = useCallback(() => {
    const el = canvasRef.current;
    if (!el || prefersReducedMotion()) return;
    el.classList.remove('draw');
    void el.getBoundingClientRect();
    el.classList.add('draw');
  }, []);

  const zoomTo = useCallback(
    (z: number) => {
      const [bx, by, bw, bh] = baseVb.current;
      const lvl = clamp(z, Math.min(1, minZoom), maxZoom);
      zoomLvl.current = lvl;
      const w = bw / lvl;
      const h = bh / lvl;
      const [x, y, cw, ch] = vb.current;
      const cx = x + cw / 2;
      const cy = y + ch / 2;
      vb.current = [
        w >= bw ? bx + (bw - w) / 2 : clamp(cx - w / 2, bx, bx + bw - w),
        h >= bh ? by + (bh - h) / 2 : clamp(cy - h / 2, by, by + bh - h),
        w,
        h,
      ];
      applyVb();
    },
    [applyVb, minZoom, maxZoom]
  );

  // New drawing injected: read its viewBox, wire hotspots, redraw if already on screen.
  useEffect(() => {
    const root = canvasRef.current;
    const svg = getSvg();
    if (!root || !svg || !html) return;
    const box = parseViewBox(svg.getAttribute('viewBox'));
    if (box) {
      baseVb.current = box;
    } else {
      const w = Number(svg.getAttribute('width')) || 960;
      const h = Number(svg.getAttribute('height')) || 560;
      baseVb.current = [0, 0, w, h];
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    }
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    vb.current = [...baseVb.current];
    zoomLvl.current = 1;
    const parts = sheet?.parts || [];
    root.querySelectorAll<SVGElement>('.part').forEach((el, i) => {
      const n = el.getAttribute('data-n') || '';
      const p = parts.find((x) => x.name && x.name === n) ?? parts[i];
      if (p?.hidden) {
        el.classList.add('off');
        el.removeAttribute('tabindex');
        return;
      }
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      if (p?.name) el.setAttribute('aria-label', p.name);
    });
    if (seen.current) redraw();
  }, [html, sheet, getSvg, redraw]);

  // First time the viewer scrolls into view: plot the drawing.
  useEffect(() => {
    const el = viewRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      seen.current = true;
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        seen.current = true;
        redraw();
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [redraw]);

  useEffect(() => {
    const up = () => {
      drag.current = null;
      viewRef.current?.classList.remove('grab');
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  const pick = (el: Element) => {
    const root = canvasRef.current;
    if (!root || el.classList.contains('off')) return;
    const all = Array.from(root.querySelectorAll('.part'));
    const i = all.indexOf(el);
    all.forEach((x) => x.classList.toggle('sel', x === el));
    const n = el.getAttribute('data-n') || '';
    const parts = sheet?.parts || [];
    const p = parts.find((x) => x.name && x.name === n) ?? parts[i];
    setPicked({ sheet: active, title: p?.name || n, body: p?.description || el.getAttribute('data-d') || '' });
  };

  const onCanvasClick = (e: MouseEvent<HTMLDivElement>) => {
    if (moved.current) {
      moved.current = false;
      return;
    }
    const p = (e.target as Element).closest?.('.part');
    if (p) pick(p);
  };

  const onCanvasKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const p = (e.target as Element).closest?.('.part');
    if (!p) return;
    e.preventDefault();
    pick(p);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    moved.current = false;
    if (e.pointerType === 'touch' || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, vx: vb.current[0], vy: vb.current[1] };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const svg = getSvg();
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const [vx, vy, vw, vh] = vb.current;
    const x = vx + ((e.clientX - r.left) / r.width) * vw;
    const y = vy + ((e.clientY - r.top) / r.height) * vh;
    if (xyRef.current) {
      const f = (v: number) => String(Math.max(0, Math.round(v))).padStart(4, '0');
      xyRef.current.textContent = `X ${f(x)} · Y ${f(y)}`;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved.current = true;
    if (zoomLvl.current <= 1 || !moved.current) return;
    viewRef.current?.classList.add('grab');
    const [bx, by, bw, bh] = baseVb.current;
    vb.current = [
      clamp(d.vx - (dx / r.width) * vw, bx, bx + bw - vw),
      clamp(d.vy - (dy / r.height) * vh, by, by + bh - vh),
      vw,
      vh,
    ];
    applyVb();
  };

  const selectTab = (k: number) => {
    setActive(k);
    setPicked(null);
  };

  const onTabsKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!sheets.length) return;
    let k = -1;
    if (e.key === 'ArrowRight') k = (active + 1) % sheets.length;
    else if (e.key === 'ArrowLeft') k = (active - 1 + sheets.length) % sheets.length;
    else if (e.key === 'Home') k = 0;
    else if (e.key === 'End') k = sheets.length - 1;
    if (k < 0) return;
    e.preventDefault();
    selectTab(k);
    const btns = e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    btns[k]?.focus();
  };

  const layerCls = LAYER_KEYS.filter((k) => layerOff[k]).map((k) => ` no-${k}`).join('');
  const showInfo = picked && picked.sheet === active ? picked : null;
  const reqHref = hrefOf(info.requestHref, '#brief');
  const panelId = `${uid}-panel`;

  return (
    <Frame
      id={id}
      box={c.box}
      className={`section st-sec${c.box?.tone === 'dark' ? ' st-dark' : ''}`}
      sig={content}
      css={hoverRule(`${scope(id)} .st`, c.viewerStyle)}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="st" style={surfaceCss(c.viewerStyle)}>
          <SurfaceMedia s={c.viewerStyle} />
          <div className="st-bar">
            <div className="st-tabs" role="tablist" aria-label={c.tabsAriaLabel || 'Sample drawings'} onKeyDown={onTabsKey}>
              {sheets.map((s, k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${k}`}
                  aria-selected={k === active}
                  aria-controls={panelId}
                  tabIndex={k === active ? 0 : -1}
                  style={elStyle(st?.tab)}
                  onClick={() => selectTab(k)}
                >
                  {s.label || `Sheet ${k + 1}`}
                </button>
              ))}
            </div>
            <div className="st-tools">
              {!c.layersHidden
                ? layers
                    .filter((l) => !l.hidden)
                    .map((l) => {
                      const on = !layerOff[l.key];
                      return (
                        <button
                          key={l.key}
                          type="button"
                          className={`lay${on ? ' on' : ''}`}
                          aria-pressed={on}
                          style={elStyle(st?.layer)}
                          onClick={() => setLayerOff((p) => ({ ...p, [l.key]: on }))}
                        >
                          {l.label || l.key}
                        </button>
                      );
                    })
                : null}
              {!zoomCfg.hidden ? (
                <>
                  <span className="sp" aria-hidden="true" />
                  <button
                    type="button"
                    aria-label={zoomCfg.outAriaLabel || 'Zoom out'}
                    style={elStyle(st?.tool)}
                    onClick={() => zoomTo(zoomLvl.current - step)}
                  >
                    {zoomCfg.outLabel || '−'}
                  </button>
                  <button
                    type="button"
                    aria-label={zoomCfg.inAriaLabel || 'Zoom in'}
                    style={elStyle(st?.tool)}
                    onClick={() => zoomTo(zoomLvl.current + step)}
                  >
                    {zoomCfg.inLabel || '+'}
                  </button>
                  <button type="button" style={elStyle(st?.tool)} onClick={() => zoomTo(1)}>
                    {zoomCfg.fitLabel || 'Fit'}
                  </button>
                  <button type="button" className="go" style={elStyle(st?.tool)} onClick={redraw}>
                    {zoomCfg.redrawLabel || '▶ Redraw'}
                  </button>
                </>
              ) : null}
            </div>
          </div>
          {c.hint && !hidden(st?.hint) ? (
            <p className="st-hint" style={elStyle(st?.hint)}>
              {c.hint}
            </p>
          ) : null}
          <div className="st-body">
            <div
              ref={viewRef}
              className={`st-view${layerCls}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
            >
              <div
                ref={canvasRef}
                id={panelId}
                className="st-canvas"
                role="tabpanel"
                aria-labelledby={`${uid}-tab-${active}`}
                aria-label={sheet?.alt || undefined}
                onClick={onCanvasClick}
                onKeyDown={onCanvasKey}
                dangerouslySetInnerHTML={{ __html: html }}
              />
              {failed && url ? (
                <div className="st-canvas">
                  <img src={url} alt={sheet?.alt || ''} />
                </div>
              ) : null}
              {!html && !failed && (url || inline) ? (
                <div className="st-loading" aria-hidden="true">
                  LOADING DRAWING…
                </div>
              ) : null}
              <span ref={xyRef} className="st-xy" aria-hidden="true" />
            </div>
            <aside className="st-info" aria-live="polite" style={surfaceCss(info.surface)}>
              <SurfaceMedia s={info.surface} />
              {info.kicker && !hidden(st?.infoKicker) ? <small style={elStyle(st?.infoKicker)}>{info.kicker}</small> : null}
              {!hidden(st?.infoTitle) ? (
                <h3 style={elStyle(st?.infoTitle)}>{showInfo ? showInfo.title : info.title || ''}</h3>
              ) : null}
              {!hidden(st?.infoBody) ? (
                <p style={elStyle(st?.infoBody)}>{showInfo ? showInfo.body : info.body || ''}</p>
              ) : null}
              {!info.requestHidden && info.requestLabel && !hidden(st?.requestBtn) ? (
                <EgAnchor
                  href={reqHref}
                  className="btn btn-primary btn-sm"
                  style={elStyle(st?.requestBtn)}
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent(BRIEF_SELECT_EVENT, { detail: { option: sheet?.label || '' } })
                    )
                  }
                >
                  {info.requestLabel}
                </EgAnchor>
              ) : null}
            </aside>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 4. engineering_compare — sketch ↔ drawing slider                    */
/* ------------------------------------------------------------------ */

function CompareSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringCompareContent>('engineering_compare', content), [content]);
  const id = sectionKey || 'compare';
  const st = c.styles;
  const [p, setP] = useState(() => clamp(num(c.initialPercent, 50), 0, 100));
  const ar = clean(c.aspectRatio);

  const frame: CSSProperties = {
    ...surfaceCss(c.frameStyle),
    '--p': `${p}%`,
    ...(clean(c.handleColor) ? { '--eg-handle': c.handleColor!.trim() } : null),
  } as CSSProperties;

  return (
    <Frame
      id={id}
      box={c.box}
      className={`section section-light${c.box?.tone === 'dark' ? ' section-dark' : ''}`}
      sig={content}
      css={ar ? `@media (min-width:701px){${scope(id)} .cmp{aspect-ratio:${safeVal(ar)}}}` : ''}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="cmp reveal" style={frame}>
          <SurfaceMedia s={c.frameStyle} />
          <div className="cmp-l c1">
            <SvgMedia src={c.sketchSvgUrl} alt={c.sketchAlt} />
          </div>
          <div className="cmp-l c2">
            <SvgMedia src={c.drawingSvgUrl} alt={c.drawingAlt} />
          </div>
          <i aria-hidden="true" style={elStyle(st?.handle)} />
          {c.sketchLabel && !hidden(st?.sketchLabel) ? (
            <span className="cmp-lbl l" style={elStyle(st?.sketchLabel)}>
              {c.sketchLabel}
            </span>
          ) : null}
          {c.drawingLabel && !hidden(st?.drawingLabel) ? (
            <span className="cmp-lbl r" style={elStyle(st?.drawingLabel)}>
              {c.drawingLabel}
            </span>
          ) : null}
          <input
            type="range"
            min={0}
            max={100}
            value={p}
            aria-label={c.handleAriaLabel || 'Drag to compare sketch and drawing'}
            onChange={(e) => setP(clamp(Number(e.target.value), 0, 100))}
          />
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 5. engineering_approach — four-stage process (+ optional photo)     */
/* ------------------------------------------------------------------ */

function ApproachSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringApproachContent>('engineering_approach', content), [content]);
  const id = sectionKey || 'process';
  const st = c.styles;
  const steps = (c.steps || []).filter((s) => s && !s.hidden);
  const photo = c.photo;
  const photoImg = mediaSrc(photo?.image);
  const photoVid = mediaSrc(photo?.video);
  const showPhoto = !!photo && !photo.hidden && !!(photoImg || photoVid);
  const s = scope(id);

  const stepsEl = (
    <div className="qs-steps">
      {steps.map((step, i) => (
        <div
          key={i}
          className="qs-step reveal"
          style={{ ...surfaceCss(c.cardStyle), ...accentVar(step.accentColor) }}
        >
          <SurfaceMedia s={c.cardStyle} />
          {step.num && !hidden(st?.num) ? <span style={elStyle(st?.num)}>{step.num}</span> : null}
          <Txt el={step.title} tag="h3" base={st?.title} />
          <Txt el={step.body} tag="p" base={st?.body} />
        </div>
      ))}
    </div>
  );

  return (
    <Frame
      id={id}
      box={c.box}
      className={`section section-light${c.box?.tone === 'dark' ? ' section-dark' : ''}`}
      sig={content}
      css={[
        showPhoto ? '' : colsRule(`${s} .qs-steps`, c.columns),
        gapRule(`${s} .qs-steps`, c.gap),
        hoverRule(`${s} .qs-step`, c.cardStyle),
        showPhoto && clean(photo?.aspectRatio)
          ? `@media (max-width:1000px){${s} .qs-photo{aspect-ratio:${safeVal(photo!.aspectRatio!)};min-height:0}}`
          : '',
      ]
        .filter(Boolean)
        .join('\n')}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        {showPhoto ? (
          <div className="qs-split">
            <figure className="qs-photo reveal">
              {photoVid ? (
                <video
                  src={photoVid}
                  poster={photoImg || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-label={photo!.alt || undefined}
                />
              ) : (
                <img src={photoImg} alt={photo!.alt || ''} loading="lazy" decoding="async" />
              )}
              {photo!.caption && !hidden(st?.caption) ? (
                <figcaption style={elStyle(st?.caption)} dangerouslySetInnerHTML={{ __html: safeHtml(photo!.caption) }} />
              ) : null}
            </figure>
            {stepsEl}
          </div>
        ) : (
          stepsEl
        )}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 6. engineering_services — drawing gallery + service cards           */
/* ------------------------------------------------------------------ */

function ServicesSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringServicesContent>('engineering_services', content), [content]);
  const id = sectionKey || 'services';
  const st = c.styles;
  const gallery = c.galleryHidden
    ? []
    : (c.gallery || []).filter((g) => g && !g.hidden && (clean(g.svgUrl) || clean(g.image)));
  const cards = (c.cards || []).filter((cd) => cd && !cd.hidden);
  const ar = clean(c.galleryAspectRatio);
  const icoCss = iconStyle(c.iconBg, c.iconColor, c.iconRadius);
  const s = scope(id);

  return (
    <Frame
      id={id}
      box={c.box}
      className={`section qs-safety${c.box?.tone === 'dark' ? ' section-dark' : ''}`}
      sig={content}
      css={[
        colsRule(`${s} .qs-gallery`, c.galleryColumns, 641),
        colsRule(`${s} .qs-grid`, c.columns),
        gapRule(`${s} .qs-grid`, c.gap),
        hoverRule(`${s} .qs-card`, c.cardStyle),
        hoverRule(`${s} .qs-gallery figure`, c.galleryStyle),
      ]
        .filter(Boolean)
        .join('\n')}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        {gallery.length ? (
          <div className="qs-gallery">
            {gallery.map((g, i) => {
              const photo = !clean(g.svgUrl) && !!clean(g.image);
              return (
                <figure key={i} className="reveal" style={surfaceCss(c.galleryStyle)}>
                  <SurfaceMedia s={c.galleryStyle} />
                  <div
                    className={`fig-media${ar ? ' ar' : ''}${photo ? ' photo' : ''}`}
                    style={ar ? { aspectRatio: ar } : undefined}
                  >
                    <SvgMedia src={g.svgUrl || g.image} alt={g.alt} />
                  </div>
                  {(g.caption && !hidden(st?.galleryCaption)) || (g.subCaption && !hidden(st?.gallerySubCaption)) ? (
                    <figcaption>
                      {g.caption && !hidden(st?.galleryCaption) ? (
                        <span style={elStyle(st?.galleryCaption)}>{g.caption}</span>
                      ) : null}
                      {g.subCaption && !hidden(st?.gallerySubCaption) ? (
                        <small style={elStyle(st?.gallerySubCaption)}>{g.subCaption}</small>
                      ) : null}
                    </figcaption>
                  ) : null}
                </figure>
              );
            })}
          </div>
        ) : null}
        {cards.length ? (
          <div className="qs-grid">
            {cards.map((cd, i) => {
              const Tag = (clean(cd.href) ? 'a' : 'article') as ElementType;
              const linkProps = clean(cd.href) ? { href: hrefOf(cd.href) } : {};
              return (
                <Tag
                  key={i}
                  className="qs-card reveal"
                  style={{ ...surfaceCss(c.cardStyle), ...accentVar(cd.accentColor) }}
                  {...linkProps}
                >
                  <SurfaceMedia s={c.cardStyle} />
                  <IconBox cls="qs-ic" svg={cd.icon} image={cd.iconImage} style={icoCss} />
                  <Txt el={cd.title} tag="h3" base={st?.cardTitle} />
                  <Txt el={cd.body} tag="p" base={st?.cardBody} />
                </Tag>
              );
            })}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 7. engineering_deliverables — path, documents, verify, capacity     */
/* ------------------------------------------------------------------ */

function DeliverablesSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(
    () => withEngineeringDefaults<EngineeringDeliverablesContent>('engineering_deliverables', content),
    [content]
  );
  const id = sectionKey || 'deliverables';
  const st = c.styles;
  const tl = c.timeline;
  const showTl = !!tl && !tl.hidden && !!clean(tl.svgUrl);
  const tlSteps = (tl?.steps || []).filter((x) => x && !x.hidden && (x.label || x.num));
  const items = (c.items || []).filter((it) => it && !it.hidden);
  const list = c.list;
  const listItems = (list?.items || []).filter(Boolean);
  const showList = !!list && !list.hidden && (!!list.title || listItems.length > 0);
  const tools = c.tools;
  const chips = (tools?.chips || []).filter(Boolean);
  const showTools = !!tools && !tools.hidden && (!!tools.title || chips.length > 0 || !!tools.note);
  const cap = c.capacity;
  const showCap = !!cap && !cap.hidden && !!(cap.title || cap.body || cap.ctaLabel);
  const s = scope(id);

  return (
    <Frame
      id={id}
      box={c.box}
      className={`section section-gray${c.box?.tone === 'dark' ? ' section-dark' : ''}`}
      sig={content}
      css={[
        colsRule(`${s} .cert-grid`, c.columns),
        gapRule(`${s} .cert-grid`, c.gap),
        hoverRule(`${s} .cert-card`, c.cardStyle),
        hoverRule(`${s} .verify-box`, c.verifyStyle),
      ]
        .filter(Boolean)
        .join('\n')}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        {showTl ? (
          <div className="eg-wide reveal" style={surfaceCss(tl!.surface)}>
            <SurfaceMedia s={tl!.surface} />
            <SvgMedia src={tl!.svgUrl} alt={tl!.alt} />
            {tlSteps.length ? (
              <ol className="sr">
                {tlSteps.map((x, i) => (
                  <li key={i}>{[x.num, x.label].filter(Boolean).join(' ')}</li>
                ))}
              </ol>
            ) : null}
          </div>
        ) : null}

        {items.length ? (
          <div className="cert-grid">
            {items.map((it, i) => (
              <article
                key={i}
                className="cert-card reveal"
                style={{ ...surfaceCss(c.cardStyle), ...accentVar(it.accentColor) }}
              >
                <SurfaceMedia s={c.cardStyle} />
                <IconBox cls="cert-seal" svg={it.icon} image={it.iconImage} />
                {it.title && !hidden(st?.cardTitle) ? <h4 style={elStyle(st?.cardTitle)}>{it.title}</h4> : null}
                {it.body && !hidden(st?.cardBody) ? (
                  <p className="scope" style={elStyle(st?.cardBody)}>
                    {it.body}
                  </p>
                ) : null}
                {it.stage || it.usedFor ? (
                  <div className="cert-meta">
                    {it.stage ? (
                      <span>
                        <em style={elStyle(st?.metaLabel)}>{c.stageLabel || 'Stage'}</em>
                        <b style={elStyle(st?.metaValue)}>{it.stage}</b>
                      </span>
                    ) : null}
                    {it.usedFor ? (
                      <span>
                        <em style={elStyle(st?.metaLabel)}>{c.usedForLabel || 'Used for'}</em>
                        <b style={elStyle(st?.metaValue)}>{it.usedFor}</b>
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}

        {showList || showTools ? (
          <div className={`verify${showList && showTools ? '' : ' one'}`}>
            {showList ? (
              <div className="verify-box reveal" style={surfaceCss(c.verifyStyle)}>
                <SurfaceMedia s={c.verifyStyle} />
                {list!.title && !hidden(st?.verifyTitle) ? <h4 style={elStyle(st?.verifyTitle)}>{list!.title}</h4> : null}
                {listItems.length ? (
                  <ul>
                    {listItems.map((t, i) => (
                      <li key={i} style={elStyle(st?.verifyItem)}>
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
            {showTools ? (
              <div className="verify-box reveal" style={surfaceCss(c.verifyStyle)}>
                <SurfaceMedia s={c.verifyStyle} />
                {tools!.title && !hidden(st?.verifyTitle) ? <h4 style={elStyle(st?.verifyTitle)}>{tools!.title}</h4> : null}
                {chips.length && !hidden(st?.chip) ? (
                  <div className="chip-row">
                    {chips.map((t, i) => (
                      <span key={i} style={elStyle(st?.chip)}>
                        {t}
                      </span>
                    ))}
                  </div>
                ) : null}
                {tools!.note && !hidden(st?.verifyNote) ? (
                  <p className="note" style={elStyle(st?.verifyNote)}>
                    {tools!.note}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {showCap ? (
          <div className="cert-cta" style={surfaceCss(cap!.surface)}>
            <SurfaceMedia s={cap!.surface} />
            <div>
              {cap!.title && !hidden(st?.capacityTitle) ? <b style={elStyle(st?.capacityTitle)}>{cap!.title}</b> : null}
              {cap!.body && !hidden(st?.capacityBody) ? <p style={elStyle(st?.capacityBody)}>{cap!.body}</p> : null}
            </div>
            {cap!.ctaLabel && !hidden(st?.capacityBtn) ? (
              <EgAnchor
                href={hrefOf(cap!.ctaHref, ENGINEERING_CONSULT_HREF)}
                className="btn btn-primary"
                style={elStyle(st?.capacityBtn)}
              >
                {cap!.ctaLabel}
              </EgAnchor>
            ) : null}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 8. engineering_brief — multi-step brief builder + live summary      */
/* ------------------------------------------------------------------ */

/** Studio tab labels that don't exist verbatim as brief options. */
const BRIEF_OPTION_ALIASES: Record<string, string> = {
  'panel layout': 'Panel drawings',
  'cable layout': 'Cable layout',
};

function fieldOptions(f: EngineeringBriefField): string[] {
  if (f.type === 'checkbox-multi') return (f.groups || []).flatMap((g) => g.options || []);
  return [...(f.optgroups || []).flatMap((g) => g.options || []), ...(f.options || [])];
}

function matchOption(options: string[], wanted: string): string | undefined {
  const w = wanted.trim().toLowerCase();
  if (!w) return undefined;
  const exact = options.find((o) => o.toLowerCase() === w);
  if (exact) return exact;
  const alias = BRIEF_OPTION_ALIASES[w];
  if (alias) {
    const a = options.find((o) => o.toLowerCase() === alias.toLowerCase());
    if (a) return a;
  }
  return options.find((o) => o.toLowerCase().includes(w) || w.includes(o.toLowerCase()));
}

function BriefSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringBriefContent>('engineering_brief', content), [content]);
  const id = sectionKey || 'brief';
  const st = c.styles;
  const uid = useId();
  const fields = useMemo(() => (c.fields || []).filter((f) => f && f.key && !f.hidden), [c.fields]);
  const sheet = c.sheet || {};
  const contact = c.contact || {};

  const [values, setValues] = useState<Record<string, string[]>>({});
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);
  const [fallbackText, setFallbackText] = useState('');
  const formRef = useRef<HTMLFormElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const copyTimer = useRef(0);

  // Close open multi-select menus on outside click.
  useEffect(() => {
    const onDoc = (e: globalThis.MouseEvent) => {
      const form = formRef.current;
      if (!form) return;
      form.querySelectorAll<HTMLDetailsElement>('details.dd[open]').forEach((d) => {
        if (!d.contains(e.target as Node)) d.open = false;
      });
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  // Studio "Request this drawing" pre-selects the matching service.
  useEffect(() => {
    const onSelect = (e: Event) => {
      const wanted = (e as CustomEvent<{ option?: string }>).detail?.option || '';
      for (const f of fields) {
        if (f.type !== 'checkbox-multi') continue;
        const opt = matchOption(fieldOptions(f), wanted);
        if (!opt) continue;
        setValues((prev) => {
          const cur = prev[f.key] || [];
          return cur.includes(opt) ? prev : { ...prev, [f.key]: [...cur, opt] };
        });
        return;
      }
    };
    window.addEventListener(BRIEF_SELECT_EVENT, onSelect);
    return () => window.removeEventListener(BRIEF_SELECT_EVENT, onSelect);
  }, [fields]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  useEffect(() => {
    const pre = preRef.current;
    if (!fallbackText || !pre) return;
    const sel = window.getSelection();
    if (!sel) return;
    const r = document.createRange();
    r.selectNodeContents(pre);
    sel.removeAllRanges();
    sel.addRange(r);
  }, [fallbackText]);

  const total = fields.length;
  const done = fields.filter((f) => (values[f.key] || []).length > 0).length;
  const empty = sheet.emptyValueLabel || '—';
  const lines = fields.map((f) => {
    const v = values[f.key] || [];
    return `${f.summaryLabel || f.question || f.key}: ${v.length ? v.join(', ') : 'Not selected'}`;
  });
  if (name.trim()) lines.push(`Contact: ${name.trim()}`);
  const summary = lines.join('\n');
  const emailTo = clean(contact.emailTo);
  const mailHref = emailTo
    ? `mailto:${emailTo}?subject=${encodeURIComponent(contact.emailSubject || 'Engineering project brief')}&body=${encodeURIComponent(summary)}`
    : '';
  const progress = fillTemplate(sheet.progressTemplate || '{done} of {total} steps done', {
    done: String(done),
    total: String(total),
  });

  const setField = (key: string, v: string[]) => setValues((prev) => ({ ...prev, [key]: v }));
  const toggle = (key: string, opt: string, on: boolean) =>
    setValues((prev) => {
      const cur = prev[key] || [];
      return { ...prev, [key]: on ? (cur.includes(opt) ? cur : [...cur, opt]) : cur.filter((x) => x !== opt) };
    });

  const copy = () => {
    const ok = () => {
      setFallbackText('');
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summary).then(ok, () => setFallbackText(summary));
    } else {
      setFallbackText(summary);
    }
  };

  return (
    <Frame
      id={id}
      box={c.box}
      className={`section section-light${c.box?.tone === 'dark' ? ' section-dark' : ''}`}
      sig={content}
    >
      <div className="container" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="bf">
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} style={surfaceCss(c.formStyle)}>
            <SurfaceMedia s={c.formStyle} />
            {fields.map((f, i) => {
              const v = values[f.key] || [];
              const qId = `${uid}-q-${i}`;
              const fname = f.name || f.key;
              return (
                <div key={`${f.key}-${i}`} className={`stp${v.length ? ' ok' : ''}`} data-k={f.key}>
                  <b style={elStyle(st?.stepNum)}>{i + 1}</b>
                  <div>
                    <span className="q" id={qId} style={elStyle(st?.question)}>
                      {f.question || f.summaryLabel || f.key}
                    </span>
                    {f.type === 'checkbox-multi' ? (
                      <details
                        className="dd"
                        onKeyDown={(e) => {
                          if (e.key !== 'Escape') return;
                          const d = e.currentTarget;
                          d.open = false;
                          d.querySelector('summary')?.focus();
                        }}
                      >
                        <summary aria-labelledby={qId} style={elStyle(st?.control)}>
                          <span>
                            {v.length === 0
                              ? f.placeholder || 'Select'
                              : v.length < 3
                                ? v.join(', ')
                                : `${v.length} ${(f.summaryLabel || 'options').toLowerCase()} selected`}
                          </span>
                        </summary>
                        <div className="menu" role="group" aria-labelledby={qId}>
                          {(f.groups || []).map((g, gi) => (
                            <div key={gi}>
                              {g.group ? <p>{g.group}</p> : null}
                              {(g.options || []).map((opt) => (
                                <label key={opt}>
                                  <input
                                    type="checkbox"
                                    name={fname}
                                    value={opt}
                                    checked={v.includes(opt)}
                                    onChange={(e) => toggle(f.key, opt, e.target.checked)}
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                            </div>
                          ))}
                        </div>
                      </details>
                    ) : (
                      <select
                        name={fname}
                        aria-labelledby={qId}
                        value={v[0] || ''}
                        style={elStyle(st?.control)}
                        onChange={(e) => setField(f.key, e.target.value ? [e.target.value] : [])}
                      >
                        <option value="">{f.placeholder || 'Select an option'}</option>
                        {(f.optgroups || []).map((g, gi) => (
                          <optgroup key={gi} label={g.label || ''}>
                            {(g.options || []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                        {(f.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              );
            })}
          </form>

          <aside
            className="bf-sheet"
            style={{ ...surfaceCss(sheet.surface), ...(sheet.sticky === false ? { position: 'static' } : null) }}
          >
            <div className="bf-sheet-head">
              {sheet.title && !hidden(st?.sheetTitle) ? <h3 style={elStyle(st?.sheetTitle)}>{sheet.title}</h3> : null}
              {!hidden(st?.progress) ? (
                <p style={elStyle(st?.progress)} aria-live="polite">
                  {progress}
                </p>
              ) : null}
              <div
                className="bar"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
                aria-label={progress}
              >
                <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
              </div>
            </div>
            <dl>
              {fields.map((f, i) => {
                const v = values[f.key] || [];
                return (
                  <div key={`${f.key}-${i}`}>
                    <dt style={elStyle(st?.summaryLabel)}>{f.summaryLabel || f.key}</dt>
                    <dd className={v.length ? undefined : 'empty'} style={elStyle(st?.summaryValue)}>
                      {v.length ? v.join(', ') : empty}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <div className="act">
              {contact.nameLabel && !hidden(st?.contactLabel) ? (
                <label htmlFor={`${uid}-name`} style={elStyle(st?.contactLabel)}>
                  {contact.nameLabel}
                </label>
              ) : null}
              <input
                id={`${uid}-name`}
                autoComplete="name"
                placeholder={contact.namePlaceholder || undefined}
                aria-label={contact.nameLabel ? undefined : 'Your name and phone or email'}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {mailHref && contact.emailButtonLabel && !hidden(st?.emailBtn) ? (
                <a className="btn btn-primary" href={mailHref} style={elStyle(st?.emailBtn)}>
                  {contact.emailButtonLabel}
                </a>
              ) : null}
              {contact.copyButtonLabel && !hidden(st?.copyBtn) ? (
                <button type="button" className="btn" style={elStyle(st?.copyBtn)} onClick={copy}>
                  {copied ? contact.copiedLabel || 'Copied' : contact.copyButtonLabel}
                </button>
              ) : null}
              {fallbackText ? <pre ref={preRef}>{fallbackText}</pre> : null}
              {(contact.phoneLabel || contact.phoneBefore) && !hidden(st?.phoneNote) ? (
                <p style={elStyle(st?.phoneNote)}>
                  {contact.phoneBefore || ''}
                  {contact.phoneLabel ? (
                    clean(contact.phoneHref) ? (
                      <a href={hrefOf(contact.phoneHref)}>
                        <b>{contact.phoneLabel}</b>
                      </a>
                    ) : (
                      <b>{contact.phoneLabel}</b>
                    )
                  ) : null}
                  {contact.phoneAfter || ''}
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 9. engineering_commitment — dark split with commitments list        */
/* ------------------------------------------------------------------ */

function CommitmentSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(
    () => withEngineeringDefaults<EngineeringCommitmentContent>('engineering_commitment', content),
    [content]
  );
  const id = sectionKey || 'commitment';
  const st = c.styles;
  const items = (c.items || []).filter((it) => it && !it.hidden);
  const icoCss = iconStyle(c.iconBg, c.iconColor);

  return (
    <Frame
      id={id}
      box={c.box}
      className="section section-dark eg-commit-sec"
      sig={content}
      css={hoverRule(`${scope(id)} .qs-list>div`, c.itemStyle)}
    >
      <div className="container qs-commit" style={wrapStyle(c.box)}>
        <div className="reveal">
          <Eyebrow el={c.eyebrow} base={st?.eyebrow} />
          <Txt el={c.title} tag="h2" html allowTag base={st?.title} />
          <Txt el={c.body} tag="p" base={st?.body} />
        </div>
        {items.length ? (
          <div className="qs-list">
            {items.map((it, i) => (
              <div key={i} className="reveal" style={surfaceCss(c.itemStyle)}>
                <SurfaceMedia s={c.itemStyle} />
                <IconBox
                  cls={`qs-li-ic${clean(c.iconBg) ? ' boxed' : ''}`}
                  svg={it.icon}
                  image={it.iconImage}
                  style={icoCss}
                />
                <span>
                  <Txt el={it.title} tag="b" base={st?.itemTitle} />
                  <Txt el={it.body} tag="small" base={st?.itemBody} />
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 10. engineering_cta — CTA band (+ optional sticky mobile bar)       */
/* ------------------------------------------------------------------ */

function EngineeringSticky({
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
    <div className="eg-sticky">
      {callHref ? (
        <a href={callHref} className="call">
          {callLabel}
        </a>
      ) : null}
      {quoteHref ? (
        <a href={quoteHref} className="quote">
          {quoteLabel}
        </a>
      ) : null}
    </div>,
    document.body
  );
}

function ctaBtnClass(v?: CtaButton['variant']): string {
  if (v === 'ghost') return 'btn btn-ghost';
  if (v === 'ghost-dark') return 'btn btn-ghost-dark';
  return 'btn btn-primary';
}

function CtaSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withEngineeringDefaults<EngineeringCtaContent>('engineering_cta', content), [content]);
  const id = sectionKey || 'contact';
  const st = c.styles;
  const buttons = (c.buttons || []).filter((b) => b && b.label && !b.style?.hidden);
  const bg = mediaSrc(c.bgImage);
  const orb = c.orb;
  const light = c.box?.tone === 'light';

  const call = buttons.find((b) => isTel(b.href));
  const quote = buttons.find((b) => !isTel(b.href));
  const callHref = clean(c.stickyCallHref) ? hrefOf(c.stickyCallHref) : call ? hrefOf(call.href) : undefined;
  const quoteHref = clean(c.stickyQuoteHref)
    ? hrefOf(c.stickyQuoteHref)
    : quote
      ? hrefOf(quote.href, ENGINEERING_CONSULT_HREF)
      : undefined;
  const stickyOn = c.stickyCta !== false && !!(callHref || quoteHref);

  const orbStyle: CSSProperties | undefined =
    orb && !orb.hidden
      ? {
          background: clean(orb.color) || 'var(--orange)',
          width: clean(orb.size) || '420px',
          height: clean(orb.size) || '420px',
          bottom: clean(orb.bottom),
          right: clean(orb.right),
          opacity: clean(orb.opacity) as CSSProperties['opacity'],
        }
      : undefined;

  return (
    <Frame
      id={id}
      box={c.box}
      className={`cta-band has-orbs${light ? ' cta-light' : ''}`}
      reserveSticky={stickyOn}
      sig={content}
      after={
        stickyOn ? (
          <EngineeringSticky
            callHref={callHref}
            quoteHref={quoteHref}
            callLabel={c.stickyCallLabel || 'Call Now'}
            quoteLabel={c.stickyQuoteLabel || 'Get Quote'}
          />
        ) : null
      }
    >
      {bg ? (
        <div className="cta-bg" aria-hidden="true">
          <img src={bg} alt="" loading="lazy" decoding="async" />
          <span />
        </div>
      ) : null}
      {orbStyle ? <div className="bg-orb" aria-hidden="true" style={orbStyle} /> : null}
      <div className="container" style={wrapStyle(c.box)}>
        <Eyebrow el={c.eyebrow} />
        <Txt el={c.title} tag="h2" html allowTag base={st?.title} />
        <Txt el={c.body} tag="p" base={st?.body} />
        {buttons.length ? (
          <div className="cta-actions">
            {buttons.map((b, i) => (
              <EgAnchor
                key={i}
                href={hrefOf(b.href, ENGINEERING_CONSULT_HREF)}
                className={ctaBtnClass(b.variant)}
                style={elStyle(b.style)}
              >
                {b.label}
              </EgAnchor>
            ))}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export function renderEngineeringSection(
  type: EngineeringSectionType,
  props: { key: number | string; content: Record<string, unknown>; sectionKey?: string | null }
): ReactNode {
  const { key, content, sectionKey } = props;
  switch (type) {
    case 'engineering_hero':
      return <HeroSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_stats':
      return <StatsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_studio':
      return <StudioSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_compare':
      return <CompareSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_approach':
      return <ApproachSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_services':
      return <ServicesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_deliverables':
      return <DeliverablesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_brief':
      return <BriefSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_commitment':
      return <CommitmentSection key={key} content={content} sectionKey={sectionKey} />;
    case 'engineering_cta':
      return <CtaSection key={key} content={content} sectionKey={sectionKey} />;
    default:
      return null;
  }
}
