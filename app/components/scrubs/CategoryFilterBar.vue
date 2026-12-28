<script setup lang="ts">
import { isLightHex, type ScrubRow, type ScrubSilhouette } from '~/composables/useScrubsData';

type FilterMenu = 'color' | 'style' | 'fit' | 'edition';
export type CollectionEditionFilter = 'all' | 'core' | 'limited';

const props = defineProps<{
  silhouettes: ScrubSilhouette[];
  variants: ScrubRow[];
  selectedSilhouetteIds: string[];
  selectedFitKeys: string[];
  selectedColorKey: string | null;
  selectedEdition: CollectionEditionFilter;
  totalCount: number;
}>();

const emit = defineEmits<{
  'toggle-silhouette': [id: string];
  'toggle-fit': [fitKey: string];
  'select-color': [colorKey: string | null];
  'select-edition': [edition: CollectionEditionFilter];
  'clear-all': [];
}>();

const { lang, t } = useLocale();

const barRef = ref<HTMLElement | null>(null);
const openMenu = ref<FilterMenu | null>(null);
const colorSearch = ref('');

function toggleMenu(menu: FilterMenu) {
  openMenu.value = openMenu.value === menu ? null : menu;
}

function handleDocumentClick(e: MouseEvent) {
  if (!openMenu.value) return;
  if (barRef.value && !barRef.value.contains(e.target as Node)) {
    openMenu.value = null;
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && openMenu.value) {
    openMenu.value = null;
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
  document.removeEventListener('keydown', handleKeydown);
});

const editionScopedVariants = computed(() => {
  if (props.selectedEdition === 'all') return props.variants;
  return props.variants.filter((v) => v.edition === props.selectedEdition);
});

const filteredColorOptions = computed(() => {
  const q = colorSearch.value.trim().toLowerCase();
  if (!q) return editionScopedVariants.value;
  return editionScopedVariants.value.filter(
      (v) =>
          v.color_name.toLowerCase().includes(q) ||
          v.color_name_it.toLowerCase().includes(q) ||
          v.color_hex.toLowerCase().includes(q)
  );
});

const activeColorObj = computed<ScrubRow | null>(() => {
  if (!props.selectedColorKey) return null;
  return (
      props.variants.find(
          (v) => v.color_key.toLowerCase() === props.selectedColorKey!.toLowerCase()
      ) ?? null
  );
});

const selectedSilhouettes = computed(() =>
    props.silhouettes.filter((s) => props.selectedSilhouetteIds.includes(s.id))
);

const fitOptions = computed(() => {
  const seen = new Set<string>();
  return props.silhouettes.filter((s) => {
    if (seen.has(s.fitKey)) return false;
    seen.add(s.fitKey);
    return true;
  });
});

const selectedFitOptions = computed(() =>
    fitOptions.value.filter((s) => props.selectedFitKeys.includes(s.fitKey))
);

const hasActiveFilters = computed(
    () =>
        props.selectedSilhouetteIds.length > 0 ||
        props.selectedFitKeys.length > 0 ||
        Boolean(props.selectedColorKey) ||
        props.selectedEdition !== 'all'
);

function handleColorPick(colorKey: string) {
  if (props.selectedColorKey?.toLowerCase() === colorKey.toLowerCase()) {
    emit('select-color', null);
  } else {
    emit('select-color', colorKey);
  }
  openMenu.value = null;
}

function handleEditionPick(edition: CollectionEditionFilter) {
  emit('select-edition', edition);
  openMenu.value = null;
}
</script>

<template>
  <div ref="barRef" class="border-t border-neutral-200 pt-4 pb-6">
    <!-- Top Filter Controls Row -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
        <!-- COLOR DROPDOWN -->
        <div class="relative">
          <button
              type="button"
              class="inline-flex items-center gap-1.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#111111] uppercase transition hover:text-neutral-600"
              @click="toggleMenu('color')"
          >
            <span>{{ t('Color', 'Colore') }}</span>
            <span
                v-if="activeColorObj"
                class="inline-block h-2.5 w-2.5 rounded-full border border-black/20"
                :style="{ backgroundColor: activeColorObj.color_hex }"
            />
            <svg
                viewBox="0 0 16 16"
                fill="none"
                class="h-3.5 w-3.5 transition-transform"
                :class="openMenu === 'color' ? 'rotate-180' : ''"
            >
              <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              />
            </svg>
          </button>

          <div
              v-if="openMenu === 'color'"
              class="absolute top-full left-0 z-30 mt-2 w-80 rounded-xl border border-neutral-200 bg-white p-4 shadow-xl"
          >
            <div class="mb-3 flex items-center justify-between gap-2">
              <input
                  v-model="colorSearch"
                  type="search"
                  :placeholder="t('Filter color or #hex...', 'Filtra colore o #hex...')"
                  class="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-[#111111] focus:bg-white focus:outline-none"
              />
              <button
                  v-if="selectedColorKey"
                  type="button"
                  class="shrink-0 text-[11px] font-semibold text-neutral-500 underline hover:text-[#111111]"
                  @click="emit('select-color', null)"
              >
                {{ t('Reset', 'Reset') }}
              </button>
            </div>

            <div class="max-h-60 overflow-y-auto pr-1">
              <div v-if="filteredColorOptions.length === 0" class="py-4 text-center text-xs text-neutral-500">
                {{ t('No matching shades.', 'Nessun colore trovato.') }}
              </div>
              <div v-else class="grid grid-cols-2 gap-1.5">
                <button
                    v-for="v in filteredColorOptions"
                    :key="v.id"
                    type="button"
                    class="flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs transition"
                    :class="
                    selectedColorKey?.toLowerCase() === v.color_key.toLowerCase()
                      ? 'border-[#111111] bg-neutral-100 font-bold text-[#111111]'
                      : 'border-transparent text-neutral-700 hover:bg-neutral-50'
                  "
                    @click="handleColorPick(v.color_key)"
                >
                  <span
                      class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-black/20"
                      :style="{ backgroundColor: v.color_hex }"
                  >
                    <svg
                        v-if="selectedColorKey?.toLowerCase() === v.color_key.toLowerCase()"
                        viewBox="0 0 16 16"
                        fill="none"
                        class="h-2.5 w-2.5"
                        :class="isLightHex(v.color_hex) ? 'text-[#111111]' : 'text-white'"
                    >
                      <path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          stroke-width="2.4"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                      />
                    </svg>
                  </span>
                  <span class="truncate">{{ lang === 'it' ? v.color_name_it : v.color_name }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- STYLE DROPDOWN (synced 1:1 with SilhouetteSelector) -->
        <div class="relative">
          <button
              type="button"
              class="inline-flex items-center gap-1.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#111111] uppercase transition hover:text-neutral-600"
              @click="toggleMenu('style')"
          >
            <span>{{ t('Style', 'Modello') }}</span>
            <span
                v-if="selectedSilhouetteIds.length > 0"
                class="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-bold text-white"
            >
              {{ selectedSilhouetteIds.length }}
            </span>
            <svg
                viewBox="0 0 16 16"
                fill="none"
                class="h-3.5 w-3.5 transition-transform"
                :class="openMenu === 'style' ? 'rotate-180' : ''"
            >
              <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              />
            </svg>
          </button>

          <div
              v-if="openMenu === 'style'"
              class="absolute top-full left-0 z-30 mt-2 w-64 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl"
          >
            <button
                v-for="sil in silhouettes"
                :key="sil.id"
                type="button"
                class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-neutral-50"
                :class="selectedSilhouetteIds.includes(sil.id) ? 'font-bold text-[#111111]' : 'text-neutral-700'"
                @click="emit('toggle-silhouette', sil.id)"
            >
              <span>{{ lang === 'it' ? sil.nameIt : sil.nameEn }}</span>
              <span
                  class="flex h-4 w-4 items-center justify-center rounded border text-[10px]"
                  :class="
                  selectedSilhouetteIds.includes(sil.id)
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-neutral-300 bg-white text-transparent'
                "
              >
                ✓
              </span>
            </button>
          </div>
        </div>

        <!-- FIT DROPDOWN -->
        <div class="relative">
          <button
              type="button"
              class="inline-flex items-center gap-1.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#111111] uppercase transition hover:text-neutral-600"
              @click="toggleMenu('fit')"
          >
            <span>{{ t('Fit', 'Vestibilità') }}</span>
            <span
                v-if="selectedFitKeys.length > 0"
                class="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-bold text-white"
            >
              {{ selectedFitKeys.length }}
            </span>
            <svg
                viewBox="0 0 16 16"
                fill="none"
                class="h-3.5 w-3.5 transition-transform"
                :class="openMenu === 'fit' ? 'rotate-180' : ''"
            >
              <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              />
            </svg>
          </button>

          <div
              v-if="openMenu === 'fit'"
              class="absolute top-full left-0 z-30 mt-2 w-64 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl"
          >
            <button
                v-for="opt in fitOptions"
                :key="opt.fitKey"
                type="button"
                class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-neutral-50"
                :class="selectedFitKeys.includes(opt.fitKey) ? 'font-bold text-[#111111]' : 'text-neutral-700'"
                @click="emit('toggle-fit', opt.fitKey)"
            >
              <span>{{ lang === 'it' ? opt.fitIt : opt.fitEn }}</span>
              <span
                  class="flex h-4 w-4 items-center justify-center rounded border text-[10px]"
                  :class="
                  selectedFitKeys.includes(opt.fitKey)
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-neutral-300 bg-white text-transparent'
                "
              >
                ✓
              </span>
            </button>
          </div>
        </div>

        <!-- EDITION DROPDOWN -->
        <div class="relative">
          <button
              type="button"
              class="inline-flex items-center gap-1.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#111111] uppercase transition hover:text-neutral-600"
              @click="toggleMenu('edition')"
          >
            <span>{{ t('Edition', 'Edizione') }}</span>
            <span
                v-if="selectedEdition !== 'all'"
                class="inline-block h-1.5 w-1.5 rounded-full bg-[#111111]"
            />
            <svg
                viewBox="0 0 16 16"
                fill="none"
                class="h-3.5 w-3.5 transition-transform"
                :class="openMenu === 'edition' ? 'rotate-180' : ''"
            >
              <path
                  d="M4 6l4 4 4-4"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              />
            </svg>
          </button>

          <div
              v-if="openMenu === 'edition'"
              class="absolute top-full left-0 z-30 mt-2 w-52 rounded-xl border border-neutral-200 bg-white p-2 shadow-xl"
          >
            <button
                v-for="opt in [
                { key: 'all', labelEn: 'All Editions', labelIt: 'Tutte le Edizioni' },
                { key: 'core', labelEn: 'Core Collection', labelIt: 'Collezione Core' },
                { key: 'limited', labelEn: 'Limited Edition', labelIt: 'Edizioni Limitate' }
              ] as const"
                :key="opt.key"
                type="button"
                class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition hover:bg-neutral-50"
                :class="selectedEdition === opt.key ? 'font-bold text-[#111111]' : 'text-neutral-700'"
                @click="handleEditionPick(opt.key)"
            >
              <span>{{ lang === 'it' ? opt.labelIt : opt.labelEn }}</span>
              <span v-if="selectedEdition === opt.key" class="text-[11px] font-bold text-[#111111]">✓</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Total Models Counter -->
      <div class="text-xs font-medium text-neutral-500">
        {{ totalCount }} {{ t('Total', 'Totali') }}
      </div>
    </div>

    <!-- Active Filter Chips Row (FIGS-style CLEAR ALL + removable tags) -->
    <div v-if="hasActiveFilters" class="mt-4 flex flex-wrap items-center gap-2">
      <button
          type="button"
          class="rounded border border-neutral-400 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-[#111111] uppercase transition hover:border-[#111111] hover:bg-neutral-50"
          @click="emit('clear-all')"
      >
        {{ t('Clear All', 'Pulisci Tutto') }}
      </button>

      <button
          v-for="sil in selectedSilhouettes"
          :key="`chip-sil-${sil.id}`"
          type="button"
          class="inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111111] transition hover:border-[#111111]"
          @click="emit('toggle-silhouette', sil.id)"
      >
        <span>{{ lang === 'it' ? sil.nameIt : sil.nameEn }}</span>
        <span class="text-neutral-400">✕</span>
      </button>

      <button
          v-for="opt in selectedFitOptions"
          :key="`chip-fit-${opt.fitKey}`"
          type="button"
          class="inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111111] transition hover:border-[#111111]"
          @click="emit('toggle-fit', opt.fitKey)"
      >
        <span>{{ lang === 'it' ? opt.fitIt : opt.fitEn }}</span>
        <span class="text-neutral-400">✕</span>
      </button>

      <button
          v-if="activeColorObj"
          type="button"
          class="inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111111] transition hover:border-[#111111]"
          @click="emit('select-color', null)"
      >
        <span
            class="inline-block h-3 w-3 rounded-full border border-black/20"
            :style="{ backgroundColor: activeColorObj.color_hex }"
        />
        <span>{{ lang === 'it' ? activeColorObj.color_name_it : activeColorObj.color_name }}</span>
        <span class="text-neutral-400">✕</span>
      </button>

      <button
          v-if="selectedEdition !== 'all'"
          type="button"
          class="inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111111] transition hover:border-[#111111]"
          @click="emit('select-edition', 'all')"
      >
        <span>{{ selectedEdition === 'core' ? 'Core' : 'Limited Edition' }}</span>
        <span class="text-neutral-400">✕</span>
      </button>
    </div>
  </div>
</template>