<script setup lang="ts">
import {
  SCRUB_TYPE_LIST,
  type ScrubRow,
  type ScrubType,
  type ScrubTypeMeta
} from '~/composables/useScrubsData';

const props = defineProps<{
  rowsByType: Record<ScrubType, ScrubRow[]>;
}>();

const { t } = useLocale();
const searchQuery = useState<string>('artek-scrubs-search', () => '');

interface CollectionCardItem {
  meta: ScrubTypeMeta;
  variants: ScrubRow[];
}

const filteredCards = computed<CollectionCardItem[]>(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return SCRUB_TYPE_LIST.map((meta) => ({
    meta,
    variants: props.rowsByType[meta.type] ?? []
  })).filter(({ meta, variants }) => {
    if (variants.length === 0) return false;
    if (!q) return true;
    const hay = [
      meta.titleEn,
      meta.titleIt,
      meta.subtitleEn,
      meta.subtitleIt,
      meta.descriptionEn,
      meta.descriptionIt,
      ...variants.map((v) => `${v.color_name} ${v.color_name_it} ${v.color_hex}`)
    ]
        .join(' ')
        .toLowerCase();
    return hay.includes(q);
  });
});
</script>

<template>
  <section id="collection-grid" class="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-[11px] font-bold tracking-[0.2em] text-neutral-500 uppercase">
          {{ t('ARTEK MEDICAL · INZOI CAZ COLLECTION', 'ARTEK MEDICAL · COLLEZIONE CAZ INZOI') }}
        </p>
        <h2 class="mt-1 text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
          {{ t('The Complete Clinical Wardrobe', 'Il Guardaroba Clinico Completo') }}
        </h2>
      </div>

      <p class="text-xs font-medium text-neutral-500">
        {{ filteredCards.length }}
        {{
          t(
              'lines · Click a swatch to preview or open full product page',
              'linee · Clicca un colore per l\'anteprima o apri la scheda completa'
          )
        }}
      </p>
    </div>

    <div
        v-if="filteredCards.length === 0"
        class="rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-14 text-center"
    >
      <p class="text-sm font-bold text-[#111111]">
        {{
          t(
              'No clinical lines match your search.',
              'Nessuna linea clinica corrisponde alla ricerca.'
          )
        }}
      </p>
      <button
          type="button"
          class="mt-4 rounded-full bg-[#111111] px-5 py-2 text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-neutral-800"
          @click="searchQuery = ''"
      >
        {{ t('Clear Search', 'Azzera Ricerca') }}
      </button>
    </div>

    <div v-else class="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      <ScrubsCollectionCard
          v-for="card in filteredCards"
          :key="card.meta.type"
          :meta="card.meta"
          :variants="card.variants"
      />
    </div>
  </section>
</template>