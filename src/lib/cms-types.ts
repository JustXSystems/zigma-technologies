export type CmsPage = {
  id: number;
  slug: string;
  title: string;
  meta_title: string | null;
  meta_description: string | null;
  status: 'draft' | 'published';
  sort_order: number;
  enabled: number;
  created_at?: string;
  updated_at?: string;
  sections?: CmsSection[];
};

export type CmsSection = {
  id: number;
  page_id: number;
  type: string;
  section_key: string | null;
  title: string | null;
  sort_order: number;
  enabled: number;
  content_json: Record<string, unknown>;
  style_json: Record<string, unknown>;
};

export const SECTION_TYPES = [
  { type: 'hero', label: 'Hero slider' },
  { type: 'page_hero', label: 'Inner page hero' },
  { type: 'cert_hero', label: 'Certifications hero' },
  { type: 'eco', label: 'Ecosystem intro' },
  { type: 'stats', label: 'Stat bar' },
  { type: 'culture_stats', label: 'Culture / metric strip' },
  { type: 'quick_contact', label: 'Quick contact strip' },
  { type: 'locations', label: 'Office locations + map' },
  { type: 'why', label: 'Why cards' },
  { type: 'split', label: 'Split feature block' },
  { type: 'timeline', label: 'Legacy timeline' },
  { type: 'projects_teaser', label: 'Projects teaser' },
  { type: 'industries', label: 'Industries (grid / marquee)' },
  { type: 'industry_hub', label: 'Industries hub cards' },
  { type: 'industry_category', label: 'Industry category block' },
  { type: 'testimonials', label: 'Testimonials' },
  { type: 'partners', label: 'Partners marquee' },
  { type: 'logo_marquee', label: 'Logo / brand marquee' },
  { type: 'feature_grid', label: 'Feature cards grid' },
  { type: 'job_list', label: 'Job openings list' },
  { type: 'internship', label: 'Internship program' },
  { type: 'careers_apply', label: 'Careers apply form' },
  { type: 'cert_teaser', label: 'Certifications teaser' },
  { type: 'cert_cta', label: 'Certifications CTA' },
  { type: 'enquiry_form', label: 'Enquiry / contact form' },
  { type: 'cta', label: 'CTA band' },
  { type: 'rich_text', label: 'Rich text / HTML' },
  { type: 'comparison_table', label: 'Capability / Comparison table' },
  { type: 'about_hero', label: 'About · Page hero (split + image)' },
  { type: 'services_marquee', label: 'About · Services marquee' },
  { type: 'story', label: 'About · Story (image + text)' },
  { type: 'purpose', label: 'About · Purpose (mission / vision)' },
  { type: 'founder_note', label: "About · Founder's note" },
  { type: 'facilities', label: 'About · Facilities / How we work' },
  { type: 'life_hero', label: 'Life · Page hero (breadcrumb, pills, optional media)' },
  { type: 'life_stats', label: 'Life · Stat bar (count-up numbers)' },
  { type: 'life_cards', label: 'Life · Culture cards (Why Zigma)' },
  { type: 'life_roles', label: 'Life · Roles grid (animated icons)' },
  { type: 'life_events', label: 'Life · Events & moments (marquee / albums / grid)' },
  { type: 'life_gallery', label: 'Life · Gallery (mosaic + auto slider)' },
  { type: 'life_cta', label: 'Life · CTA band' },
  { type: 'legacy_hero', label: 'Legacy · Page hero (slideshow + years ring)' },
  { type: 'legacy_stats', label: 'Legacy · Stat bar (count-up numbers)' },
  { type: 'legacy_marquee', label: 'Legacy · Capabilities marquee' },
  { type: 'legacy_story', label: 'Legacy · Our story (photo collage)' },
  { type: 'legacy_journey', label: 'Legacy · Journey (animated timeline)' },
  { type: 'legacy_values', label: 'Legacy · Values (glass cards)' },
  { type: 'legacy_caps', label: 'Legacy · Capabilities grid' },
  { type: 'legacy_next', label: 'Legacy · Next twenty years (roadmap)' },
  { type: 'legacy_cta', label: 'Legacy · CTA band' },
  { type: 'contact_hero', label: 'Contact · Page hero (slideshow, leads, pills)' },
  { type: 'contact_quick', label: 'Contact · Quick contact bar' },
  { type: 'contact_help', label: 'Contact · How can we help (request cards)' },
  { type: 'contact_locations', label: 'Contact · Locations (offices + map / media)' },
  { type: 'contact_form', label: 'Contact · Enquiry form + contact panel' },
  { type: 'careers_hero', label: 'Careers · Page hero (slideshow, leads, pills)' },
  { type: 'careers_stats', label: 'Careers · Culture stats bar (count-up)' },
  { type: 'careers_cards', label: 'Careers · Icon cards (life at Zigma / benefits)' },
  { type: 'careers_why', label: 'Careers · Why join us (numbered cards)' },
  { type: 'careers_jobs', label: 'Careers · Current openings (job cards)' },
  { type: 'careers_internship', label: 'Careers · Internship program (text + program card)' },
  { type: 'careers_application', label: 'Careers · Application form + side panel' },
  { type: 'certs_hero', label: 'Certifications · Page hero (slideshow, sub-line, tagline)' },
  { type: 'certs_gallery', label: 'Certifications · Certificates gallery (marquee / grid + lightbox)' },
  { type: 'certs_register', label: 'Certifications · Credential register (issuer, scope, dates, verification)' },
  { type: 'certs_cta', label: 'Certifications · CTA band (buttons, background media)' },
  { type: 'privacy_hero', label: 'Privacy · Page hero (slideshow, breadcrumb, lead)' },
  { type: 'privacy_policy', label: 'Privacy · Policy text (blocks, table of contents, media)' },
  { type: 'privacy_cta', label: 'Privacy · CTA band (buttons, background media)' },
  { type: 'terms_hero', label: 'Terms · Page hero (slideshow, breadcrumb, lead)' },
  { type: 'terms_policy', label: 'Terms · Terms text (blocks, table of contents, media)' },
  { type: 'terms_cta', label: 'Terms · CTA band (buttons, background media)' },
  { type: 'industries_hero', label: 'Industries · Page hero (slideshow, breadcrumb, lead, buttons)' },
  { type: 'industries_stats', label: 'Industries · Stats strip (numbers, icons, media)' },
  { type: 'industries_hub', label: 'Industries · Sector cards (picker, image / video cards)' },
  { type: 'industries_category', label: 'Industries · Category grid (icons, cards, links, media)' },
  { type: 'industries_cta', label: 'Industries · CTA band (split / stacked, buttons, media)' },
  { type: 'industry_page_hero', label: 'Industry page · Hero (slideshow, breadcrumb, lead, buttons)' },
  { type: 'industry_page_overview', label: 'Industry page · Overview text (blocks, table of contents, media)' },
  { type: 'industry_page_cta', label: 'Industry page · CTA band (split / stacked, buttons, media)' },
  { type: 'ind101_hero', label: 'Industries 101 · Page hero (sliding slideshow, breadcrumb, lead, buttons)' },
  { type: 'ind101_subnav', label: 'Industries 101 · Sticky category sub-nav (scroll-spy pills)' },
  { type: 'ind101_stats', label: 'Industries 101 · Quick stat strip (numbers, icons, colors)' },
  { type: 'ind101_category', label: 'Industries 101 · Category block (collage media, sector cards)' },
  { type: 'ind101_cta', label: 'Industries 101 · CTA band (buttons, background media)' },
  { type: 'pj101_projects', label: 'Projects 101 · Project cards (filter, detail popup, running strip)' },
  { type: 'pj101_ongoing', label: 'Projects 101 · Ongoing projects (stage tracker cards)' },
  { type: 'qs_hero', label: 'Quality & Safety · Page hero (Ken Burns slideshow, breadcrumb, chips)' },
  { type: 'qs_stats', label: 'Quality & Safety · Stat bar (count-up numbers)' },
  { type: 'qs_quality', label: 'Quality & Safety · Quality approach (photo / video panel + process steps)' },
  { type: 'qs_safety', label: 'Quality & Safety · Safety first (photo gallery + habit cards)' },
  { type: 'qs_certs', label: 'Quality & Safety · Certificates & approvals (seals, checklists, request bar)' },
  { type: 'qs_commit', label: 'Quality & Safety · Our commitment (photo background + checklist)' },
  { type: 'qs_cta', label: 'Quality & Safety · CTA band (buttons, background media)' },
  { type: 'solar_hero', label: 'Solar · Hero (photo slider, key words, arc service cards, stats)' },
  { type: 'solar_stats', label: 'Solar · Stats bar (icon highlights)' },
  { type: 'solar_delivery', label: 'Solar · What we deliver (service pillar cards, note)' },
  { type: 'solar_banner', label: 'Solar · Part banner (big number, chips, buttons; EPC / AMC / Expertise)' },
  { type: 'solar_e2e', label: 'Solar · End-to-end steps (timeline, loop diagram or auto-playing stepper)' },
  { type: 'solar_types', label: 'Solar · System types (accordion + illustrations)' },
  { type: 'solar_process', label: 'Solar · EPC process (numbered steps)' },
  { type: 'solar_performance', label: 'Solar · O&M performance (intro, dashboard charts, ROI calculator, services)' },
  { type: 'solar_expertise', label: 'Solar · Expertise (numbered cards, technology strip)' },
  { type: 'solar_inverters', label: 'Solar · Inverters (power-flow diagram, type cards, services)' },
  { type: 'solar_industries', label: 'Solar · Who we power (scrolling industry pills)' },
  { type: 'solar_projects', label: 'Solar · Projects (scrolling project cards)' },
  { type: 'solar_cta', label: 'Solar · CTA band (glow orb, buttons)' },
  { type: 'power_hero', label: 'Power · Hero (rotating slides, live UPS panel, stats)' },
  { type: 'power_stats', label: 'Power · Stats bar (count-up)' },
  { type: 'power_lanes', label: 'Power · What we deliver (3-column service lanes)' },
  { type: 'power_e2e', label: 'Power · End-to-end (chevron flow, AMC dial, or vertical stepper)' },
  { type: 'power_guide', label: 'Power · UPS selection guide & sizing calculator' },
  { type: 'power_amc_table', label: 'Power · AMC models comparison table' },
  { type: 'power_solutions', label: 'Power · All power solutions (3-column cards)' },
  { type: 'power_expertise', label: 'Power · Expertise (sticky photo, 9 cards, tech strip)' },
  { type: 'power_industries', label: 'Power · Who we protect (scrolling industry pills)' },
  { type: 'power_cta', label: 'Power · CTA band (glow orb, buttons)' },
  { type: 'bess_hero', label: 'Bess · Hero (slideshow, peak-shaving demo, facts)' },
  { type: 'bess_stats', label: 'Bess · Stats bar (count-up)' },
  { type: 'bess_field', label: 'Bess · In the field gallery' },
  { type: 'bess_solutions', label: 'Bess · What we deliver (offer cards)' },
  { type: 'bess_applications', label: 'Bess · Applications (sticky head + list)' },
  { type: 'bess_architecture', label: 'Bess · Inside a BESS (diagram + chemistry)' },
  { type: 'bess_sizing', label: 'Bess · Quick sizing estimator' },
  { type: 'bess_why', label: 'Bess · Why Zigma' },
  { type: 'bess_process', label: 'Bess · Delivery process steps' },
  { type: 'bess_faq', label: 'Bess · FAQ accordion (+ JSON-LD)' },
  { type: 'bess_cta', label: 'Bess · CTA band (pairs links, sticky bar)' },
  { type: 'ev_hero', label: 'EV · Hero (slides, live charging panel)' },
  { type: 'ev_stats', label: 'EV · Stats bar (count-up)' },
  { type: 'ev_vehicles', label: 'EV · Vehicles (2W / 4W tabs)' },
  { type: 'ev_types', label: 'EV · Charger types (cards, comparison table)' },
  { type: 'ev_station', label: 'EV · Station scope (brand chips, station drawing)' },
  { type: 'ev_planner', label: 'EV · Load planner (WhatsApp quote)' },
  { type: 'ev_energy', label: 'EV · Energy flow (pillars, solar + BESS simulation)' },
  { type: 'ev_where', label: 'EV · Where we install (site marquee)' },
  { type: 'ev_amc', label: 'EV · AMC & monitoring (photo, features)' },
  { type: 'ev_process', label: 'EV · Process steps' },
  { type: 'ev_cta', label: 'EV · CTA band (WhatsApp, email)' },
  { type: 'maintain_hero', label: 'Maintain · Hero (pillars, photo ticket, facts)' },
  { type: 'maintain_stats', label: 'Maintain · Stats bar (count-up)' },
  { type: 'maintain_services', label: 'Maintain · Four services cards (O&M, AMC, monitoring, engineering)' },
  { type: 'maintain_assets', label: 'Maintain · What we maintain asset grid' },
  { type: 'maintain_field', label: 'Maintain · In the field gallery' },
  { type: 'maintain_process', label: 'Maintain · AMC year steps (visits + fault demo)' },
  { type: 'maintain_testimonial', label: 'Maintain · Customer testimonial quote' },
  { type: 'maintain_why', label: 'Maintain · Why Zigma' },
  { type: 'maintain_faq', label: 'Maintain · FAQ accordion (+ JSON-LD)' },
  { type: 'maintain_cta', label: 'Maintain · CTA band (pairs links, sticky bar)' },
  { type: 'engineering_hero', label: 'Engineering · Hero (slides, SLD board, chips)' },
  { type: 'engineering_stats', label: 'Engineering · Stats bar (count-up)' },
  { type: 'engineering_studio', label: 'Engineering · Interactive design studio (CAD sheets)' },
  { type: 'engineering_compare', label: 'Engineering · Sketch-to-drawing compare slider' },
  { type: 'engineering_approach', label: 'Engineering · Four-stage approach steps' },
  { type: 'engineering_services', label: 'Engineering · Gallery + six service cards' },
  { type: 'engineering_deliverables', label: 'Engineering · Timeline, verify boxes, capacity CTA' },
  { type: 'engineering_brief', label: 'Engineering · Project brief builder form' },
  { type: 'engineering_commitment', label: 'Engineering · Commitment (dark list)' },
  { type: 'engineering_cta', label: 'Engineering · CTA band (sticky mobile bar)' },
  { type: 'expertise_hero', label: 'Expertise · Hero (slides, orbit diagram, facts)' },
  { type: 'expertise_stats', label: 'Expertise · Stats bar (count-up)' },
  { type: 'expertise_problems', label: 'Expertise · Find your problem (accordion + WhatsApp)' },
  { type: 'expertise_capabilities', label: 'Expertise · What we work on (capability cards)' },
  { type: 'expertise_foundation', label: 'Expertise · Building blocks (conversion stages)' },
  { type: 'expertise_process', label: 'Expertise · Process steps' },
  { type: 'expertise_consultation', label: 'Expertise · Technical consultation + band' },
  { type: 'expertise_cta', label: 'Expertise · CTA (pairs + sticky mobile bar)' },
  { type: 'blog_hero', label: 'Blog · Hub hero (slideshow, breadcrumb, live article counts)' },
  { type: 'blog_featured', label: 'Blog · Featured articles (spotlight or grid, latest or hand-picked)' },
  { type: 'blog_topics', label: 'Blog · Topic filter bar (sticky, post counts)' },
  { type: 'blog_feed', label: 'Blog · Article feed (search, topic filter, load more)' },
  { type: 'blog_cta', label: 'Blog · CTA band (buttons, background media)' },
  { type: 'home_hero', label: 'Home · Hero slider (slides, images / videos, outline graphics)' },
  { type: 'home_eco', label: 'Home · Ecosystem intro (diagram or media, checklist, trust)' },
  { type: 'home_stats', label: 'Home · Stat bar (count-up numbers, icons)' },
  { type: 'home_why', label: 'Home · Why Zigma cards (animated outline)' },
  { type: 'home_split', label: 'Home · Split service block (media slideshow, feature cards)' },
  { type: 'home_timeline', label: 'Home · Legacy timeline (runner dot)' },
  { type: 'home_projects', label: 'Home · Projects teaser (case studies / catalog / manual)' },
  { type: 'home_industries', label: 'Home · Industries (marquee / grid)' },
  { type: 'home_testimonials', label: 'Home · Testimonials (rotating quotes)' },
  { type: 'home_partners', label: 'Home · Partners logos (marquee / grid)' },
  { type: 'home_cert', label: 'Home · Certifications teaser (badges, button)' },
  { type: 'home_cta', label: 'Home · CTA band' },
] as const;

/** Group for section types whose label has no "Page · " prefix (the original all-purpose blocks). */
export const CLASSIC_SECTION_GROUP = 'Classic blocks';

/** `name` is the label without its page prefix; `title` drops the trailing "(…)" hint as well. */
export type SectionTypeMeta = { type: string; label: string; group: string; name: string; title: string; hint: string };

function parseSectionLabel(type: string, label: string): SectionTypeMeta {
  const at = label.indexOf(' · ');
  const group = at < 0 ? CLASSIC_SECTION_GROUP : label.slice(0, at);
  const name = at < 0 ? label : label.slice(at + 3);
  const hint = /^(.*?)\s*\((.*)\)$/.exec(name);
  return { type, label, group, name, title: hint ? hint[1] : name, hint: hint ? hint[2] : '' };
}

const SECTION_TYPE_META = new Map<string, SectionTypeMeta>(
  SECTION_TYPES.map(({ type, label }) => [type, parseSectionLabel(type, label)])
);

/** Page group ("Home", "Contact"…), short name and hint of a section type. */
export function sectionTypeMeta(type: string): SectionTypeMeta {
  return SECTION_TYPE_META.get(type) ?? parseSectionLabel(type, type);
}

/** Section types grouped by page, in catalog order. */
export function sectionTypeGroups(): Array<{ group: string; types: SectionTypeMeta[] }> {
  const groups = new Map<string, SectionTypeMeta[]>();
  for (const meta of SECTION_TYPE_META.values()) {
    groups.set(meta.group, [...(groups.get(meta.group) || []), meta]);
  }
  return Array.from(groups, ([group, types]) => ({ group, types }));
}
