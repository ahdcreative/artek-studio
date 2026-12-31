<script setup lang="ts">
import type { ScrubRow } from '~/composables/useScrubsData';
import { EXTERNAL_LINK_REL } from '~/utils/referral';
import type { WearItWithRowItem } from '~/utils/scrubPairing';

defineProps<{
  row: WearItWithRowItem;
}>();

const emit = defineEmits<{
  'select-color': [variant: ScrubRow];
  'select-fit': [fit: string];
  'toggle-limited': [];
  'add-to-kit': [];
}>();

const { lang, t } = useLocale();
</script>

<template>
  <article class="grid grid-cols-1 gap-6 py-8 first:pt-0 lg:grid-cols-12 lg:items-start lg:gap-8">
    <!-- 1. Editorial Thumbnail -->
    <NuxtLink
        :to="row.productUrl"
        class="group relative block aspect-4/5 w-44 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-[#f3f3f1] sm:w-48 lg:col-span-2 lg:w-full"
        :style="
        row.isIcon
          ? { background: `radial-gradient(circle at 50% 42%, ${row.active.color_hex}33, #17191d 88%)` }
          : undefined
      "
    >
      <NuxtImg
          :src="row.preview"
          :alt="`${row.title} — ${row.active.color_name}`"
          width="380"
          height="475"
          quality="86"
          format="webp"
          loading="lazy"
          class="h-full w-full transition duration-300 group-hover:scale-[1.03]"
          :class="row.isIcon ? 'object-contain p-4' : 'object-cover object-top'"
      />
    </NuxtLink>

    <!-- 2. Title + Free Label + Fit Selector -->
    <div class="lg:col-span-3">
      <NuxtLink
          :to="row.productUrl"
          class="text-base font-semibold text-[#111111] underline-offset-4 hover:underline"
      >
        {{ row.title }}
      </NuxtLink>
      <div class="mt-1 flex items-center gap-2 text-xs">
        <span class="font-semibold text-emerald-700">{{ t('100% FREE', '100% GRATIS') }}</span>
        <span class="text-neutral-300">·</span>
        <span class="text-neutral-500">CurseForge</span>
      </div>

      <div v-if="row.availableFits.length > 1" class="mt-5">
        <div class="mb-2 text-[11px] font-medium text-neutral-500">
          {{ t('Silhouette', 'Versione') }}:
          <span class="font-semibold text-[#111111]">{{ row.activeFit }}</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button
              v-for="fit in row.availableFits"
              :key="fit"
              type="button"
              class="rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition"
              :class="
              row.activeFit === fit
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#111111] hover:text-[#111111]'
            "
              @click="emit('select-fit', fit)"
          >
            {{ fit }}
          </button>
        </div>
      </div>
    </div>

    <!-- 3. Interactive Color Swatches -->
    <div class="lg:col-span-4">
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="font-semibold text-[#111111]">{{ t('Color', 'Colore') }}:</span>
          <span class="text-neutral-700">
            {{ lang === 'it' ? row.active.color_name_it : row.active.color_name }}
          </span>
          <span
              v-if="row.matchKind === 'exact'"
              class="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20"
          >
            {{ t('Matched shade', 'Colore abbinato') }}
          </span>
          <span
              v-else-if="row.matchKind === 'close'"
              class="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-600"
          >
            {{ t('Coordinated tone', 'Tono coordinato') }}
          </span>
        </div>

        <NuxtLink
            :to="`/scrubs/${row.type}`"
            class="text-[11px] font-medium text-neutral-500 underline underline-offset-4 hover:text-[#111111]"
        >
          {{ t('Color Gallery', 'Galleria Colori') }}
        </NuxtLink>
      </div>

      <ScrubsSwatchGroup
          v-if="row.coreVariants.length > 0"
          :label="t('Core', 'Core')"
          :items="row.coreVariants"
          :active-id="row.active.id"
          @select="emit('select-color', $event)"
      />

      <div v-if="row.visibleLimitedVariants.length > 0">
        <ScrubsSwatchGroup
            :label="t('Limited Edition', 'Edizione Limitata')"
            :items="row.visibleLimitedVariants"
            :active-id="row.active.id"
            @select="emit('select-color', $event)"
        />
        <button
            v-if="row.hasCollapsibleLimited"
            type="button"
            class="mt-2 inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold text-neutral-600 transition hover:border-neutral-400 hover:text-[#111111]"
            @click="emit('toggle-limited')"
        >
          {{
            row.isLimitedExpanded
                ? t('Show fewer shades', 'Mostra meno colori')
                : t(`+${row.hiddenLimitedCount} more shades`, `+${row.hiddenLimitedCount} altri colori`)
          }}
        </button>
      </div>

      <ScrubsSwatchGroup
          v-if="row.gradientVariants.length > 0"
          :label="t('3D Ombré Editions', 'Edizioni Ombré 3D')"
          :items="row.gradientVariants"
          :active-id="row.active.id"
          gradient
          @select="emit('select-color', $event)"
      />
    </div>

    <!-- 4. CTA Column -->
    <div class="flex flex-col gap-2.5 lg:col-span-3">
      <button
          type="button"
          class="w-full rounded-full px-5 py-3 text-xs font-semibold tracking-wider uppercase transition"
          :class="
          row.inKit
            ? 'border border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800'
            : 'bg-[#111111] text-white hover:bg-neutral-800'
        "
          @click="emit('add-to-kit')"
      >
        {{
          row.inKit
              ? t('✓ IN SHIFT KIT · VIEW', '✓ NEL KIT · APRI')
              : t('+ ADD TO SHIFT KIT', '+ AGGIUNGI AL KIT')
        }}
      </button>

      <div class="flex items-center justify-center gap-3 pt-0.5 text-[11px] font-medium text-neutral-500">
        <NuxtLink
            :to="row.productUrl"
            class="underline-offset-4 transition hover:text-[#111111] hover:underline"
        >
          {{ t('View details →', 'Vedi scheda →') }}
        </NuxtLink>
        <span class="text-neutral-300">·</span>
        <a
            :href="row.downloadUrl"
            target="_blank"
            :rel="EXTERNAL_LINK_REL"
            class="underline-offset-4 transition hover:text-[#111111] hover:underline"
        >
          CurseForge ↗
        </a>
      </div>
    </div>
  </article>
</template>