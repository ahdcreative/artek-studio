<script setup lang="ts">
import { isIconAsset, type ScrubRow } from '~/composables/useScrubsData';
import { DEFAULT_CURSEFORGE_URL } from '~/composables/useStudioData';
import { buildReferralUrl, EXTERNAL_LINK_REL } from '~/utils/referral';
import { buildScrubPath } from '~/utils/scrubUrls';

defineProps<{
  colors: ScrubRow[];
}>();

const { lang, t } = useLocale();

const curseforgeStudioUrl = computed(() =>
    buildReferralUrl(DEFAULT_CURSEFORGE_URL, 'scrubs_boutique', 'curseforge-all')
);

function getColorUrl(color: ScrubRow): string {
  return buildScrubPath(color.type, color.fits[0] ?? null, color.color_key);
}
</script>

<template>
  <section id="color-wall" class="border-t border-neutral-200 bg-[#f8f8f7] py-16">
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div class="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-[11px] font-bold tracking-[0.2em] text-neutral-500 uppercase">
            {{
              t(
                  'CALIBRATED PBR COLOR LIBRARY · LIVE DATABASE',
                  'LIBRERIA COLORI PBR CALIBRATA · DATABASE LIVE'
              )
            }}
          </p>
          <h2 class="mt-1 text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
            {{
              t(
                  `Every Single Shade. All ${colors.length} in One Wall.`,
                  `Tutte e ${colors.length} le Tonalità in un Solo Colpo d'Occhio.`
              )
            }}
          </h2>
          <p class="mt-2 max-w-2xl text-sm text-neutral-600">
            {{
              t(
                  'Every shade below is calibrated directly from real hospital fabric lighting and synced across our Scrub Tops and Scrub Trousers. Click any shade to open its interactive PDP gallery.',
                  'Ogni tonalità qui sotto è calibrata su tessuti ospedalieri reali e sincronizzata tra Casacche e Pantaloni. Clicca un colore per aprire subito la sua galleria dedicata.'
              )
            }}
          </p>
        </div>

        <a
            :href="curseforgeStudioUrl"
            target="_blank"
            :rel="EXTERNAL_LINK_REL"
            class="rounded-full bg-[#111111] px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-neutral-800"
        >
          {{ t('All Free Mods on CurseForge ↗', 'Tutte le Mod Gratis su CurseForge ↗') }}
        </a>
      </div>

      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7">
        <NuxtLink
            v-for="color in colors"
            :key="color.id"
            :to="getColorUrl(color)"
            class="group overflow-hidden rounded-xl border border-neutral-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-[#111111] hover:shadow-md"
        >
          <div
              class="relative flex h-24 items-center justify-center overflow-hidden"
              :style="{ backgroundColor: color.color_hex }"
          >
            <NuxtImg
                :src="color.images[0] || '/scrubs/editorial/top-black-tucked.webp'"
                :alt="lang === 'it' ? color.color_name_it : color.color_name"
                width="240"
                height="240"
                quality="85"
                format="webp"
                loading="lazy"
                class="transition duration-300 group-hover:scale-110"
                :class="
                isIconAsset(color.images[0])
                  ? 'h-20 w-20 object-contain opacity-90 drop-shadow-md'
                  : 'h-full w-full object-cover object-top'
              "
            />
            <span
                v-if="color.is_new"
                class="absolute top-1.5 right-1.5 rounded-full bg-[#111111] px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-white uppercase"
            >
              NEW
            </span>
            <span
                v-else-if="color.edition === 'limited'"
                class="absolute top-1.5 right-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-[#111111] uppercase"
            >
              LTD
            </span>
          </div>

          <div class="px-2.5 py-2">
            <div class="truncate text-[11px] font-bold text-[#111111]">
              {{ lang === 'it' ? color.color_name_it : color.color_name }}
            </div>
            <div class="mt-0.5 flex items-center justify-between font-mono text-[10px] text-neutral-400">
              <span>{{ color.color_hex.toUpperCase() }}</span>
              <span>{{ color.edition === 'core' ? 'CORE' : 'SEAS.' }}</span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>