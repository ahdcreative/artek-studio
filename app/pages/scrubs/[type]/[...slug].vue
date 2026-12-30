<script setup lang="ts">
import {
  SCRUB_TYPE_LIST,
  SCRUB_TYPE_MAP,
  useScrubsByType,
  useScrubSilhouettesByType,
  type ScrubRow,
  type ScrubSilhouette,
  type ScrubType
} from '~/composables/useScrubsData';
import { useScrubSeo } from '~/composables/useScrubSeo';
import { slugifySilhouetteId } from '~/utils/scrubImageUpload';
import {
  buildScrubPath,
  findSilhouetteBySegment,
  findVariantBySegment
} from '~/utils/scrubUrls';

definePageMeta({
  layout: 'scrubs'
});

const route = useRoute();
const router = useRouter();
const { lang, t } = useLocale();

const validTypes = new Set<string>(SCRUB_TYPE_LIST.map((m) => m.type));
const currentType = computed<ScrubType>(() => {
  const raw = String(route.params.type || 'top').toLowerCase();
  return (validTypes.has(raw) ? raw : 'top') as ScrubType;
});

const meta = computed(() => SCRUB_TYPE_MAP[currentType.value]);

const [
  { data: variants, pending: pendingVariants },
  { data: silhouettesData, pending: pendingSilhouettes }
] = await Promise.all([
  useScrubsByType(currentType),
  useScrubSilhouettesByType(currentType)
]);

const pending = computed(() => pendingVariants.value || pendingSilhouettes.value);
const variantsList = computed<ScrubRow[]>(() => variants.value ?? []);
const silhouettes = computed<ScrubSilhouette[]>(() => silhouettesData.value ?? []);

function findDefaultSilhouetteForVariant(variant: ScrubRow | null): ScrubSilhouette | null {
  if (silhouettes.value.length === 0) return null;
  if (variant && variant.fits.length > 0) {
    for (const fit of variant.fits) {
      const match = findSilhouetteBySegment(silhouettes.value, fit);
      if (match) return match;
    }
  }
  return silhouettes.value[0] ?? null;
}

// Redirect 301 automatico dai vecchi URL con ?fit=...&color=... ai nuovi path puliti
const rawQueryFit = typeof route.query.fit === 'string' ? route.query.fit.trim() : '';
const rawQueryColor = typeof route.query.color === 'string' ? route.query.color.trim() : '';

if (rawQueryFit || rawQueryColor) {
  const qSil = findSilhouetteBySegment(silhouettes.value, rawQueryFit);
  const qVar = findVariantBySegment(variantsList.value, rawQueryColor);
  const resolvedSil = qSil ?? (qVar ? findDefaultSilhouetteForVariant(qVar) : null);

  const cleanTarget = buildScrubPath(
      currentType.value,
      resolvedSil?.id ?? null,
      qVar?.color_key ?? null
  );

  await navigateTo(cleanTarget, { redirectCode: 301, replace: true });
}

const slugSegments = computed<string[]>(() => {
  const raw = route.params.slug;
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === 'string' && raw.length > 0) return raw.split('/').filter(Boolean);
  return [];
});

const parsedRoute = computed<{
  silhouette: ScrubSilhouette | null;
  variant: ScrubRow | null;
}>(() => {
  const [seg0, seg1] = slugSegments.value;
  if (!seg0) return { silhouette: null, variant: null };

  const sil0 = findSilhouetteBySegment(silhouettes.value, seg0);
  if (sil0) {
    const var1 = seg1 ? findVariantBySegment(variantsList.value, seg1) : null;
    return { silhouette: sil0, variant: var1 };
  }

  const var0 = findVariantBySegment(variantsList.value, seg0);
  if (var0) {
    return { silhouette: null, variant: var0 };
  }

  return { silhouette: null, variant: null };
});

const isCollectionView = computed(
    () =>
        silhouettes.value.length > 0 &&
        !parsedRoute.value.silhouette &&
        !parsedRoute.value.variant
);

const hasExplicitColor = computed(() => Boolean(parsedRoute.value.variant));

const activeVariant = computed<ScrubRow | null>(() => {
  if (parsedRoute.value.variant) return parsedRoute.value.variant;

  const list = variantsList.value;
  if (list.length === 0) return null;

  const sil = parsedRoute.value.silhouette;
  if (sil) {
    const supporting = list.find(
        (v) =>
            v.fits.length === 0 ||
            v.fits.some((f) => f.toLowerCase() === sil.fitKey.toLowerCase())
    );
    if (supporting) return supporting;
  }

  return list[0]!;
});

const activeSilhouette = computed<ScrubSilhouette | null>(() => {
  if (parsedRoute.value.silhouette) return parsedRoute.value.silhouette;
  if (isCollectionView.value) return null;
  return findDefaultSilhouetteForVariant(activeVariant.value);
});

function handleSelectColor(v: ScrubRow) {
  let targetSil = activeSilhouette.value;
  if (
      targetSil &&
      v.fits.length > 0 &&
      !v.fits.some((f) => f.toLowerCase() === targetSil!.fitKey.toLowerCase())
  ) {
    targetSil = findDefaultSilhouetteForVariant(v);
  }
  router.replace(buildScrubPath(currentType.value, targetSil?.id ?? null, v.color_key));
}

function handleSelectFit(fit: string) {
  const sil = findSilhouetteBySegment(silhouettes.value, fit);
  const silId = sil?.id ?? slugifySilhouetteId(fit);
  const colorKey = hasExplicitColor.value ? activeVariant.value?.color_key : null;
  router.replace(buildScrubPath(currentType.value, silId || null, colorKey));
}

useScrubSeo({
  type: currentType,
  meta,
  variants: variantsList,
  silhouettes,
  activeSilhouette,
  activeVariant,
  isCollectionView,
  hasExplicitColor
});
</script>

<template>
  <div>
    <!-- Breadcrumbs -->
    <div class="mx-auto max-w-[1440px] px-4 pt-5 pb-3 sm:px-6 lg:px-10">
      <nav class="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
        <NuxtLink to="/" class="underline-offset-2 hover:text-[#111111] hover:underline">
          ArtekMedical
        </NuxtLink>
        <span>·</span>
        <NuxtLink to="/scrubs" class="underline-offset-2 hover:text-[#111111] hover:underline">
          Scrubs
        </NuxtLink>
        <span>·</span>

        <NuxtLink
            v-if="!isCollectionView && silhouettes.length > 0"
            :to="`/scrubs/${currentType}`"
            class="underline-offset-2 hover:text-[#111111] hover:underline"
        >
          {{ lang === 'it' ? meta.navLabelIt : meta.navLabelEn }}
        </NuxtLink>
        <span v-else class="font-semibold text-[#111111]">
          {{ lang === 'it' ? meta.navLabelIt : meta.navLabelEn }}
        </span>

        <template v-if="!isCollectionView && activeSilhouette">
          <span>·</span>
          <NuxtLink
              v-if="hasExplicitColor"
              :to="buildScrubPath(currentType, activeSilhouette.id)"
              class="underline-offset-2 hover:text-[#111111] hover:underline"
          >
            {{ activeSilhouette.fitKey }}
          </NuxtLink>
          <span v-else class="font-semibold text-[#111111]">
            {{ activeSilhouette.fitKey }}
          </span>
        </template>

        <template v-if="!isCollectionView && hasExplicitColor && activeVariant">
          <span>·</span>
          <span class="font-semibold text-[#111111]">
            {{ lang === 'it' ? activeVariant.color_name_it : activeVariant.color_name }}
          </span>
        </template>
      </nav>
    </div>

    <!-- Main Content -->
    <main class="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 lg:px-10">
      <div v-if="pending" class="py-24 text-center text-sm text-neutral-500">
        {{ t('Loading clinical collection...', 'Caricamento collezione clinica...') }}
      </div>

      <ScrubsCategoryShowcase
          v-else-if="isCollectionView"
          :type="currentType"
          :meta="meta"
          :silhouettes="silhouettes"
          :variants="variantsList"
      />

      <ScrubsProductDetail
          v-else
          :type="currentType"
          :meta="meta"
          :silhouettes="silhouettes"
          :variants="variantsList"
          :active-variant="activeVariant"
          :active-fit-key="activeSilhouette?.fitKey ?? null"
          @select-color="handleSelectColor"
          @select-fit="handleSelectFit"
      />
    </main>
  </div>
</template>