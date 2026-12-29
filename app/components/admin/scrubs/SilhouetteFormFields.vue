<script setup lang="ts">
import { SCRUB_TYPE_LIST } from '~/composables/useScrubsData';
import type { AdminSilhouetteRow } from '~/utils/scrubSilhouettes';

type BilingualFieldKey =
    | 'name_en'
    | 'name_it'
    | 'pockets_en'
    | 'pockets_it'
    | 'fit_en'
    | 'fit_it'
    | 'shape_en'
    | 'shape_it';

interface BilingualRowSpec {
  id: string;
  enKey: BilingualFieldKey;
  itKey: BilingualFieldKey;
  enLabelEn: string;
  enLabelIt: string;
  itLabelEn: string;
  itLabelIt: string;
  enPlaceholder: string;
  itPlaceholder: string;
  requiredEn?: boolean;
}

const BILINGUAL_ROWS: BilingualRowSpec[] = [
  {
    id: 'name',
    enKey: 'name_en',
    itKey: 'name_it',
    enLabelEn: 'Model Name (EN)',
    enLabelIt: 'Nome Modello (EN)',
    itLabelEn: 'Model Name (IT)',
    itLabelIt: 'Nome Modello (IT)',
    enPlaceholder: 'Artek Classic',
    itPlaceholder: 'Artek Classic',
    requiredEn: true
  },
  {
    id: 'pockets',
    enKey: 'pockets_en',
    itKey: 'pockets_it',
    enLabelEn: 'Pockets (EN)',
    enLabelIt: 'Tasche (EN)',
    itLabelEn: 'Pockets (IT)',
    itLabelIt: 'Tasche (IT)',
    enPlaceholder: '1 Chest Pocket',
    itPlaceholder: '1 Taschino'
  },
  {
    id: 'fit',
    enKey: 'fit_en',
    itKey: 'fit_it',
    enLabelEn: 'Fit Label (EN)',
    enLabelIt: 'Vestibilità (EN)',
    itLabelEn: 'Fit Label (IT)',
    itLabelIt: 'Vestibilità (IT)',
    enPlaceholder: 'Classic Untucked Fit',
    itPlaceholder: 'Taglio Classico Fuori'
  },
  {
    id: 'shape',
    enKey: 'shape_en',
    itKey: 'shape_it',
    enLabelEn: 'Shape Detail (EN)',
    enLabelIt: 'Dettaglio Taglio (EN)',
    itLabelEn: 'Shape Detail (IT)',
    itLabelIt: 'Dettaglio Taglio (IT)',
    enPlaceholder: 'V-Neck · Lightweight',
    itPlaceholder: 'Scollo a V · Leggera'
  }
];

defineProps<{
  editing: boolean;
}>();

const form = defineModel<AdminSilhouetteRow>({ required: true });

const emit = defineEmits<{
  'touch-id': [];
  'touch-fit-key': [];
}>();

const { lang, t } = useLocale();
</script>

<template>
  <div class="space-y-5">
    <!-- Row 1: Category, ID, Sort Order -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Category', 'Categoria') }}
        </span>
        <select
            v-model="form.type"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
        >
          <option v-for="m in SCRUB_TYPE_LIST" :key="m.type" :value="m.type">
            {{ m.type }} — {{ lang === 'it' ? m.navLabelIt : m.navLabelEn }}
          </option>
        </select>
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">ID (slug)</span>
        <input
            v-model="form.id"
            :disabled="editing"
            type="text"
            required
            placeholder="classic-untucked"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-500 disabled:opacity-60 focus:border-cyan-500 focus:outline-none"
            @input="emit('touch-id')"
        />
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Sort Order', 'Ordine') }}
        </span>
        <input
            v-model.number="form.sort_order"
            type="number"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
        />
      </label>
    </div>

    <!-- Row 2: Fit Key, Shape Kind, Dot Hex -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-cyan-300">
          Fit Key (match con `scrubs.fits`)
        </span>
        <input
            v-model="form.fit_key"
            type="text"
            required
            placeholder="Classic Untucked"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            @input="emit('touch-fit-key')"
        />
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Shape Kind', 'Tipo Taglio') }}
        </span>
        <select
            v-model="form.shape_kind"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
        >
          <option value="collar">
            {{ t('Collar / Neckline (Tops)', 'Collo / Scollo (Top)') }}
          </option>
          <option value="leg">
            {{ t('Leg / Cuff (Bottoms)', 'Gamba / Polsino (Pantaloni)') }}
          </option>
        </select>
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Accent Dot HEX', 'Colore Pallino HEX') }}
        </span>
        <div class="flex items-center gap-2">
          <input
              v-model="form.dot_hex"
              type="color"
              class="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-clinical-border bg-clinical-canvas p-0.5"
          />
          <input
              v-model="form.dot_hex"
              type="text"
              placeholder="#141518"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white uppercase focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </label>
    </div>

    <!-- Rows 3–6: Bilingual Text Fields -->
    <div
        v-for="row in BILINGUAL_ROWS"
        :key="row.id"
        class="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t(row.enLabelEn, row.enLabelIt) }}
        </span>
        <input
            v-model="form[row.enKey]"
            type="text"
            :required="row.requiredEn"
            :placeholder="row.enPlaceholder"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t(row.itLabelEn, row.itLabelIt) }}
        </span>
        <input
            v-model="form[row.itKey]"
            type="text"
            :placeholder="row.itPlaceholder"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>
    </div>
  </div>
</template>