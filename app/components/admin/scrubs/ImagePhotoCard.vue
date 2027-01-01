<script setup lang="ts">
import type { ScrubSilhouette } from '~/composables/useScrubsData';

defineProps<{
  url: string;
  globalIdx: number;
  folder: string | null;
  folderLabel: string;
  isOwned: boolean;
  silhouettes: ScrubSilhouette[];
  canMoveLeft: boolean;
  canMoveRight: boolean;
  busy: boolean;
  isMoving: boolean;
  isSilhouetteCover?: boolean;
  isSettingCover?: boolean;
}>();

const emit = defineEmits<{
  'move-folder': [targetSilhouetteId: string];
  'set-cover': [];
  reorder: [dir: -1 | 1];
  remove: [];
}>();

const { t } = useLocale();

function handleFolderChange(e: Event) {
  const select = e.target as HTMLSelectElement;
  emit('move-folder', select.value);
}
</script>

<template>
  <div
      class="group relative overflow-hidden rounded-xl border border-clinical-border bg-clinical-surface"
  >
    <div class="relative aspect-4/5 w-full overflow-hidden bg-slate-900">
      <img
          :src="url"
          :alt="`Photo ${globalIdx + 1}`"
          class="h-full w-full object-cover object-top"
      />
      <span
          v-if="isSilhouetteCover"
          class="absolute top-1.5 left-1.5 rounded bg-emerald-400 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 uppercase shadow"
      >
        ★ {{ t('MODEL COVER', 'COPERTINA') }}
      </span>
      <span
          v-else-if="globalIdx === 0"
          class="absolute top-1.5 left-1.5 rounded bg-cyan-500 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 uppercase"
      >
        COVER
      </span>
      <span
          class="absolute top-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-white"
      >
        #{{ globalIdx + 1 }}
      </span>
      <span
          v-if="silhouettes.length > 0"
          class="absolute right-1.5 bottom-1.5 left-1.5 truncate rounded px-1.5 py-0.5 text-center font-mono text-[9px] font-bold uppercase backdrop-blur-sm"
          :class="
          folder
            ? 'bg-slate-950/80 text-cyan-200 ring-1 ring-cyan-500/30'
            : 'bg-amber-500/90 text-slate-950'
        "
      >
        {{ folderLabel }}
      </span>
    </div>

    <div class="space-y-1.5 p-1.5">
      <select
          v-if="silhouettes.length > 0 && isOwned"
          :value="folder ?? ''"
          :disabled="busy"
          class="w-full rounded bg-clinical-canvas px-1.5 py-1 text-[10px] font-semibold text-slate-200 ring-1 ring-clinical-border focus:outline-none focus:ring-cyan-500 disabled:opacity-50"
          :title="t('Move photo to another silhouette folder', 'Sposta foto in un’altra cartella')"
          @change="handleFolderChange"
      >
        <option value="">
          {{ isMoving ? '...' : 'Root (generico)' }}
        </option>
        <option v-for="sil in silhouettes" :key="sil.id" :value="sil.id">
          → {{ sil.fitKey }}
        </option>
      </select>

      <button
          v-if="silhouettes.length > 0 && folder"
          type="button"
          :disabled="busy || isSilhouetteCover"
          class="w-full rounded px-1.5 py-1 text-[10px] font-bold transition"
          :class="
            isSilhouetteCover
              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
              : 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-500/30 hover:bg-cyan-500/30 disabled:opacity-40'
          "
          :title="
            t(
              'Set this photo as the category card cover for this silhouette',
              'Imposta questa foto come copertina della card modello nella categoria'
            )
          "
          @click="emit('set-cover')"
      >
        {{
          isSettingCover
            ? t('Updating...', 'Salvataggio...')
            : isSilhouetteCover
              ? t('★ Active Cover', '★ Copertina Attiva')
              : t('★ Use as Cover', '★ Usa come Copertina')
        }}
      </button>

      <div class="flex items-center justify-between gap-1">
        <div class="flex gap-1">
          <button
              type="button"
              :disabled="!canMoveLeft || busy"
              class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30"
              @click="emit('reorder', -1)"
          >
            ←
          </button>
          <button
              type="button"
              :disabled="!canMoveRight || busy"
              class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30"
              @click="emit('reorder', 1)"
          >
            →
          </button>
        </div>
        <button
            type="button"
            :disabled="busy"
            class="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/35 disabled:opacity-30"
            @click="emit('remove')"
        >
          ✕
        </button>
      </div>
    </div>
  </div>
</template>