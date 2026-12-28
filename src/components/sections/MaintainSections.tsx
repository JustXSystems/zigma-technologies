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
import { heroHeightClass } from '@/lib/hero-height';
import {
  MAINTAIN_CONSULT_HREF,
  MAINTAIN_FAULT_DEFAULTS,
  MAINTAIN_TICKET_DEFAULTS,
  withMaintainDefaults,
  type MaintainAssetsContent,
  type MaintainBox,
  type MaintainCta,
  type MaintainCtaContent,
  type MaintainEyebrow,
  type MaintainFaqContent,
  type MaintainFaultConfig,
  type MaintainFieldContent,
  type MaintainHead,
  type MaintainHeroContent,
  type MaintainProcessContent,
  type MaintainProcessStep,
  type MaintainSectionType,
  type MaintainServicesContent,
  type MaintainStatsContent,
  type MaintainStatsStyleKey,
  type MaintainStyles,
  type MaintainSurfaceStyle,
  type MaintainTestimonialContent,
  type MaintainTicket,
  type MaintainVisitsConfig,
  type MaintainWhyContent,
} from '@/lib/maintain-sections';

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

function isTel(href?: string): boolean {
  return /^tel:/i.test((href || '').trim());
}

function elStyle(s?: ElementStyle): CSSProperties | undefined {
  if (!s) return undefined;
  const css = elementCss(s);
  return css && Object.keys(css).length ? css : undefined;
}

/** Admin HTML (titles with `<em>` / `<br>`): strip scripts, inline handlers, javascript: links and embeds. */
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

function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

/* ---- scoped CSS (hover states, mobile padding, column overrides) ---- */

function safeVal(v: string): string {
  return v.replace(/[{}<>;]/g, '').trim();
}

function scope(id: string): string {
  return `.mnt-page [id="${id.replace(/["\\\]\n\r]/g, '')}"]`;
}

function hoverRule(selector: string, s?: MaintainSurfaceStyle): string {
  if (!s) return '';
  const decl: string[] = [];
  if (clean(s.hoverBackground)) decl.push(`background:${safeVal(s.hoverBackground!)}!important`);
  if (s.hoverLift) decl.push('transform:translateY(-4px)');
  return decl.length ? `${selector}:hover{${decl.join(';')}}` : '';
}

/** Rule that only applies above the 760px phone breakpoint (the stylesheet owns the phone layout). */
function aboveMobile(selector: string, decl: string): string {
  return `@media (min-width:761px){${selector}{${decl}}}`;
}

/** Rule that only applies above the 1080px tablet breakpoint. */
function aboveTablet(selector: string, decl: string): string {
  return `@media (min-width:1081px){${selector}{${decl}}}`;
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

function hasBackdrop(box?: MaintainBox): boolean {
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

function boxStyle(box?: MaintainBox, opts?: { visibleY?: boolean }): CSSProperties {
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
  if (hasBackdrop(box)) {
    css.position = 'relative';
    if (opts?.visibleY) {
      // The hero stats bar overlaps the next section, so only clip horizontally.
      css.overflowX = 'clip';
      css.overflowY = 'visible';
    } else {
      // clip (not hidden) keeps position:sticky working inside the section
      css.overflow = 'clip';
    }
  }
  return css as CSSProperties;
}

/** Mobile padding / bg-position overrides and glass blur, scoped to this section's id. */
function boxCss(id: string, box?: MaintainBox): string {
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
      `${s} .ticket,${s} .pairs,${s} .pillars a,${s} .facts{backdrop-filter:${b};-webkit-backdrop-filter:${b}}`
    );
  }
  return out.join('\n');
}

function wrapStyle(box?: MaintainBox): CSSProperties | undefined {
  const css: CSSProperties = {};
  if (clean(box?.containerMaxWidth)) css.maxWidth = box!.containerMaxWidth!.trim();
  if (hasBackdrop(box)) {
    css.position = 'relative';
    css.zIndex = 2;
  }
  return Object.keys(css).length ? css : undefined;
}

function MaintainBackdrop({ box }: { box?: MaintainBox }) {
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

/**
 * Every section renders as `<div class="mnt-page"><section id=sectionKey>…</section></div>`.
 * (`.mnt-page` adds 64px bottom padding on phones for the sticky CTA — only the CTA section keeps it.)
 */
function Frame({
  id,
  box,
  className,
  css = '',
  reserveSticky = false,
  visibleY = false,
  after,
  children,
}: {
  id: string;
  box?: MaintainBox;
  className: string;
  css?: string;
  reserveSticky?: boolean;
  visibleY?: boolean;
  after?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mnt-page" style={reserveSticky ? undefined : { paddingBottom: 0 }}>
      <section id={id} className={className} style={boxStyle(box, { visibleY })}>
        <ScopedCss css={[boxCss(id, box), css].filter(Boolean).join('\n')} />
        <MaintainBackdrop box={box} />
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

function hasSurfaceMedia(s?: MaintainSurfaceStyle): boolean {
  return !!s && (!!mediaSrc(s.bgVideo) || !!clean(s.overlay));
}

function surfaceCss(s?: MaintainSurfaceStyle): CSSProperties {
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

function SurfaceMedia({ s }: { s?: MaintainSurfaceStyle }) {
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

/** The stylesheet already recolours `.kicker` per surface (cyan on light = #056A8C, on dark = #35C6EF). */
function eyebrowColor(tone: MaintainEyebrow['tone'], dark: boolean): string | undefined {
  switch (tone) {
    case 'orange':
      return dark ? '#FF8A3D' : '#B84608';
    case 'green':
      return dark ? 'var(--green-lt)' : 'var(--green-dk)';
    case 'blue':
      return dark ? '#7FB0FF' : '#2563EB';
    case 'cyan':
      return dark ? '#35C6EF' : undefined;
    default:
      return undefined;
  }
}

function Eyebrow({ el, dark = false, base }: { el?: MaintainEyebrow; dark?: boolean; base?: ElementStyle }) {
  if (!el || !el.text) return null;
  const merged = mergeStyle(base, el.style);
  if (merged.hidden) return null;
  const color = eyebrowColor(el.tone, dark);
  const style = { ...(color ? { color } : null), ...elStyle(merged) };
  return (
    <div className="kicker" data-tone={el.tone || 'cyan'} style={Object.keys(style).length ? style : undefined}>
      {el.text}
    </div>
  );
}

function variantClass(v?: MaintainCta['variant'], fallback: 'primary' | 'ghost' | 'line' = 'primary'): string {
  const variant = v || fallback;
  if (variant === 'ghost') return 'btn btn-ghost';
  if (variant === 'line') return 'btn btn-line';
  return 'btn btn-primary arrow';
}

function BtnLink({
  cta,
  base,
  fallbackVariant = 'primary',
  fallbackHref = MAINTAIN_CONSULT_HREF,
}: {
  cta?: MaintainCta;
  base?: ElementStyle;
  fallbackVariant?: 'primary' | 'ghost' | 'line';
  fallbackHref?: string;
}) {
  if (!cta || cta.hidden || !cta.label) return null;
  const merged = mergeStyle(base, cta.style);
  if (merged.hidden) return null;
  return (
    <a href={hrefOf(cta.href, fallbackHref)} className={variantClass(cta.variant, fallbackVariant)} style={elStyle(merged)}>
      {cta.label}
    </a>
  );
}

function visibleCta(cta?: MaintainCta): boolean {
  return !!cta && !cta.hidden && !!cta.label && !cta.style?.hidden;
}

/** Icon tile: custom image first (falls back to the SVG if it fails to load), else the SVG preset / markup. */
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
  const img = mediaSrc(image);
  const [failedSrc, setFailedSrc] = useState('');
  const style: CSSProperties = {
    ...(clean(bg) ? { background: bg!.trim() } : null),
    ...(clean(color) ? { color: color!.trim() } : null),
    ...(clean(radius) ? { borderRadius: radius!.trim() } : null),
  };
  const st = Object.keys(style).length ? style : undefined;
  if (img && failedSrc !== img) {
    return (
      <span className="ico" style={st}>
        <img
          src={img}
          alt=""
          style={{ width: '60%', height: '60%', objectFit: 'contain' }}
          onError={() => setFailedSrc(img)}
        />
      </span>
    );
  }
  return <span className="ico" style={st} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svgMarkup(svg) }} />;
}

function Head({
  head,
  dark = false,
  defaultAlign = 'left',
  style,
}: {
  head?: MaintainHead;
  dark?: boolean;
  defaultAlign?: 'left' | 'center';
  style?: CSSProperties;
}) {
  if (!head) return null;
  const center = (head.align || defaultAlign) === 'center';
  return (
    <div className={`head${center ? ' center' : ''}`} style={style}>
      <Eyebrow el={head.eyebrow} dark={dark} />
      <Txt el={head.title} tag="h2" html allowTag />
      <Txt
        el={head.strap}
        tag="p"
        cls="strap"
        css={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: '1.2rem' }}
      />
      <Txt el={head.body} tag="p" />
    </div>
  );
}

/* ---- media (`.ph` placeholder / images that hide themselves when broken) ---- */

/**
 * Renders an `<img>` / `<video>`; when the file is missing or fails to load it renders nothing so the
 * container's gradient placeholder (`.ph` / `.shot` background) shows instead of a broken-image icon.
 */
function Media({
  src,
  video,
  alt = '',
  eager = false,
  style,
}: {
  src?: string;
  video?: string;
  alt?: string;
  eager?: boolean;
  style?: CSSProperties;
}) {
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState<string[]>([]);
  const imgSrc = mediaSrc(src);
  const vidSrc = mediaSrc(video);
  const markFailed = (s: string) => setFailed((prev) => (prev.includes(s) ? prev : [...prev, s]));
  const showVid = !!vidSrc && !failed.includes(vidSrc);
  const showImg = !showVid && !!imgSrc && !failed.includes(imgSrc);

  const imgRef = (el: HTMLImageElement | null) => {
    // The image may have failed before React attached its onError handler (SSR / cached failure).
    if (el && el.complete && el.naturalWidth === 0 && el.currentSrc) markFailed(imgSrc);
  };

  if (showVid) {
    return (
      <video
        src={vidSrc}
        poster={imgSrc || undefined}
        autoPlay={!reduced}
        muted
        loop
        playsInline
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        onError={() => markFailed(vidSrc)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1,
          ...style,
        }}
      />
    );
  }
  if (showImg) {
    return (
      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        onError={() => markFailed(imgSrc)}
        style={style}
      />
    );
  }
  return null;
}

function Ph({
  as = 'figure',
  className,
  src,
  video,
  alt = '',
  eager = false,
  style,
  children,
}: {
  as?: 'figure' | 'div';
  className?: string;
  src?: string;
  video?: string;
  alt?: string;
  eager?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const Tag = as as ElementType;
  return (
    <Tag className={`ph${className ? ` ${className}` : ''}`} style={style}>
      <Media src={src} video={video} alt={alt} eager={eager} />
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* 1. maintain_hero — pillars, photo + service ticket, facts           */
/* ------------------------------------------------------------------ */

function Ticket({
  ticket,
  st,
}: {
  ticket: MaintainTicket;
  st?: MaintainStyles<'ticketTitle' | 'ticketTime' | 'ticketText' | 'ticketFootnote'>;
}) {
  const items = (ticket.items || []).filter((it) => !it.hidden);
  if (ticket.hidden || (!items.length && !ticket.title)) return null;
  const animate = ticket.animate !== false;
  const start = Math.max(0, num(ticket.startDelayMs, MAINTAIN_TICKET_DEFAULTS.startDelayMs));
  const step = Math.max(0, num(ticket.stepDelayMs, MAINTAIN_TICKET_DEFAULTS.stepDelayMs));
  // `.ticket` is absolutely positioned by the stylesheet — a surface must not flip it to relative.
  const style: CSSProperties = { ...surfaceCss(ticket.surface), position: 'absolute' };
  return (
    <div className="ticket" role="group" aria-label={ticket.ariaLabel || ticket.title || undefined} style={style}>
      <SurfaceMedia s={ticket.surface} />
      {ticket.title ? <b style={elStyle(st?.ticketTitle)}>{ticket.title}</b> : null}
      {items.length ? (
        <ol>
          {items.map((it, i) => (
            <li
              key={i}
              style={animate ? { animationDelay: `${start + i * step}ms` } : { animation: 'none' }}
            >
              {it.time ? <time style={elStyle(st?.ticketTime)}>{it.time}</time> : null}
              <span style={elStyle(st?.ticketText)}>{it.text}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {ticket.footnote ? <small style={elStyle(st?.ticketFootnote)}>{ticket.footnote}</small> : null}
    </div>
  );
}

function HeroSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainHeroContent>('maintain_hero', content), [content]);
  const id = sectionKey || 'top';
  const st = c.styles;
  const pillars = c.pillarsHidden ? [] : (c.pillars || []).filter((p) => !p.hidden && p.label);
  const facts = (c.facts || []).filter((f) => !f.hidden);
  const photo = c.photo && !c.photo.hidden ? c.photo : null;
  const note = c.note && !c.note.hidden && (c.note.before || c.note.phoneLabel || c.note.after) ? c.note : null;
  const hasButtons = visibleCta(c.primaryCta) || visibleCta(c.secondaryCta);

  const s = scope(id);
  const cssParts: string[] = [];
  if (photo) {
    const off = clean(photo.offsetColor);
    if (off) {
      const color = safeVal(off);
      cssParts.push(
        aboveMobile(`${s} .hero-photo`, `box-shadow:14px 14px 0 ${color},0 40px 80px -30px rgba(10,22,40,.5)`),
        `@media (max-width:760px){${s} .hero-photo{box-shadow:8px 8px 0 ${color}}}`
      );
    }
    if (clean(photo.aspectRatio)) {
      cssParts.push(aboveMobile(`${s} .hero-photo`, `aspect-ratio:${safeVal(photo.aspectRatio!)}`));
    }
  }

  return (
    <Frame
      id={id}
      box={c.box}
      className={`hero ${heroHeightClass(c.heroHeight, 'full-1')}`}
      css={cssParts.join('\n')}
      visibleY
    >
      <div className="wrap" style={wrapStyle(c.box)}>
        <div className="hero-grid" style={photo ? undefined : { gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <div>
            <Eyebrow el={c.eyebrow} base={st?.eyebrow} />
            <Txt el={c.title} tag="h1" html allowTag base={st?.title} />
            <Txt el={c.lead} tag="p" cls="lead" base={st?.lead} />
            <Txt el={c.sub} tag="p" cls="sub" base={st?.sub} />

            {pillars.length ? (
              <ul className="pillars">
                {pillars.map((p, i) => (
                  <li key={i}>
                    <a href={hrefOf(p.href, '#services')} style={surfaceCss(c.pillarStyle)}>
                      <Icon svg={p.icon} image={p.iconImage} />
                      <b style={elStyle(st?.pillar)}>{p.label}</b>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}

            {hasButtons ? (
              <div className="btn-row">
                <BtnLink cta={c.primaryCta} base={st?.primaryBtn} fallbackVariant="primary" />
                <BtnLink cta={c.secondaryCta} base={st?.secondaryBtn} fallbackVariant="ghost" />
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

          {photo ? (
            <Ph
              className="hero-photo"
              src={photo.image}
              video={photo.video}
              alt={photo.alt || ''}
              eager
            >
              {c.ticket ? <Ticket ticket={c.ticket} st={st} /> : null}
            </Ph>
          ) : null}
        </div>

        {c.showFacts === true && facts.length ? (
          <div className="facts facts--embedded" style={surfaceCss(c.factsStyle)}>
            <SurfaceMedia s={c.factsStyle} />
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
/* 2. maintain_stats — standalone count-up bar                         */
/* ------------------------------------------------------------------ */

function StatsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainStatsContent>('maintain_stats', content), [content]);
  const id = sectionKey || 'stats';
  const st = c.styles as MaintainStyles<MaintainStatsStyleKey> | undefined;
  const items = (c.items || []).filter((it) => it && !it.hidden);
  const gridRef = useRef<HTMLUListElement | null>(null);
  const g = useCountUp(gridRef, c.animateCount !== false, Math.max(200, num(c.durationMs, 1600)));
  const cols = Math.max(1, Math.min(6, Math.round(num(c.columns, items.length || 4))));
  const divider = clean(c.dividerColor);

  return (
    <Frame
      id={id}
      box={c.box}
      className="facts"
      css={[
        hoverRule(`${scope(id)} li`, c.itemStyle),
        divider ? `${scope(id)} li + li{border-left:1px solid ${safeVal(divider)}}` : '',
      ]
        .filter(Boolean)
        .join('\n')}
    >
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
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 3. maintain_services — four service cards                           */
/* ------------------------------------------------------------------ */

function ServicesSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainServicesContent>('maintain_services', content), [content]);
  const id = sectionKey || 'services';
  const st = c.styles;
  const cards = (c.cards || []).filter((card) => !card.hidden);
  const buttons = (c.buttons || []).filter(visibleCta);
  const s = scope(id);

  const cols = Math.round(num(c.columns, 2));
  const css = [
    hoverRule(`${s} .services > li`, c.cardStyle),
    cols > 0 && cols !== 2
      ? aboveMobile(`${s} .services`, `grid-template-columns:repeat(${cols},minmax(0,1fr))`)
      : '',
    clean(c.imageHeight) ? aboveMobile(`${s} .shot`, `height:${safeVal(c.imageHeight!)}`) : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Frame id={id} box={c.box} className="sec" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} dark defaultAlign="center" />
        <ul className="services" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {cards.map((card, i) => {
            const accent = clean(card.accentColor);
            const style: CSSProperties = {
              ...surfaceCss(c.cardStyle),
              ...(accent ? ({ '--c': accent } as CSSProperties) : null),
            };
            const titleText = card.title?.text || '';
            return (
              <li key={i} id={clean(card.id)} style={Object.keys(style).length ? style : undefined}>
                <SurfaceMedia s={c.cardStyle} />
                <div className="shot">
                  <Media src={card.image} video={card.video} alt={card.alt || ''} />
                  {card.no ? (
                    <span className="no" style={elStyle(st?.no)}>
                      {card.no}
                    </span>
                  ) : null}
                </div>
                <div className="body">
                  <Icon
                    svg={card.icon}
                    image={card.iconImage}
                    bg={c.iconBg}
                    color={c.iconColor}
                    radius={c.iconRadius}
                  />
                  <Txt el={card.title} tag="h3" base={st?.title} />
                  <Txt el={card.body} tag="p" base={st?.body} />
                  {(card.tags?.length ?? 0) > 0 ? (
                    <ul className="tags">
                      {card.tags!
                        .filter((t) => !!t && !!t.trim())
                        .map((t, ti) => (
                          <li key={ti} style={elStyle(st?.tag)}>
                            {t}
                          </li>
                        ))}
                    </ul>
                  ) : null}
                  {card.askLabel ? (
                    <a className="ask" href={hrefOf(card.askHref, MAINTAIN_CONSULT_HREF)} style={elStyle(st?.ask)}>
                      {card.askLabel}
                      {titleText ? <span className="sr">{`: ${titleText}`}</span> : null}
                      {' →'}
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
        {buttons.length ? (
          <div className="btn-row">
            {buttons.map((b, i) => (
              <BtnLink
                key={i}
                cta={b}
                base={(b.variant || 'primary') === 'primary' ? st?.primaryBtn : st?.secondaryBtn}
                fallbackVariant={i === 0 ? 'primary' : 'line'}
              />
            ))}
          </div>
        ) : null}
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 3. maintain_assets — dark panel with divided grid                   */
/* ------------------------------------------------------------------ */

function AssetsSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainAssetsContent>('maintain_assets', content), [content]);
  const id = sectionKey || 'applications';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden);
  const s = scope(id);

  const cols = Math.max(1, Math.round(num(c.columns, 3)));
  const divider = clean(c.itemDividerColor) ? safeVal(c.itemDividerColor!) : '';
  const cssParts: string[] = [];
  if (divider) {
    cssParts.push(
      `${s} .asset-grid{border-top-color:${divider}}`,
      `${s} .asset-grid li{border-color:${divider}!important}`
    );
  }
  // The stylesheet draws the 3-column / 2-row divider layout; rebuild the dividers for any other shape.
  if (cols !== 3 || items.length !== 6) {
    const rows = Math.ceil(items.length / cols);
    const line = `1px solid ${divider || 'rgba(255,255,255,.14)'}`;
    cssParts.push(
      aboveTablet(`${s} .asset-grid`, `grid-template-columns:repeat(${cols},minmax(0,1fr))`),
      aboveTablet(
        `${s} .asset-grid li`,
        'padding:2rem 2rem 2rem 0!important;border-left:0!important;border-bottom:0!important'
      ),
      rows > 1
        ? aboveTablet(`${s} .asset-grid li:nth-child(-n+${(rows - 1) * cols})`, `border-bottom:${line}!important`)
        : '',
      cols > 1
        ? aboveTablet(
            `${s} .asset-grid li:not(:nth-child(${cols}n+1))`,
            `padding-left:2rem!important;border-left:${line}!important`
          )
        : ''
    );
  }

  return (
    <Frame id={id} box={c.box} className="sec" css={cssParts.filter(Boolean).join('\n')}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <div
          className="assets-panel"
          style={{ ...surfaceCss(c.panelStyle), ...(clean(c.panelRadius) ? { borderRadius: c.panelRadius!.trim() } : null) }}
        >
          <SurfaceMedia s={c.panelStyle} />
          <Head head={c.head} dark />
          <ul className="asset-grid">
            {items.map((it, i) => (
              <li key={i}>
                <Icon svg={it.icon} image={it.iconImage} bg={c.iconBg} color={c.iconColor} radius={c.iconRadius} />
                <div>
                  <Txt el={it.title} tag="h3" base={st?.title} />
                  <Txt el={it.body} tag="p" base={st?.body} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 4. maintain_field — photo gallery                                   */
/* ------------------------------------------------------------------ */

function FieldSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainFieldContent>('maintain_field', content), [content]);
  const id = sectionKey || 'field';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden);
  const s = scope(id);

  const cols = Math.round(num(c.columns, 3));
  const css = [
    cols > 0 && cols !== 3
      ? aboveMobile(`${s} .gallery`, `grid-template-columns:repeat(${cols},minmax(0,1fr))`)
      : '',
    clean(c.aspectRatio) ? aboveMobile(`${s} .gallery .ph`, `aspect-ratio:${safeVal(c.aspectRatio!)}`) : '',
  ]
    .filter(Boolean)
    .join('\n');

  const radius = clean(c.imageRadius);

  return (
    <Frame id={id} box={c.box} className="sec ice" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <div className="gallery" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {items.map((it, i) => (
            <Ph
              key={i}
              src={it.image}
              video={it.video}
              alt={it.alt || it.caption || ''}
              style={{ ...surfaceCss(c.imageStyle), ...(radius ? { borderRadius: radius } : null) }}
            >
              <SurfaceMedia s={c.imageStyle} />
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
/* 5. maintain_process — AMC steps + visit buttons + fault demo        */
/* ------------------------------------------------------------------ */

/** Accept either bare inner SVG markup (viewBox 0 0 120 72) or a full `<svg>` element. */
function artInner(art?: string): string {
  const raw = (art || '').trim();
  if (!raw) return '';
  const full = /^<svg[^>]*>([\s\S]*)<\/svg>\s*$/i.exec(raw);
  return sanitizeSvg(full ? full[1] : raw);
}

type ProcessStyles = MaintainStyles<
  'stepNum' | 'kicker' | 'title' | 'checkTitle' | 'checkBody' | 'visitButton' | 'visitSay' | 'tryButton' | 'flowStep' | 'note'
>;

/** Visit buttons — selecting one swaps the "say" line from the CMS config. */
function VisitsExtra({ cfg, st }: { cfg: MaintainVisitsConfig; st?: ProcessStyles }) {
  const sayId = useId();
  const items = (cfg.items || []).filter((it) => !it.hidden);
  const [sel, setSel] = useState(() => Math.max(0, Math.round(num(cfg.defaultIndex, 0))));
  if (cfg.hidden || !items.length) return null;
  const idx = Math.min(sel, items.length - 1);
  const active = items[idx];

  const btnStyle = (pressed: boolean): CSSProperties | undefined => {
    const base: CSSProperties = pressed
      ? {
          ...(clean(cfg.activeColor) ? { background: cfg.activeColor!.trim(), color: '#fff' } : null),
        }
      : {
          ...(clean(cfg.buttonBg) ? { background: cfg.buttonBg!.trim() } : null),
          ...(clean(cfg.buttonColor) ? { color: cfg.buttonColor!.trim() } : null),
        };
    const merged = { ...base, ...elStyle(st?.visitButton) };
    return Object.keys(merged).length ? merged : undefined;
  };

  return (
    <div className="extra">
      <div
        className="quarters"
        role="group"
        aria-label={cfg.ariaLabel || undefined}
        aria-describedby={sayId}
        style={items.length !== 4 ? { gridTemplateColumns: `repeat(${items.length}, 1fr)` } : undefined}
      >
        {items.map((it, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === idx}
            style={btnStyle(i === idx)}
            onClick={() => setSel(i)}
          >
            {it.label || `Visit ${i + 1}`}
          </button>
        ))}
      </div>
      <p id={sayId} className="say" aria-live="polite" style={elStyle(st?.visitSay)}>
        {active?.say}
      </p>
    </div>
  );
}

/** "See a fault example" — lights the flow steps one after another. */
function FaultExtra({ cfg, st }: { cfg: MaintainFaultConfig; st?: ProcessStyles }) {
  const steps = (cfg.steps || []).filter((s) => !!s && !!s.trim());
  const [lit, setLit] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      list.forEach((t) => window.clearTimeout(t));
      list.length = 0;
    };
  }, []);

  if (cfg.hidden) return null;

  const startDelay = Math.max(0, num(cfg.startDelayMs, MAINTAIN_FAULT_DEFAULTS.startDelayMs));
  const stepDelay = Math.max(0, num(cfg.stepDelayMs, MAINTAIN_FAULT_DEFAULTS.stepDelayMs));

  const run = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current.length = 0;
    setLit(0);
    steps.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setLit(i + 1), i * stepDelay + startDelay));
    });
  };

  const btnStyle = {
    ...(clean(cfg.buttonBg) ? { background: cfg.buttonBg!.trim() } : null),
    ...(clean(cfg.buttonColor) ? { color: cfg.buttonColor!.trim() } : null),
    ...elStyle(st?.tryButton),
  } as CSSProperties;

  return (
    <div className="extra">
      <button type="button" className="try" style={Object.keys(btnStyle).length ? btnStyle : undefined} onClick={run}>
        {cfg.tryLabel || '▶ See a fault example'}
      </button>
      {steps.length ? (
        <ol
          className="flow"
          aria-live="polite"
          aria-label={cfg.flowAriaLabel || undefined}
          style={steps.length !== 3 ? { gridTemplateColumns: `repeat(${steps.length}, 1fr)` } : undefined}
        >
          {steps.map((label, i) => (
            <li key={i} className={i < lit ? 'on' : undefined} style={elStyle(st?.flowStep)}>
              {label}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function ProcessStep({
  step,
  index,
  c,
}: {
  step: MaintainProcessStep;
  index: number;
  c: MaintainProcessContent;
}) {
  const st = c.styles;
  const accent = clean(step.accentColor);
  const style: CSSProperties = {
    ...surfaceCss(c.cardStyle),
    ...(accent ? ({ '--c': accent } as CSSProperties) : null),
  };
  const art = step.artHidden ? '' : artInner(step.art);
  const checks = (step.checks || []).filter((ck) => !ck.hidden && (ck.title || ck.body));
  const numText = step.num || String(index + 1);

  let extra: ReactNode = null;
  if (step.extra === 'visits' && c.visits && !c.visits.hidden) extra = <VisitsExtra cfg={c.visits} st={st} />;
  else if (step.extra === 'fault' && c.fault && !c.fault.hidden) extra = <FaultExtra cfg={c.fault} st={st} />;

  return (
    <li style={Object.keys(style).length ? style : undefined}>
      <SurfaceMedia s={c.cardStyle} />
      {numText || art ? (
        <div className="top">
          {numText ? (
            <span className="num" style={elStyle(st?.stepNum)}>
              {numText}
            </span>
          ) : (
            <span />
          )}
          {art ? (
            <svg className="art" viewBox="0 0 120 72" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
          ) : null}
        </div>
      ) : null}
      {step.kicker ? <small style={elStyle(st?.kicker)}>{step.kicker}</small> : null}
      <Txt el={step.title} tag="h3" base={st?.title} />
      {checks.length ? (
        <ul className="checks">
          {checks.map((ck, i) => (
            <li key={i}>
              {ck.title ? <b style={elStyle(st?.checkTitle)}>{ck.title}</b> : null}
              {ck.body ? <span style={elStyle(st?.checkBody)}>{ck.body}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {extra}
    </li>
  );
}

function ProcessSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainProcessContent>('maintain_process', content), [content]);
  const id = sectionKey || 'process';
  const st = c.styles;
  const steps = (c.steps || []).filter((s) => !s.hidden);
  const s = scope(id);

  const cols = Math.round(num(c.columns, 3));
  const css = [
    hoverRule(`${s} .steps3 > li`, c.cardStyle),
    cols > 0 && cols !== 3
      ? aboveTablet(`${s} .steps3`, `grid-template-columns:repeat(${cols},minmax(0,1fr))`)
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Frame id={id} box={c.box} className="sec plan-sec" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} defaultAlign="center" />
        <ol className="steps3" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {steps.map((step, i) => (
            <ProcessStep key={i} step={step} index={i} c={c} />
          ))}
        </ol>
        <Txt el={c.note} tag="p" cls="plan-note" base={st?.note} />
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 6. maintain_testimonial                                             */
/* ------------------------------------------------------------------ */

function TestimonialSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(
    () => withMaintainDefaults<MaintainTestimonialContent>('maintain_testimonial', content),
    [content]
  );
  const id = sectionKey || 'testimonial';
  const st = c.styles;
  const role = (c.role || '').replace(/^\s*[·•|\-–—]\s*/, '').trim();
  const markColor = clean(c.quoteMarkColor);
  // The decorative opening quote is `p::before { color: var(--orange) }` — override the token on the quote.
  const quoteCss = markColor ? ({ '--orange': markColor } as CSSProperties) : undefined;

  return (
    <Frame id={id} box={c.box} className="testimonial">
      <div className="wrap" style={wrapStyle(c.box)}>
        <blockquote aria-label={c.ariaLabel || undefined}>
          <Txt el={c.quote} tag="p" base={st?.quote} css={quoteCss} />
          {c.author || role ? (
            <cite>
              {c.author ? <span style={{ fontWeight: 700, color: 'inherit', ...elStyle(st?.author) }}>{c.author}</span> : null}
              {role ? (
                <>
                  {c.author ? ' ' : null}
                  <span style={elStyle(st?.role)}>{`· ${role}`}</span>
                </>
              ) : null}
            </cite>
          ) : null}
        </blockquote>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ */
/* 7. maintain_why                                                     */
/* ------------------------------------------------------------------ */

function WhySection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainWhyContent>('maintain_why', content), [content]);
  const id = sectionKey || 'why';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden);
  const s = scope(id);
  const cols = Math.round(num(c.columns, 2));
  const rule = clean(c.ruleColor);

  const css = [
    hoverRule(`${s} .why li`, c.cardStyle),
    cols > 0 && cols !== 2
      ? aboveTablet(`${s} .why`, `grid-template-columns:repeat(${cols},minmax(0,1fr))`)
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Frame id={id} box={c.box} className="sec ice" css={css}>
      <div className="wrap" style={wrapStyle(c.box)}>
        <Head head={c.head} />
        <ul className="why" style={clean(c.gap) ? { gap: c.gap!.trim() } : undefined}>
          {items.map((it, i) => (
            <li
              key={i}
              style={{ ...(rule ? { borderTopColor: rule } : null), ...surfaceCss(c.cardStyle) }}
            >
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
/* 8. maintain_faq (+ FAQPage / Service JSON-LD)                       */
/* ------------------------------------------------------------------ */

function FaqSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainFaqContent>('maintain_faq', content), [content]);
  const id = sectionKey || 'faq';
  const st = c.styles;
  const items = (c.items || []).filter((it) => !it.hidden && it.question);

  const graph: Record<string, unknown>[] = [];
  if (c.emitJsonLd !== false && items.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((it) => ({
        '@type': 'Question',
        name: it.question,
        acceptedAnswer: { '@type': 'Answer', text: it.answer || '' },
      })),
    });
  }
  const svc = c.serviceSchema;
  if (svc?.enabled && clean(svc.name)) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: svc.name,
      ...(clean(svc.serviceType) ? { serviceType: svc.serviceType } : null),
      ...(clean(svc.description) ? { description: svc.description } : null),
      ...(clean(svc.areaServed) ? { areaServed: svc.areaServed } : null),
      provider: {
        '@type': 'Organization',
        name: 'Zigma Technologies',
        url: 'https://zigma-technologies.com',
        telephone: '+91 95901 37666',
        email: 'info@zigma-technologies.com',
      },
    });
  }
  const jsonLd = graph.length ? JSON.stringify(graph.length === 1 ? graph[0] : graph).replace(/</g, '\\u003c') : '';

  return (
    <Frame
      id={id}
      box={c.box}
      className="sec"
      css={hoverRule(`${scope(id)} .faq details`, c.itemStyle)}
      after={jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /> : null}
    >
      <div className="wrap faq-grid" style={wrapStyle(c.box)}>
        <Head head={c.head} style={c.stickyHead === false ? { position: 'static' } : undefined} />
        <div className="faq">
          {items.map((it, i) => (
            // <details> needs <summary> as its first child, so no SurfaceMedia layer here.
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
/* 9. maintain_cta (+ pairs, optional sticky mobile bar)               */
/* ------------------------------------------------------------------ */

function MaintainSticky({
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
    <div className="mnt-sticky">
      {callHref ? (
        <a href={callHref} className="btn btn-primary">
          {callLabel}
        </a>
      ) : null}
      {quoteHref ? (
        <a href={quoteHref} className="btn btn-ghost">
          {quoteLabel}
        </a>
      ) : null}
    </div>,
    document.body
  );
}

function CtaSection({ content, sectionKey }: SectionProps) {
  const c = useMemo(() => withMaintainDefaults<MaintainCtaContent>('maintain_cta', content), [content]);
  const id = sectionKey || 'contact';
  const st = c.styles;
  const buttons = (c.buttons || []).filter((b) => b && b.label && !b.style?.hidden);
  const pairs = (c.pairs || []).filter((p) => !p.hidden && p.label);
  const showPairs = !c.pairsHidden && pairs.length > 0;
  const bg = mediaSrc(c.bgImage);

  const call = buttons.find((b) => isTel(b.href));
  const quote = buttons.find((b) => !isTel(b.href));
  const callHref = clean(c.stickyCallHref) ? hrefOf(c.stickyCallHref) : call ? hrefOf(call.href) : undefined;
  const quoteHref = clean(c.stickyQuoteHref)
    ? hrefOf(c.stickyQuoteHref)
    : quote
      ? hrefOf(quote.href, MAINTAIN_CONSULT_HREF)
      : undefined;
  const stickyOn = c.stickyCta !== false && !!(callHref || quoteHref);

  const btnClass = (v?: string) =>
    v === 'ghost' ? 'btn btn-ghost' : v === 'ghost-dark' ? 'btn btn-line' : 'btn btn-primary arrow';

  return (
    <Frame
      id={id}
      box={c.box}
      className="cta"
      reserveSticky={stickyOn}
      css={[
        hoverRule(`${scope(id)} .pairs`, c.pairsStyle),
        bg ? `${scope(id)}{position:relative;overflow:clip}` : '',
      ]
        .filter(Boolean)
        .join('\n')}
    >
      {bg ? (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          <Media src={c.bgImage} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <span
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(760px 460px at 92% 110%, rgba(255,107,26,.34), transparent 70%), radial-gradient(680px 440px at 0 0, rgba(18,183,106,.26), transparent 70%), linear-gradient(rgba(10,22,40,.8), rgba(10,22,40,.9))',
            }}
          />
        </div>
      ) : null}
      <div className="wrap" style={{ ...(bg ? { position: 'relative', zIndex: 1 } : null), ...wrapStyle(c.box) }}>
        <div>
          <Eyebrow el={c.eyebrow} dark />
          <Txt el={c.title} tag="h2" html allowTag base={st?.title} />
          <Txt el={c.body} tag="p" base={st?.body} />
          {buttons.length ? (
            <div className="btn-row">
              {buttons.map((b, i) => (
                <a key={i} href={hrefOf(b.href, MAINTAIN_CONSULT_HREF)} className={btnClass(b.variant)} style={elStyle(b.style)}>
                  {b.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        {showPairs ? (
          <div className="pairs" style={surfaceCss(c.pairsStyle)}>
            <SurfaceMedia s={c.pairsStyle} />
            {c.pairsHeading ? <h3 style={elStyle(st?.pairsHeading)}>{c.pairsHeading}</h3> : null}
            {pairs.map((p, i) => (
              <a key={i} href={hrefOf(p.href, '#')} style={elStyle(st?.pairLink)}>
                {p.label}
                {p.tag ? <span style={elStyle(st?.pairTag)}>{p.tag}</span> : null}
              </a>
            ))}
          </div>
        ) : null}
      </div>
      {stickyOn ? (
        <MaintainSticky
          callHref={callHref}
          quoteHref={quoteHref}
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

export function renderMaintainSection(
  type: MaintainSectionType,
  props: { key: number | string; content: Record<string, unknown>; sectionKey?: string | null }
): ReactNode {
  const { key, content, sectionKey } = props;
  switch (type) {
    case 'maintain_hero':
      return <HeroSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_stats':
      return <StatsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_services':
      return <ServicesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_assets':
      return <AssetsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_field':
      return <FieldSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_process':
      return <ProcessSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_testimonial':
      return <TestimonialSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_why':
      return <WhySection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_faq':
      return <FaqSection key={key} content={content} sectionKey={sectionKey} />;
    case 'maintain_cta':
      return <CtaSection key={key} content={content} sectionKey={sectionKey} />;
    default:
      return null;
  }
}
