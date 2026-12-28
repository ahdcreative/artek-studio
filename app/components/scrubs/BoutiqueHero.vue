<script setup lang="ts">
defineProps<{
  leftImage: string;
  rightImage: string;
  shadeCount: number;
  totalSkus: number;
}>();

const emit = defineEmits<{
  'explore-colors': [];
}>();

const { t } = useLocale();
</script>

<template>
  <section class="border-b border-neutral-200 bg-[#f6f6f4]">
    <div class="mx-auto grid max-w-[1440px] grid-cols-1 items-center lg:grid-cols-12">
      <!-- Left Tall Editorial Portrait -->
      <NuxtLink
          to="/scrubs/lab-coat?color=OpticWhiteShort"
          class="group relative aspect-4/5 w-full overflow-hidden bg-[#e9e9e7] lg:col-span-5 lg:aspect-auto lg:h-160"
      >
        <NuxtImg
            :src="leftImage"
            alt="Artek Short Slim Lab Coat over Clinical Scrubs"
            width="864"
            height="1080"
            quality="92"
            format="webp"
            class="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.02]"
        />
        <div class="absolute bottom-5 left-5 rounded-full bg-white/92 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#111111] uppercase backdrop-blur-md">
          {{ t('New · Short Slim Lab Coat →', 'Novità · Camice Corto Slim →') }}
        </div>
      </NuxtLink>

      <!-- Center Editorial Typography Column -->
      <div class="flex flex-col items-center justify-center px-6 py-14 text-center lg:col-span-4 lg:px-10">
        <span class="mb-4 inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-3.5 py-1 text-[10px] font-bold tracking-[0.18em] whitespace-nowrap text-neutral-700 uppercase">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {{ t('100% Free · Live on CurseForge', '100% Gratis · Online su CurseForge') }}
        </span>

        <h1 class="text-4xl font-extrabold tracking-tight text-[#111111] sm:text-5xl lg:text-[54px] lg:leading-[1.03]">
          <span>100% </span>
          <span class="font-serif italic font-normal">Clinical</span>
          <br />
          <span>Scrubs.</span>
        </h1>

        <p class="mt-5 max-w-sm text-sm leading-relaxed text-neutral-600">
          {{
            t(
                `From hospital wards to inZOI: ${shadeCount} calibrated scrub shades, tailored open & short lab coats, seamless underscrubs, and anatomical clogs — crafted 1:1 by practicing physicians.`,
                `Dai reparti ospedalieri a inZOI: ${shadeCount} tonalità cliniche calibrate, camici sartoriali lunghi e corti, sottocasacche seamless e zoccoli anatomici — creati 1:1 da medici ospedalieri.`
            )
          }}
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
              to="/scrubs/top"
              class="rounded-full bg-[#111111] px-6 py-3 text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-neutral-800"
          >
            {{ t('Shop Scrub Tops', 'Scopri Casacche') }}
          </NuxtLink>
          <button
              type="button"
              class="rounded-full border border-[#111111] bg-white px-6 py-3 text-xs font-bold tracking-[0.14em] text-[#111111] uppercase transition hover:bg-[#111111] hover:text-white"
              @click="emit('explore-colors')"
          >
            {{ t(`All ${shadeCount} Colors`, `Tutti i ${shadeCount} Colori`) }}
          </button>
        </div>

        <div class="mt-10 grid w-full max-w-xs grid-cols-3 divide-x divide-neutral-300 border-t border-neutral-300 pt-5 text-center">
          <div>
            <div class="text-lg font-extrabold text-[#111111]">{{ shadeCount }}</div>
            <div class="text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              {{ t('Shades', 'Colori') }}
            </div>
          </div>
          <div>
            <div class="text-lg font-extrabold text-[#111111]">{{ totalSkus }}</div>
            <div class="text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              {{ t('Live SKUs', 'Varianti') }}
            </div>
          </div>
          <div>
            <div class="text-lg font-extrabold text-[#111111]">$0</div>
            <div class="text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              {{ t('Always Free', 'Gratis') }}
            </div>
          </div>
        </div>
      </div>

      <!-- Right Dynamic Action Editorial Portrait -->
      <NuxtLink
          to="/scrubs/top?color=Black"
          class="group hidden h-160 w-full overflow-hidden bg-[#ececeb] lg:col-span-3 lg:block"
      >
        <NuxtImg
            :src="rightImage"
            alt="Artek Medical Clinical Scrubs Editorial Pose"
            width="640"
            height="800"
            quality="90"
            format="webp"
            class="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.02]"
        />
      </NuxtLink>
    </div>
  </section>
</template>