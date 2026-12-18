'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AzVideo } from '@/components/sections/AboutSections';
import { LgBackground } from '@/components/sections/LegacySections';
import {
  elementCss,
  mediaSrc,
  orbCss,
  sectionBoxCss,
  svgMarkup,
  type ElementStyle,
  type TextEl,
} from '@/lib/about-sections';
import { appHref } from '@/lib/base-path';
import { heroHeightClass } from '@/lib/hero-height';
import {
  POWER_GUIDE_SVGS,
  POWER_HERO_PANEL_SVG,
  POWER_HERO_SLIDE_SVGS,
} from '@/lib/power-illustrations';
import {
  withPowerDefaults,
  type PowerAmcTableContent,
  type PowerBox,
  type PowerCta,
  type PowerCtaContent,
  type PowerE2eContent,
  type PowerExpertiseContent,
  type PowerEyebrow,
  type PowerGuideContent,
  type PowerHead,
  type PowerHeroContent,
  type PowerIndustriesContent,
  type PowerLanesContent,
  type PowerOrb,
  type PowerSectionType,
  type PowerSizingModalConfig,
  type PowerSolutionsContent,
  type PowerStatsContent,
  type PowerSurfaceStyle,
} from '@/lib/power-sections';

const OPEN_SIZER_EVENT = 'zigma:open-ups-sizer';
const STD_KVA_RATINGS = [
  1, 2, 3, 5, 6, 8, 10, 15, 20, 30, 40, 60, 80, 100, 120, 160, 200, 250, 300, 400, 500, 600, 800,
  1000, 1200,
];

const DIAL_NODE_COORDS = [
  { cx: 80.0, cy: 330.0, ix: 68.0, iy: 318.0, lx: 80.0, ly: 386.0, anchor: 'middle' as const },
  { cx: 131.6, cy: 171.3, ix: 119.6, iy: 159.3, lx: 87.6, ly: 176.3, anchor: 'end' as const },
  { cx: 266.6, cy: 73.2, ix: 254.6, iy: 61.2, lx: 266.6, ly: 27.2, anchor: 'middle' as const },
  { cx: 433.4, cy: 73.2, ix: 421.4, iy: 61.2, lx: 433.4, ly: 27.2, anchor: 'middle' as const },
  { cx: 568.4, cy: 171.3, ix: 556.4, iy: 159.3, lx: 612.4, ly: 176.3, anchor: 'start' as const },
  { cx: 620.0, cy: 330.0, ix: 608.0, iy: 318.0, lx: 620.0, ly: 386.0, anchor: 'middle' as const },
];

const DIAL_MINOR_TICKS =
  'M117.3 305.5L107.3 304.5M121.1 281.3L111.3 279.3M127.5 257.7L117.9 254.6M136.2 234.8L127.1 230.8M160.7 192.5L152.6 186.6M176.1 173.4L168.7 166.7M193.4 156.1L186.7 148.7M212.5 140.7L206.6 132.6M254.8 116.2L250.8 107.1M277.7 107.5L274.6 97.9M301.3 101.1L299.3 91.3M325.5 97.3L324.5 87.3M374.5 97.3L375.5 87.3M398.7 101.1L400.7 91.3M422.3 107.5L425.4 97.9M445.2 116.2L449.2 107.1M487.5 140.7L493.4 132.6M506.6 156.1L513.3 148.7M523.9 173.4L531.3 166.7M539.3 192.5L547.4 186.6M563.8 234.8L572.9 230.8M572.5 257.7L582.1 254.6M578.9 281.3L588.7 279.3M582.7 305.5L592.7 304.5';

const DIAL_MAJOR_TICKS =
  'M116.0 330.0L100.0 330.0M147.4 213.0L133.5 205.0M233.0 127.4L225.0 113.5M350.0 96.0L350.0 80.0M467.0 127.4L475.0 113.5M552.6 213.0L566.5 205.0M584.0 330.0L600.0 330.0';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function hrefOf(value: unknown, fallback = '#'): string {
  const s = String(value ?? '').trim();
  if (!s) return fallback;
  if (s.startsWith('#') || s.startsWith('tel:') || s.startsWith('mailto:') || /^https?:\/\//i.test(s)) {
    return s;
  }
  return appHref(s);
}

const PATTERN_CLASS: Record<string, string> = {
  grid: ' az-pattern-grid',
  'grid-fade': ' az-pattern-grid-fade',
  'grid-fade-top': ' az-pattern-grid-fade-top',
};

function hasBackdrop(box?: PowerBox): boolean {
  if (!box) return false;
  if (mediaSrc(box.bgVideo)) return true;
  if (box.bgMedia && !box.bgMedia.hidden && ((box.bgMedia.items?.length ?? 0) > 0 || (box.bgMedia.mobileItems?.length ?? 0) > 0)) {
    return true;
  }
  if (box.pattern && box.pattern !== 'none') return true;
  if ((box.orbs?.length ?? 0) > 0) return true;
  return false;
}

function boxStyle(box?: PowerBox): CSSProperties {
  if (!box) return {};
  const css = { ...sectionBoxCss(box) } as Record<string, unknown>;
  for (const k of Object.keys(css)) if (k.startsWith('--az-')) delete css[k];
  if (box.bg?.trim()) css.background = box.bg.trim();
  if (box.paddingTop?.trim()) css.paddingTop = box.paddingTop.trim();
  if (box.paddingBottom?.trim()) css.paddingBottom = box.paddingBottom.trim();
  if (box.paddingTopMobile?.trim()) css['--pwr-pt-m'] = box.paddingTopMobile.trim();
  if (box.paddingBottomMobile?.trim()) css['--pwr-pb-m'] = box.paddingBottomMobile.trim();
  if (box.bgPositionMobile?.trim()) css['--pwr-bg-pos-m'] = box.bgPositionMobile.trim();
  if (box.accentPrimary?.trim()) css['--orange'] = box.accentPrimary.trim();
  if (box.accentSecondary?.trim()) css['--green'] = box.accentSecondary.trim();
  if (box.accentHighlight?.trim()) css['--cyan'] = box.accentHighlight.trim();
  if (box.fontDisplay?.trim()) css['--font-display'] = box.fontDisplay.trim();
  if (box.fontBody?.trim()) css['--font-body'] = box.fontBody.trim();
  if (box.fontMono?.trim()) css['--font-mono'] = box.fontMono.trim();
  if (box.glassBlur?.trim()) css['--pwr-glass-blur'] = box.glassBlur.trim();
  return css as CSSProperties;
}

function boxDataAttrs(box?: PowerBox): Record<string, string | undefined> {
  if (!box) return {};
  return {
    ...(box.paddingTopMobile?.trim() ? { 'data-pwr-mob-pt': '1' } : null),
    ...(box.paddingBottomMobile?.trim() ? { 'data-pwr-mob-pb': '1' } : null),
    ...(box.bgPositionMobile?.trim() ? { 'data-pwr-mob-pos': '1' } : null),
  };
}

function containerStyle(box?: PowerBox): CSSProperties | undefined {
  return box?.containerMaxWidth?.trim() ? { maxWidth: box.containerMaxWidth.trim() } : undefined;
}

function PowerBackdrop({ box }: { box?: PowerBox }) {
  if (!box) return null;
  const video = mediaSrc(box.bgVideo);
  const pattern = box.pattern && box.pattern !== 'none' ? box.pattern : null;
  const orbs = box.orbs || [];
  return (
    <>
      {video ? (
        <div aria-hidden="true" className="az-bg-video">
          <AzVideo src={video} poster={mediaSrc(box.bgImage)} />
          {box.bgGradient?.trim() ? (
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

function surfaceCss(s?: PowerSurfaceStyle, extraBg?: { bgImage?: string; bgGradient?: string; textColor?: string }): CSSProperties {
  if (!s && !extraBg) return {};
  const css: Record<string, unknown> = {};
  const bgImg = mediaSrc(extraBg?.bgImage || s?.bgImage);
  const bgGrad = extraBg?.bgGradient?.trim() || s?.bgGradient?.trim();
  const layers: string[] = [];
  if (bgGrad) layers.push(bgGrad);
  if (bgImg) layers.push(`url("${bgImg.replace(/"/g, '%22')}") center/cover no-repeat`);
  if (layers.length) {
    css.background = layers.join(', ');
  } else if (s?.background?.trim()) {
    css.background = s.background.trim();
  }
  if (s?.hoverBackground?.trim()) css['--pwr-hover-bg'] = s.hoverBackground.trim();
  if (s?.border?.trim()) css.border = s.border.trim();
  if (s?.radius?.trim()) css.borderRadius = s.radius.trim();
  if (s?.padding?.trim()) css.padding = s.padding.trim();
  if (s?.shadow?.trim()) css.boxShadow = s.shadow.trim();
  if (s?.backdropBlur?.trim()) {
    css.backdropFilter = `blur(${s.backdropBlur.trim()})`;
    css.WebkitBackdropFilter = `blur(${s.backdropBlur.trim()})`;
  }
  const tc = extraBg?.textColor?.trim() || s?.textColor?.trim();
  if (tc) css.color = tc;
  return css as CSSProperties;
}

function surfaceClass(s?: PowerSurfaceStyle): string {
  if (!s) return '';
  const parts: string[] = [];
  if (s.bgVideo?.trim() || s.overlay?.trim()) parts.push('pwr-surface-bg');
  if (s.hoverLift) parts.push('pwr-hover-lift');
  if (s.hoverBackground?.trim()) parts.push('pwr-hover-bg');
  return parts.length ? ` ${parts.join(' ')}` : '';
}

function SurfaceMedia({ s }: { s?: PowerSurfaceStyle }) {
  if (!s) return null;
  const vid = mediaSrc(s.bgVideo);
  if (!vid && !s.overlay?.trim()) return null;
  return (
    <>
      {vid ? (
        <video
          className="pwr-surface-video"
          src={vid}
          poster={mediaSrc(s.bgImage) || undefined}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      ) : null}
      {s.overlay?.trim() ? (
        <span className="pwr-surface-overlay" aria-hidden="true" style={{ background: s.overlay }} />
      ) : null}
    </>
  );
}

function elStyle(s?: ElementStyle): CSSProperties | undefined {
  if (!s) return undefined;
  const css = elementCss(s);
  return css && Object.keys(css).length ? css : undefined;
}

function eyebrowClass(tone?: PowerEyebrow['tone']): string {
  if (tone === 'green') return 'eyebrow eyebrow-green';
  if (tone === 'blue') return 'eyebrow eyebrow-blue';
  if (tone === 'cyan') return 'eyebrow eyebrow-cyan';
  return 'eyebrow eyebrow-orange';
}

function Eyebrow({ el }: { el?: PowerEyebrow }) {
  if (!el || el.style?.hidden || !el.text) return null;
  return (
    <div className={eyebrowClass(el.tone)} style={elementCss(el.style)}>
      {el.text}
    </div>
  );
}

function Heading({ el, as = 'h2' }: { el?: TextEl; as?: 'h2' | 'h3' }) {
  if (!el || el.style?.hidden || !el.text) return null;
  const Tag = (el.tag || as) as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'p' | 'div';
  return <Tag style={elementCss(el.style)}>{el.text}</Tag>;
}

function PowerSectionHead({ head }: { head?: PowerHead }) {
  if (!head) return null;
  const center = head.align !== 'left';
  return (
    <div className={`section-head${center ? ' center' : ''}`}>
      <Eyebrow el={head.eyebrow} />
      <Heading el={head.title} as="h2" />
      {head.strap && !head.strap.style?.hidden && head.strap.text ? (
        <p className="strap" style={elementCss(head.strap.style)}>
          {head.strap.text}
        </p>
      ) : null}
      {head.body && !head.body.style?.hidden && head.body.text ? (
        <p style={elementCss(head.body.style)}>{head.body.text}</p>
      ) : null}
    </div>
  );
}

function PowerSectionCta({ cta }: { cta?: PowerCta }) {
  if (!cta || cta.hidden || !cta.label) return null;
  const cls = cta.variant === 'ghost' ? 'btn btn-ghost' : 'btn btn-primary';
  return (
    <div className="sec-cta">
      <a href={hrefOf(cta.href, '#contact')} className={cls} style={elStyle(cta.style)}>
        {cta.label}
      </a>
    </div>
  );
}

function GlowOrb({ orb }: { orb?: PowerOrb }) {
  if (!orb || orb.hidden) return null;
  return (
    <div
      className="bg-orb orb-orange"
      aria-hidden="true"
      style={{
        ...(orb.color ? { background: orb.color } : null),
        width: orb.size || '300px',
        height: orb.size || '300px',
        ...(orb.top ? { top: orb.top } : null),
        ...(orb.right ? { right: orb.right } : null),
        ...(orb.bottom ? { bottom: orb.bottom } : null),
        ...(orb.left ? { left: orb.left } : null),
        ...(orb.opacity !== undefined ? { opacity: orb.opacity } : null),
      }}
    />
  );
}

function PwrIcon({ svg, className }: { svg?: string; className?: string }) {
  const html = svgMarkup(svg || '');
  if (!html) return null;
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

function resolveBgImgVar(raw?: string): string {
  const s = String(raw || '').trim();
  if (!s) return 'linear-gradient(135deg,#102A5C,#0A1630 60%,#1A3470)';
  if (s.includes('gradient(') || s.startsWith('url(')) return s;
  return `url("${s.replace(/"/g, '\\"')}")`;
}

/* ------------------------------------------------------------------ */
/* 1. power_hero                                                       */
/* ------------------------------------------------------------------ */

function PowerHeroSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerHeroContent>('power_hero', content);
  const slides = (c.slides || []).filter((s) => !s.hidden);
  const stats = (c.stats || []).filter((s) => !s.hidden);
  const autoplayMs = Math.max(2500, Number(c.autoplayMs) || 6500);

  const [cur, setCur] = useState(0);
  const [dotKey, setDotKey] = useState(0);
  const [counts, setCounts] = useState<number[]>(() => stats.map((s) => s.value));
  const statsRef = useRef<HTMLDivElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (slides.length < 2) return;
    const t = window.setInterval(() => {
      setCur((prev) => (prev + 1) % slides.length);
      setDotKey((k) => k + 1);
    }, autoplayMs);
    return () => window.clearInterval(t);
  }, [slides.length, autoplayMs, dotKey]);

  useEffect(() => {
    const el = statsRef.current;
    if (!el || !stats.length || animatedRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || animatedRef.current) return;
        animatedRef.current = true;
        const duration = 1400;
        const start = performance.now();
        function tick(now: number) {
          const p = Math.min((now - start) / duration, 1);
          setCounts(stats.map((s) => (p < 1 ? Math.floor(p * s.value) : s.value)));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stats]);

  const goTo = (i: number) => {
    setCur(i);
    setDotKey((k) => k + 1);
  };

  const openSizer = () => {
    window.dispatchEvent(new CustomEvent(OPEN_SIZER_EVENT));
  };

  const panel = c.panel;
  const panelSvg = panel?.customSvg?.trim() || POWER_HERO_PANEL_SVG;
  const st = c.styles;
  const panelVid = mediaSrc(panel?.customVideo);

  return (
    <div className="pwr-page">
      <section
        className={`uh${hasBackdrop(c.box) ? ' pwr-has-bg' : ''} ${heroHeightClass(c.heroHeight, 'full-1')}`}
        id={sectionKey || 'top'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <div className="uh-bg" />
        <PowerBackdrop box={c.box} />
        <div className="uh-slides">
          {slides.map((slide, i) => {
            const slideVid = mediaSrc(slide.video);
            const slideBgVid = mediaSrc(slide.bgVideo);
            const slideBgImg = mediaSrc(slide.bgImage);
            const artSvg =
              slide.customSvg?.trim() ||
              (!slide.image && !slideVid && slide.artKey ? POWER_HERO_SLIDE_SVGS[slide.artKey] : '') ||
              (!slide.image && !slideVid ? POWER_HERO_SLIDE_SVGS.ups_room : '');
            return (
              <div key={i} className={`uh-slide${i === cur ? ' on' : ''}`}>
                {slideBgVid || slideBgImg || slide.bgOverlay ? (
                  <div className="pwr-slide-bg" aria-hidden="true">
                    {slideBgVid ? (
                      <video src={slideBgVid} poster={slideBgImg || undefined} autoPlay muted loop playsInline />
                    ) : slideBgImg ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={slideBgImg} alt="" />
                    ) : null}
                    {slide.bgOverlay ? (
                      <span className="pwr-slide-bg-overlay" style={{ background: slide.bgOverlay }} />
                    ) : null}
                  </div>
                ) : null}
                {slideVid ? (
                  <video
                    src={slideVid}
                    poster={mediaSrc(slide.image) || undefined}
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: slide.artFit || 'cover',
                    }}
                  />
                ) : slide.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaSrc(slide.image)}
                    alt=""
                    style={slide.artFit ? { objectFit: slide.artFit } : undefined}
                  />
                ) : (
                  <div
                    style={{ width: '100%', height: '100%' }}
                    dangerouslySetInnerHTML={{ __html: artSvg }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="uh-shade" />

        <div className="container uh-main" style={containerStyle(c.box)}>
          <div className="uh-copy-stack">
            {slides.map((slide, i) => (
              <div key={i} className={`uh-copy${i === cur ? ' on' : ''}`}>
                {slide.pill ? (
                  <div className="uh-pill" style={elStyle(st?.pill)}>
                    <i />
                    {slide.pill}
                  </div>
                ) : null}
                {i === 0 ? (
                  <h1 style={elStyle(st?.title)}>
                    {slide.titleBefore}
                    {slide.titleAccent ? <em style={elStyle(st?.titleAccent)}>{slide.titleAccent}</em> : null}
                    {slide.titleAfter}
                  </h1>
                ) : (
                  <h1 aria-hidden={i !== cur} style={elStyle(st?.title)}>
                    {slide.titleBefore}
                    {slide.titleAccent ? <em style={elStyle(st?.titleAccent)}>{slide.titleAccent}</em> : null}
                    {slide.titleAfter}
                  </h1>
                )}
                {slide.chips?.length ? (
                  <div className="uh-chips">
                    {slide.chips.map((chip, ci) => (
                      <span key={ci} style={elStyle(st?.chip)}>
                        {chip}
                      </span>
                    ))}
                  </div>
                ) : null}
                {slide.description ? <p style={elStyle(st?.description)}>{slide.description}</p> : null}
                <div className="uh-btns">
                  {slide.primaryLabel ? (
                    <a
                      href={hrefOf(slide.primaryHref, '#contact')}
                      className="btn btn-primary"
                      style={elStyle(st?.primaryBtn)}
                    >
                      {slide.primaryLabel}
                    </a>
                  ) : null}
                  {slide.sizingLabel ? (
                    slide.sizingAction === 'link' ? (
                      <a
                        href={hrefOf(slide.sizingHref, '#sizing')}
                        className="btn uh-ghost"
                        style={elStyle(st?.sizingBtn)}
                      >
                        {slide.sizingLabel}
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="btn uh-ghost"
                        data-open-size=""
                        style={elStyle(st?.sizingBtn)}
                        onClick={openSizer}
                      >
                        {slide.sizingLabel}
                      </button>
                    )
                  ) : null}
                  {slide.textLinkLabel ? (
                    <a
                      href={hrefOf(slide.textLinkHref, '#ups')}
                      className="uh-textlink"
                      style={elStyle(st?.textLink)}
                    >
                      {slide.textLinkLabel}
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {panel && !panel.hidden ? (
            <div
              className={`uh-panel${surfaceClass(c.panelStyle)}`}
              aria-label={panel.ariaLabel || 'UPS live illustration'}
              style={{
                ...surfaceCss(c.panelStyle),
                ...(panel.accentColor ? { ['--orange' as string]: panel.accentColor } : null),
              }}
            >
              <SurfaceMedia s={c.panelStyle} />
              <div className="uhp-top">
                <span className="uhp-badge" style={elStyle(st?.panelTitle)}>
                  <i />
                  {panel.badgeText || 'UPS-01 · ONLINE'}
                </span>
                <span className="uhp-live" style={elStyle(st?.panelLive)}>
                  {panel.liveText || 'LIVE VIEW · ILLUSTRATIVE'}
                </span>
              </div>
              {panelVid ? (
                <video
                  src={panelVid}
                  poster={mediaSrc(panel.customImage) || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="uhp-svg"
                />
              ) : panel.customImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={mediaSrc(panel.customImage)} alt={panel.ariaLabel || ''} className="uhp-svg" />
              ) : (
                <div dangerouslySetInnerHTML={{ __html: panelSvg }} />
              )}
              <div className="uhp-status">
                <span className="st-ok">{panel.statusOkText}</span>
                <span className="st-fail">{panel.statusFailText}</span>
              </div>
              {panel.readings?.length ? (
                <div className="uhp-read">
                  {panel.readings.map((r, ri) => (
                    <div key={ri}>
                      <small style={elStyle(st?.readingLabel)}>{r.label}</small>
                      <b className="r-val" style={elStyle(st?.readingValue)}>
                        {r.isStatic ? (
                          <span className="r-static">{r.okValue}</span>
                        ) : (
                          <>
                            <span className="r-ok">{r.okValue}</span>
                            <span className="r-fail">{r.failValue}</span>
                          </>
                        )}
                      </b>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="container uh-foot" style={containerStyle(c.box)}>
          {c.showDots !== false && slides.length > 1 ? (
            <div className="uh-dots">
              {slides.map((_, i) => (
                <button
                  key={i === cur ? `${i}-${dotKey}` : i}
                  type="button"
                  className={`uh-dot${i === cur ? ' on' : ''}`}
                  style={{ ['--dot-dur' as string]: `${autoplayMs}ms` }}
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          ) : null}

          {c.showStats === true && stats.length ? (
            <div className="uh-stats uh-stats--embedded" ref={statsRef}>
              {stats.map((s, i) => (
                <div className="uh-stat" key={i}>
                  <b data-count={s.value} style={elStyle(st?.statValue)}>
                    {counts[i] ?? s.value}
                  </b>
                  {s.suffix ? <i style={elStyle(st?.statValue)}>{s.suffix}</i> : null}
                  <span style={elStyle(st?.statLabel)}>{s.label}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. power_stats — standalone count-up bar                            */
/* ------------------------------------------------------------------ */

function PowerStatsSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = useMemo(() => withPowerDefaults<PowerStatsContent>('power_stats', content), [content]);
  const items = useMemo(() => (c.items || []).filter((s) => s && !s.hidden), [c.items]);
  const cols = Math.max(1, Math.min(6, Math.round(Number(c.columns) || items.length || 4)));
  const duration = Math.max(200, Number(c.durationMs) || 1400);
  const animate = c.animateCount !== false;
  const [counts, setCounts] = useState<number[]>(() => items.map((s) => (animate ? 0 : Number(s.value) || 0)));
  const statsRef = useRef<HTMLDivElement>(null);
  const animatedRef = useRef(false);
  const st = c.styles;

  useEffect(() => {
    animatedRef.current = false;
    setCounts(items.map((s) => (animate ? 0 : Number(s.value) || 0)));
    const el = statsRef.current;
    if (!el || !items.length) return;
    if (!animate) {
      setCounts(items.map((s) => Number(s.value) || 0));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || animatedRef.current) return;
        animatedRef.current = true;
        const start = performance.now();
        function tick(now: number) {
          const p = Math.min((now - start) / duration, 1);
          setCounts(items.map((s) => (p < 1 ? Math.floor(p * (Number(s.value) || 0)) : Number(s.value) || 0)));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [items, animate, duration]);

  return (
    <div className="pwr-page">
      <section
        className={`pwr-stats${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'stats'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <div
            className="uh-stats"
            ref={statsRef}
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              ...(c.gap?.trim() ? { gap: c.gap.trim() } : null),
            }}
          >
            {items.map((s, i) => (
              <div className="uh-stat" key={i}>
                <b data-count={s.value} style={elStyle(st?.value)}>
                  {s.prefix || ''}
                  {counts[i] ?? s.value ?? 0}
                </b>
                {s.suffix ? <i style={elStyle(st?.suffix || st?.value)}>{s.suffix}</i> : null}
                {s.label ? <span style={elStyle(st?.label)}>{s.label}</span> : null}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. power_lanes                                                      */
/* ------------------------------------------------------------------ */

function PowerLanesSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerLanesContent>('power_lanes', content);
  const lanes = (c.lanes || []).filter((l) => !l.hidden);
  const st = c.styles;
  const gridStyle: CSSProperties = {
    ...(c.columns && c.columns > 0 ? { gridTemplateColumns: `repeat(${c.columns}, minmax(0, 1fr))` } : null),
    ...(c.gap?.trim() ? { gap: c.gap.trim() } : null),
  };
  const iconBoxStyle: CSSProperties | undefined =
    st?.iconBg || st?.iconColor || st?.iconRadius
      ? {
          ...(st.iconBg ? { background: st.iconBg } : null),
          ...(st.iconColor ? { color: st.iconColor } : null),
          ...(st.iconRadius ? { borderRadius: st.iconRadius } : null),
        }
      : undefined;

  return (
    <div className="pwr-page">
      <section
        className={`section lanes-section${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'services'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <PowerSectionHead head={c.head} />
          <div className="lanes" style={Object.keys(gridStyle).length ? gridStyle : undefined}>
            {lanes.map((lane, i) => {
              const lc = lane.accentColor || 'var(--orange)';
              const iconImg = mediaSrc(lane.iconImage);
              return (
                <article
                  key={i}
                  className={`lane reveal${surfaceClass(c.cardStyle)}`}
                  style={{
                    ['--lc' as string]: lc,
                    ['--accent' as string]: lc,
                    ...surfaceCss(c.cardStyle, {
                      bgImage: lane.bgImage,
                      bgGradient: lane.bgGradient,
                      textColor: lane.textColor,
                    }),
                  }}
                >
                  <SurfaceMedia s={c.cardStyle} />
                  <div className="lane-top">
                    <span className="lane-num" style={elStyle(st?.num)}>
                      {lane.num || String(i + 1).padStart(2, '0')}
                    </span>
                    {iconImg ? (
                      <span className="lane-ico" style={iconBoxStyle}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={iconImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </span>
                    ) : (
                      <span style={iconBoxStyle ? { display: 'contents' } : undefined}>
                        <PwrIcon svg={lane.icon} className="lane-ico" />
                      </span>
                    )}
                  </div>
                  <h3 style={elStyle(st?.title)}>{lane.title}</h3>
                  {lane.subtitle ? (
                    <p className="sub" style={elStyle(st?.subtitle)}>
                      {lane.subtitle}
                    </p>
                  ) : null}
                  {lane.bullets?.length ? (
                    <ul className="tick-list">
                      {lane.bullets.map((b, bi) => (
                        <li key={bi} style={elStyle(st?.bullet)}>
                          {b}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {lane.linkLabel ? (
                    <a href={hrefOf(lane.linkHref, '#contact')} className="lane-link" style={elStyle(st?.link)}>
                      {lane.linkLabel} <span>→</span>
                    </a>
                  ) : null}
                </article>
              );
            })}
          </div>
          {!c.noteHidden && (c.noteStrong || c.noteBody) ? (
            <p
              className={`lanes-note reveal${surfaceClass(c.noteStyle)}`}
              style={{ ...surfaceCss(c.noteStyle), ...elStyle(st?.note) }}
            >
              {c.noteStrong ? <strong>{c.noteStrong}</strong> : null}
              {c.noteBody}
            </p>
          ) : null}
          <PowerSectionCta cta={c.cta} />
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. power_e2e (chevrons | dial | stepper)                            */
/* ------------------------------------------------------------------ */

function PowerE2eDial({
  steps,
  autoplayMs,
  ariaLabel,
  cardStyle,
  styles,
}: {
  steps: NonNullable<PowerE2eContent['steps']>;
  autoplayMs: number;
  ariaLabel: string;
  cardStyle?: PowerSurfaceStyle;
  styles?: PowerE2eContent['styles'];
}) {
  const [cur, setCur] = useState(0);
  const [swapKey, setSwapKey] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const count = Math.min(steps.length, 6);
  const activeStep = steps[cur] || steps[0];
  const LEN = Math.PI * 270;
  const dashOffset = count > 1 ? LEN * (1 - cur / (count - 1)) : 0;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => setVisible(e.isIntersecting));
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused || count < 2) return;
    const t = window.setInterval(() => {
      setCur((p) => (p + 1) % count);
      setSwapKey((k) => k + 1);
    }, autoplayMs);
    return () => window.clearInterval(t);
  }, [visible, paused, count, autoplayMs]);

  const select = (i: number) => {
    setCur(i);
    setSwapKey((k) => k + 1);
  };

  const onNodeKeyDown = (i: number, e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(i);
    }
  };

  return (
    <div className={`dial anim-on-view${visible ? ' in-view' : ''}`} id="dial" ref={rootRef}>
      <svg viewBox="0 0 700 410" className="dial-svg" role="img" aria-label={ariaLabel}>
        <defs>
          <path id="dArc" d="M80 330 A270 270 0 0 1 620 330" />
          <linearGradient id="dgr" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3B82F6" />
            <stop offset="1" stopColor="#00B5D8" />
          </linearGradient>
        </defs>
        <path className="d-track" d="M80 330 A270 270 0 0 1 620 330" />
        <path
          className="d-prog"
          id="dProg"
          d="M80 330 A270 270 0 0 1 620 330"
          strokeDasharray="848.2"
          strokeDashoffset={dashOffset}
        />
        <path className="d-inner" d="M140 330 A210 210 0 0 1 560 330" />
        <circle r="4" fill="#7FD6FF" opacity="0.95">
          <animateMotion dur="7s" begin="0s" repeatCount="indefinite">
            <mpath href="#dArc" />
          </animateMotion>
        </circle>
        <circle r="3" fill="#7FD6FF" opacity="0.7">
          <animateMotion dur="7s" begin="2.3s" repeatCount="indefinite">
            <mpath href="#dArc" />
          </animateMotion>
        </circle>
        <circle r="3.5" fill="#7FD6FF" opacity="0.85">
          <animateMotion dur="7s" begin="4.6s" repeatCount="indefinite">
            <mpath href="#dArc" />
          </animateMotion>
        </circle>
        <path className="tk" strokeWidth="1.2" strokeOpacity=".5" d={DIAL_MINOR_TICKS} />
        <path className="tk" strokeWidth="2.2" d={DIAL_MAJOR_TICKS} />
        <g
          className="needle"
          id="dNeedle"
          style={{ transform: `rotate(${cur * 36}deg)` }}
        >
          <line x1="350" y1="330" x2="138" y2="330" />
          <path d="M138 323 L118 330 L138 337z" />
        </g>
        <circle className="d-hubr" cx="350" cy="330" r="34" />
        <circle className="d-hub" cx="350" cy="330" r="24" />
        {steps.slice(0, 6).map((step, i) => {
          const coord = DIAL_NODE_COORDS[i];
          const isActive = i === cur;
          const isDone = i < cur;
          const rawInner = (step.icon || '').replace(/^<svg[^>]*>|<\/svg>$/gi, '');
          return (
            <g
              key={i}
              className={`dnode${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
              data-i={i}
              tabIndex={0}
              onClick={() => select(i)}
              onMouseEnter={() => {
                setPaused(true);
                select(i);
              }}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => {
                setPaused(true);
                select(i);
              }}
              onBlur={() => setPaused(false)}
              onKeyDown={(e) => onNodeKeyDown(i, e)}
            >
              <circle className="dn-bg" cx={coord.cx} cy={coord.cy} r="30" />
              <g
                className="dn-ico"
                transform={`translate(${coord.ix} ${coord.iy})`}
                dangerouslySetInnerHTML={{ __html: rawInner }}
              />
              <text className="dn-lbl" x={coord.lx} y={coord.ly} textAnchor={coord.anchor}>
                {step.title}
              </text>
            </g>
          );
        })}
      </svg>
      {activeStep ? (
        <div
          key={swapKey}
          className={`dial-panel swap${surfaceClass(cardStyle)}`}
          id="dialPanel"
          aria-live="polite"
          style={surfaceCss(cardStyle)}
        >
          <SurfaceMedia s={cardStyle} />
          <h4 id="dpTitle" style={elStyle(styles?.stepTitle)}>
            {activeStep.title}
          </h4>
          <p id="dpText" style={elStyle(styles?.stepDesc)}>
            {activeStep.description}
          </p>
          <div className="dp-chips" id="dpChips">
            {(activeStep.chips || []).map((chip, ci) => (
              <span key={ci} style={elStyle(styles?.chip)}>
                {chip}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PowerE2eStepper({
  steps,
  autoplayMs,
  cardStyle,
  styles,
}: {
  steps: NonNullable<PowerE2eContent['steps']>;
  autoplayMs: number;
  cardStyle?: PowerSurfaceStyle;
  styles?: PowerE2eContent['styles'];
}) {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || steps.length < 2) return;
    const t = window.setInterval(() => {
      setCur((p) => (p + 1) % steps.length);
    }, autoplayMs);
    return () => window.clearInterval(t);
  }, [paused, steps.length, autoplayMs]);

  const progress = steps.length > 1 ? cur / (steps.length - 1) : 0;

  return (
    <div
      className={`te te-v${!paused ? ' playing' : ''}`}
      id="te"
      style={{
        ['--p' as string]: progress,
        ['--te-dur' as string]: `${autoplayMs}ms`,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="te-bar" role="tablist">
        <div className="te-line">
          <span className="te-fill" />
        </div>
        {steps.map((step, i) => (
          <button
            key={i}
            type="button"
            className={`te-tab${i === cur ? ' active' : ''}${i < cur ? ' done' : ''}`}
            role="tab"
            aria-selected={i === cur}
            data-t={i}
            onClick={() => setCur(i)}
          >
            <span className="te-dot" />
            <span className="te-lbl">{step.tabLabel || step.title}</span>
          </button>
        ))}
      </div>
      <div className="te-panels">
        {steps.map((step, i) => (
          <div
            key={i}
            className={`te-panel${i === cur ? ' active' : ''}${surfaceClass(cardStyle)}`}
            role="tabpanel"
            data-p={i}
            style={surfaceCss(cardStyle)}
          >
            <SurfaceMedia s={cardStyle} />
            <PwrIcon svg={step.icon} className="te-icon" />
            <div className="te-body">
              <h3 style={elStyle(styles?.stepTitle)}>{step.title}</h3>
              <p style={elStyle(styles?.stepDesc)}>{step.description}</p>
              {step.getLabel || step.getText ? (
                <div className="te-get" style={elStyle(styles?.getText)}>
                  {step.getLabel ? <b>{step.getLabel}</b> : null} {step.getText}
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PowerE2eSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerE2eContent>('power_e2e', content);
  const variant = c.variant === 'dial' || c.variant === 'stepper' ? c.variant : 'chevrons';
  const steps = (c.steps || []).filter((s) => !s.hidden);
  const variantClass =
    variant === 'dial' ? 'e2e-dial' : variant === 'stepper' ? 'e2e-stepper' : 'e2e-chevrons';
  const defaultId = variant === 'dial' ? 'amc-e2e' : variant === 'stepper' ? 'pwr-e2e' : 'ups-e2e';
  const st = c.styles;

  return (
    <div className="pwr-page">
      {c.anchorAlias ? <span id={c.anchorAlias} /> : null}
      <section
        className={`section e2e-section ${variantClass}${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || defaultId}
        style={{
          ['--ea' as string]: c.accentColor || 'var(--orange)',
          ...boxStyle(c.box),
        }}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <PowerSectionHead head={c.head} />

          {variant === 'chevrons' ? (
            <>
              {c.showStats !== false && c.stats?.length ? (
                <div className="e2e-stats">
                  {c.stats.map((stItem, i) => (
                    <span key={i} style={elStyle(st?.statLabel)}>
                      <b style={elStyle(st?.statValue)}>{stItem.value}</b> {stItem.label}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="chev-flow">
                {steps.map((step, i) => (
                  <div
                    className={`chev reveal${surfaceClass(c.cardStyle)}`}
                    key={i}
                    style={surfaceCss(c.cardStyle)}
                  >
                    <SurfaceMedia s={c.cardStyle} />
                    <div className="chev-sh">
                      <div
                        className="chev-shape"
                        style={{ ['--cc' as string]: step.color || '#FF6B1A' }}
                      >
                        {step.icon ? (
                          <span dangerouslySetInnerHTML={{ __html: svgMarkup(step.icon) }} />
                        ) : null}
                        <b style={elStyle(st?.stepTitle)}>{step.title}</b>
                      </div>
                    </div>
                    <p style={elStyle(st?.stepDesc)}>{step.description}</p>
                  </div>
                ))}
              </div>
              {c.showTrack !== false ? <div className="chev-track" aria-hidden="true" /> : null}
            </>
          ) : variant === 'dial' ? (
            <PowerE2eDial
              steps={steps}
              autoplayMs={Math.max(1500, Number(c.autoplayMs) || 3200)}
              ariaLabel={
                c.dialAriaLabel ||
                'Six-step UPS AMC dial: onboard, monitor, inspect, test, fix, report and plan'
              }
              cardStyle={c.cardStyle}
              styles={st}
            />
          ) : (
            <PowerE2eStepper
              steps={steps}
              autoplayMs={Math.max(1200, Number(c.autoplayMs) || 2200)}
              cardStyle={c.cardStyle}
              styles={st}
            />
          )}

          {!c.promiseHidden && c.promisePoints?.length ? (
            <div
              className={`e2e-promise${surfaceClass(c.promiseStyle)}`}
              style={surfaceCss(c.promiseStyle)}
            >
              <SurfaceMedia s={c.promiseStyle} />
              {c.promiseHeading ? (
                <div className="e2e-promise-h" style={elStyle(st?.promiseHeading)}>
                  {c.promiseHeading}
                </div>
              ) : null}
              {c.promisePoints.map((pt, i) => (
                <div className="e2e-pt reveal" key={i}>
                  <span className="e2e-tick" />
                  <span style={elStyle(st?.promiseItem)}>{pt}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. power_guide (+ interactive UPS Sizing Tool modal)                */
/* ------------------------------------------------------------------ */

function UpsSizingModal({
  open,
  onClose,
  config,
  modalStyle,
}: {
  open: boolean;
  onClose: () => void;
  config: PowerSizingModalConfig;
  modalStyle?: PowerSurfaceStyle;
}) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [load, setLoad] = useState(String(config.defaultLoad ?? 20));
  const [pf, setPf] = useState(String(config.defaultPf ?? '0.9'));
  const [time, setTime] = useState(String(config.defaultTime ?? 30));
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    kva: string;
    loadKva: string;
    batt: string;
    mins: string;
  } | null>(null);
  const loadInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => loadInputRef.current?.focus(), 50);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const calculate = useCallback(() => {
    const kw = parseFloat(load);
    const pfVal = parseFloat(pf);
    const mins = parseFloat(time);
    if (!(kw > 0) || !(mins > 0) || !(pfVal > 0)) {
      setError(config.errorText || 'Please enter a load and a backup time greater than zero.');
      setResult(null);
      return;
    }
    setError('');
    const headroom = Number(config.headroomFactor) || 1.25;
    const invEff = Number(config.inverterEfficiency) || 0.92;
    const usableBatt = Number(config.usableBatteryFactor) || 0.8;

    const kva = kw / pfVal;
    const need = kva * headroom;
    const rec = STD_KVA_RATINGS.find((v) => v >= need) || Math.ceil(need / 100) * 100;
    const kwh = (kw * (mins / 60)) / invEff / usableBatt;

    setResult({
      kva: `${need > 1200 ? '1200+' : rec} kVA`,
      loadKva: `${kva.toFixed(1)} kVA`,
      batt: `${kwh < 10 ? kwh.toFixed(1) : Math.round(kwh)} kWh`,
      mins: `${mins} min`,
    });
  }, [load, pf, time, config]);

  if (!mounted) return null;

  const pfOptions = config.pfOptions?.length
    ? config.pfOptions
    : [
        { value: '0.8', label: '0.8' },
        { value: '0.9', label: '0.9' },
        { value: '1', label: '1.0' },
      ];

  return createPortal(
    <div
      className={`pwr-modal modal${open ? ' open' : ''}`}
      id="sizeModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sizeTitle"
      aria-hidden={!open}
    >
      <div className="modal-backdrop" onClick={onClose} />
      <div className={`modal-dialog${surfaceClass(modalStyle)}`} style={surfaceCss(modalStyle)}>
        <SurfaceMedia s={modalStyle} />
        <button
          type="button"
          className="modal-close"
          aria-label="Close sizing tool"
          onClick={onClose}
        >
          ×
        </button>
        <div className="modal-head">
          {config.badge ? (
            <span className="free-badge" style={{ margin: '0 0 0.6rem' }}>
              {config.badge}
            </span>
          ) : null}
          <h3 id="sizeTitle">{config.title || 'UPS Sizing Tool'}</h3>
          {config.subtitle ? <p>{config.subtitle}</p> : null}
        </div>
        <div className="m-field">
          <label htmlFor="s_load">
            {config.loadLabel || 'Connected load'} <em>{config.loadUnit || 'kW'}</em>
          </label>
          <input
            ref={loadInputRef}
            id="s_load"
            type="number"
            inputMode="decimal"
            min="0.1"
            step="0.5"
            value={load}
            onChange={(e) => setLoad(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') calculate();
            }}
          />
        </div>
        <div className="m-field">
          <label htmlFor="s_pf">
            {config.pfLabel || 'Load power factor'} <em>{config.pfUnit || 'kW ÷ kVA'}</em>
          </label>
          <select id="s_pf" value={pf} onChange={(e) => setPf(e.target.value)}>
            {pfOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="m-field">
          <label htmlFor="s_time">
            {config.timeLabel || 'Backup time needed'} <em>{config.timeUnit || 'minutes'}</em>
          </label>
          <input
            id="s_time"
            type="number"
            inputMode="numeric"
            min="1"
            step="5"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') calculate();
            }}
          />
        </div>
        <button type="button" className="btn btn-primary m-calc" id="s_calc" onClick={calculate}>
          {config.calcLabel || 'Calculate'}
        </button>
        <p className="m-error" id="s_error" role="alert">
          {error}
        </p>
        <div className={`m-results${result ? ' show' : ''}`} id="s_results">
          <div className="m-kpis">
            <div className="m-kpi hl">
              <small>{config.kpiRatingLabel || 'Indicative UPS rating'}</small>
              <b id="s_kva">{result?.kva || '–'}</b>
            </div>
            <div className="m-kpi">
              <small>{config.kpiLoadKvaLabel || 'Load in kVA'}</small>
              <b id="s_loadkva">{result?.loadKva || '–'}</b>
            </div>
            <div className="m-kpi">
              <small>{config.kpiBatteryLabel || 'Battery capacity'}</small>
              <b id="s_batt">{result?.batt || '–'}</b>
            </div>
            <div className="m-kpi">
              <small>{config.kpiTimeLabel || 'Backup time'}</small>
              <b id="s_mins">{result?.mins || '–'}</b>
            </div>
          </div>
          {config.summaryText ? (
            <p className="m-sum" id="s_sum">
              {config.summaryText}
            </p>
          ) : null}
          {config.ctaLabel ? (
            <a
              href={hrefOf(config.ctaHref, '#contact')}
              className="btn btn-primary btn-sm"
              onClick={onClose}
            >
              {config.ctaLabel}
            </a>
          ) : null}
        </div>
        {config.assumptions ? <p className="m-assume">{config.assumptions}</p> : null}
      </div>
    </div>,
    document.body
  );
}

function PowerGuideSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerGuideContent>('power_guide', content);
  const items = useMemo(() => (c.items || []).filter((it) => !it.hidden), [c.items]);
  const autoplayMs = Math.max(2000, Number(c.autoplayMs) || 5200);

  const [cur, setCur] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const sgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => setModalOpen(true);
    window.addEventListener(OPEN_SIZER_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SIZER_EVENT, onOpen);
  }, []);

  useEffect(() => {
    const el = sgRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => setVisible(e.isIntersecting));
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused || items.length < 2) return;
    const t = window.setInterval(() => {
      setCur((p) => (p + 1) % items.length);
    }, autoplayMs);
    return () => window.clearInterval(t);
  }, [visible, paused, items.length, autoplayMs]);

  const sizer = c.sizer;
  const st = c.styles;

  return (
    <div className="pwr-page">
      <section
        className={`section section-light${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'guide'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <PowerSectionHead head={c.head} />

          <div
            className="sg"
            id="sg"
            ref={sgRef}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="sg-list" role="tablist">
              {items.map((it, i) => (
                <button
                  key={i}
                  type="button"
                  className={`sg-item${i === cur ? ' on' : ''}`}
                  role="tab"
                  aria-selected={i === cur}
                  onClick={() => {
                    setCur(i);
                    setPaused(false);
                  }}
                  onMouseEnter={() => {
                    setPaused(true);
                    setCur(i);
                  }}
                >
                  <span className="sg-n">{it.num || String(i + 1).padStart(2, '0')}</span>
                  <PwrIcon svg={it.icon} className="sg-ico" />
                  <span className="sg-t">
                    <b style={elStyle(st?.tabTitle)}>{it.tabTitle}</b>
                    {it.tabSubtitle ? <small style={elStyle(st?.tabSubtitle)}>{it.tabSubtitle}</small> : null}
                  </span>
                  <span className="sg-arrow">→</span>
                </button>
              ))}
            </div>

            <div className={`sg-panel${surfaceClass(c.stageStyle)}`} style={surfaceCss(c.stageStyle)}>
              <SurfaceMedia s={c.stageStyle} />
              {items.map((it, i) => {
                const itVid = mediaSrc(it.video);
                const artSvg =
                  it.customSvg?.trim() ||
                  (!it.image && !itVid && it.artKey ? POWER_GUIDE_SVGS[it.artKey] : '') ||
                  (!it.image && !itVid ? POWER_GUIDE_SVGS.online_double_conversion : '');
                return (
                  <div key={i} className={`sg-pane${i === cur ? ' on' : ''}`} role="tabpanel">
                    <div className="sg-art">
                      {itVid ? (
                        <video
                          src={itVid}
                          poster={mediaSrc(it.image) || undefined}
                          autoPlay
                          muted
                          loop
                          playsInline
                          style={{ width: '100%', height: '100%', objectFit: it.artFit || 'cover' }}
                        />
                      ) : it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={mediaSrc(it.image)}
                          alt={it.title || ''}
                          style={it.artFit ? { objectFit: it.artFit } : undefined}
                        />
                      ) : (
                        <div
                          style={{ width: '100%', height: '100%' }}
                          dangerouslySetInnerHTML={{ __html: artSvg }}
                        />
                      )}
                      {it.badge ? (
                        <span className="sg-badge" style={elStyle(st?.badge)}>
                          {it.badge}
                        </span>
                      ) : null}
                    </div>
                    <div className="sg-info">
                      {it.kicker ? (
                        <span className="sg-kick" style={elStyle(st?.kicker)}>
                          {it.kicker}
                        </span>
                      ) : null}
                      <h3 style={elStyle(st?.title)}>{it.title}</h3>
                      {it.description ? <p style={elStyle(st?.description)}>{it.description}</p> : null}
                      {it.specs?.length ? (
                        <div className="sg-specs">
                          {it.specs.map((sp, si) => (
                            <div key={si}>
                              <small style={elStyle(st?.specLabel)}>{sp.label}</small>
                              <b style={elStyle(st?.specValue)}>{sp.value}</b>
                            </div>
                          ))}
                        </div>
                      ) : null}
                      <div className="sg-foot">
                        {it.tags?.length ? (
                          <div className="sg-tags">
                            {it.tags.map((tg, ti) => (
                              <i key={ti} style={elStyle(st?.tag)}>
                                {tg}
                              </i>
                            ))}
                          </div>
                        ) : null}
                        {it.ctaLabel ? (
                          <a
                            href={hrefOf(it.ctaHref, '#contact')}
                            className="ty-btn"
                            style={elStyle(st?.itemCta)}
                          >
                            <span>{it.ctaLabel}</span>
                            <i>→</i>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {sizer && !sizer.hidden ? (
            <div
              className={`roi-cta reveal${surfaceClass(c.bannerStyle)}`}
              id={sizer.anchorId || 'sizing'}
              style={surfaceCss(c.bannerStyle)}
            >
              <SurfaceMedia s={c.bannerStyle} />
              <GlowOrb orb={sizer.orb} />
              <div className="roi-cta-copy">
                {sizer.badge ? (
                  <span className="free-badge" style={{ margin: '0 0 0.8rem' }}>
                    {sizer.badge}
                  </span>
                ) : null}
                <h3 style={elStyle(st?.bannerTitle)}>{sizer.title}</h3>
                {sizer.description ? <p style={elStyle(st?.bannerDesc)}>{sizer.description}</p> : null}
                {sizer.points?.length ? (
                  <div className="roi-cta-pts">
                    {sizer.points.map((pt, pi) => (
                      <span key={pi} style={elStyle(st?.bannerPoint)}>
                        {pt}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="roi-cta-action">
                <PwrIcon svg={sizer.icon} className="roi-cta-icon" />
                <button
                  type="button"
                  className="btn btn-primary"
                  id="sizeOpen"
                  style={elStyle(st?.bannerBtn)}
                  onClick={() => setModalOpen(true)}
                >
                  {sizer.buttonLabel || 'Size My UPS →'}
                </button>
              </div>
            </div>
          ) : null}

          <PowerSectionCta cta={c.cta} />
        </div>
      </section>

      {sizer && !sizer.hidden ? (
        <UpsSizingModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          config={sizer.modal || {}}
          modalStyle={c.modalStyle}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. power_amc_table                                                  */
/* ------------------------------------------------------------------ */

function PowerAmcTableSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerAmcTableContent>('power_amc_table', content);
  const columns = c.columns || ['Preventive AMC', 'Comprehensive AMC', 'Comprehensive + Spares'];
  const rows = (c.rows || []).filter((r) => !r.hidden);
  const st = c.styles;

  function renderCell(val: string | undefined) {
    const v = String(val ?? '').trim().toLowerCase();
    if (v === 'yes' || v === 'true' || v === '✓') {
      return (
        <span
          className="tb-y"
          aria-label="Included"
          style={st?.yesColor ? { background: st.yesColor } : undefined}
        />
      );
    }
    if (v === 'no' || v === 'false' || v === '-' || v === '—' || v === '') {
      return (
        <span className="tb-n" style={st?.noColor ? { color: st.noColor } : undefined}>
          —
        </span>
      );
    }
    if (v === 'optional') {
      return (
        <span
          className="tb-o"
          style={{ ...elStyle(st?.cellText), ...(st?.optColor ? { color: st.optColor } : null) }}
        >
          Optional
        </span>
      );
    }
    return (
      <span
        className="tb-o"
        style={{ ...elStyle(st?.cellText), ...(st?.optColor ? { color: st.optColor } : null) }}
      >
        {val}
      </span>
    );
  }

  return (
    <div className="pwr-page">
      <section
        className={`section section-light${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'amc-detail'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <div className="om-block-head reveal">
            <Eyebrow el={c.head?.eyebrow} />
            <Heading el={c.head?.title} as="h3" />
            {c.head?.body && !c.head.body.style?.hidden && c.head.body.text ? (
              <p className="roi-sub" style={elementCss(c.head.body.style)}>
                {c.head.body.text}
              </p>
            ) : null}
          </div>

          <div
            className={`amc-table reveal${surfaceClass(c.tableStyle)}`}
            style={surfaceCss(c.tableStyle)}
          >
            <SurfaceMedia s={c.tableStyle} />
            <div
              className="tb-row tb-head"
              style={{
                ...(columns.length !== 3
                  ? { gridTemplateColumns: `1.6fr repeat(${columns.length}, 1fr)` }
                  : null),
                ...(st?.headerBg ? { background: st.headerBg } : null),
              }}
            >
              <div className="tb-f" />
              {columns.map((col, ci) => (
                <div key={ci} style={elStyle(st?.headerText)}>
                  {col}
                </div>
              ))}
            </div>
            {rows.map((row, ri) => (
              <div
                className="tb-row"
                key={ri}
                style={{
                  ...(columns.length !== 3
                    ? { gridTemplateColumns: `1.6fr repeat(${columns.length}, 1fr)` }
                    : null),
                  ...(st?.rowBorder ? { borderColor: st.rowBorder } : null),
                }}
              >
                <div className="tb-f" style={elStyle(st?.featureText)}>
                  {row.feature}
                </div>
                {columns.map((_, ci) => (
                  <div key={ci}>{renderCell(row.values?.[ci])}</div>
                ))}
              </div>
            ))}
          </div>

          <PowerSectionCta cta={c.cta} />
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. power_solutions                                                  */
/* ------------------------------------------------------------------ */

function PowerSolutionsSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerSolutionsContent>('power_solutions', content);
  const cards = (c.cards || []).filter((card) => !card.hidden);
  const st = c.styles;
  const gridStyle: CSSProperties = {
    ...(c.columns && c.columns > 0 ? { gridTemplateColumns: `repeat(${c.columns}, minmax(0, 1fr))` } : null),
    ...(c.gap?.trim() ? { gap: c.gap.trim() } : null),
  };
  const iconBoxStyle: CSSProperties | undefined =
    st?.iconBg || st?.iconColor || st?.iconRadius
      ? {
          ...(st.iconBg ? { background: st.iconBg } : null),
          ...(st.iconColor ? { color: st.iconColor } : null),
          ...(st.iconRadius ? { borderRadius: st.iconRadius } : null),
        }
      : undefined;

  return (
    <div className="pwr-page">
      <section
        className={`section section-light${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'solutions'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <PowerSectionHead head={c.head} />
          <div className="pg-grid" style={Object.keys(gridStyle).length ? gridStyle : undefined}>
            {cards.map((card, i) => {
              const pc = card.accentColor || 'var(--orange)';
              const iconImg = mediaSrc(card.iconImage);
              return (
                <article
                  key={i}
                  className={`pg reveal${surfaceClass(c.cardStyle)}`}
                  style={{
                    ['--pc' as string]: pc,
                    ['--accent' as string]: pc,
                    ...surfaceCss(c.cardStyle, {
                      bgImage: card.bgImage,
                      bgGradient: card.bgGradient,
                    }),
                  }}
                >
                  <SurfaceMedia s={c.cardStyle} />
                  <div className="pg-top">
                    {iconImg ? (
                      <span className="pg-ico" style={iconBoxStyle}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={iconImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </span>
                    ) : (
                      <PwrIcon svg={card.icon} className="pg-ico" />
                    )}
                    <span className="pg-n" style={elStyle(st?.num)}>
                      {card.num || String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 style={elStyle(st?.title)}>{card.title}</h3>
                  {card.bullets?.length ? (
                    <ul className="tick-list">
                      {card.bullets.map((b, bi) => (
                        <li key={bi} style={elStyle(st?.bullet)}>
                          {b}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              );
            })}
          </div>
          <PowerSectionCta cta={c.cta} />
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. power_expertise                                                  */
/* ------------------------------------------------------------------ */

function PowerExpertiseSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerExpertiseContent>('power_expertise', content);
  const cards = (c.cards || []).filter((card) => !card.hidden);
  const st = c.styles;
  const photoVid = mediaSrc(c.photoVideo);
  const gridStyle: CSSProperties = {
    ...(c.columns && c.columns > 0 ? { gridTemplateColumns: `repeat(${c.columns}, minmax(0, 1fr))` } : null),
    ...(c.gap?.trim() ? { gap: c.gap.trim() } : null),
  };
  const photoFigureStyle: CSSProperties = {
    ...(c.photoRadius ? { borderRadius: c.photoRadius } : null),
    ...(c.photoBorder ? { border: c.photoBorder } : null),
    ...(c.photoShadow ? { boxShadow: c.photoShadow } : null),
  };
  const photoMediaStyle: CSSProperties = {
    ...(c.photoFit ? { objectFit: c.photoFit } : null),
    ...(c.photoPosition ? { objectPosition: c.photoPosition } : null),
    ...(c.photoFilter ? { filter: c.photoFilter } : null),
  };

  return (
    <div className="pwr-page">
      <section
        className={`section expertise-section ups-exp${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'expertise'}
        style={{
          ['--sec-img' as string]: resolveBgImgVar(c.bgImage),
          ...boxStyle(c.box),
        }}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <div className="uexp">
            <div className="uexp-left">
              <Eyebrow el={c.eyebrow} />
              <Heading el={c.title} as="h2" />
              {c.description && !c.description.style?.hidden && c.description.text ? (
                <p style={elementCss(c.description.style)}>{c.description.text}</p>
              ) : null}
              {!c.photoHidden && (photoVid || c.photo) ? (
                <figure
                  className="uexp-photo"
                  style={Object.keys(photoFigureStyle).length ? photoFigureStyle : undefined}
                >
                  {photoVid ? (
                    <video
                      src={photoVid}
                      poster={mediaSrc(c.photo) || undefined}
                      autoPlay
                      muted
                      loop
                      playsInline
                      style={Object.keys(photoMediaStyle).length ? photoMediaStyle : undefined}
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mediaSrc(c.photo)}
                      alt={c.photoAlt || ''}
                      style={Object.keys(photoMediaStyle).length ? photoMediaStyle : undefined}
                    />
                  )}
                  {c.photoOverlay ? (
                    <span className="uexp-photo-overlay" aria-hidden="true" style={{ background: c.photoOverlay }} />
                  ) : null}
                  {c.photoCaption ? (
                    <figcaption style={elStyle(st?.caption)}>{c.photoCaption}</figcaption>
                  ) : null}
                </figure>
              ) : null}
            </div>
            <div className="uexp-grid" style={Object.keys(gridStyle).length ? gridStyle : undefined}>
              {cards.map((card, i) => (
                <div
                  className={`eo reveal${surfaceClass(c.cardStyle)}`}
                  key={i}
                  style={surfaceCss(c.cardStyle)}
                >
                  <SurfaceMedia s={c.cardStyle} />
                  <span style={elStyle(st?.cardNum)}>{card.num || String(i + 1).padStart(2, '0')}</span>
                  <h4 style={elStyle(st?.cardTitle)}>{card.title}</h4>
                  <p style={elStyle(st?.cardDesc)}>{card.description}</p>
                </div>
              ))}
            </div>
          </div>

          {c.techChips?.length ? (
            <div className="tech-strip uexp-tech">
              {c.techChips.map((chip, i) => (
                <span key={i} style={elStyle(st?.chip)}>
                  {chip}
                </span>
              ))}
            </div>
          ) : null}

          <PowerSectionCta cta={c.cta} />
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. power_industries                                                 */
/* ------------------------------------------------------------------ */

function PowerIndustriesSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerIndustriesContent>('power_industries', content);
  const items = c.items || [];
  const loop = [...items, ...items];
  const dur = Math.max(15, Number(c.durationSec) || 80);
  const st = c.styles;
  const pillInline: CSSProperties | undefined =
    st?.pill || st?.pillShadow
      ? {
          ...elStyle(st?.pill),
          ...(st?.pillShadow ? { boxShadow: st.pillShadow } : null),
        }
      : undefined;
  const marqueeClasses = [
    'marquee',
    c.direction === 'right' ? 'pwr-marquee-rev' : '',
    c.pauseOnHover === false ? 'pwr-marquee-no-pause' : '',
    c.maskFade === false ? 'pwr-marquee-no-mask' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="pwr-page">
      <section
        className={`section industries-section${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'industries'}
        style={boxStyle(c.box)}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <div className="container" style={containerStyle(c.box)}>
          <PowerSectionHead head={c.head} />
        </div>
        {items.length ? (
          <div className={marqueeClasses}>
            <div
              className="marquee-track"
              style={{
                ['--dur' as string]: `${dur}s`,
                ...(c.gap?.trim() ? { gap: c.gap.trim() } : null),
              }}
            >
              {loop.map((label, i) => (
                <span
                  key={`${label}-${i}`}
                  className="ind-pill"
                  style={pillInline}
                  aria-hidden={i >= items.length ? true : undefined}
                >
                  <i />
                  {label}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        <div className="container" style={containerStyle(c.box)}>
          <PowerSectionCta cta={c.cta} />
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. power_cta                                                        */
/* ------------------------------------------------------------------ */

function PowerCtaSection({
  content,
  sectionKey,
}: {
  content: Record<string, unknown>;
  sectionKey?: string | null;
}) {
  const c = withPowerDefaults<PowerCtaContent>('power_cta', content);
  const buttons = (c.buttons || []).filter((b) => b && !b.style?.hidden && b.label);
  const hasGlass =
    c.glassCard &&
    Boolean(
      c.glassCard.background ||
        c.glassCard.bgGradient ||
        c.glassCard.bgImage ||
        c.glassCard.bgVideo ||
        c.glassCard.border ||
        c.glassCard.backdropBlur ||
        c.glassCard.shadow
    );
  const alignStyle: CSSProperties | undefined =
    c.align && c.align !== 'center' ? { textAlign: c.align } : undefined;
  const actionsStyle: CSSProperties | undefined =
    c.align === 'left'
      ? { justifyContent: 'flex-start' }
      : c.align === 'right'
        ? { justifyContent: 'flex-end' }
        : undefined;

  const inner = (
    <>
      <Eyebrow el={c.eyebrow} />
      <Heading el={c.title} as="h2" />
      {c.body && !c.body.style?.hidden && c.body.text ? (
        <p style={elementCss(c.body.style)}>{c.body.text}</p>
      ) : null}
      {buttons.length ? (
        <div className="cta-actions" style={actionsStyle}>
          {buttons.map((btn, i) => (
            <a
              key={i}
              href={hrefOf(btn.href, '/contact')}
              className={`btn ${btn.variant === 'ghost' ? 'btn-ghost' : 'btn-primary'}`}
              style={elementCss(btn.style)}
            >
              {btn.label}
            </a>
          ))}
        </div>
      ) : null}
    </>
  );

  return (
    <div className="pwr-page">
      <section
        className={`cta-band has-orbs${hasBackdrop(c.box) ? ' pwr-has-bg' : ''}`}
        id={sectionKey || 'contact'}
        style={{ ...boxStyle(c.box), ...alignStyle }}
        {...boxDataAttrs(c.box)}
      >
        <PowerBackdrop box={c.box} />
        <GlowOrb orb={c.orb} />
        <div className="container" style={containerStyle(c.box)}>
          {hasGlass ? (
            <div
              className={`pwr-cta-glass${surfaceClass(c.glassCard)}`}
              style={{
                ...(c.maxWidth ? { maxWidth: c.maxWidth } : null),
                ...surfaceCss(c.glassCard),
              }}
            >
              <SurfaceMedia s={c.glassCard} />
              {inner}
            </div>
          ) : c.maxWidth ? (
            <div style={{ maxWidth: c.maxWidth, margin: '0 auto' }}>{inner}</div>
          ) : (
            inner
          )}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

export function renderPowerSection(
  type: PowerSectionType,
  props: { key: number | string; content: Record<string, unknown>; sectionKey?: string | null }
): ReactNode {
  const { key, content, sectionKey } = props;
  switch (type) {
    case 'power_hero':
      return <PowerHeroSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_stats':
      return <PowerStatsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_lanes':
      return <PowerLanesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_e2e':
      return <PowerE2eSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_guide':
      return <PowerGuideSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_amc_table':
      return <PowerAmcTableSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_solutions':
      return <PowerSolutionsSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_expertise':
      return <PowerExpertiseSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_industries':
      return <PowerIndustriesSection key={key} content={content} sectionKey={sectionKey} />;
    case 'power_cta':
      return <PowerCtaSection key={key} content={content} sectionKey={sectionKey} />;
  }
}
