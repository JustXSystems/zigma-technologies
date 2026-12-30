# Zigma Technologies — Admin Control Plane

Independent control portal at **`/admin`** for the public marketing site. This document is the operator reference; the **in-app guide** at **`/admin/guide`** mirrors it with premium navigation, architecture diagrams, and module-by-module why/when/how cards.

---

## Quick links

| Resource | Location |
|----------|----------|
| **In-app guide** | [/admin/guide](/admin/guide) — architecture, flows, 23 module references, playbooks |
| **KVM 2 production setup** | [/admin/guide/hostinger-prod](/admin/guide/hostinger-prod) — Zigma VPS `deploy@200.234.45.106` · selective GitHub Actions (`PROD_*`) |
| **justxsystems PreProd (subdir)** | [/admin/guide/justxsystems](/admin/guide/justxsystems) — JustXSystems VPS `deploy@193.203.161.219` · auto-deploy on `master` (`PREPROD_*`) |
| **Hostinger migration / DNS** | [/admin/guide/migration](/admin/guide/migration) |
| **Email migration** | [/admin/guide/email](/admin/guide/email) |
| **Dashboard** | `/admin` — stats, setup checklist, bootstrap |
| **Public site** | `/` |
| **Guide source** | `src/lib/admin-guide.ts`, `src/lib/admin-guide-modules.ts`, `src/lib/admin-guide-hostinger-prod.ts`, `src/lib/admin-guide-justxsystems.ts`, `src/lib/admin-guide-deploy-inventory.ts` |

---

## Architecture overview

### Stack

| Layer | Technology |
|-------|------------|
| App | Next.js App Router — `(admin)` + `(site)` route groups |
| Database | MySQL via `mysql2` |
| Auth | JWT in httpOnly cookie `zigma_admin_session` (7 days) |
| Edge | `src/proxy.ts` — admin gate, redirects, upload URL block |
| Config store | `theme_settings` key-value JSON + `css_overrides` |

### Route groups

```
src/app/(admin)/admin/*     → Control portal (sidebar, no public chrome)
src/app/(site)/*            → Public site (Header, Footer, SEO, consent)
src/app/api/admin/*         → Protected CRUD + seeds (cookie required)
src/app/api/public/*        → Read APIs + form submit (honeypot, rate limit)
src/app/api/partner/*       → Dealer portal (separate JWT cookie)
```

### Auth flow (`src/proxy.ts`)

1. Request to `/admin/*` or `/api/admin/*` (except login + seed)
2. Read `zigma_admin_session` cookie → verify JWT → re-read the account from `admin_users` (role, screens, password version)
3. Missing/invalid, deleted account, or password changed since sign-in → redirect to `/admin/login` or 401 JSON
4. Role-based user → nav shows only their screens; a screen they cannot open redirects to their first allowed screen (Dashboard if granted, Account at worst)

### Data model split

**Relational tables** (content that has many rows):

| Domain | Tables |
|--------|--------|
| CMS | `pages`, `page_sections` |
| Catalog | `catalog_items`, `catalog_media`, `catalog_categories`, `catalog_page_settings` |
| Navigation | `nav_items` |
| Leads | `enquiries`, `form_definitions`, `form_fields`, `newsletter_subscribers` |
| Editorial | `resource_posts`, `press_posts`, `site_testimonials` |
| Platform | `admin_users`, `redirects`, `media_assets`, `css_overrides`, `partner_users`, `partner_documents` |

**Key-value config** (`theme_settings.setting_key`):

| Key | Admin module | Purpose |
|-----|--------------|---------|
| `site` | Site Settings | Company identity, contact, analytics, CRM, SLA |
| `site_copy` | Site Copy | Marketing strings, feature flags, modal/hub copy (some paths edited on topic screens) |
| `industries` | Site Copy | `/industries/*` JSON content |
| `locations` | Site Copy | `/locations/*` JSON content |
| `tokens` | Theme Studio | Design tokens → `/api/public/theme.css` |

### Core data flows

**Enquiry:** Visitor form → `POST /api/public/enquiries` (or careers/callback) → `enquiries` row → optional SMTP notify + CRM webhook → admin triage at `/admin/enquiries`.

**CMS page:** Editor saves `pages` + `page_sections` → public `GET /api/public/pages/[slug]` → `SectionRenderer` → HTML. Preview: signed `?preview=1&token=…` (12h).

**Catalog:** Editor publishes `catalog_items` → listing via `GET /api/public/catalog/[type]` + `catalog_page_settings` → case study at `/{type}/{slug}` using `case_study_json` + gallery.

---

## Setup

### 1. Apply CMS tables

```bash
mysql -u zigmatech -p zigmatech < scripts/schema.sql
```

PowerShell:

```powershell
Get-Content scripts/schema.sql -Raw | mysql -u zigmatech -p zigmatech
```

**Upgrading an existing DB** — run migrations:

```bash
mysql -u zigmatech -p zigmatech < scripts/migrate-enquiry-notes.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-newsletter.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-redirects.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-enquiry-subject.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-catalog-hero.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-catalog-appearance.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-catalog-case-study.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-catalog-categories.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-resource-posts.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-blog-design.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-testimonials.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-wave3.sql
mysql -u zigmatech -p zigmatech < scripts/migrate-catalog-background.sql
```

### 2. Environment variables

**Required:**

| Variable | Purpose |
|----------|---------|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `AUTH_SECRET` | JWT signing |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin seed |

**Recommended:**

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Sitemap, canonical URLs, OG |
| `PREVIEW_SECRET` | Draft preview tokens (falls back to `AUTH_SECRET`) |
| `SMTP_HOST`, `SMTP_FROM`, … | Enquiry email notifications |

**Optional:** Turnstile keys, `MEDIA_BASE_URL`, CRM webhook (also configurable in Forms & CRM → CRM).

### 3. First login

1. `npm run dev` → `/admin/login`
2. **Seed default admin** → sign in
3. **Dashboard** → **Bootstrap missing seeds** (admin) or seed individually
4. **Site Settings** → real company details
5. **Navigation** → seed header/footer
6. Verify public site + test enquiry

### 4. Clone to UAT / prod

**Export (source):**

```bash
npm run db:export
npm run db:export -- --with-cms-media
npm run db:export -- --no-uploads
```

**Import (target):**

```bash
npm run db:import -- storage/exports/zigma-YYYYMMDD-HHMMSS --force
npm run db:import -- path/to/database.sql --force --skip-media
```

Change admin passwords after import from shared environments.

### 5. Survive a VPS reboot

Nginx and MySQL start with systemd. The Next.js app starts with PM2, so a reboot leaves the public site on 502 unless a boot hook brings `zigma` back.

```bash
cd /var/www/zigma-technologies
pm2 save
bash scripts/ensure-pm2-boot.sh --install prod
```

That installer saves the PM2 process list, enables linger, and registers a reboot hook plus a one-minute watchdog. Production deploys run the same installer after `scripts/pm2-start-app.sh`. Recovery logs go to `storage/pm2-boot.log`.

---

## Roles & access

| Role | Scope |
|------|-------|
| **Editor** | Pages, inventory, catalog settings, blog, press, testimonials, enquiries, forms, nav, site settings, media, account |
| **Admin** | Everything + Site Copy (write), Theme Studio (publish), New Client, newsletter, redirects, partners, users, dashboard bootstrap |

Custom roles (Roles screen) pick any mix of non-admin screens (Users, Roles, Email and New Client are never grantable); Account is always available. Access, name/email, password and deletion take effect on the user's next request — no sign-out needed. The last full admin cannot be deleted or demoted, and nobody can change their own access. Users opening a screen they lack are redirected to their first allowed screen.

---

## Finding things

- **Ctrl + K** (⌘ + K on Mac), or the *Find a setting…* box in the top bar, searches every screen, hub tab, Site Settings section (including field names such as "GA4" or "Copyright") and CMS page the signed-in user may open. Enter opens it; unsaved edits are confirmed first.
- **Dashboard → Where to edit what** lists the same screens with one-line summaries, filtered by role.
- Sidebar groups: **Content** (Pages, Inventory, Catalog Settings, Media, Blog, Press, Testimonials), **Leads**, **Site setup** (Site Settings, Header & Footer, Theme Studio, Site Copy, SEO, Email), **Platform**.
- Every tabbed screen (Blog, Header & Footer, Forms & CRM, SEO, Theme Studio, Site Copy) keeps the open tab in `?tab=` so links and bookmarks land on it.

## Module reference

Each module: **Why** (business purpose), **When** (trigger), **How** (steps), **Public impact**, **Database**.

### Dashboard — `/admin`

| | |
|---|---|
| **Why** | Single health view and first-run checklist |
| **When** | First login; weekly checks; before go-live handoff |
| **How** | Review stat tiles → work checklist → Bootstrap missing seeds (admin) |
| **Public** | Indirect — seeds populate public content |
| **DB** | Reads counts across pages, catalog, enquiries, media, theme_settings |
| **Seed** | `POST /api/admin/setup/bootstrap` |

### Pages — `/admin/pages`

| | |
|---|---|
| **Why** | Marketing/legal content without code deploys |
| **When** | Homepage edits; contact/careers/legal; custom landings; preview drafts |
| **How** | Edit sections → click a section to edit it → ↑↓ to reorder, Shown/Hidden, Duplicate, Delete → Add a section (grouped by page) → Preview → Publish page. Title, slug and meta: *Page details & SEO* below the list |
| **Public** | `/`, `/contact`, `/careers`, `/certifications`, `/privacy`, `/terms`, `/{slug}` |
| **DB** | `pages`, `page_sections` |
| **Seed** | Seed homepage; Seed inner pages; Seed industries |

**Section editor:** the header names the page group and section (type code beside it). Fields are grouped and collapsible (*Expand all / Collapse all*); every field is optional and blank shows the design default. *Advanced* at the bottom holds the internal name, `#anchor`, extra CSS class and scoped CSS; *Edit as JSON* is in the footer. Esc, the backdrop and *Discard* ask before throwing away edits. The same list and editor run on Catalog Settings → Projects 101.

**Preview:** Signed link 12h. Draft/disabled sections visible with orange banner.

**Reserved slugs:** `projects`, `products`, `services`, `admin`, etc. — see `src/lib/reserved-slugs.ts`.

### Inventory — `/admin/inventory`

| | |
|---|---|
| **Why** | Commercial core — listings, case studies, search, enquiry context |
| **When** | New product/project/service; case study; featured items; brochure/video |
| **How** | Tab → create/seed → case study block → Media modal (★ thumbnail) → Published |
| **Public** | `/projects`, `/products`, `/services` + `/{type}/{slug}` |
| **DB** | `catalog_items`, `catalog_media`, `catalog_categories` |
| **Seed** | Seed {type}s; Delete all {type}s before re-seed |

**Case study fields:** client, sector, location, challenge, solution, scope, outcomes, technologies, testimonial, before/after, video, brochure PDF, availability, lead time.

### Catalog Settings — `/admin/catalog-settings`

| | |
|---|---|
| **Why** | Presentation layer for listings without re-entering items |
| **When** | After inventory seed; rebrand preset; hero spotlight tuning |
| **How** | Select type → style preset → hero → layout/filters/appearance toggles → Save. Hero eyebrow / title / lead left blank show the default in grey. Page sections → Trusted partners strip edits the strip titles (needs Site Copy access) |
| **Public** | Listing chrome at `/projects`, `/products`, `/services` |
| **DB** | `catalog_page_settings`; hero defaults and partner strip text in `theme_settings.site_copy` (`catalog`, `socialProof`) |

Presets: `classic`, `premium`, `glass`, `minimal`, `bold-corporate`. Hero falls back to featured items if none selected.

### Blog — `/admin/resources`

| | |
|---|---|
| **Why** | SEO guides and engineering credibility |
| **When** | Publish technical checklists and articles; change how the blog looks |
| **How** | **Articles**: search and filter (Live / Drafts / Hidden / Featured), ★ to feature, Duplicate, + New article → title (slug follows it) → optional starter outline (How-to, Checklist, Case study, News, Comparison) → write in the **visual editor**, which looks like the published article: `/` opens the block menu (headings, lists, steps timeline, pull quote, note / tip / warning / verdict boxes, FAQ, image, YouTube, table, button, divider, code); selecting text shows bold / italic / link / heading; paste from Google Docs, Word or Markdown keeps the formatting; pasted or dropped images upload to Media; click an image to size it (inset / column / wide / full), caption it and write its alt text; Focus mode; HTML source view; clickable outline, word count and reading time. Side panel: **Readiness** score with one-click fixes (summary from the intro, takeaways from the sections, tags found in the text, format from the title, alt text from captions / file names, cover from the first image), status and date, visible, featured, format, layout override, cover (empty = first body image), tags, author, and *This article's look* (accent, width, drop cap, each reader tool on / off / blog default). Drafts autosave; a browser copy is offered back after a closed tab; Ctrl+S saves → Preview ↗ (12-hour private link, works for drafts) → Publish. **Design**: blog page design (Classic, Editorial, Bento, Signal) and article layout (Technical brief, Focus, Immersive feature) with live wireframes; **article style** (accent colour, text width, text size, heading font, drop cap) with a live sample; what every article shows (progress bar, contents, takeaways, author, share, previous / next, related count, side CTA, CTA band); labels; default author; CTA copy. *Save & apply colours* recolours the /blog sections for the chosen design. **Page sections**: the /blog CMS page (hero, featured, topics, feed, CTA); each section follows the blog design unless its own *Design* picks another |
| **Public** | `/blog`, `/blog/{slug}` (+ `?preview=1&token=…` for drafts) + BlogPosting JSON-LD, FAQPage JSON-LD when the article has FAQ blocks; external links open in a new tab; `/resources/*` redirects to `/blog/*` |
| **DB** | `resource_posts` incl. `display_json` per-article overrides (columns self-heal; `scripts/migrate-blog-design.sql` for manual setups), `theme_settings` key `blog` (incl. `style`), CMS page `blog` |
| **Access** | Articles and Design need *Blog*; Page sections and *apply colours* need *Pages* |

### Press — `/admin/press`

| | |
|---|---|
| **Why** | Newsroom separate from long-form guides |
| **When** | Announcements, milestones |
| **How** | Create post → excerpt, body, source URL → Publish |
| **Public** | `/press`, `/press/{slug}` |
| **DB** | `press_posts` (wave3 migration) |

### Testimonials — `/admin/testimonials`

| | |
|---|---|
| **Why** | Social proof + AggregateRating JSON-LD |
| **When** | Post-project quotes; contact strip |
| **How** | Author, role, company, rating, quote → Publish/featured |
| **Public** | Contact strip; `GET /api/public/testimonials` |
| **DB** | `site_testimonials` |

### Site Settings — `/admin/site-settings`

| | |
|---|---|
| **Why** | Single source for identity, contact, address, analytics |
| **When** | Launch; rebrand; enable analytics |
| **How** | Company, logo, phones, emails, WhatsApp, social, address & SLA. Analytics & cookies: GA4 / Plausible, consent switches, and the cookie banner and `/cookies` wording (wording needs Site Copy access). Header and footer options: Header & Footer. Default meta / share image: SEO. CRM webhook: Forms & CRM. Heading levels and eyebrow sizes: Theme Studio → Typography |
| **Public** | Header, Footer, JSON-LD, mail, `/thank-you`, `/sla`, cookie banner, `/cookies` |
| **DB** | `theme_settings.site`; cookie wording in `theme_settings.site_copy` |

**Enquiry email:** Email → Connection (Microsoft 365 or SMTP), team notify list in Email → Variables, visitor auto-reply on/off per template in Email → Templates.

### Site Copy — `/admin/site-copy` *(admin write)*

| | |
|---|---|
| **Why** | White-label marketing strings without code changes |
| **When** | New client; toggle tools/locales/partners; edit wizard/calculator copy |
| **How** | Tabs (`?tab=`): Hub pages, Features, Hero height, Tools, Locales, Industries data / Locations data (JSON). Switching tabs keeps unsaved edits; one Save covers all tabs. Header/footer labels: Header & Footer → Labels. Page titles: SEO. Enquiry pop-up and thank-you: Forms & CRM. Catalog page headings and partner strip: Catalog Settings. Cookie banner and `/cookies` text: Site Settings → Analytics & cookies |
| **Public** | All chrome; `GET /api/public/site-copy` |
| **DB** | `site_copy`, `industries`, `locations` |

**Feature flags:**

| Flag | Effect |
|------|--------|
| `toolsEnabled` | `/tools/*`; Talk menu links |
| `localesEnabled` | `/hi`, `/kn` |
| `partnersEnabled` | Partner portal |

### Header & Footer — `/admin/header-footer` *(was `/admin/nav`)*

| | |
|---|---|
| **Why** | Everything in the site header and footer on one screen |
| **When** | Launch; new hub; rebrand; reset corrupted nav |
| **How** | Tabs: Menus (seed header/footer → nested columns/links → ↑↓ reorder), Header and Footer (Site Settings), Labels (Site Copy). Each tab needs its own permission |
| **Public** | Header/Footer; `GET /api/public/nav` |
| **DB** | `nav_items`, `theme_settings.site`, `theme_settings.site_copy` |

### Theme Studio — `/admin/theme` *(admin publish)*

| | |
|---|---|
| **Why** | Brand theming without editing globals.css |
| **When** | Rebrand; client CSS overrides |
| **How** | Tabs: Colours & layout (tokens → Save), Typography (type scale, heading levels, eyebrow sizes → one Save; levels and eyebrows also need Site Settings permission), Site CSS (draft → Publish; optional sync to disk). Email accent follows the Orange brand colour unless Email sets its own |
| **Public** | `/api/public/theme.css`; heading levels / eyebrow sizes via site settings |
| **DB** | `tokens`, `css_overrides`, `theme_settings.site` (heading levels, eyebrow sizes) |

### New Client — `/admin/new-client` *(admin)*

| | |
|---|---|
| **Why** | Fast white-label onboarding on cloned snapshot |
| **When** | After `db:import` on new environment |
| **How** | Brand wizard → reset Site Copy/tokens → optional demo seed → Theme + Site Copy |
| **DB** | `theme_settings`; optionally all seeded tables |

### Enquiries — `/admin/enquiries`

| | |
|---|---|
| **Why** | Unified lead inbox |
| **When** | Daily triage; resume download; CSV export |
| **How** | Filter status → notes → closed; careers resume via secure admin API |
| **Public** | Fed by contact, careers, catalog, callback APIs |
| **DB** | `enquiries` |

### Forms & CRM — `/admin/forms`

| | |
|---|---|
| **Why** | How leads are collected and where they go, in one place |
| **When** | Subject options; reorder; reword the pop-up or thank-you page; connect a CRM |
| **How** | Tabs: Form fields (`enquiry_default` → fields ↑↓, labels, required), Pop-up & thank-you (Site Copy), CRM (Site Settings: webhook, which submission kinds to send, test send) |
| **Public** | `GET /api/public/forms/enquiry`; `/thank-you`; CRM webhook after each enabled submission |
| **DB** | `form_definitions`, `form_fields`, `theme_settings.site_copy`, `theme_settings.site` |

### Newsletter — `/admin/newsletter` *(admin)*

| | |
|---|---|
| **Why** | Footer subscribe list |
| **When** | Export for campaigns |
| **Public** | `POST /api/public/newsletter` |
| **DB** | `newsletter_subscribers` |

### Media — `/admin/media`

| | |
|---|---|
| **Why** | Upload once, reuse everywhere |
| **When** | Brand assets; section/inventory image pick |
| **How** | Upload → alt/tags → copy URL → Browse in editors |
| **Public** | `/assets/images/…`, `/assets/svg/…`, `/assets/video/…` |
| **DB** | `media_assets` + disk scan |

Visitor uploads (resumes) under `/assets/uploads/` — **not** in library; blocked from direct URLs.

### SEO — `/admin/seo` *(redirects were `/admin/redirects`)*

| | |
|---|---|
| **Why** | Search appearance and SEO preservation on migration |
| **When** | Launch; legacy HTML; manual moves |
| **How** | Tabs: Defaults (Site Settings), Page titles (Site Copy), Redirects (from_path → to_path, status, enabled). Renaming a published page, catalog item, resource or press post adds its 301 automatically |
| **Public** | Meta tags; redirects applied in `proxy.ts` (~30s cache) |
| **DB** | `redirects`, `theme_settings.site`, `theme_settings.site_copy` |

### Partners — `/admin/partners` *(admin)*

| | |
|---|---|
| **Why** | Dealer document portal |
| **When** | Onboard distributor |
| **Public** | `/partner/login`, `/partner` |
| **DB** | `partner_users`, `partner_documents` |

### Users — `/admin/users` *(admin)*

| | |
|---|---|
| **Why** | Delegate editing without full admin access |
| **When** | Add team; rotate credentials; remove leavers |
| **How** | Team & Access: search, filter by access type or role, last sign-in per user. One side panel for add/edit: name, email, access (Role-based + role, or Full admin; shows the screens the role opens), password (Generate + strength meter). A new password signs the user out everywhere; Remove signs them out at once |
| **DB** | `admin_users` |

Seed default admin (login page) only works on first run, while `admin_users` is empty.

### Roles & permissions — `/admin/roles` *(admin)*

| | |
|---|---|
| **Why** | Reusable screen sets per team |
| **When** | New team; grant/revoke a screen for everyone in a role; retire a role |
| **How** | New role or Duplicate → unique name, description, per-group screen switches (Select all / Clear). Edits apply to members on their next click. Full Admin is locked; Editor's screens are editable but not its name. Deleting a role with members asks which role to move them to |
| **DB** | `admin_roles`, `admin_users` |

Users, Roles, Email and New Client are full-admin only and can never be granted to a role.

### Account — `/admin/account`

| | |
|---|---|
| **Why** | Self-service password change (open to every signed-in user) |
| **When** | After first sign-in or db:import |
| **How** | Changing your password keeps this session and signs out your other sessions |

---

## Playbooks

### First-time go-live

1. schema.sql + migrations
2. Seed admin → sign in
3. Dashboard bootstrap
4. Site Settings (real details) + Email → Variables (team notify list)
5. Navigation seed
6. Inventory seed → publish → Catalog Settings
7. Test enquiry + SMTP

### Edit homepage

Pages → Home → sections → Preview → Publish.

### Publish case study

Inventory → case study + gallery → Published → verify `/{type}/{slug}`.

### Handle lead

Enquiries → New → notes → Closed → export CSV.

### White-label client

`db:export` → `db:import` → New Client → Theme → Site Copy → replace assets.

### Re-seed safely

**Always delete first:** Clear sections / Clear nav / Delete all {type}s → Seed.

---

## Public features (admin-adjacent)

These public routes are configured from admin modules:

| Feature | Admin config | Public route |
|---------|--------------|--------------|
| Calculators | Site Copy + `toolsEnabled` | `/tools/ups-calculator`, `/tools/solar-roi`, `/tools/solution-finder` |
| Locales | Site Copy + `localesEnabled` | `/hi`, `/kn` |
| Industries | Site Copy JSON + Pages seed | `/industries`, `/industries/{slug}` |
| Locations | Site Copy JSON | `/locations`, `/locations/{slug}`, city×service matrix |
| SLA dashboard | Site Settings `slaMetricsJson` | `/sla` |
| Search | — | `/search` |
| Cookie policy | Site Settings → Analytics & cookies | `/cookies` |
| Careers | Pages seed + Forms | `/careers` (resume upload → enquiries) |

### Analytics & cookies

Site Settings → Analytics & cookies: GA4, Plausible, `analyticsConsentRequired`, `marketingConsentEnabled`, and the banner / `/cookies` wording. Cookie banner gates scripts.

### Form protection

Honeypot + **6 submissions / 15 min / IP**. Optional Turnstile.

### SEO

Per-page SEO fields; site-wide defaults; `/sitemap.xml`, `/robots.txt`; Organization JSON-LD.

### Wave 3 modules

CRM webhook, partner portal, video case studies, availability/lead time, press/newsroom, PWA, A/B header CTA, city×service SEO pages.

---

## API quick reference

### Admin (cookie auth)

| Path | Purpose |
|------|---------|
| `/api/admin/dashboard` | Stat counts |
| `/api/admin/setup`, `/setup/bootstrap` | Checklist + seeds |
| `/api/admin/pages`, `/pages/[id]/sections` | CMS |
| `/api/admin/catalog`, `/catalog/seed` | Inventory |
| `/api/admin/catalog-settings` | Listing config |
| `/api/admin/nav`, `/nav/seed` | Navigation |
| `/api/admin/site-settings` | Site identity |
| `/api/admin/site-copy` | Marketing copy (PUT admin) |
| `/api/admin/theme` | Tokens + CSS |
| `/api/admin/enquiries` | Lead inbox |
| `/api/admin/media` | Asset library |
| `/api/admin/resources`, `/press`, `/testimonials` | Editorial (`/resources/{id}/preview` signs a draft link) |
| `/api/admin/blog-settings`, `/blog-settings/apply-hub` | Blog designs; recolour the /blog sections |
| `/api/admin/redirects`, `/newsletter`, `/partners`, `/users` | Platform (admin) |
| `/api/admin/search` | Sitewide keyword locator across MySQL and deployment files (admin) |

### Public (no auth)

| Path | Purpose |
|------|---------|
| `GET /api/public/pages/[slug]` | CMS content |
| `GET /api/public/catalog/[type]`, `[type]/[slug]` | Catalog |
| `GET /api/public/nav`, `/site-settings`, `/site-copy` | Chrome |
| `GET /api/public/theme.css` | Theme |
| `POST /api/public/enquiries`, `/careers/apply`, `/callback`, `/newsletter` | Forms |

---

## Seed sections reference

| Page | Sections included |
|------|-------------------|
| **Home** | hero, eco, stats, why, capability bands, experts, timeline, projects teaser, industries, testimonials, partners, cert teaser, CTA |
| **Contact** | hero, quick contact, how-we-help, locations, enquiry form |
| **Careers** | hero, culture, life-at-zigma, why, jobs, internship, benefits, apply form |
| **Certifications** | hero, OEM marquee, CTA |
| **Privacy / Terms** | hero, rich text, CTA |

---

## File reference

| Concern | Path |
|---------|------|
| Auth proxy | `src/proxy.ts` |
| Admin shell | `src/app/(admin)/admin/layout.tsx` |
| Screens, sidebar groups, RBAC | `src/lib/admin-screens.ts` |
| Hub tabs (`?tab=`) | `src/lib/admin-hub-tabs.ts`, `src/components/admin/AdminHub.tsx` |
| Quick-find | `src/components/admin/AdminQuickFind.tsx` |
| Sitewide search | `src/app/(admin)/admin/search/page.tsx`, `src/lib/sitewide-search.ts` |
| Page section list | `src/components/admin/PageSectionsManager.tsx` |
| Section editor | `src/components/admin/SectionEditor.tsx`; page-family editors resolved by `src/components/admin/section-families.ts` |
| Section editor kit | `src/components/admin/section-kit` — fields (`controls`), groups, media, shared blocks (header, background media, split layout, card style, paragraphs) and `createSectionFamilyEditor` |
| In-app guide | `src/app/(admin)/admin/guide/page.tsx` |
| KVM 2 production guide | `src/app/(admin)/admin/guide/hostinger-prod/page.tsx` |
| justxsystems PreProd guide | `src/app/(admin)/admin/guide/justxsystems/page.tsx` |
| Guide data | `src/lib/admin-guide.ts`, `src/lib/admin-guide-modules.ts`, `src/lib/admin-guide-hostinger-prod.ts`, `src/lib/admin-guide-justxsystems.ts` |
| CMS | `src/lib/cms.ts`, `src/lib/cms-types.ts` |
| Catalog | `src/lib/catalog.ts`, `src/lib/catalog-case-study.ts` |
| Site settings | `src/lib/site-settings.ts` |
| Site copy | `src/lib/site-copy.ts` |
| Schema | `scripts/schema.sql` |
| DB transfer | `scripts/db-export.mjs`, `scripts/db-import.mjs` |

---

## Original requirements checklist

| Request | Status |
|---------|--------|
| Homepage styling parity with static CSS | Done |
| Independent `/admin` portal | Done |
| MySQL (`mysql2`) | Done |
| Auth gate via `src/proxy.ts` | Done |
| Inventory (projects/products/services) | Done |
| Page CMS + seeds + preview | Done |
| Theme / CSS overrides | Done |
| Forms & enquiries | Done |
| Media library | Done |
| Navigation CMS → Header/Footer | Done |
| Site settings / highly configurable | Done |
| In-app admin guide | Done — `/admin/guide` |
| Hostinger KVM 2 production playbook | Done — `/admin/guide/hostinger-prod` |

Legacy `public/*.html` redirect to App Router routes via `proxy.ts` and Redirects admin.
