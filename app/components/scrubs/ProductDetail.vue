<script setup lang="ts">
import {
  isIconAsset,
  type ScrubRow,
  type ScrubSilhouette,
  type ScrubType,
  type ScrubTypeMeta
} from '~/composables/useScrubsData';
import { DEFAULT_CURSEFORGE_URL, DEFAULT_PATREON_URL } from '~/composables/useStudioData';
import { buildReferralUrl, EXTERNAL_LINK_REL } from '~/utils/referral';
import { slugifySilhouetteId } from '~/utils/scrubImageUpload';

const FALLBACK_IMAGE =
    'https://ocdecyadzyawkreibjxn.supabase.co/storage/v1/object/public/previews/scrubs/editorial/top-black-tucked.webp';

const props = defineProps<{
  type: ScrubType;
  meta: ScrubTypeMeta;
  variants: ScrubRow[];
  activeVariant: ScrubRow | null;
  silhouettes?: ScrubSilhouette[];
}>();

const emit = defineEmits<{
  'select-color': [variant: ScrubRow];
}>();

const route = useRoute();
const router = useRouter();
const { lang, t } = useLocale();
const { data: settings } = useStudioSettings();
const { addItem, hasItem, drawerOpen } = useShiftKit();

const activeImageIdx = ref(0);
const activeFit = ref('');
const lightboxOpen = ref(false);

const coreVariants = computed(() => props.variants.filter((v) => v.edition === 'core'));
const limitedVariants = computed(() => props.variants.filter((v) => v.edition === 'limited'));
const gradientVariants = computed(() => props.variants.filter((v) => v.edition === 'gradient'));

const dynamicSubtitle = computed(() => {
  const list = props.silhouettes ?? [];
  if (list.length > 0) {
    return list
        .map((s) => {
          const label = lang.value === 'it' ? s.nameIt : s.nameEn;
          return label.replace(/^Artek\s+/i, '').trim() || s.fitKey;
        })
        .join(' · ');
  }
  return lang.value === 'it' ? props.meta.subtitleIt : props.meta.subtitleEn;
});

const activeSilhouette = computed<ScrubSilhouette | null>(() => {
  if (!activeFit.value) return null;
  const needle = activeFit.value.trim().toLowerCase();
  return (
      (props.silhouettes ?? []).find(
          (s) => s.fitKey.trim().toLowerCase() === needle || s.id.trim().toLowerCase() === needle
      ) ?? null
  );
});

watch(
    [() => props.activeVariant?.id, () => route.query.fit],
    ([, qFit]) => {
      activeImageIdx.value = 0;
      const fits = props.activeVariant?.fits ?? [];
      const matchedFit =
          typeof qFit === 'string'
              ? fits.find((f) => f.toLowerCase() === qFit.trim().toLowerCase())
              : undefined;

      if (matchedFit) {
        activeFit.value = matchedFit;
      } else if (!fits.includes(activeFit.value)) {
        activeFit.value = fits[0] ?? '';
      }
    },
    { immediate: true }
);

watch(activeFit, () => {
  activeImageIdx.value = 0;
});

function selectFit(fit: string) {
  activeFit.value = fit;
  if (route.query.fit !== fit) {
    router.replace({ query: { ...route.query, fit } });
  }
}

const activeImages = computed<string[]>(() => {
  const imgs = props.activeVariant?.images ?? [];
  if (imgs.length === 0) return [FALLBACK_IMAGE];

  const candidates = new Set<string>();
  if (activeSilhouette.value?.id) {
    candidates.add(`/${activeSilhouette.value.id.toLowerCase()}/`);
  }
  if (activeFit.value) {
    const slug = slugifySilhouetteId(activeFit.value);
    if (slug) candidates.add(`/${slug}/`);
  }

  for (const seg of candidates) {
    const matched = imgs.filter((url) => url.toLowerCase().includes(seg));
    if (matched.length > 0) return matched;
  }

  return imgs;
});

const currentMainImage = computed(
    () => activeImages.value[activeImageIdx.value] ?? activeImages.value[0]!
);

const isIconFallbackImage = computed(() => isIconAsset(currentMainImage.value));

function stepImage(delta: -1 | 1) {
  const len = activeImages.value.length;
  if (len <= 1) return;
  activeImageIdx.value = (activeImageIdx.value + delta + len) % len;
}

const isAlreadyInKit = computed(() =>
    props.activeVariant ? hasItem(props.type, props.activeVariant.color_key) : false
);

function handleShiftKitClick() {
  if (!props.activeVariant) return;
  if (isAlreadyInKit.value) {
    drawerOpen.value = true;
    return;
  }
  addItem({
    type: props.type,
    titleEn: props.meta.titleEn,
    titleIt: props.meta.titleIt,
    colorKey: props.activeVariant.color_key,
    colorName:
        lang.value === 'it' ? props.activeVariant.color_name_it : props.activeVariant.color_name,
    colorHex: props.activeVariant.color_hex,
    secondaryHex: props.activeVariant.secondary_hex,
    image: currentMainImage.value,
    curseforgeUrl: props.activeVariant.curseforge_url || props.meta.defaultCurseforgeUrl
  });
}

const downloadUrl = computed(() =>
    buildReferralUrl(
        props.activeVariant?.curseforge_url || props.meta.defaultCurseforgeUrl || DEFAULT_CURSEFORGE_URL,
        'scrubs_pdp',
        `${props.type}-${props.activeVariant?.color_key || 'default'}`
    )
);

const patreonUrl = computed(() =>
    buildReferralUrl(settings.value?.patreon_url || DEFAULT_PATREON_URL, 'scrubs_pdp', 'patreon')
);
</script>

<template>
  <div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
    <!-- Left Thumbnail Strip -->
    <div class="order-2 flex gap-2.5 overflow-x-auto lg:order-1 lg:col-span-1 lg:flex-col lg:overflow-visible">
      <button
          v-for="(imgUrl, idx) in activeImages"
          :key="`${imgUrl}-${idx}`"
          type="button"
          class="relative aspect-4/5 w-16 shrink-0 overflow-hidden rounded-lg border bg-[#f4f4f2] transition lg:w-full"
          :class="
          activeImageIdx === idx
            ? 'border-[#111111] ring-2 ring-[#111111] ring-offset-1'
            : 'border-neutral-200 opacity-75 hover:opacity-100'
        "
          @click="activeImageIdx = idx"
      >
        <NuxtImg
            :src="imgUrl"
            :alt="`${meta.titleEn} view ${idx + 1}`"
            width="160"
            height="200"
            quality="82"
            format="webp"
            loading="lazy"
            class="h-full w-full"
            :class="isIconAsset(imgUrl) ? 'bg-[#181a1f] object-contain p-1.5' : 'object-cover object-top'"
        />
      </button>
    </div>

    <!-- Center Editorial Photo -->
    <div class="order-1 lg:order-2 lg:col-span-6">
      <div
          class="group relative aspect-4/5 w-full overflow-hidden rounded-xl border border-neutral-200 bg-[#f3f3f1]"
          :style="
          isIconFallbackImage && activeVariant
            ? { background: `radial-gradient(circle at 50% 42%, ${activeVariant.color_hex}33, #17191d 88%)` }
            : undefined
        "
      >
        <NuxtImg
            :src="currentMainImage"
            :alt="`${lang === 'it' ? meta.titleIt : meta.titleEn} — ${activeVariant?.color_name || ''}`"
            width="864"
            height="1080"
            quality="92"
            format="webp"
            class="h-full w-full cursor-zoom-in transition duration-500"
            :class="isIconFallbackImage ? 'object-contain p-12' : 'object-cover object-top'"
            @click="lightboxOpen = true"
        />

        <div
            v-if="isIconFallbackImage && activeVariant"
            class="absolute bottom-5 left-5 flex items-center gap-2.5 rounded-full bg-white/92 px-3.5 py-1.5 text-xs font-semibold text-[#111111] shadow-sm backdrop-blur-md"
        >
          <span
              class="h-4 w-4 rounded-full border border-black/20"
              :style="{ backgroundColor: activeVariant.color_hex }"
          />
          <span>{{ lang === 'it' ? activeVariant.color_name_it : activeVariant.color_name }}</span>
          <span class="font-mono text-[10px] text-neutral-500">{{ activeVariant.color_hex.toUpperCase() }}</span>
        </div>

        <template v-if="activeImages.length > 1">
          <button
              type="button"
              aria-label="Previous photo"
              class="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg text-[#111111] shadow-md transition hover:bg-white"
              @click="stepImage(-1)"
          >
            ‹
          </button>
          <button
              type="button"
              aria-label="Next photo"
              class="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-lg text-[#111111] shadow-md transition hover:bg-white"
              @click="stepImage(1)"
          >
            ›
          </button>
          <div class="absolute right-4 bottom-4 rounded-full bg-black/70 px-3 py-1 font-mono text-[11px] font-semibold text-white">
            {{ activeImageIdx + 1 }} / {{ activeImages.length }}
          </div>
        </template>
      </div>
    </div>

    <!-- Right Product Configurator Panel -->
    <div class="order-3 lg:sticky lg:top-20 lg:col-span-5">
      <div class="mb-2 flex items-center gap-2.5">
        <span
            v-if="meta.badgeEn"
            class="rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-white uppercase"
        >
          {{ lang === 'it' ? meta.badgeIt : meta.badgeEn }}
        </span>
        <span class="text-xs text-neutral-500">
          ★★★★★ · {{ t('Hospital-Calibrated 1:1 · inZOI CAZ', 'Calibrato 1:1 · inZOI CAZ') }}
        </span>
      </div>

      <h1 class="text-2xl font-extrabold tracking-tight text-[#111111] sm:text-[26px]">
        {{ lang === 'it' ? meta.titleIt : meta.titleEn }}
      </h1>
      <p class="mt-1 text-xs font-medium text-neutral-500">
        {{ dynamicSubtitle }}
      </p>

      <div class="mt-2.5 flex items-baseline gap-2.5">
        <span class="text-lg font-extrabold text-emerald-700">100% FREE</span>
        <span class="font-mono text-xs text-neutral-500">· CurseForge</span>
      </div>

      <hr class="my-4 border-neutral-200" />

      <!-- Selected Color Header -->
      <div class="flex items-center justify-between text-sm">
        <div>
          <span class="font-bold text-[#111111]">{{ t('Color', 'Colore') }}: </span>
          <span class="text-neutral-700">
            {{
              activeVariant
                  ? lang === 'it'
                      ? activeVariant.color_name_it
                      : activeVariant.color_name
                  : '—'
            }}
          </span>
          <span
              v-if="activeVariant"
              class="ml-2 font-mono text-[11px] text-neutral-400 uppercase"
          >
            {{ activeVariant.color_hex }}
          </span>
        </div>
        <NuxtLink
            to="/scrubs#color-wall"
            class="text-xs font-medium text-neutral-600 underline underline-offset-4 hover:text-[#111111]"
        >
          {{ t('Color Gallery', 'Galleria Colori') }}
        </NuxtLink>
      </div>

      <!-- Reusable Swatch Groups -->
      <ScrubsSwatchGroup
          :label="t('Core', 'Core')"
          :items="coreVariants"
          :active-id="activeVariant?.id"
          @select="emit('select-color', $event)"
      />
      <ScrubsSwatchGroup
          :label="t('Limited Edition', 'Edizioni Limitate')"
          :items="limitedVariants"
          :active-id="activeVariant?.id"
          @select="emit('select-color', $event)"
      />
      <ScrubsSwatchGroup
          :label="t('3D Seamless Ombré', 'Ombré 3D Seamless')"
          :items="gradientVariants"
          :active-id="activeVariant?.id"
          gradient
          @select="emit('select-color', $event)"
      />

      <!-- Included Cuts / Fits Selector -->
      <div v-if="activeVariant && activeVariant.fits.length > 0" class="mt-5">
        <div class="mb-2 flex items-center justify-between text-xs">
          <span class="font-bold text-[#111111]">
            {{ t('Included Silhouettes in Pack', 'Tagli Inclusi nel Pacchetto') }}
          </span>
          <span class="text-neutral-500">{{ t('All included', 'Tutti inclusi') }}</span>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
              v-for="fit in activeVariant.fits"
              :key="fit"
              type="button"
              class="rounded-md border px-3 py-2 text-xs font-semibold transition"
              :class="
              activeFit === fit
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-neutral-300 bg-white text-neutral-800 hover:border-[#111111]'
            "
              @click="selectFit(fit)"
          >
            {{ fit }}
          </button>
        </div>
      </div>

      <!-- Primary CTAs (Download + Shift Kit + Patreon) -->
      <div class="mt-5 space-y-2.5">
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
              :href="downloadUrl"
              target="_blank"
              :rel="EXTERNAL_LINK_REL"
              class="block w-full rounded-full bg-[#111111] py-3 text-center text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-neutral-800"
          >
            {{ t('Download Free ↗', 'Scarica Gratis ↗') }}
          </a>
          <button
              type="button"
              class="block w-full rounded-full border py-3 text-center text-xs font-bold tracking-[0.12em] uppercase transition"
              :class="
              isAlreadyInKit
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-[#111111] bg-white text-[#111111] hover:bg-neutral-100'
            "
              @click="handleShiftKitClick"
          >
            {{
              isAlreadyInKit
                  ? t('✓ In Shift Kit · View', '✓ Nel Kit · Apri')
                  : t('+ Add to Shift Kit', '+ Aggiungi al Kit')
            }}
          </button>
        </div>

        <a
            :href="patreonUrl"
            target="_blank"
            :rel="EXTERNAL_LINK_REL"
            class="block w-full rounded-full border border-neutral-300 bg-white py-2.5 text-center text-[11px] font-bold tracking-[0.14em] text-neutral-700 uppercase transition hover:border-[#111111] hover:text-[#111111]"
        >
          {{ t('Follow Studio Free on Patreon ↗', 'Segui lo Studio Gratis su Patreon ↗') }}
        </a>
      </div>

      <!-- Description & Clinical Specs -->
      <div class="mt-6 border-t border-neutral-200 pt-4">
        <p class="text-xs leading-relaxed text-neutral-600">
          {{ lang === 'it' ? meta.descriptionIt : meta.descriptionEn }}
        </p>
        <div class="mt-3.5 flex flex-wrap gap-1.5">
          <span
              v-for="sp in meta.specs"
              :key="sp"
              class="rounded-md bg-neutral-100 px-2.5 py-1 font-mono text-[10px] font-semibold text-neutral-700"
          >
            {{ sp }}
          </span>
        </div>
      </div>
    </div>

    <!-- Fullscreen HD Lightbox -->
    <Teleport to="body">
      <div
          v-if="lightboxOpen"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          @click.self="lightboxOpen = false"
      >
        <button
            type="button"
            aria-label="Close lightbox"
            class="absolute top-5 right-5 rounded-full bg-white/15 px-3.5 py-2 text-sm font-bold text-white hover:bg-white/25"
            @click="lightboxOpen = false"
        >
          ✕
        </button>
        <NuxtImg
            :src="currentMainImage"
            :alt="meta.titleEn"
            width="1080"
            height="1350"
            quality="95"
            format="webp"
            class="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
        />
      </div>
    </Teleport>
  </div>
</template>