<script setup lang="ts">
import {
  useAllScrubs,
  type ScrubRow,
  type ScrubType
} from '~/composables/useScrubsData';

definePageMeta({
  layout: 'scrubs'
});

const SITE_URL = 'https://art3k.org';
const { lang } = useLocale();
const { data: allScrubs } = await useAllScrubs();

const rowsByType = computed<Record<ScrubType, ScrubRow[]>>(() => {
  const map: Record<ScrubType, ScrubRow[]> = {
    top: [],
    bottom: [],
    underscrub: [],
    'lab-coat': [],
    outerwear: [],
    footwear: []
  };
  for (const row of allScrubs.value ?? []) {
    if (map[row.type]) {
      map[row.type].push(row);
    }
  }
  return map;
});

const paletteColors = computed<ScrubRow[]>(() => rowsByType.value.top);
const totalSkus = computed(() => (allScrubs.value ?? []).length);

const heroLeftImage = computed(() => {
  const labCoats = rowsByType.value['lab-coat'];
  const shortCoat =
      labCoats.find((r) => r.color_key === 'OpticWhiteShort' && r.images.length > 0) ??
      labCoats.find((r) => r.images.length > 0);
  return shortCoat?.images[0] || '/scrubs/editorial/short-coat-hero.webp';
});

const heroRightImage = computed(() => {
  const tops = rowsByType.value.top;
  const blackTop =
      tops.find((r) => r.color_key === 'Black' && r.images.length > 0) ??
      tops.find((r) => r.images.length > 0);
  return (
      blackTop?.images[4] ||
      blackTop?.images[0] ||
      '/scrubs/editorial/hero-lifestyle-right.webp'
  );
});

function toAbsoluteUrl(raw: string | undefined | null): string | undefined {
  const clean = raw?.trim();
  if (!clean) return undefined;
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${SITE_URL}${clean.startsWith('/') ? clean : `/${clean}`}`;
}

const pageTitle = computed(() => {
  const count = paletteColors.value.length;
  if (lang.value === 'it') {
    return count > 0
        ? `Artek Medical Apparel — ${count} Colori Scrub, Camici & Calzature per inZOI`
        : 'Artek Medical Apparel — Scrub, Camici & Calzature per inZOI';
  }
  return count > 0
      ? `Artek Medical Apparel — ${count} Clinical Scrub Colors, Lab Coats & Footwear for inZOI`
      : 'Artek Medical Apparel — Clinical Scrubs, Lab Coats & Footwear for inZOI';
});

const pageDescription = computed(() => {
  const count = paletteColors.value.length;
  return lang.value === 'it'
      ? `Esplora tutti i ${count || ''} colori clinici della collezione Artek Medical per inZOI: casacche, pantaloni, sottocasacche seamless, camici medici e zoccoli sanitari — 100% gratis su CurseForge.`.replace(/\s+/g, ' ')
      : `Explore all ${count || ''} calibrated clinical scrub shades, tailored open & short lab coats, seamless underscrubs, ward fleece, and medical clogs for inZOI — 100% free on CurseForge.`.replace(/\s+/g, ' ');
});

const ogImage = computed(() =>
    toAbsoluteUrl(heroLeftImage.value || heroRightImage.value)
);

const ogImageAlt = computed(() =>
    lang.value === 'it'
        ? 'Collezione Artek Medical Apparel per inZOI — camici, scrub e calzature sanitarie'
        : 'Artek Medical Apparel collection for inZOI — clinical scrubs, lab coats and footwear'
);

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogSiteName: 'Artek Medical',
  ogType: 'website',
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogUrl: `${SITE_URL}/scrubs`,
  ogImage,
  ogImageAlt,
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription,
  twitterImage: ogImage,
  themeColor: '#0891b2'
});

function scrollToSection(id: string) {
  if (import.meta.client) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
</script>

<template>
  <div>
    <ScrubsColorStrip :colors="paletteColors" />

    <ScrubsBoutiqueHero
        :left-image="heroLeftImage"
        :right-image="heroRightImage"
        :shade-count="paletteColors.length"
        :total-skus="totalSkus"
        @explore-colors="scrollToSection('color-wall')"
    />

    <ScrubsCollectionGrid :rows-by-type="rowsByType" />

    <ScrubsColorWall :colors="paletteColors" />
  </div>
</template>