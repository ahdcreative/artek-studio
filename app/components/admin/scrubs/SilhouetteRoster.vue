<script setup lang="ts">
import type { ScrubType } from '~/composables/useScrubsData';
import type { AdminSilhouetteRow } from '~/utils/scrubSilhouettes';

defineProps<{
  activeType: ScrubType;
  rows: AdminSilhouetteRow[];
  selectedId: string | null;
  loading: boolean;
}>();

const emit = defineEmits<{
  select: [row: AdminSilhouetteRow];
  create: [];
}>();

const { lang, t } = useLocale();
</script>

<template>
  <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-4">
    <div class="flex items-center justify-between gap-2 pb-3">
      <div>
        <h3 class="text-xs font-extrabold tracking-wider text-white uppercase">
          {{ t('Category Silhouettes', 'Modelli Categoria') }}
        </h3>
        <p class="font-mono text-[10px] text-slate-400">
          public.scrub_silhouettes · {{ activeType }} ({{ rows.length }})
        </p>
      </div>

      <button
          type="button"
          class="rounded-xl bg-cyan-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-cyan-400"
          @click="emit('create')"
      >
        + {{ t('New', 'Nuovo') }}
      </button>
    </div>

    <div v-if="loading" class="py-10 text-center text-xs text-slate-400">
      {{ t('Loading silhouettes...', 'Caricamento modelli...') }}
    </div>

    <div
        v-else-if="rows.length === 0"
        class="rounded-xl border border-dashed border-clinical-border bg-clinical-canvas/60 px-4 py-8 text-center text-xs text-slate-400"
    >
      {{
        t(
            'No silhouettes configured for this category yet. Create one on the right to enable the 2-level FIGS showcase.',
            'Nessun modello configurato per questa categoria. Creane uno a destra per attivare la vetrina a 2 livelli.'
        )
      }}
    </div>

    <div v-else class="space-y-2">
      <button
          v-for="row in rows"
          :key="row.id"
          type="button"
          class="flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition"
          :class="
          selectedId === row.id
            ? 'border-cyan-500/60 bg-cyan-500/10 text-white'
            : 'border-clinical-border/60 bg-clinical-canvas/60 text-slate-300 hover:border-slate-600'
        "
          @click="emit('select', row)"
      >
        <div
            class="h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-slate-900"
        >
          <img
              v-if="row.image"
              :src="row.image"
              :alt="row.name_en"
              class="h-full w-full object-cover object-top"
          />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span
                class="h-2.5 w-2.5 shrink-0 rounded-full border border-white/30"
                :style="{ backgroundColor: row.dot_hex }"
            />
            <span class="truncate text-xs font-bold">
              {{ lang === 'it' ? row.name_it : row.name_en }}
            </span>
            <span
                v-if="!row.is_published"
                class="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-bold text-amber-300 uppercase"
            >
              DRAFT
            </span>
          </div>
          <div class="mt-0.5 truncate font-mono text-[10px] text-cyan-300/80">
            fit_key: {{ row.fit_key }}
          </div>
          <div class="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-500">
            <span>#{{ row.sort_order }}</span>
            <span>·</span>
            <span>{{ row.shape_kind }}</span>
          </div>
        </div>
      </button>
    </div>
  </div>
</template>