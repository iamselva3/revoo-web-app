import React, { useEffect, useMemo, useState } from 'react';
import { resolveImageUrl } from '../../api/client';

interface BrandLogoProps {
  name: string;
  slug?: string;
  logoUrl?: string;
  className?: string;
}

/**
 * Brand logo that never renders as an empty box: tries the configured logo, then the bundled
 * copy by slug (e.g. "google-pixel" → google.png), and finally a clean typographic wordmark.
 */
const MONOCHROME_DARK_LOGOS = new Set([
  'apple',
  'poco',
  'realme',
  'iqoo',
  'nothing',
  'infinix',
  'sony',
  'cmf',
  'honor',
  'tcl',
  'nubia',
  'asus',
  'dell',
  'hp',
  'acer',
]);

export const BrandLogo: React.FC<BrandLogoProps> = ({ name, slug = '', logoUrl, className = '' }) => {
  const candidates = useMemo(() => {
    const list: string[] = [];
    const s = slug.toLowerCase();
    const cleanUrl = (logoUrl || '').toLowerCase().split('?')[0];
    const isDefaultSeedLogo = !logoUrl || (s && cleanUrl.endsWith(`/uploads/brands/${s}.png`));

    // Prefer fresh high-resolution bundled logos for default seeded brands (bypasses stale CDN caches)
    if (s && isDefaultSeedLogo) {
      list.push(`/uploads/brands/${s}.png?v=2`);
    }
    if (logoUrl) {
      if (logoUrl.startsWith('/uploads/')) list.push(`${logoUrl}${logoUrl.includes('?') ? '' : '?v=2'}`);
      list.push(resolveImageUrl(logoUrl));
    }
    if (s) {
      list.push(`/uploads/brands/${s}.png?v=2`);
      if (s.includes('-')) list.push(`/uploads/brands/${s.split('-')[0]}.png?v=2`);
    }
    return Array.from(new Set(list));
  }, [logoUrl, slug]);

  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [candidates]);

  const invertInDark = MONOCHROME_DARK_LOGOS.has(slug.toLowerCase()) || MONOCHROME_DARK_LOGOS.has(name.toLowerCase());

  if (index >= candidates.length) {
    return (
      <span
        className={`flex items-center justify-center text-center font-extrabold leading-none tracking-tight text-[#1f1147] dark:text-white ${className}`}
        style={{ fontSize: name.length > 8 ? '0.8rem' : '0.95rem' }}
        aria-label={name}
      >
        {name}
      </span>
    );
  }

  return (
    <img
      src={candidates[index]}
      alt={`${name} logo`}
      loading="lazy"
      draggable={false}
      onError={() => setIndex((i) => i + 1)}
      className={`object-contain ${invertInDark ? 'dark:brightness-0 dark:invert' : ''} ${className}`}
    />
  );
};
