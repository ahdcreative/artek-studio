<script setup lang="ts">
import {
  isIconAsset,
  type ScrubRow,
  type ScrubSilhouette,
  type ScrubType,
  type ScrubTypeMeta
} from '~/composables/useScrubsData';
import { buildScrubPath, getSilhouetteUrlSlug } from '~/utils/scrubUrls';

const props = defineProps<{
  type: ScrubType;
  meta: ScrubTypeMeta;
  silhouette: ScrubSilhouette;
  targetColor: ScrubRow | null;
  isColorFiltered: boolean;
  availableColorCount: number;
  editionLabel: string;
}>();

const { lang, t } = useLocale();

const pdpTo = computed(() =>
    buildScrubPath(
        props.type,
        getSilhouetteUrlSlug(props.silhouette),
        props.isColorFiltered ? (props.targetColor?.color_key ?? null) : null
    )
);

const displayColorName = computed(() => {
  if (!props.targetColor) return '';
  return lang.value === 'it' ? props.targetColor.color_name_it : props.targetColor.color_name;
});
</script>

<template>
  <NuxtLink
      :to="pdpTo"
      class="group flex flex-col text-left focus:outline-none"
  >
    <div
        class="relative aspect-4/5 w-full overflow-hidden rounded-xl border border-neutral-200 transition duration-200 group-hover:border-[#111111]"
        :style="
        isIconAsset(silhouette.image)
          ? { background: `radial-gradient(circle at 50% 42%, ${silhouette.dotHex}28, #e9eaee 88%)` }
          : { backgroundColor: '#f3f3f1' }
      "
    >
      <NuxtImg
          :src="silhouette.image"
          :alt="lang === 'it' ? silhouette.nameIt : silhouette.nameEn"
          width="640"
          height="800"
          quality="90"
          format="webp"
          loading="lazy"
          class="h-full w-full transition duration-500 group-hover:scale-[1.03]"
          :class="isIconAsset(silhouette.image) ? 'object-contain p-6' : 'object-cover object-top'"
      />

      <!-- Subtle CTA pill on hover -->
      <div class="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center opacity-0 transition duration-200 group-hover:opacity-100">
        <span class="rounded-full bg-[#111111]/90 px-4 py-1.5 text-[10px] font-bold tracking-[0.14em] text-white uppercase backdrop-blur-xs">
          {{
            isColorFiltered && displayColorName
                ? t(`Open in ${displayColorName} →`, `Apri in ${displayColorName} →`)
                : t(`Choose Color (${availableColorCount}) →`, `Scegli Colore (${availableColorCount}) →`)
          }}
        </span>
      </div>
    </div>

    <!-- FIGS-style clean editorial metadata below photo -->
    <div class="mt-3.5 flex flex-col gap-0.5">
      <span class="text-[10px] font-bold tracking-[0.14em] text-neutral-500 uppercase">
        {{ editionLabel }}
      </span>

      <h3 class="text-[15px] font-bold tracking-tight text-[#111111] group-hover:underline">
        {{ lang === 'it' ? silhouette.nameIt : silhouette.nameEn }}
      </h3>

      <div class="mt-0.5 flex items-center justify-between gap-2">
        <span class="font-mono text-xs font-bold text-emerald-700">
          {{ t('100% FREE', '100% GRATIS') }}
        </span>
        <span class="text-[11px] text-neutral-500">
          {{ lang === 'it' ? silhouette.fitIt : silhouette.fitEn }}
        </span>
      </div>

      <div class="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
        <span
            v-if="isColorFiltered && targetColor"
            class="inline-block h-3 w-3 shrink-0 rounded-full border border-black/20"
            :style="{ backgroundColor: targetColor.color_hex }"
        />
        <span v-if="isColorFiltered && displayColorName" class="font-medium text-neutral-700">
          {{ displayColorName }}
        </span>
        <span v-else>
          {{
            t(
                `${availableColorCount} Calibrated Colors`,
                `${availableColorCount} Colori Calibrati`
            )
          }}
        </span>
      </div>
    </div>
  </NuxtLink>
</template>