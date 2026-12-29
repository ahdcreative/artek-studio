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
const silhouettes = computed<ScrubSilhouette[]>(() => silhouettesData.value ?? []);

const isCollectionView = computed(
    () =>
        silhouettes.value.length > 0 &&
        !(typeof route.query.color === 'string' && route.query.color.trim().length > 0)
);

const activeColorKey = ref('');

const activeVariant = computed<ScrubRow | null>(() => {
  const list = variants.value ?? [];
  if (list.length === 0) return null;
  const found = list.find(
      (v) => v.color_key.toLowerCase() === activeColorKey.value.toLowerCase()
  );
  return found ?? list[0]!;
});

watch(
    [variants, () => route.query.color],
    ([list, qColor]) => {
      const items = list ?? [];
      if (items.length === 0) return;
      if (typeof qColor === 'string' && qColor.trim()) {
        const match = items.find(
            (v) =>
                v.color_key.toLowerCase() === qColor.toLowerCase() ||
                v.color_name.toLowerCase() === qColor.toLowerCase()
        );
        if (match) {
          activeColorKey.value = match.color_key;
          return;
        }
      }
      if (!items.some((v) => v.color_key === activeColorKey.value)) {
        activeColorKey.value = items[0]!.color_key;
      }
    },
    { immediate: true }
);

function handleSelectColor(v: ScrubRow) {
  activeColorKey.value = v.color_key;
  router.replace({ query: { ...route.query, color: v.color_key } });
}

useSeoMeta({
  title: () => {
    const base = lang.value === 'it' ? meta.value.titleIt : meta.value.titleEn;
    if (isCollectionView.value) return `${base} · Artek Medical`;
    const colName =
        lang.value === 'it'
            ? activeVariant.value?.color_name_it
            : activeVariant.value?.color_name;
    return colName ? `${base} — ${colName} · Artek Medical` : `${base} · Artek Medical`;
  },
  description: () =>
      lang.value === 'it' ? meta.value.descriptionIt : meta.value.descriptionEn
});
</script>

<template>
  <div>
    <!-- Breadcrumbs -->
    <div class="mx-auto max-w-[1440px] px-4 pt-5 pb-3 sm:px-6 lg:px-10">
      <nav class="flex items-center gap-2 text-xs text-neutral-500">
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
        <template v-if="!isCollectionView && silhouettes.length > 0 && activeVariant">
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
          :variants="variants ?? []"
      />

      <ScrubsProductDetail
          v-else
          :type="currentType"
          :meta="meta"
          :silhouettes="silhouettes"
          :variants="variants ?? []"
          :active-variant="activeVariant"
          @select-color="handleSelectColor"
      />
    </main>
  </div>
</template>