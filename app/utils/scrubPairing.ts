import type { ScrubRow, ScrubSilhouette, ScrubType, ScrubTypeMeta } from '~/composables/useScrubsData';
import { slugifySilhouetteId } from '~/utils/scrubImageUpload';

export const SCRUB_FALLBACK_IMAGE =
    'https://ocdecyadzyawkreibjxn.supabase.co/storage/v1/object/public/previews/scrubs/editorial/top-black-tucked.webp';

export const LIMITED_PREVIEW_COUNT = 10;

export const PAIRING_MAP: Record<ScrubType, ScrubType[]> = {
    top: ['bottom', 'outerwear', 'lab-coat', 'footwear'],
    bottom: ['top', 'underscrub', 'lab-coat', 'footwear'],
    underscrub: ['top', 'bottom', 'outerwear', 'footwear'],
    'lab-coat': ['top', 'bottom', 'footwear'],
    outerwear: ['top', 'bottom', 'footwear'],
    footwear: ['bottom', 'top', 'lab-coat']
};

export interface WearItWithRowItem {
    type: ScrubType;
    meta: ScrubTypeMeta;
    active: ScrubRow;
    preview: string;
    isIcon: boolean;
    title: string;
    productUrl: string;
    downloadUrl: string;
    availableFits: string[];
    activeFit: string;
    matchKind: 'exact' | 'close' | null;
    coreVariants: ScrubRow[];
    visibleLimitedVariants: ScrubRow[];
    hiddenLimitedCount: number;
    isLimitedExpanded: boolean;
    hasCollapsibleLimited: boolean;
    gradientVariants: ScrubRow[];
    inKit: boolean;
}

const COLOR_STOPWORDS = new Set([
    'short', 'long', 'open', 'closed', 'classic', 'edition',
    'set', 'pack', 'solid', 'ombre', 'clinical', 'medical', 'artek'
]);

function hexToRgb(hex?: string | null): [number, number, number] | null {
    if (!hex) return null;
    const clean = hex.replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
    ];
}

export function hexDistance(a?: string | null, b?: string | null): number {
    const rgbA = hexToRgb(a);
    const rgbB = hexToRgb(b);
    if (!rgbA || !rgbB) return Number.POSITIVE_INFINITY;
    return Math.hypot(rgbA[0] - rgbB[0], rgbA[1] - rgbB[1], rgbA[2] - rgbB[2]);
}

export function tokenizeColor(raw?: string | null): string[] {
    if (!raw) return [];
    return raw
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((tok) => tok.length >= 3 && !COLOR_STOPWORDS.has(tok));
}

export function pickMatchingVariant(
    list: ScrubRow[],
    targetKey?: string | null,
    targetName?: string | null,
    targetHex?: string | null
): ScrubRow | null {
    if (list.length === 0) return null;

    const cleanKey = targetKey?.trim().toLowerCase();
    if (cleanKey) {
        const exact = list.find((v) => v.color_key.toLowerCase() === cleanKey);
        if (exact) return exact;
    }

    const tokens = Array.from(new Set([...tokenizeColor(targetKey), ...tokenizeColor(targetName)]));
    if (tokens.length > 0) {
        const matched = list.filter((v) => {
            const cTokens = new Set([...tokenizeColor(v.color_key), ...tokenizeColor(v.color_name)]);
            return tokens.some((tok) => cTokens.has(tok));
        });
        if (matched.length > 0) {
            if (targetHex) {
                matched.sort((a, b) => hexDistance(a.color_hex, targetHex) - hexDistance(b.color_hex, targetHex));
            }
            return matched[0]!;
        }
    }

    if (targetHex) {
        let best: ScrubRow | null = null;
        let bestDist = 55;
        for (const candidate of list) {
            const dist = hexDistance(candidate.color_hex, targetHex);
            if (dist < bestDist) {
                bestDist = dist;
                best = candidate;
            }
        }
        if (best) return best;
    }

    return list[0] ?? null;
}

export function getColorMatchKind(
    variant: ScrubRow,
    targetKey?: string | null,
    targetHex?: string | null
): 'exact' | 'close' | null {
    const cleanKey = targetKey?.trim().toLowerCase();
    if (cleanKey && variant.color_key.toLowerCase() === cleanKey) return 'exact';
    if (targetHex && hexDistance(variant.color_hex, targetHex) <= 45) return 'close';
    return null;
}

export function resolveScrubPreviewImage(
    variant: ScrubRow | null,
    sil: ScrubSilhouette | null,
    fitLabel?: string | null
): string {
    const imgs = variant?.images ?? [];
    if (imgs.length > 0) {
        const candidates = new Set<string>();
        if (sil?.id) candidates.add(`/${sil.id.toLowerCase()}/`);
        if (fitLabel) {
            const slug = slugifySilhouetteId(fitLabel);
            if (slug) candidates.add(`/${slug}/`);
        }
        for (const seg of candidates) {
            const matched = imgs.find((url) => url.toLowerCase().includes(seg));
            if (matched) return matched;
        }
        return imgs[0]!;
    }
    return sil?.image || SCRUB_FALLBACK_IMAGE;
}

export function sliceLimitedVariants(
    allLimited: ScrubRow[],
    active: ScrubRow,
    expanded: boolean,
    previewCount = LIMITED_PREVIEW_COUNT
) {
    let visible = allLimited;
    if (!expanded && allLimited.length > previewCount) {
        const sliced = allLimited.slice(0, previewCount);
        const activeHidden = active.edition === 'limited' && !sliced.some((v) => v.id === active.id);
        visible = activeHidden ? [...allLimited.slice(0, previewCount - 1), active] : sliced;
    }
    return {
        visible,
        hiddenCount: Math.max(0, allLimited.length - visible.length),
        hasCollapsible: allLimited.length > previewCount
    };
}