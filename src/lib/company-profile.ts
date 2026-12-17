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

/** Anchor props for PDF / company-profile downloads (footer or any CMS link). */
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
