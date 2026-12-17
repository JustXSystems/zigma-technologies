/** Default header mega-menu + footer columns for nav CMS seeding */

export type NavSeedNode = {
  label: string;
  href?: string | null;
  meta_json?: Record<string, unknown>;
  children?: NavSeedNode[];
};

/**
 * What We Do links pass catalog filter keys so listings open pre-filtered.
 * - /services?category=<slug>
 * - /products?category=<slug>&tag=<Brand>
 * - /projects?category=<slug>
 * Column headings link to homepage capability sections (no separate “Learn more” rows).
 */
export const HEADER_NAV_SEED: NavSeedNode[] = [
  {
    label: 'Who We Are',
    href: '/#why',
    meta_json: { kind: 'mega' },
    children: [
      {
        label: 'About Us',
        href: '/#why',
        meta_json: { kind: 'column' },
        children: [
          { label: 'About Zigma', href: '/#why' },
          { label: '20+ Years Legacy', href: '/#legacy' },
        ],
      },
      {
        label: 'Standards & proof',
        href: '/certifications',
        meta_json: { kind: 'column' },
        children: [
          { label: 'Certifications', href: '/certifications' },
          { label: 'Quality & Safety', href: '/qualitysafety' },
          { label: 'Case studies', href: '/projects' },
          { label: 'Service levels', href: '/sla' },
          { label: 'Press', href: '/press' },
        ],
      },
      {
        label: 'Company',
        href: '/careers',
        meta_json: { kind: 'column' },
        children: [
          { label: 'Life at Zigma', href: '/careers#why-join-us' },
          { label: 'Careers', href: '/careers' },
          {
            label: 'Company Profile',
            href: '/assets/pdf/Zigma%20Technologies_Compony%20Profile.pdf',
          },
        ],
      },
    ],
  },
  {
    label: 'What We Do',
    href: '/services',
    meta_json: { kind: 'mega', megaClass: 'mega-2x2' },
    children: [
      {
        label: 'Generate',
        href: '/#generate',
        meta_json: { kind: 'column' },
        children: [
          { label: 'Solar EPC Solutions', href: '/solar#epc' },
          { label: 'Solar AMC - O&M', href: '/solar#amc-om' },
          { label: 'Solar Inverters', href: '/solar#inverters' },
        ],
      },
      {
        label: 'Protect',
        href: '/#protect',
        meta_json: { kind: 'column' },
        children: [
          { label: 'UPS Solutions', href: '/products?category=ups-systems' },
          { label: 'ABB UPS', href: '/products?category=ups-systems&tag=ABB' },
          { label: 'APC / Schneider UPS', href: '/products?category=ups-systems&tag=APC' },
          { label: 'UPS AMC Services', href: '/services?category=ups-amc' },
          { label: 'Field Commissioning', href: '/services?category=field-services' },
        ],
      },
      {
        label: 'BESS',
        href: '/bess',
        meta_json: { kind: 'column' },
        children: [
          { label: 'BESS Overview', href: '/bess' },
          { label: 'What we deliver', href: '/bess#solutions' },
          { label: 'Applications', href: '/bess#applications' },
          { label: 'Inside a BESS', href: '/bess#inside' },
          { label: 'Utility-Scale BESS', href: '/products?category=bess' },
          { label: 'Hybrid Solar + BESS', href: '/products?category=studer-hybrid' },
        ],
      },
      {
        label: 'Maintain',
        href: '/maintain',
        meta_json: { kind: 'column' },
        children: [
          { label: 'AMC & O&M Overview', href: '/maintain' },
          { label: 'Our services', href: '/maintain#services' },
          { label: 'How an AMC works', href: '/maintain#process' },
          { label: 'Field Commissioning', href: '/services?category=field-services' },
          { label: 'UPS Repair Support', href: '/services?category=ups-repair' },
          { label: 'Solar O&M', href: '/services?category=solar-om' },
        ],
      },
      {
        label: 'EV Charging',
        href: '/#ev-charging',
        meta_json: { kind: 'column' },
        children: [
          { label: 'EV Infrastructure', href: '/products?category=ev-charging' },
          { label: 'Smart Charging', href: '/products?category=ev-charging&tag=Smart' },
          { label: 'Solar + BESS + EV', href: '/products?category=ev-charging&tag=Solar' },
        ],
      },
      {
        label: 'Engineering',
        href: '/engineering',
        meta_json: { kind: 'column' },
        children: [
          { label: 'Engineering Overview', href: '/engineering' },
          { label: 'Design Studio', href: '/engineering#studio' },
          { label: 'What we engineer', href: '/engineering#services' },
          { label: 'Project brief', href: '/engineering#brief' },
          { label: 'Design & Development', href: '/services?category=engineering-design' },
        ],
      },
      {
        label: 'Expertise',
        href: '/expertise',
        meta_json: { kind: 'column' },
        children: [
          { label: 'Expertise Overview', href: '/expertise' },
          { label: 'Find your problem', href: '/expertise#problems' },
          { label: 'What we work on', href: '/expertise#capabilities' },
          { label: 'Building blocks', href: '/expertise#foundation' },
          { label: 'Technical consultation', href: '/expertise#consultation' },
        ],
      },
    ],
  },
  { label: 'Industries', href: '/industries' },
  { label: 'Projects', href: '/projects' },
  { label: 'Products', href: '/products' },
  { label: 'Services', href: '/services' },
  { label: 'Contact', href: '/contact#contact-form' },
];

export const FOOTER_NAV_SEED: NavSeedNode[] = [
  {
    label: 'Company',
    meta_json: { kind: 'column' },
    children: [
      { label: 'About Zigma', href: '/#why' },
      { label: '20-Year Legacy', href: '/#legacy' },
      { label: 'Careers', href: '/careers' },
      {
        label: 'Company Profile',
        href: '/assets/pdf/Zigma%20Technologies_Compony%20Profile.pdf',
      },
      { label: 'Certifications', href: '/certifications' },
      { label: 'Case studies', href: '/projects' },
      { label: 'Industries', href: '/industries' },
      { label: 'Locations', href: '/locations' },
      { label: 'Press', href: '/press' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    label: 'Capabilities',
    meta_json: { kind: 'column' },
    children: [
      { label: 'Solar Solutions', href: '/solar' },
      { label: 'UPS Solutions', href: '/products?category=ups-systems' },
      { label: 'BESS Systems', href: '/products?category=bess' },
      { label: 'EV Charging', href: '/products?category=ev-charging' },
      { label: 'AMC & O&M Support', href: '/services?category=ups-amc' },
      { label: 'Design & Engineering', href: '/engineering' },
      { label: 'Service levels', href: '/sla' },
    ],
  },
  {
    label: 'Contact',
    meta_json: { kind: 'column' },
    children: [
      { label: '{{phone}}', href: 'tel:{{phone}}' },
      { label: '{{email}}', href: 'mailto:{{email}}' },
      {
        label: 'Emergency Call: {{emergencyPhone}} →',
        href: 'tel:{{emergencyPhone}}',
        meta_json: { className: 'foot-emergency' },
      },
    ],
  },
];
