<script setup lang="ts">
import {
  isIconAsset,
  isLightHex,
  type ScrubRow,
  type ScrubTypeMeta
} from '~/composables/useScrubsData';
import { buildScrubPath } from '~/utils/scrubUrls';

const props = defineProps<{
  meta: ScrubTypeMeta;
  variants: ScrubRow[];
}>();

const { lang, t } = useLocale();
const { addItem, hasItem, drawerOpen } = useShiftKit();

const selectedColorKey = ref(props.variants[0]?.color_key ?? '');
const isExpanded = ref(false);
const isHovered = ref(false);

const activeVariant = computed<ScrubRow>(() => {
  return (
      props.variants.find((v) => v.color_key === selectedColorKey.value) ??
      props.variants[0]!
  );
});

const cardImage = computed(() => {
  const v = activeVariant.value;
  if (isHovered.value && v.images.length > 1) {
    return v.images[1]!;
  }
  return v.images[0] || '/scrubs/editorial/top-black-tucked.webp';
});

const visibleSwatches = computed(() =>
    isExpanded.value ? props.variants : props.variants.slice(0, 10)
);

const hiddenSwatchCount = computed(() =>
    isExpanded.value ? 0 : Math.max(0, props.variants.length - 10)
);

const isInKit = computed(() =>
    hasItem(props.meta.type, activeVariant.value.color_key)
);

const pdpTo = computed(() =>
    buildScrubPath(props.meta.type, null, activeVariant.value.color_key)
);

function handleKitClick() {
  const v = activeVariant.value;
  if (isInKit.value) {
    drawerOpen.value = true;
    return;
  }
  addItem({
    type: props.meta.type,
    titleEn: props.meta.titleEn,
    titleIt: props.meta.titleIt,
    colorKey: v.color_key,
    colorName: lang.value === 'it' ? v.color_name_it : v.color_name,
    colorHex: v.color_hex,
    secondaryHex: v.secondary_hex,
    image: cardImage.value,
    curseforgeUrl: v.curseforge_url || props.meta.defaultCurseforgeUrl
  });
}
</script>

<template>
  <article
      class="group flex flex-col"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
  >
    <!-- Editorial Image Card -->
    <div
        class="relative aspect-4/5 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-[#f3f3f1]"
        :style="
        isIconAsset(cardImage)
          ? {
              background: `radial-gradient(circle at 50% 42%, ${activeVariant.color_hex}26, #181a1f 88%)`
            }
          : undefined
      "
    >
      <NuxtLink :to="pdpTo" class="block h-full w-full">
        <NuxtImg
            :src="cardImage"
            :alt="lang === 'it' ? meta.titleIt : meta.titleEn"
            width="720"
            height="900"
            quality="90"
            format="webp"
            loading="lazy"
            class="h-full w-full transition duration-500 group-hover:scale-[1.03]"
            :class="isIconAsset(cardImage) ? 'object-contain p-8' : 'object-cover object-top'"
        />
      </NuxtLink>

      <span
          v-if="meta.badgeEn"
          class="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#111111] px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-white uppercase shadow-sm"
      >
        {{ lang === 'it' ? meta.badgeIt : meta.badgeEn }}
      </span>

      <span class="pointer-events-none absolute top-3.5 right-3.5 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-neutral-700 uppercase backdrop-blur-sm">
        FREE MOD
      </span>

      <div class="absolute inset-x-3.5 bottom-3.5 flex gap-2 opacity-95 transition sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
        <NuxtLink
            :to="pdpTo"
            class="flex-1 rounded-full bg-[#111111] py-2.5 text-center text-[11px] font-bold tracking-[0.12em] text-white uppercase shadow-md transition hover:bg-neutral-800"
        >
          {{ t('Open Product Page →', 'Apri Scheda Prodotto →') }}
        </NuxtLink>
        <button
            type="button"
            class="rounded-full border px-4 py-2.5 text-[11px] font-bold tracking-[0.08em] uppercase shadow-md transition"
            :class="
            isInKit
              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              : 'border-neutral-300 bg-white text-[#111111] hover:border-[#111111]'
          "
            @click="handleKitClick"
        >
          {{ isInKit ? '✓ Kit' : '+ Kit' }}
        </button>
      </div>
    </div>

    <!-- Product Info & Interactive Swatches -->
    <div class="mt-4 flex flex-1 flex-col">
      <div class="flex items-start justify-between gap-2">
        <NuxtLink :to="pdpTo" class="group/title">
          <h3 class="text-base font-bold tracking-tight text-[#111111] transition group-hover/title:underline">
            {{ lang === 'it' ? meta.titleIt : meta.titleEn }}
          </h3>
          <p class="mt-0.5 text-xs text-neutral-500">
            {{ lang === 'it' ? meta.subtitleIt : meta.subtitleEn }}
          </p>
        </NuxtLink>
        <span class="shrink-0 font-mono text-xs font-bold text-emerald-700">FREE</span>
      </div>

      <div class="mt-3">
        <div class="mb-1.5 flex items-center justify-between text-[11px]">
          <span class="font-semibold text-neutral-800">
            {{ lang === 'it' ? activeVariant.color_name_it : activeVariant.color_name }}
            <span
                v-if="activeVariant.edition === 'limited'"
                class="ml-1 text-[10px] font-bold tracking-wider text-neutral-400 uppercase"
            >
              · Limited
            </span>
            <span
                v-else-if="activeVariant.edition === 'gradient'"
                class="ml-1 text-[10px] font-bold tracking-wider text-teal-700 uppercase"
            >
              · 3D Ombré
            </span>
          </span>
          <span class="font-mono text-[10px] text-neutral-400 uppercase">
            {{ activeVariant.color_hex }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
              v-for="v in visibleSwatches"
              :key="v.id"
              type="button"
              :title="lang === 'it' ? v.color_name_it : v.color_name"
              class="flex h-5 w-5 items-center justify-center rounded-full border transition-transform hover:scale-110"
              :class="
              activeVariant.id === v.id
                ? 'border-[#111111] ring-2 ring-[#111111] ring-offset-1'
                : 'border-black/20'
            "
              :style="{
              background: v.secondary_hex
                ? `linear-gradient(135deg, ${v.color_hex} 0%, ${v.secondary_hex} 100%)`
                : v.color_hex
            }"
              @click="selectedColorKey = v.color_key"
          >
            <span
                v-if="activeVariant.id === v.id"
                class="text-[9px] font-bold leading-none"
                :class="isLightHex(v.color_hex) ? 'text-[#111111]' : 'text-white'"
            >
              ✓
            </span>
          </button>

          <button
              v-if="hiddenSwatchCount > 0"
              type="button"
              class="inline-flex h-5 items-center rounded-full border border-neutral-300 px-2 text-[10px] font-bold text-neutral-700 transition hover:border-[#111111] hover:text-[#111111]"
              @click="isExpanded = true"
          >
            +{{ hiddenSwatchCount }}
          </button>
          <button
              v-else-if="isExpanded && variants.length > 10"
              type="button"
              class="inline-flex h-5 items-center rounded-full border border-neutral-200 px-2 text-[10px] font-semibold text-neutral-500 hover:text-neutral-900"
              @click="isExpanded = false"
          >
            {{ t('Less', 'Meno') }}
          </button>
        </div>
      </div>

      <p class="mt-3 text-xs leading-relaxed text-neutral-600">
        {{ lang === 'it' ? meta.descriptionIt : meta.descriptionEn }}
      </p>

      <div class="mt-3.5 flex flex-wrap items-center gap-1.5">
        <span
            v-for="sp in meta.specs"
            :key="sp"
            class="rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-neutral-700"
        >
          {{ sp }}
        </span>
      </div>
    </div>
  </article>
</template>