import type { ComputedRef } from 'vue';
import {
    SCRUB_TYPE_MAP,
    type ScrubRow,
    type ScrubSilhouette,
    type ScrubType
} from '~/composables/useScrubsData';
import { detectImageSilhouetteFolder } from '~/utils/scrubImageUpload';

const SITE_URL = 'https://art3k.org';
const DEFAULT_THEME_COLOR = '#0891b2';

interface UseScrubSeoOptions {
    type: ComputedRef<ScrubType>;
    meta: ComputedRef<(typeof SCRUB_TYPE_MAP)[ScrubType]>;
    variants: ComputedRef<ScrubRow[]>;
    silhouettes: ComputedRef<ScrubSilhouette[]>;
    activeVariant: ComputedRef<ScrubRow | null>;
    isCollectionView: ComputedRef<boolean>;
}

function toAbsoluteUrl(raw: string | undefined | null): string | undefined {
    const clean = raw?.trim();
    if (!clean) return undefined;
    if (/^https?:\/\//i.test(clean)) return clean;
    return `${SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export function useScrubSeo(options: UseScrubSeoOptions) {
    const route = useRoute();
    const { lang } = useLocale();

    const knownSilhouetteIds = computed(() => options.silhouettes.value.map((s) => s.id));

    const activeSilhouette = computed<ScrubSilhouette | null>(() => {
        const rawFit = route.query.fit;
        if (typeof rawFit !== 'string' || !rawFit.trim()) return null;
        const needle = rawFit.trim().toLowerCase();
        return (
            options.silhouettes.value.find(
                (s) => s.fitKey.toLowerCase() === needle || s.id.toLowerCase() === needle
            ) ?? null
        );
    });

    const ogImage = computed<string | undefined>(() => {
        const type = options.type.value;
        const variant = options.activeVariant.value;
        const sil = activeSilhouette.value;

        if (!options.isCollectionView.value && variant) {
            if (sil) {
                const matched = variant.images.find((url) => {
                    const folder = detectImageSilhouetteFolder(url, type, knownSilhouetteIds.value);
                    return folder !== null && folder.toLowerCase() === sil.id.toLowerCase();
                });
                if (matched) return toAbsoluteUrl(matched);
            }
            return toAbsoluteUrl(
                variant.images[0] || sil?.image || options.silhouettes.value[0]?.image
            );
        }

        return toAbsoluteUrl(
            sil?.image ||
            options.silhouettes.value[0]?.image ||
            options.variants.value[0]?.images[0]
        );
    });

    const shareUrl = computed(() => {
        const params = new URLSearchParams();
        if (activeSilhouette.value) {
            params.set('fit', activeSilhouette.value.fitKey);
        }
        if (!options.isCollectionView.value && options.activeVariant.value) {
            params.set('color', options.activeVariant.value.color_key);
        }
        const qs = params.toString();
        return `${SITE_URL}/scrubs/${options.type.value}${qs ? `?${qs}` : ''}`;
    });

    const pageTitle = computed(() => {
        const isIt = lang.value === 'it';
        const base = isIt ? options.meta.value.titleIt : options.meta.value.titleEn;

        if (options.isCollectionView.value) {
            const count = options.variants.value.length;
            const suffix = count > 0 ? ` (${count} ${isIt ? 'Colori' : 'Colors'})` : '';
            return `${base}${suffix} · Artek Medical`;
        }

        const variant = options.activeVariant.value;
        const colorName = isIt ? variant?.color_name_it : variant?.color_name;
        const fitLabel = activeSilhouette.value?.fitKey;

        if (colorName && fitLabel) {
            return `${base} — ${colorName} · ${fitLabel} | Artek Medical`;
        }
        if (colorName) {
            return `${base} — ${colorName} · Artek Medical`;
        }
        return `${base} · Artek Medical`;
    });

    const pageDescription = computed(() => {
        const isIt = lang.value === 'it';
        const baseDesc = isIt
            ? options.meta.value.descriptionIt
            : options.meta.value.descriptionEn;
        const colorCount = options.variants.value.length;

        if (options.isCollectionView.value) {
            const silCount = options.silhouettes.value.length;
            return isIt
                ? `${baseDesc} ${silCount} modelli · ${colorCount} colori clinici · 100% Gratis per inZOI.`
                : `${baseDesc} ${silCount} silhouettes · ${colorCount} clinical colors · 100% Free for inZOI.`;
        }

        const variant = options.activeVariant.value;
        const colorName = isIt ? variant?.color_name_it : variant?.color_name;
        const fitsList = variant?.fits.length ? variant.fits.join(', ') : '';

        return isIt
            ? [
                colorName,
                colorCount > 0 ? `${colorCount} colori clinici` : '',
                fitsList,
                '100% Gratis per inZOI su Artek Medical.'
            ]
                .filter(Boolean)
                .join(' · ')
            : [
                colorName,
                colorCount > 0 ? `${colorCount} clinical colors` : '',
                fitsList,
                '100% Free for inZOI on Artek Medical.'
            ]
                .filter(Boolean)
                .join(' · ');
    });

    const ogImageAlt = computed(() => {
        const isIt = lang.value === 'it';
        const base = isIt ? options.meta.value.titleIt : options.meta.value.titleEn;
        const variant = options.activeVariant.value;
        const colorName = isIt ? variant?.color_name_it : variant?.color_name;
        return colorName ? `${base} — ${colorName} (inZOI CC)` : `${base} (inZOI CC)`;
    });

    const embedThemeColor = computed(() => {
        if (!options.isCollectionView.value && options.activeVariant.value?.color_hex) {
            return options.activeVariant.value.color_hex;
        }
        return DEFAULT_THEME_COLOR;
    });

    useSeoMeta({
        title: pageTitle,
        description: pageDescription,
        ogSiteName: 'Artek Medical',
        ogType: 'website',
        ogTitle: pageTitle,
        ogDescription: pageDescription,
        ogUrl: shareUrl,
        ogImage,
        ogImageAlt,
        twitterCard: 'summary_large_image',
        twitterTitle: pageTitle,
        twitterDescription: pageDescription,
        twitterImage: ogImage,
        themeColor: embedThemeColor
    });
}