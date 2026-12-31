<script setup lang="ts">
import { isIconAsset, type ScrubRow } from '~/composables/useScrubsData';
import { buildScrubPath } from '~/utils/scrubUrls';

const props = defineProps<{
  colors: ScrubRow[];
}>();

const { lang, t } = useLocale();

const editionFilter = ref<'all' | 'core' | 'limited'>('all');
const colorStripRef = ref<HTMLElement | null>(null);

const coreCount = computed(() => props.colors.filter((c) => c.edition === 'core').length);
const limitedCount = computed(() => props.colors.filter((c) => c.edition === 'limited').length);

const visibleColors = computed(() => {
  if (editionFilter.value === 'all') return props.colors;
  return props.colors.filter((c) => c.edition === editionFilter.value);
});

function scrollColorStrip(dir: -1 | 1) {
  colorStripRef.value?.scrollBy({ left: dir * 560, behavior: 'smooth' });
}

function getColorUrl(color: ScrubRow): string {
  return buildScrubPath(color.type, color.fits[0] ?? null, color.color_key);
}
</script>

<template>
  <section class="border-b border-neutral-200 bg-white">
    <div class="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <h2 class="text-[11px] font-bold tracking-[0.18em] text-neutral-900 uppercase">
            {{
              t(
                  `Shop by Color · ${colors.length} Calibrated Shades`,
                  `Esplora per Colore · ${colors.length} Tonalità Calibrate`
              )
            }}
          </h2>

          <div class="inline-flex rounded-full border border-neutral-200 p-0.5 text-[11px]">
            <button
                type="button"
                class="rounded-full px-2.5 py-0.5 font-medium transition"
                :class="editionFilter === 'all' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:text-black'"
                @click="editionFilter = 'all'"
            >
              {{ t(`All (${colors.length})`, `Tutti (${colors.length})`) }}
            </button>
            <button
                type="button"
                class="rounded-full px-2.5 py-0.5 font-medium transition"
                :class="editionFilter === 'core' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:text-black'"
                @click="editionFilter = 'core'"
            >
              {{ t(`Core (${coreCount})`, `Core (${coreCount})`) }}
            </button>
            <button
                type="button"
                class="rounded-full px-2.5 py-0.5 font-medium transition"
                :class="editionFilter === 'limited' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:text-black'"
                @click="editionFilter = 'limited'"
            >
              {{ t(`Limited (${limitedCount})`, `Limited (${limitedCount})`) }}
            </button>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
              type="button"
              aria-label="Scroll colors left"
              class="hidden h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-sm text-neutral-800 shadow-sm transition hover:border-[#111111] sm:inline-flex"
              @click="scrollColorStrip(-1)"
          >
            ‹
          </button>
          <button
              type="button"
              aria-label="Scroll colors right"
              class="hidden h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-sm text-neutral-800 shadow-sm transition hover:border-[#111111] sm:inline-flex"
              @click="scrollColorStrip(1)"
          >
            ›
          </button>
        </div>
      </div>

      <div ref="colorStripRef" class="no-scrollbar flex gap-3.5 overflow-x-auto pb-1">
        <NuxtLink
            v-for="color in visibleColors"
            :key="color.id"
            :to="getColorUrl(color)"
            class="group flex w-33 shrink-0 flex-col text-left focus:outline-none sm:w-36"
        >
          <div
              class="relative aspect-square w-full overflow-hidden rounded-xl border border-neutral-200 transition-all duration-200 group-hover:border-[#111111]"
              :style="
              isIconAsset(color.images[0])
                ? { background: `radial-gradient(circle at 30% 25%, ${color.color_hex}33, #17191d 85%)` }
                : { backgroundColor: '#f3f3f1' }
            "
          >
            <NuxtImg
                :src="color.images[0] || '/scrubs/editorial/top-black-tucked.webp'"
                :alt="lang === 'it' ? color.color_name_it : color.color_name"
                width="288"
                height="288"
                quality="88"
                format="webp"
                loading="lazy"
                class="h-full w-full transition duration-300 group-hover:scale-105"
                :class="isIconAsset(color.images[0]) ? 'object-contain p-2' : 'object-cover object-top'"
            />
            <span
                class="absolute right-2 bottom-2 h-4 w-4 rounded-full border border-white/80 shadow-sm"
                :style="{ backgroundColor: color.color_hex }"
            />
            <span
                v-if="color.is_new"
                class="absolute top-2 left-2 rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-white uppercase"
            >
              NEW
            </span>
            <span
                v-else-if="color.edition === 'limited'"
                class="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#111111] uppercase backdrop-blur-sm"
            >
              LTD
            </span>
          </div>

          <span class="mt-2 truncate text-[11px] font-bold tracking-[0.12em] text-neutral-800 uppercase transition group-hover:text-black">
            {{ lang === 'it' ? color.color_name_it : color.color_name }}
          </span>
          <span class="font-mono text-[10px] text-neutral-400 uppercase">
            {{ color.color_hex }}
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.no-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>