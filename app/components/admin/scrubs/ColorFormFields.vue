<script setup lang="ts">
import {
  SCRUB_TYPE_LIST,
  type ScrubSilhouette
} from '~/composables/useScrubsData';
import {
  parseFitsText,
  type ColorFormState
} from '~/utils/scrubColorForm';

defineProps<{
  silhouettes: ScrubSilhouette[];
}>();

const form = defineModel<ColorFormState>({ required: true });

const emit = defineEmits<{
  'touch-color-key': [];
}>();

const { lang, t } = useLocale();

const parsedFits = computed(() => parseFitsText(form.value.fits_text));

function hasFit(fitKey: string): boolean {
  const needle = fitKey.toLowerCase();
  return parsedFits.value.some((f) => f.toLowerCase() === needle);
}

function toggleFit(fitKey: string) {
  const needle = fitKey.toLowerCase();
  const current = parsedFits.value;
  const next = hasFit(fitKey)
      ? current.filter((f) => f.toLowerCase() !== needle)
      : [...current, fitKey];
  form.value.fits_text = next.join(', ');
}
</script>

<template>
  <div class="space-y-5">
    <!-- Row 1: Garment Type, Color Name EN/IT -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Garment Type', 'Tipologia Capo') }}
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
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Color Name (EN)', 'Nome Colore (EN)') }}
        </span>
        <input
            v-model="form.color_name"
            type="text"
            required
            placeholder="Black"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Color Name (IT)', 'Nome Colore (IT)') }}
        </span>
        <input
            v-model="form.color_name_it"
            type="text"
            placeholder="Nero"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>
    </div>

    <!-- Row 2: Color Key, Color HEX, Edition, Sort Order -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Color Key (URL)', 'Color Key (URL)') }}
        </span>
        <input
            v-model="form.color_key"
            type="text"
            required
            placeholder="Black"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            @input="emit('touch-color-key')"
        />
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">Color HEX</span>
        <div class="flex items-center gap-2">
          <input
              v-model="form.color_hex"
              type="color"
              class="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-clinical-border bg-clinical-canvas p-0.5"
          />
          <input
              v-model="form.color_hex"
              type="text"
              placeholder="#141518"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white uppercase focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </label>

      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Edition', 'Edizione') }}
        </span>
        <select
            v-model="form.edition"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
        >
          <option value="core">Core</option>
          <option value="limited">{{ t('Limited Edition', 'Edizione Limitata') }}</option>
          <option value="gradient">3D Seamless Ombré</option>
        </select>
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

    <!-- Row 3: Secondary HEX & CurseForge URL -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{ t('Secondary HEX (optional, for Ombré)', 'HEX Secondario (opzionale, Ombré)') }}
        </span>
        <input
            v-model="form.secondary_hex"
            type="text"
            placeholder="#5b2248"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>

      <label class="block space-y-1 sm:col-span-2">
        <span class="text-xs font-semibold text-slate-300">CurseForge URL</span>
        <input
            v-model="form.curseforge_url"
            type="url"
            placeholder="https://www.curseforge.com/inzoi/createzoi/..."
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>
    </div>

    <!-- Row 4: Included Silhouettes / Fits + Quick Toggle Chips -->
    <div class="space-y-2">
      <label class="block space-y-1">
        <span class="text-xs font-semibold text-slate-300">
          {{
            t(
                'Included Silhouettes / Fits (comma-separated)',
                'Modelli / Tagli Inclusi (separati da virgola)'
            )
          }}
        </span>
        <input
            v-model="form.fits_text"
            type="text"
            placeholder="Cargo Jogger, Classic Straight, High-Waist Wide-Leg"
            class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />
      </label>

      <div
          v-if="silhouettes.length > 0"
          class="flex flex-wrap items-center gap-1.5"
      >
        <span class="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          QUICK TOGGLE:
        </span>
        <button
            v-for="sil in silhouettes"
            :key="sil.id"
            type="button"
            class="rounded-lg px-2 py-0.5 text-[11px] font-semibold transition"
            :class="
            hasFit(sil.fitKey)
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
            @click="toggleFit(sil.fitKey)"
        >
          {{ hasFit(sil.fitKey) ? '✓' : '+' }} {{ sil.fitKey }}
        </button>
      </div>
    </div>

    <!-- Row 5: Flags -->
    <div class="flex flex-wrap items-center gap-6">
      <label
          class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200"
      >
        <input
            v-model="form.is_new"
            type="checkbox"
            class="h-4 w-4 rounded border-clinical-border accent-cyan-500"
        />
        <span>{{ t('Show "New" badge above swatch', 'Mostra badge "New" sul pallino') }}</span>
      </label>

      <label
          class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200"
      >
        <input
            v-model="form.is_published"
            type="checkbox"
            class="h-4 w-4 rounded border-clinical-border accent-cyan-500"
        />
        <span>{{ t('Published on art3k.org/scrubs', 'Pubblicato su art3k.org/scrubs') }}</span>
      </label>
    </div>
  </div>
</template>