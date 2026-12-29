<script setup lang="ts">
import {
  isLightHex,
  type ScrubRow
} from '~/composables/useScrubsData';

type QuickFilter = 'all' | 'core' | 'limited' | 'draft';

const props = defineProps<{
  rows: ScrubRow[];
  selectedId: string | null;
  loading: boolean;
}>();

const emit = defineEmits<{
  select: [row: ScrubRow];
}>();

const { t } = useLocale();

const search = ref('');
const quickFilter = ref<QuickFilter>('all');

const filterOptions = computed<ReadonlyArray<{ id: QuickFilter; label: string }>>(() => {
  const draftCount = props.rows.filter((r) => !r.is_published).length;
  return [
    { id: 'all', label: `${t('All', 'Tutti')} (${props.rows.length})` },
    { id: 'core', label: 'Core' },
    { id: 'limited', label: 'Limited' },
    { id: 'draft', label: `${t('Draft', 'Bozze')} (${draftCount})` }
  ];
});

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase();
  return props.rows.filter((r) => {
    if (quickFilter.value === 'core' && r.edition !== 'core') return false;
    if (quickFilter.value === 'limited' && r.edition !== 'limited') return false;
    if (quickFilter.value === 'draft' && r.is_published) return false;
    if (!q) return true;
    return (
        r.color_name.toLowerCase().includes(q) ||
        r.color_name_it.toLowerCase().includes(q) ||
        r.color_key.toLowerCase().includes(q) ||
        r.color_hex.toLowerCase().includes(q)
    );
  });
});

function hasHdPhotos(row: ScrubRow): boolean {
  return row.images.some(
      (u) => !u.includes('/scrubs/tops/') && !u.includes('/scrubs/pants/')
  );
}
</script>

<template>
  <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-4">
    <input
        v-model="search"
        type="search"
        :placeholder="t('Filter by color or #hex...', 'Filtra per colore o #hex...')"
        class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
    />

    <div class="mt-2.5 flex flex-wrap gap-1.5">
      <button
          v-for="opt in filterOptions"
          :key="opt.id"
          type="button"
          class="rounded-lg px-2 py-1 text-[10px] font-semibold transition"
          :class="
          quickFilter === opt.id
            ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
            : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
        "
          @click="quickFilter = opt.id"
      >
        {{ opt.label }}
      </button>
    </div>

    <div v-if="loading" class="py-10 text-center text-xs text-slate-400">
      {{ t('Loading scrubs table...', 'Caricamento tabella scrubs...') }}
    </div>

    <div
        v-else-if="filteredRows.length === 0"
        class="py-10 text-center text-xs text-slate-500"
    >
      {{ t('No colors match this filter.', 'Nessun colore corrisponde al filtro.') }}
    </div>

    <div v-else class="mt-3 max-h-[640px] space-y-1.5 overflow-y-auto pr-1">
      <button
          v-for="row in filteredRows"
          :key="row.id"
          type="button"
          class="flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition"
          :class="
          selectedId === row.id
            ? 'border-cyan-500/60 bg-cyan-500/10 text-white'
            : 'border-clinical-border/60 bg-clinical-canvas/60 text-slate-300 hover:border-slate-600'
        "
          @click="emit('select', row)"
      >
        <span
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 shadow-inner"
            :style="{
            background: row.secondary_hex
              ? `linear-gradient(135deg, ${row.color_hex}, ${row.secondary_hex})`
              : row.color_hex
          }"
        >
          <span
              v-if="selectedId === row.id"
              class="text-[11px] font-bold"
              :class="isLightHex(row.color_hex) ? 'text-black' : 'text-white'"
          >
            ✓
          </span>
        </span>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="truncate text-xs font-bold">{{ row.color_name }}</span>
            <span
                v-if="row.is_new"
                class="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300 uppercase"
            >
              NEW
            </span>
            <span
                v-if="!row.is_published"
                class="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-bold text-amber-300 uppercase"
            >
              DRAFT
            </span>
          </div>
          <div class="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-400">
            <span>{{ row.color_hex.toUpperCase() }}</span>
            <span>·</span>
            <span class="uppercase">{{ row.edition }}</span>
          </div>
        </div>

        <span
            class="shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold"
            :class="
            hasHdPhotos(row)
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-slate-800 text-slate-400'
          "
            :title="t('Images attached', 'Foto allegate')"
        >
          {{ row.images.length }} img
        </span>
      </button>
    </div>
  </div>
</template>