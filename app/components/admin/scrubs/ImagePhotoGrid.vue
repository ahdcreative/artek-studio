<script setup lang="ts">
import type { ScrubSilhouette } from '~/composables/useScrubsData';

export interface AnnotatedPhotoItem {
  url: string;
  globalIdx: number;
  folder: string | null;
  folderLabel: string;
  isOwned: boolean;
  isSilhouetteCover: boolean;
}

defineProps<{
  items: AnnotatedPhotoItem[];
  silhouettes: ScrubSilhouette[];
  folderCounts: Record<string, number>;
  totalPhotos: number;
  movableRootCount: number;
  busy: boolean;
  moving: boolean;
  movingIdx: number | null;
  settingCoverIdx: number | null;
}>();

const gridFilter = defineModel<string>('gridFilter', { required: true });
const bulkTargetId = defineModel<string>('bulkTargetId', { required: true });

const emit = defineEmits<{
  'move-all-root': [];
  'move-single': [payload: { globalIdx: number; targetSilhouetteId: string }];
  'set-cover': [globalIdx: number];
  reorder: [payload: { visibleIdx: number; dir: -1 | 1 }];
  remove: [globalIdx: number];
}>();

const { t } = useLocale();
</script>

<template>
  <div class="space-y-3">
    <!-- Bulk Move Banner for Legacy Root Photos -->
    <div
        v-if="silhouettes.length > 0 && movableRootCount > 0"
        class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5"
    >
      <div class="text-[11px] text-amber-200">
        <span class="font-bold">
          {{ movableRootCount }}
          {{ t('legacy photo(s) in Root folder', 'foto vecchie nella cartella Root') }}
        </span>
        <span class="ml-1 text-amber-200/80">
          {{
            t(
                '— move them into a silhouette folder so the PDP filter catches them.',
                '— spostale nella cartella di un modello per il filtro PDP.'
            )
          }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
            v-model="bulkTargetId"
            :disabled="busy"
            class="rounded-lg border border-amber-500/40 bg-clinical-canvas px-2.5 py-1 text-[11px] font-semibold text-white focus:border-amber-400 focus:outline-none"
        >
          <option v-for="sil in silhouettes" :key="sil.id" :value="sil.id">
            {{ sil.fitKey }} (/{{ sil.id }}/)
          </option>
        </select>

        <button
            type="button"
            :disabled="busy || !bulkTargetId"
            class="rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50"
            @click="emit('move-all-root')"
        >
          {{
            moving
                ? t('Moving...', 'Spostamento...')
                : t('Move All Root →', 'Sposta tutte le Root →')
          }}
        </button>
      </div>
    </div>

    <!-- Grid Filter Pills -->
    <div v-if="silhouettes.length > 0 && totalPhotos > 0" class="flex flex-wrap items-center gap-1.5">
      <span class="mr-1 text-[10px] font-semibold text-slate-400 uppercase">
        {{ t('Filter grid:', 'Filtra griglia:') }}
      </span>
      <button
          type="button"
          class="rounded-lg px-2 py-0.5 text-[10px] font-semibold transition"
          :class="
          gridFilter === 'all'
            ? 'bg-white/15 text-white ring-1 ring-white/25'
            : 'border border-clinical-border bg-clinical-surface text-slate-400 hover:text-white'
        "
          @click="gridFilter = 'all'"
      >
        {{ t('All', 'Tutte') }} ({{ totalPhotos }})
      </button>

      <button
          v-for="sil in silhouettes"
          :key="`filter-${sil.id}`"
          type="button"
          class="rounded-lg px-2 py-0.5 text-[10px] font-semibold transition"
          :class="
          gridFilter === sil.id
            ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
            : 'border border-clinical-border bg-clinical-surface text-slate-400 hover:text-white'
        "
          @click="gridFilter = sil.id"
      >
        {{ sil.fitKey }} ({{ folderCounts[sil.id] ?? 0 }})
      </button>

      <button
          v-if="(folderCounts.__root__ ?? 0) > 0"
          type="button"
          class="rounded-lg px-2 py-0.5 text-[10px] font-semibold transition"
          :class="
          gridFilter === '__root__'
            ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-500/50'
            : 'border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
        "
          @click="gridFilter = '__root__'"
      >
        ROOT ({{ folderCounts.__root__ }})
      </button>
    </div>

    <!-- Photo Cards Grid -->
    <div v-if="items.length > 0" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <AdminScrubsImagePhotoCard
          v-for="(item, visIdx) in items"
          :key="`${item.url}-${item.globalIdx}`"
          :url="item.url"
          :global-idx="item.globalIdx"
          :folder="item.folder"
          :folder-label="item.folderLabel"
          :is-owned="item.isOwned"
          :silhouettes="silhouettes"
          :can-move-left="visIdx > 0"
          :can-move-right="visIdx < items.length - 1"
          :busy="busy"
          :is-moving="movingIdx === item.globalIdx"
          :is-silhouette-cover="item.isSilhouetteCover"
          :is-setting-cover="settingCoverIdx === item.globalIdx"
          @move-folder="
          emit('move-single', { globalIdx: item.globalIdx, targetSilhouetteId: $event })
        "
          @set-cover="emit('set-cover', item.globalIdx)"
          @reorder="emit('reorder', { visibleIdx: visIdx, dir: $event })"
          @remove="emit('remove', item.globalIdx)"
      />
    </div>

    <div
        v-else-if="totalPhotos > 0"
        class="rounded-xl border border-dashed border-clinical-border py-6 text-center text-xs text-slate-500"
    >
      {{ t('No photos in this folder yet.', 'Nessuna foto in questa cartella.') }}
    </div>
  </div>
</template>