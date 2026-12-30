import type { ScrubRow, ScrubSilhouette, ScrubType } from '~/composables/useScrubsData';
import { slugifySilhouetteId } from '~/utils/scrubImageUpload';

export const SCRUBS_SITE_URL = 'https://art3k.org';

export function toColorSlug(raw: string): string {
    return raw
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function getSilhouetteUrlSlug(
    sil: Pick<ScrubSilhouette, 'id' | 'fitKey'> | null | undefined
): string | null {
    if (!sil) return null;
    return slugifySilhouetteId(sil.fitKey || sil.id) || null;
}

export function buildScrubPath(
    type: ScrubType,
    silhouetteSlug?: string | null,
    colorKey?: string | null
): string {
    const parts: string[] = ['/scrubs', type];
    if (silhouetteSlug) {
        const silSlug = slugifySilhouetteId(silhouetteSlug);
        if (silSlug) parts.push(silSlug);
    }
    if (colorKey) {
        const colSlug = toColorSlug(colorKey);
        if (colSlug) parts.push(colSlug);
    }
    return parts.join('/');
}

export function buildScrubAbsoluteUrl(
    type: ScrubType,
    silhouetteSlug?: string | null,
    colorKey?: string | null
): string {
    return `${SCRUBS_SITE_URL}${buildScrubPath(type, silhouetteSlug, colorKey)}`;
}

export function findSilhouetteBySegment(
    silhouettes: ScrubSilhouette[],
    rawSegment: string | undefined | null
): ScrubSilhouette | null {
    const clean = rawSegment?.trim();
    if (!clean) return null;
    const lower = clean.toLowerCase();
    const slug = slugifySilhouetteId(clean);

    return (
        silhouettes.find(
            (s) =>
                s.fitKey.trim().toLowerCase() === lower ||
                slugifySilhouetteId(s.fitKey) === slug ||
                s.id.toLowerCase() === lower ||
                s.id.toLowerCase() === slug
        ) ?? null
    );
}

export function findVariantBySegment(
    variants: ScrubRow[],
    rawSegment: string | undefined | null
): ScrubRow | null {
    const clean = rawSegment?.trim();
    if (!clean) return null;
    const lower = clean.toLowerCase();
    const slug = toColorSlug(clean);

    return (
        variants.find(
            (v) =>
                v.color_key.toLowerCase() === lower ||
                toColorSlug(v.color_key) === slug ||
                v.color_name.trim().toLowerCase() === lower ||
                toColorSlug(v.color_name) === slug
        ) ?? null
    );
}