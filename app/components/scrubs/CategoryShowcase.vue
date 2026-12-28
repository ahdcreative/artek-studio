<script setup lang="ts">
import type {
  ScrubRow,
  ScrubSilhouette,
  ScrubType,
  ScrubTypeMeta
} from '~/composables/useScrubsData';

type CollectionEditionFilter = 'all' | 'core' | 'limited';

const props = defineProps<{
  type: ScrubType;
  meta: ScrubTypeMeta;
  silhouettes: ScrubSilhouette[];
  variants: ScrubRow[];
}>();

const { lang, t } = useLocale();

const selectedSilhouetteIds = ref<string[]>([]);
const selectedFitKeys = ref<string[]>([]);
const selectedColorKey = ref<string | null>(null);
const selectedEdition = ref<CollectionEditionFilter>('all');

watch(
    () => props.type,
    () => {
      clearAllFilters();
    }
);

function toggleSilhouette(id: string) {
  if (selectedSilhouetteIds.value.includes(id)) {
    selectedSilhouetteIds.value = selectedSilhouetteIds.value.filter((item) => item !== id);
  } else {
    selectedSilhouetteIds.value = [...selectedSilhouetteIds.value, id];
  }
}

function toggleFit(fitKey: string) {
  if (selectedFitKeys.value.includes(fitKey)) {
    selectedFitKeys.value = selectedFitKeys.value.filter((item) => item !== fitKey);
  } else {
    selectedFitKeys.value = [...selectedFitKeys.value, fitKey];
  }
}

function selectColor(colorKey: string | null) {
  selectedColorKey.value = colorKey;
}

function selectEdition(edition: CollectionEditionFilter) {
  selectedEdition.value = edition;
  if (selectedColorKey.value && edition !== 'all') {
    const stillValid = props.variants.some(
        (v) =>
            v.edition === edition &&
            v.color_key.toLowerCase() === selectedColorKey.value!.toLowerCase()
    );
    if (!stillValid) {
      selectedColorKey.value = null;
    }
  }
}

function clearAllFilters() {
  selectedSilhouetteIds.value = [];
  selectedFitKeys.value = [];
  selectedColorKey.value = null;
  selectedEdition.value = 'all';
}

const editionVariants = computed<ScrubRow[]>(() => {
  if (selectedEdition.value === 'all') return props.variants;
  return props.variants.filter((v) => v.edition === selectedEdition.value);
});

const selectedColorVariant = computed<ScrubRow | null>(() => {
  if (!selectedColorKey.value) return null;
  return (
      props.variants.find(
          (v) => v.color_key.toLowerCase() === selectedColorKey.value!.toLowerCase()
      ) ?? null
  );
});

function variantSupportsSilhouette(v: ScrubRow, sil: ScrubSilhouette): boolean {
  if (v.fits.length === 0) return true;
  return v.fits.some((f) => f.toLowerCase() === sil.fitKey.toLowerCase());
}

function getVariantsForSilhouette(sil: ScrubSilhouette): ScrubRow[] {
  return editionVariants.value.filter((v) => variantSupportsSilhouette(v, sil));
}

function getTargetColorForSilhouette(sil: ScrubSilhouette): ScrubRow | null {
  if (selectedColorVariant.value) return selectedColorVariant.value;
  const matching = getVariantsForSilhouette(sil);
  return matching[0] ?? props.variants[0] ?? null;
}

const filteredSilhouettes = computed<ScrubSilhouette[]>(() => {
  return props.silhouettes.filter((sil) => {
    if (
        selectedSilhouetteIds.value.length > 0 &&
        !selectedSilhouetteIds.value.includes(sil.id)
    ) {
      return false;
    }
    if (
        selectedFitKeys.value.length > 0 &&
        !selectedFitKeys.value.includes(sil.fitKey)
    ) {
      return false;
    }
    if (
        selectedColorVariant.value &&
        !variantSupportsSilhouette(selectedColorVariant.value, sil)
    ) {
      return false;
    }
    return true;
  });
});

const editionLabel = computed(() => {
  if (selectedEdition.value === 'core') return 'CORE';
  if (selectedEdition.value === 'limited') return 'LIMITED EDITION';
  return lang.value === 'it'
      ? props.meta.badgeIt || 'CORE + LIMITED'
      : props.meta.badgeEn || 'CORE + LIMITED';
});

const sectionTitle = computed(() =>
    lang.value === 'it' ? props.meta.navLabelIt : props.meta.navLabelEn
);
</script>

<template>
  <div>
    <!-- Top Visual Silhouette Selector (FIGS-style multi-select) -->
    <ScrubsSilhouetteSelector
        :title="sectionTitle"
        :silhouettes="silhouettes"
        :selected-ids="selectedSilhouetteIds"
        @toggle="toggleSilhouette"
    />

    <!-- FIGS-style Dropdown Filter Bar + Active Chips + Model Counter -->
    <ScrubsCategoryFilterBar
        :silhouettes="silhouettes"
        :variants="variants"
        :selected-silhouette-ids="selectedSilhouetteIds"
        :selected-fit-keys="selectedFitKeys"
        :selected-color-key="selectedColorKey"
        :selected-edition="selectedEdition"
        :total-count="filteredSilhouettes.length"
        @toggle-silhouette="toggleSilhouette"
        @toggle-fit="toggleFit"
        @select-color="selectColor"
        @select-edition="selectEdition"
        @clear-all="clearAllFilters"
    />

    <!-- Models-Only Grid (Click opens PDP with fit preselected & all colors) -->
    <section class="pt-4 pb-10">
      <div
          v-if="filteredSilhouettes.length === 0"
          class="rounded-2xl border border-neutral-200 bg-neutral-50 px-6 py-14 text-center"
      >
        <p class="text-sm font-bold text-[#111111]">
          {{
            t(
                'No models match this combination of filters.',
                'Nessun modello corrisponde a questa combinazione di filtri.'
            )
          }}
        </p>
        <p class="mt-1 text-xs text-neutral-500">
          {{
            t(
                'Try clearing one filter or reset all filters to view every silhouette.',
                'Prova a rimuovere un filtro o azzera tutto per rivedere tutti i modelli.'
            )
          }}
        </p>
        <button
            type="button"
            class="mt-5 rounded-full bg-[#111111] px-5 py-2 text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-neutral-800"
            @click="clearAllFilters"
        >
          {{ t('Clear All Filters', 'Azzera Tutti i Filtri') }}
        </button>
      </div>

      <div
          v-else
          class="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
      >
        <ScrubsModelCard
            v-for="sil in filteredSilhouettes"
            :key="sil.id"
            :type="type"
            :meta="meta"
            :silhouette="sil"
            :target-color="getTargetColorForSilhouette(sil)"
            :is-color-filtered="Boolean(selectedColorKey)"
            :available-color-count="getVariantsForSilhouette(sil).length"
            :edition-label="editionLabel"
        />
      </div>
    </section>
  </div>
</template>