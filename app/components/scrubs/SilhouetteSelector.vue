<script setup lang="ts">
import { isIconAsset, type ScrubSilhouette } from '~/composables/useScrubsData';

const props = defineProps<{
  title: string;
  silhouettes: ScrubSilhouette[];
  selectedIds: string[];
}>();

const emit = defineEmits<{
  toggle: [silhouetteId: string];
}>();

const { lang } = useLocale();

function isSelected(id: string): boolean {
  return props.selectedIds.includes(id);
}
</script>

<template>
  <section class="pt-4 pb-8">
    <div class="mb-7 text-center">
      <h1 class="text-xs font-bold tracking-[0.22em] text-[#111111] uppercase">
        <span class="border-b-2 border-[#111111] pb-1.5">
          {{ title }}
        </span>
      </h1>
    </div>

    <div
        class="mx-auto grid gap-5"
        :class="
        silhouettes.length === 4
          ? 'max-w-5xl grid-cols-2 lg:grid-cols-4'
          : 'max-w-4xl grid-cols-1 sm:grid-cols-3'
      "
    >
      <button
          v-for="sil in silhouettes"
          :key="sil.id"
          type="button"
          :aria-pressed="isSelected(sil.id)"
          class="group flex flex-col text-left focus:outline-none"
          @click="emit('toggle', sil.id)"
      >
        <span
            class="relative block aspect-4/5 w-full overflow-hidden rounded-xl border transition-all duration-200"
            :class="
            isSelected(sil.id)
              ? 'border-[#111111] ring-1 ring-[#111111]'
              : 'border-neutral-200 group-hover:border-neutral-400'
          "
            :style="
            isIconAsset(sil.image)
              ? { background: `radial-gradient(circle at 50% 42%, ${sil.dotHex}28, #e9eaee 88%)` }
              : { backgroundColor: '#f1f1ef' }
          "
        >
          <NuxtImg
              :src="sil.image"
              :alt="lang === 'it' ? sil.nameIt : sil.nameEn"
              width="540"
              height="675"
              quality="90"
              format="webp"
              class="h-full w-full transition duration-500 group-hover:scale-[1.03]"
              :class="isIconAsset(sil.image) ? 'object-contain p-5' : 'object-cover object-top'"
          />

          <!-- FIGS-style bottom-left selection circle -->
          <span
              class="absolute bottom-3 left-3 flex h-6 w-6 items-center justify-center rounded-full border shadow-xs transition"
              :class="
              isSelected(sil.id)
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-neutral-300 bg-white/90 text-transparent group-hover:border-neutral-500'
            "
          >
            <svg viewBox="0 0 16 16" fill="none" class="h-3.5 w-3.5">
              <path
                  d="M3.5 8.5L6.5 11.5L12.5 4.5"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
              />
            </svg>
          </span>
        </span>

        <span class="mt-3.5 block text-base font-bold tracking-tight text-[#111111]">
          {{ lang === 'it' ? sil.nameIt : sil.nameEn }}
        </span>

        <span class="mt-2 block space-y-1.5 text-xs text-neutral-600">
          <span class="flex items-center gap-2">
            <svg viewBox="0 0 16 16" fill="none" class="h-3.5 w-3.5 shrink-0 text-neutral-500">
              <path
                  d="M3 3h10v6.5L8 13 3 9.5V3Z"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linejoin="round"
              />
              <path d="M5.5 5.5h5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
            </svg>
            <span>{{ lang === 'it' ? sil.pocketsIt : sil.pocketsEn }}</span>
          </span>

          <span class="flex items-center gap-2">
            <svg viewBox="0 0 16 16" fill="none" class="h-3.5 w-3.5 shrink-0 text-neutral-500">
              <path
                  d="M6 2.5v11M10 2.5v11M2.5 8h2M11.5 8h2"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linecap="round"
              />
            </svg>
            <span>{{ lang === 'it' ? sil.fitIt : sil.fitEn }}</span>
          </span>

          <span class="flex items-center gap-2">
            <svg
                v-if="sil.shapeKind === 'collar'"
                viewBox="0 0 16 16"
                fill="none"
                class="h-3.5 w-3.5 shrink-0 text-neutral-500"
            >
              <path
                  d="M5 3.5L2.5 5.5l1.5 2L5 6.8V13h6V6.8l1 .7 1.5-2L11 3.5 8 6.2 5 3.5Z"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linejoin="round"
              />
            </svg>
            <svg
                v-else
                viewBox="0 0 16 16"
                fill="none"
                class="h-3.5 w-3.5 shrink-0 text-neutral-500"
            >
              <path
                  d="M4.5 2.5h7l1 11H9.5L8 7.5l-1.5 6H3.5l1-11Z"
                  stroke="currentColor"
                  stroke-width="1.2"
                  stroke-linejoin="round"
              />
            </svg>
            <span>{{ lang === 'it' ? sil.shapeIt : sil.shapeEn }}</span>
          </span>
        </span>
      </button>
    </div>
  </section>
</template>