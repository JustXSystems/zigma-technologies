import type { NavItem } from '@/lib/nav-types';
import type { FooterColumn } from '@/lib/nav-tree';

/** On-disk filename under public/assets/pdf (typo in filename is intentional). */
export const COMPANY_PROFILE_FILENAME = 'Zigma Technologies_Compony Profile.pdf';

/** Public href for the company profile PDF download. */
export const COMPANY_PROFILE_HREF = `/assets/pdf/${encodeURIComponent(COMPANY_PROFILE_FILENAME)}`;

export const COMPANY_PROFILE_LABEL = 'Company Profile';

/** Suggested Save-As name when the browser honors the download attribute. */
export const COMPANY_PROFILE_DOWNLOAD_NAME = 'Zigma-Technologies-Company-Profile.pdf';

export function isCompanyProfileHref(href?: string | null): boolean {
  if (!href) return false;
  try {
    const path = decodeURIComponent(href.split('?')[0] || '');
    return /\/assets\/pdf\/Zigma Technologies_Compony Profile\.pdf$/i.test(path);
  } catch {
    return /Compony[_ ]Profile\.pdf/i.test(href);
  }
}

export function isPdfHref(href?: string | null): boolean {
  if (!href) return false;
  return /\.pdf(?:$|[?#])/i.test(href);
}

/** Anchor props for PDF / company-profile downloads. */
export function downloadLinkProps(href?: string | null): {
  download?: string | boolean;
  target?: '_blank';
  rel?: string;
} {
  if (!isPdfHref(href)) return {};
  return {
    download: isCompanyProfileHref(href) ? COMPANY_PROFILE_DOWNLOAD_NAME : true,
    target: '_blank',
    rel: 'noopener noreferrer',
  };
}

function hasCompanyProfileLink(links: Array<{ label?: string; href?: string }>): boolean {
  return links.some(
    (l) =>
      (l.label || '').trim().toLowerCase() === COMPANY_PROFILE_LABEL.toLowerCase()
      || isCompanyProfileHref(l.href)
  );
}

/** Ensure Who We Are → Company includes Company Profile (once). */
export function ensureCompanyProfileInHeaderNav(nav: NavItem[]): NavItem[] {
  const link = { label: COMPANY_PROFILE_LABEL, href: COMPANY_PROFILE_HREF };

  if (nav.some((item) => item.mega?.some((col) => hasCompanyProfileLink(col.links)))) {
    return nav;
  }

  return nav.map((item) => {
    if (!item.mega?.length) return item;
    if (!/^who we are$/i.test(item.label.trim())) return item;

    let injected = false;
    const mega = item.mega.map((col) => {
      if (injected || !/^company$/i.test(col.heading.trim())) return col;
      injected = true;
      return { ...col, links: [...col.links, link] };
    });

    if (injected) return { ...item, mega };

    return {
      ...item,
      mega: [...item.mega, { heading: 'Company', headingHref: '/careers', links: [link] }],
    };
  });
}

/** Ensure footer Company column includes Company Profile. */
export function ensureCompanyProfileInFooterColumns(columns: FooterColumn[]): FooterColumn[] {
  if (!columns.length) return columns;

  const link = {
    id: -91001,
    label: COMPANY_PROFILE_LABEL,
    href: COMPANY_PROFILE_HREF,
  };

  let foundCompany = false;
  const next = columns.map((col) => {
    if (!/^company$/i.test(col.heading.trim())) return col;
    foundCompany = true;
    if (hasCompanyProfileLink(col.links)) return col;
    return { ...col, links: [...col.links, link] };
  });

  if (foundCompany) return next;

  // No Company column — add after first column if present
  return [
    ...next.slice(0, 1),
    { id: -91000, heading: 'Company', links: [link] },
    ...next.slice(1),
  ];
}
