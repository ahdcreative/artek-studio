import type { ComputedRef } from 'vue';
import {
    SCRUB_TYPE_MAP,
    type ScrubRow,
    type ScrubSilhouette,
    type ScrubType
} from '~/composables/useScrubsData';
import { detectImageSilhouetteFolder } from '~/utils/scrubImageUpload';
import {
    buildScrubAbsoluteUrl,
    getSilhouetteUrlSlug,
    SCRUBS_SITE_URL
} from '~/utils/scrubUrls';

const DEFAULT_THEME_COLOR = '#0891b2';

interface UseScrubSeoOptions {
    type: ComputedRef<ScrubType>;
    meta: ComputedRef<(typeof SCRUB_TYPE_MAP)[ScrubType]>;
    variants: ComputedRef<ScrubRow[]>;
    silhouettes: ComputedRef<ScrubSilhouette[]>;
    activeSilhouette: ComputedRef<ScrubSilhouette | null>;
    activeVariant: ComputedRef<ScrubRow | null>;
    isCollectionView: ComputedRef<boolean>;
    hasExplicitColor: ComputedRef<boolean>;
}

function toAbsoluteUrl(raw: string | undefined | null): string | undefined {
    const clean = raw?.trim();
    if (!clean) return undefined;
    if (/^https?:\/\//i.test(clean)) return clean;
    return `${SCRUBS_SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

export function useScrubSeo(options: UseScrubSeoOptions) {
    const { lang } = useLocale();

    const knownSilhouetteFolders = computed(() => {
        const ids = new Set<string>();
        for (const s of options.silhouettes.value) {
            if (s.id) ids.add(s.id);
            const fitSlug = getSilhouetteUrlSlug(s);
            if (fitSlug) ids.add(fitSlug);
        }
        return Array.from(ids);
    });

    const ogImage = computed<string | undefined>(() => {
        const type = options.type.value;
        const variant = options.activeVariant.value;
        const sil = options.activeSilhouette.value;

        if (!options.isCollectionView.value && variant) {
            if (sil) {
                const targetFolders = new Set(
                    [sil.id.toLowerCase(), getSilhouetteUrlSlug(sil)?.toLowerCase()].filter(Boolean)
                );
                const matched = variant.images.find((url) => {
                    const folder = detectImageSilhouetteFolder(url, type, knownSilhouetteFolders.value);
                    return folder !== null && targetFolders.has(folder.toLowerCase());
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

    // Canonical sempre sul padre: Categoria -> Categoria, Modello/Colore -> Modello padre (o Categoria se senza modelli)
    const canonicalUrl = computed(() => {
        if (options.isCollectionView.value) {
            return buildScrubAbsoluteUrl(options.type.value);
        }
        return buildScrubAbsoluteUrl(
            options.type.value,
            getSilhouetteUrlSlug(options.activeSilhouette.value),
            null
        );
    });

    // og:url punta all'URL esatto condiviso (incluso il colore) per anteprime social mirate
    const shareUrl = computed(() => {
        if (options.isCollectionView.value) {
            return buildScrubAbsoluteUrl(options.type.value);
        }
        return buildScrubAbsoluteUrl(
            options.type.value,
            getSilhouetteUrlSlug(options.activeSilhouette.value),
            options.hasExplicitColor.value ? (options.activeVariant.value?.color_key ?? null) : null
        );
    });

    const pageTitle = computed(() => {
        const isIt = lang.value === 'it';
        const base = isIt ? options.meta.value.titleIt : options.meta.value.titleEn;
        const count = options.variants.value.length;

        if (options.isCollectionView.value) {
            const suffix = count > 0 ? ` (${count} ${isIt ? 'Colori' : 'Colors'})` : '';
            return `${base}${suffix} · Artek Medical`;
        }

        const variant = options.activeVariant.value;
        const colorName = isIt ? variant?.color_name_it : variant?.color_name;
        const fitLabel = options.activeSilhouette.value?.fitKey;

        if (options.hasExplicitColor.value && colorName && fitLabel) {
            return `${base} — ${colorName} · ${fitLabel} | Artek Medical`;
        }
        if (options.hasExplicitColor.value && colorName) {
            return `${base} — ${colorName} · Artek Medical`;
        }
        if (fitLabel) {
            const suffix = count > 0 ? ` (${count} ${isIt ? 'Colori' : 'Colors'})` : '';
            return `${base} — ${fitLabel}${suffix} · Artek Medical`;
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
        const colorName = options.hasExplicitColor.value
            ? isIt
                ? variant?.color_name_it
                : variant?.color_name
            : undefined;
        const fitLabel = options.activeSilhouette.value?.fitKey;
        const fitsList = variant?.fits.length ? variant.fits.join(', ') : '';

        return isIt
            ? [
                fitLabel,
                colorName,
                colorCount > 0 ? `${colorCount} colori clinici` : '',
                !fitLabel ? fitsList : '',
                '100% Gratis per inZOI su Artek Medical.'
            ]
                .filter(Boolean)
                .join(' · ')
            : [
                fitLabel,
                colorName,
                colorCount > 0 ? `${colorCount} clinical colors` : '',
                !fitLabel ? fitsList : '',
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
        const fitLabel = options.activeSilhouette.value?.fitKey;
        const details = [fitLabel, colorName].filter(Boolean).join(' · ');
        return details ? `${base} — ${details} (inZOI CC)` : `${base} (inZOI CC)`;
    });

    const embedThemeColor = computed(() => {
        if (
            !options.isCollectionView.value &&
            options.hasExplicitColor.value &&
            options.activeVariant.value?.color_hex
        ) {
            return options.activeVariant.value.color_hex;
        }
        return DEFAULT_THEME_COLOR;
    });

    useHead({
        link: [{ rel: 'canonical', href: canonicalUrl }]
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