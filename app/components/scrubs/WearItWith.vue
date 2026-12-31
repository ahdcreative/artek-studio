<script setup lang="ts">
import {
  isIconAsset,
  SCRUB_TYPE_MAP,
  useAllScrubs,
  useAllScrubSilhouettes,
  type ScrubRow,
  type ScrubSilhouette,
  type ScrubType
} from '~/composables/useScrubsData';
import { DEFAULT_CURSEFORGE_URL } from '~/composables/useStudioData';
import { buildReferralUrl } from '~/utils/referral';
import {
  getColorMatchKind,
  PAIRING_MAP,
  pickMatchingVariant,
  resolveScrubPreviewImage,
  sliceLimitedVariants,
  type WearItWithRowItem
} from '~/utils/scrubPairing';
import {
  buildScrubPath,
  findSilhouetteBySegment,
  getSilhouetteUrlSlug
} from '~/utils/scrubUrls';

const props = defineProps<{
  currentType: ScrubType;
  activeColorKey?: string | null;
  activeVariant?: ScrubRow | null;
  activeSilhouette?: ScrubSilhouette | null;
}>();

const { lang, t } = useLocale();
const { addItem, hasItem, drawerOpen } = useShiftKit();

const { data: allScrubs } = useAllScrubs();
const { data: allSilhouettes } = useAllScrubSilhouettes();

const companionTypes = computed<ScrubType[]>(() => PAIRING_MAP[props.currentType] ?? []);
const selectedColorByType = reactive<Partial<Record<ScrubType, string>>>({});
const selectedFitByType = reactive<Partial<Record<ScrubType, string>>>({});
const expandedLimitedByType = reactive<Partial<Record<ScrubType, boolean>>>({});

const variantsFor = (type: ScrubType) => (allScrubs.value ?? []).filter((r) => r.type === type);
const silhouettesFor = (type: ScrubType) => (allSilhouettes.value ?? []).filter((s) => s.type === type);

const effectiveColorKey = computed(() => props.activeVariant?.color_key ?? props.activeColorKey ?? null);
const effectiveColorHex = computed(() => {
  if (props.activeVariant?.color_hex) return props.activeVariant.color_hex;
  const key = effectiveColorKey.value?.trim().toLowerCase();
  if (!key) return null;
  return variantsFor(props.currentType).find((v) => v.color_key.toLowerCase() === key)?.color_hex ?? null;
});

function syncDefaults(forceReset: boolean) {
  for (const type of companionTypes.value) {
    if (!forceReset && selectedColorByType[type]) continue;
    const matched = pickMatchingVariant(
        variantsFor(type),
        effectiveColorKey.value,
        props.activeVariant?.color_name,
        effectiveColorHex.value
    );
    if (!matched) continue;
    selectedColorByType[type] = matched.color_key;
    const currentFit = selectedFitByType[type];
    if (forceReset || !currentFit || (matched.fits.length > 0 && !matched.fits.includes(currentFit))) {
      selectedFitByType[type] = matched.fits[0] ?? silhouettesFor(type)[0]?.fitKey ?? '';
    }
  }
}

watch([() => props.currentType, effectiveColorKey], () => syncDefaults(true), { immediate: true });
watch([allScrubs, allSilhouettes], () => syncDefaults(false));

function selectColor(type: ScrubType, variant: ScrubRow) {
  selectedColorByType[type] = variant.color_key;
  const currentFit = selectedFitByType[type];
  if (variant.fits.length > 0 && (!currentFit || !variant.fits.includes(currentFit))) {
    selectedFitByType[type] = variant.fits[0] ?? '';
  }
}

function pushToKit(type: ScrubType, variant: ScrubRow, image: string) {
  if (hasItem(type, variant.color_key)) return;
  const meta = SCRUB_TYPE_MAP[type];
  addItem({
    type,
    titleEn: meta.titleEn,
    titleIt: meta.titleIt,
    colorKey: variant.color_key,
    colorName: lang.value === 'it' ? variant.color_name_it : variant.color_name,
    colorHex: variant.color_hex,
    secondaryHex: variant.secondary_hex,
    image,
    curseforgeUrl: variant.curseforge_url || meta.defaultCurseforgeUrl
  });
}

const rows = computed<WearItWithRowItem[]>(() =>
    companionTypes.value
        .map((type): WearItWithRowItem | null => {
          const list = variantsFor(type);
          const chosenKey = selectedColorByType[type];
          const active = (chosenKey ? list.find((v) => v.color_key === chosenKey) : null) ?? list[0];
          if (!active) return null;

          const sils = silhouettesFor(type);
          const availableFits = active.fits.length > 0 ? active.fits : sils.map((s) => s.fitKey);
          const storedFit = selectedFitByType[type];
          const activeFit =
              storedFit && (active.fits.length === 0 || active.fits.includes(storedFit))
                  ? storedFit
                  : availableFits[0] ?? '';
          const activeSil = (activeFit ? findSilhouetteBySegment(sils, activeFit) : null) ?? sils[0] ?? null;

          const meta = SCRUB_TYPE_MAP[type];
          const preview = resolveScrubPreviewImage(active, activeSil, activeFit);
          const limited = sliceLimitedVariants(
              list.filter((v) => v.edition === 'limited'),
              active,
              Boolean(expandedLimitedByType[type])
          );

          return {
            type,
            meta,
            active,
            preview,
            isIcon: isIconAsset(preview),
            title: activeSil ? (lang.value === 'it' ? activeSil.nameIt : activeSil.nameEn) : (lang.value === 'it' ? meta.titleIt : meta.titleEn),
            productUrl: buildScrubPath(type, getSilhouetteUrlSlug(activeSil), active.color_key),
            downloadUrl: buildReferralUrl(
                active.curseforge_url || meta.defaultCurseforgeUrl || DEFAULT_CURSEFORGE_URL,
                'scrubs_pdp',
                `wear-${type}-${active.color_key}`
            ),
            availableFits,
            activeFit,
            matchKind: getColorMatchKind(active, effectiveColorKey.value, effectiveColorHex.value),
            coreVariants: list.filter((v) => v.edition === 'core'),
            visibleLimitedVariants: limited.visible,
            hiddenLimitedCount: limited.hiddenCount,
            isLimitedExpanded: Boolean(expandedLimitedByType[type]),
            hasCollapsibleLimited: limited.hasCollapsible,
            gradientVariants: list.filter((v) => v.edition === 'gradient'),
            inKit: hasItem(type, active.color_key)
          };
        })
        .filter((r): r is WearItWithRowItem => r !== null)
);

const uniformStats = computed(() => {
  const mainMissing = props.activeVariant && !hasItem(props.currentType, props.activeVariant.color_key) ? 1 : 0;
  return {
    total: rows.value.length + (props.activeVariant ? 1 : 0),
    missing: rows.value.filter((r) => !r.inKit).length + mainMissing
  };
});

function handleRowAddToKit(row: WearItWithRowItem) {
  if (row.inKit) {
    drawerOpen.value = true;
    return;
  }
  pushToKit(row.type, row.active, row.preview);
}

function handleAddCompleteUniform() {
  if (props.activeVariant) {
    const img = resolveScrubPreviewImage(props.activeVariant, props.activeSilhouette ?? null, props.activeSilhouette?.fitKey ?? null);
    pushToKit(props.currentType, props.activeVariant, img);
  }
  for (const row of rows.value) pushToKit(row.type, row.active, row.preview);
  drawerOpen.value = true;
}
</script>

<template>
  <section v-if="rows.length > 0" class="mt-16 border-t border-neutral-200 pt-12">
    <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
          {{ t('Wear It With', 'Abbina con') }}
        </h2>
        <p class="mt-1 text-xs text-neutral-500">
          {{
            t(
                'Complete your hospital shift uniform in matching clinical shades — 100% free for inZOI.',
                'Completa la divisa da reparto nelle stesse tonalità cliniche coordinate — 100% gratis per inZOI.'
            )
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <button
            type="button"
            class="rounded-full px-4 py-2 text-[11px] font-bold tracking-[0.12em] uppercase transition"
            :class="
            uniformStats.missing === 0
              ? 'border border-emerald-700 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              : 'bg-[#111111] text-white hover:bg-neutral-800'
          "
            @click="handleAddCompleteUniform"
        >
          {{
            uniformStats.missing === 0
                ? t('✓ Complete Uniform in Kit · View', '✓ Divisa Completa nel Kit · Apri')
                : t(`+ Add Complete Uniform (${uniformStats.total})`, `+ Aggiungi Divisa Completa (${uniformStats.total})`)
          }}
        </button>

        <NuxtLink
            to="/scrubs"
            class="text-xs font-medium text-neutral-600 underline underline-offset-4 hover:text-[#111111]"
        >
          {{ t('Explore All Apparel', 'Esplora Tutto il Catalogo') }}
        </NuxtLink>
      </div>
    </div>

    <div class="divide-y divide-neutral-200">
      <ScrubsWearItWithRow
          v-for="row in rows"
          :key="row.type"
          :row="row"
          @select-color="selectColor(row.type, $event)"
          @select-fit="selectedFitByType[row.type] = $event"
          @toggle-limited="expandedLimitedByType[row.type] = !expandedLimitedByType[row.type]"
          @add-to-kit="handleRowAddToKit(row)"
      />
    </div>
  </section>
</template>