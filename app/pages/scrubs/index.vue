<script setup lang="ts">
import {
  useAllScrubs,
  type ScrubRow,
  type ScrubType
} from '~/composables/useScrubsData';

definePageMeta({
  layout: 'scrubs'
});

const { lang } = useLocale();
const { data: allScrubs } = await useAllScrubs();

useSeoMeta({
  title: () =>
      lang.value === 'it'
          ? 'Artek Medical Apparel — Scrub, Camici & Calzature per inZOI'
          : 'Artek Medical Apparel — Clinical Scrubs, Lab Coats & Footwear for inZOI',
  description: () =>
      lang.value === 'it'
          ? 'Esplora tutti i colori clinici della collezione Artek Medical per inZOI: casacche, pantaloni, sottocasacche seamless, camici medici e zoccoli sanitari gratuiti su CurseForge.'
          : 'Explore all calibrated clinical scrub shades, tailored open & short lab coats, seamless underscrubs, ward fleece, and medical clogs for inZOI — 100% free on CurseForge.'
});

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
  const shortCoat = rowsByType.value['lab-coat'].find(
      (r) => r.color_key === 'OpticWhiteShort'
  );
  return shortCoat?.images[0] || '/scrubs/editorial/short-coat-hero.webp';
});

const heroRightImage = computed(() => {
  const blackTop = rowsByType.value.top.find((r) => r.color_key === 'Black');
  return (
      blackTop?.images[4] ||
      blackTop?.images[0] ||
      '/scrubs/editorial/hero-lifestyle-right.webp'
  );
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