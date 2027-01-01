<script setup lang="ts">
import {
  SCRUB_TYPE_LIST,
  type ScrubEdition,
  type ScrubRow,
  type ScrubSilhouette,
  type ScrubType
} from '~/composables/useScrubsData';

type AdminScrubsMode = 'colors' | 'silhouettes';

const emit = defineEmits<{
  updated: [];
}>();

const supabase = useSupabaseClient();
const { lang, t } = useLocale();

const activeType = ref<ScrubType>('top');
const activeMode = ref<AdminScrubsMode>('colors');
const rows = ref<ScrubRow[]>([]);
const silhouettes = ref<ScrubSilhouette[]>([]);
const selectedId = ref<string | null>(null);
const loading = ref(false);
const errorMessage = ref('');

function normalizeScrubRow(raw: any): ScrubRow {
  return {
    id: String(raw.id),
    type: raw.type as ScrubType,
    color_key: String(raw.color_key),
    color_name: String(raw.color_name),
    color_name_it: String(raw.color_name_it || raw.color_name),
    color_hex: String(raw.color_hex || '#141518'),
    secondary_hex: raw.secondary_hex ? String(raw.secondary_hex) : null,
    edition: (raw.edition || 'core') as ScrubEdition,
    is_new: Boolean(raw.is_new),
    images: Array.isArray(raw.images)
        ? raw.images.filter((u: unknown) => typeof u === 'string' && u.length > 0)
        : [],
    curseforge_url: raw.curseforge_url ? String(raw.curseforge_url) : null,
    fits: Array.isArray(raw.fits) ? raw.fits.filter((f: unknown) => typeof f === 'string') : [],
    sort_order: Number(raw.sort_order ?? 100),
    is_published: raw.is_published !== false,
    created_at: raw.created_at,
    updated_at: raw.updated_at
  };
}

function normalizeSilhouetteRow(raw: any): ScrubSilhouette {
  return {
    id: String(raw.id),
    type: raw.type as ScrubType,
    fitKey: String(raw.fit_key || ''),
    nameEn: String(raw.name_en || ''),
    nameIt: String(raw.name_it || raw.name_en || ''),
    pocketsEn: String(raw.pockets_en || ''),
    pocketsIt: String(raw.pockets_it || raw.pockets_en || ''),
    fitEn: String(raw.fit_en || ''),
    fitIt: String(raw.fit_it || raw.fit_en || ''),
    shapeEn: String(raw.shape_en || ''),
    shapeIt: String(raw.shape_it || raw.shape_en || ''),
    shapeKind: raw.shape_kind === 'leg' ? 'leg' : 'collar',
    image: String(raw.image || ''),
    dotHex: String(raw.dot_hex || '#141518'),
    sortOrder: Number(raw.sort_order ?? 100)
  };
}

async function loadScrubs(preferredId?: string | null) {
  loading.value = true;
  errorMessage.value = '';

  const { data, error } = await (supabase as any)
      .from('scrubs')
      .select('*')
      .order('type', { ascending: true })
      .order('sort_order', { ascending: true });

  loading.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  rows.value = (data ?? []).map(normalizeScrubRow);

  const targetId = preferredId !== undefined ? preferredId : selectedId.value;
  if (targetId && rows.value.some((r) => r.id === targetId && r.type === activeType.value)) {
    selectedId.value = targetId;
    return;
  }

  const firstOfType = rows.value.find((r) => r.type === activeType.value);
  selectedId.value = firstOfType ? firstOfType.id : null;
}

async function loadSilhouettes() {
  const { data, error } = await (supabase as any)
      .from('scrub_silhouettes')
      .select('*')
      .order('type', { ascending: true })
      .order('sort_order', { ascending: true });

  if (error) {
    console.error('Failed to load scrub_silhouettes:', error.message);
    return;
  }

  silhouettes.value = (data ?? []).map(normalizeSilhouetteRow);
}

onMounted(() => {
  Promise.all([loadScrubs(), loadSilhouettes()]);
});

const countsByType = computed<Record<ScrubType, number>>(() => {
  const counts: Record<ScrubType, number> = {
    top: 0,
    bottom: 0,
    underscrub: 0,
    'lab-coat': 0,
    outerwear: 0,
    footwear: 0
  };
  for (const r of rows.value) {
    if (counts[r.type] !== undefined) counts[r.type] += 1;
  }
  return counts;
});

const rowsForActiveType = computed(() =>
    rows.value.filter((r) => r.type === activeType.value)
);

const silhouettesForActiveType = computed(() =>
    silhouettes.value.filter((s) => s.type === activeType.value)
);

const selectedRow = computed<ScrubRow | null>(() => {
  if (!selectedId.value) return null;
  return rowsForActiveType.value.find((r) => r.id === selectedId.value) ?? null;
});

const nextSortOrder = computed(
    () =>
        rowsForActiveType.value.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1
);

const previewUrl = computed(() => {
  if (activeMode.value === 'silhouettes') {
    return `/scrubs/${activeType.value}`;
  }
  const colorQuery = selectedRow.value?.color_key
      ? `?color=${selectedRow.value.color_key}`
      : '';
  return `/scrubs/${activeType.value}${colorQuery}`;
});

function switchType(type: ScrubType) {
  activeType.value = type;
  const first = rows.value.find((r) => r.type === type);
  selectedId.value = first ? first.id : null;
}

function handleSelectColor(row: ScrubRow) {
  selectedId.value = row.id;
}

function startNewColor() {
  activeMode.value = 'colors';
  selectedId.value = null;
}

async function handleColorSaved(payload: { id: string; type: ScrubType }) {
  activeType.value = payload.type;
  selectedId.value = payload.id;
  await loadScrubs(payload.id);
  emit('updated');
}

async function handleColorDeleted() {
  selectedId.value = null;
  await loadScrubs(null);
  emit('updated');
}

async function handleSilhouettesUpdated() {
  await loadSilhouettes();
  emit('updated');
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header + Type Tabs + Mode Switcher -->
    <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-5">
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-extrabold text-white">
            {{ t('Scrubs Boutique & Models Manager', 'Boutique Scrub & Gestione Modelli') }}
          </h2>
          <p class="mt-0.5 text-xs text-slate-400">
            {{
              t(
                  'Manage public.scrubs colors, public.scrub_silhouettes models, and HD photos on Supabase Storage (previews/scrubs/).',
                  'Gestisci i colori (public.scrubs), i modelli/silhouette (public.scrub_silhouettes) e le foto HD su Supabase Storage.'
              )
            }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <NuxtLink
              :to="previewUrl"
              target="_blank"
              class="rounded-xl border border-clinical-border bg-clinical-canvas px-3.5 py-2 text-xs font-semibold text-cyan-300 transition hover:border-cyan-500/50 hover:text-cyan-200"
          >
            {{
              activeMode === 'silhouettes'
                  ? t('Preview Category ↗', 'Anteprima Categoria ↗')
                  : t('Preview Live PDP ↗', 'Anteprima Scheda Live ↗')
            }}
          </NuxtLink>
          <button
              type="button"
              class="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
              @click="startNewColor"
          >
            + {{ t('Add New Color', 'Nuovo Colore') }}
          </button>
        </div>
      </div>

      <!-- Type Selector Pills -->
      <div class="mt-4 flex flex-wrap gap-2">
        <button
            v-for="meta in SCRUB_TYPE_LIST"
            :key="meta.type"
            type="button"
            class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition"
            :class="
            activeType === meta.type
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
            @click="switchType(meta.type)"
        >
          <span>{{ lang === 'it' ? meta.navLabelIt : meta.navLabelEn }}</span>
          <span class="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
            {{ countsByType[meta.type] }}
          </span>
        </button>
      </div>

      <!-- Mode Switcher: Colors vs Silhouettes -->
      <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-clinical-border/60 pt-4">
        <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition"
            :class="
            activeMode === 'colors'
              ? 'bg-white/15 text-white ring-1 ring-white/25'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
            @click="activeMode = 'colors'"
        >
          <span>{{ t('Colors & Photos', 'Colori & Foto') }}</span>
          <span class="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
            {{ rowsForActiveType.length }}
          </span>
        </button>

        <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition"
            :class="
            activeMode === 'silhouettes'
              ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
            @click="activeMode = 'silhouettes'"
        >
          <span>{{ t('Models / Silhouettes', 'Modelli / Silhouette') }}</span>
          <span class="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
            {{ silhouettesForActiveType.length }}
          </span>
        </button>
      </div>
    </div>

    <p
        v-if="errorMessage"
        class="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
    >
      {{ errorMessage }}
    </p>

    <!-- Mode 1: Colors & HD Lookbook -->
    <div v-if="activeMode === 'colors'" class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div class="lg:col-span-4">
        <AdminScrubsColorRoster
            :rows="rowsForActiveType"
            :selected-id="selectedId"
            :loading="loading"
            @select="handleSelectColor"
        />
      </div>

      <div class="lg:col-span-8">
        <AdminScrubsColorEditor
            :active-type="activeType"
            :selected-row="selectedRow"
            :next-sort-order="nextSortOrder"
            :silhouettes="silhouettesForActiveType"
            @saved="handleColorSaved"
            @cover-updated="handleSilhouettesUpdated"
            @deleted="handleColorDeleted"
            @reset="selectedId = null"
        />
      </div>
    </div>

    <!-- Mode 2: Silhouettes / Models (public.scrub_silhouettes) -->
    <AdminScrubsSilhouettesManager
        v-else
        :active-type="activeType"
        @updated="handleSilhouettesUpdated"
    />
  </div>
</template>