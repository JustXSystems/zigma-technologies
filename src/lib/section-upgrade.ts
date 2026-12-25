import { upgradeCareersSection } from '@/lib/careers-sections';
import { upgradeCertsSection } from '@/lib/certifications-sections';
import { upgradeContactSection } from '@/lib/contact-sections';
import { upgradeHomeSection } from '@/lib/home-sections';
import { upgradeIndustriesSection } from '@/lib/industries-sections';
import { upgradeIndustryPageSection } from '@/lib/industry-page-sections';
import { upgradePrivacySection } from '@/lib/privacy-sections';
import { upgradeTermsSection } from '@/lib/terms-sections';

export type ClassicSectionUpgrade = { type: string; content: Record<string, unknown> };

/** Convert a classic CMS section on this page to its configurable editor type, keeping saved content. */
export function upgradeClassicSection(
  pageSlug: string | undefined,
  type: string,
  content: Record<string, unknown>,
  sectionKey?: string | null
): ClassicSectionUpgrade | null {
  const slug = (pageSlug || '').trim();
  if (slug === 'home') return upgradeHomeSection(type, content);
  if (slug === 'contact') return upgradeContactSection(type, content);
  if (slug === 'careers') return upgradeCareersSection(type, content, sectionKey);
  if (slug === 'certifications') return upgradeCertsSection(type, content);
  if (slug === 'privacy') return upgradePrivacySection(type, content);
  if (slug === 'terms') return upgradeTermsSection(type, content);
  if (slug === 'industries') return upgradeIndustriesSection(type, content);
  if (slug.startsWith('industries-')) return upgradeIndustryPageSection(type, content, slug);
  return null;
}
