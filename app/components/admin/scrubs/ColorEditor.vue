<script setup lang="ts">
import type { Database } from '~/types/database.types';
import {
  SCRUB_TYPE_LIST,
  SCRUB_TYPE_MAP,
  type ScrubEdition,
  type ScrubRow,
  type ScrubSilhouette,
  type ScrubType
} from '~/composables/useScrubsData';
import { normalizeHex, slugifyColorKey } from '~/utils/scrubImageUpload';

interface ScrubFormState {
  id: string | null;
  type: ScrubType;
  color_key: string;
  color_name: string;
  color_name_it: string;
  color_hex: string;
  secondary_hex: string;
  edition: ScrubEdition;
  is_new: boolean;
  images: string[];
  curseforge_url: string;
  fitsText: string;
  sort_order: number;
  is_published: boolean;
}

const DEFAULT_FITS_BY_TYPE: Record<ScrubType, string> = {
  top: 'Classic Untucked, Summer Tucked, Winter Tucked, Tailored Slim',
  bottom: 'Cargo Jogger, Wide-Leg Cargo, High-Waist Wide-Leg',
  underscrub: 'Seamless Long-Sleeve Base Layer',
  'lab-coat': 'Short Slim Open Blazer, Full-Length Open, Classic Buttoned',
  outerwear: 'Zipped Closed Cut, Open Collarless Cut',
  footwear: 'Comfort Heel-Strap, Classic Perforated, Ultralight Set'
};

const props = defineProps<{
  activeType: ScrubType;
  selectedRow: ScrubRow | null;
  nextSortOrder: number;
  silhouettes?: ScrubSilhouette[];
}>();

const emit = defineEmits<{
  saved: [payload: { id: string; type: ScrubType }];
  deleted: [type: ScrubType];
  reset: [];
}>();

const supabase = useSupabaseClient<Database>();
const { lang, t } = useLocale();

const saving = ref(false);
const uploading = ref(false);
const deleting = ref(false);
const confirmDelete = ref(false);
const keyTouched = ref(false);
const statusMessage = ref('');
const errorMessage = ref('');

function buildEmptyForm(type: ScrubType): ScrubFormState {
  const defaultFits =
      props.silhouettes && props.silhouettes.length > 0
          ? props.silhouettes.map((s) => s.fitKey).join(', ')
          : DEFAULT_FITS_BY_TYPE[type];

  return {
    id: null,
    type,
    color_key: '',
    color_name: '',
    color_name_it: '',
    color_hex: '#1c3b63',
    secondary_hex: '',
    edition: 'limited',
    is_new: true,
    images: [],
    curseforge_url: SCRUB_TYPE_MAP[type].defaultCurseforgeUrl,
    fitsText: defaultFits,
    sort_order: props.nextSortOrder,
    is_published: true
  };
}

const form = reactive<ScrubFormState>(buildEmptyForm(props.activeType));

function populateFromRow(row: ScrubRow) {
  keyTouched.value = true;
  form.id = row.id;
  form.type = row.type;
  form.color_key = row.color_key;
  form.color_name = row.color_name;
  form.color_name_it = row.color_name_it;
  form.color_hex = row.color_hex;
  form.secondary_hex = row.secondary_hex || '';
  form.edition = row.edition;
  form.is_new = row.is_new;
  form.images = [...row.images];
  form.curseforge_url = row.curseforge_url || SCRUB_TYPE_MAP[row.type].defaultCurseforgeUrl;
  form.fitsText = row.fits.join(', ');
  form.sort_order = row.sort_order;
  form.is_published = row.is_published;
}

function resetToEmpty(type: ScrubType) {
  keyTouched.value = false;
  Object.assign(form, buildEmptyForm(type));
}

const prevRowId = ref<string | null | undefined>(undefined);
const prevType = ref<ScrubType | undefined>(undefined);

watch(
    [() => props.selectedRow, () => props.activeType],
    ([row, type]) => {
      const nextId = row?.id ?? null;
      const switchedSelection = nextId !== prevRowId.value || type !== prevType.value;
      prevRowId.value = nextId;
      prevType.value = type;

      if (switchedSelection) {
        statusMessage.value = '';
        errorMessage.value = '';
        confirmDelete.value = false;
      }

      if (row) {
        populateFromRow(row);
      } else {
        resetToEmpty(type);
      }
    },
    { immediate: true }
);

watch(
    () => form.color_name,
    (val) => {
      if (!form.id && !keyTouched.value) {
        form.color_key = slugifyColorKey(val);
      }
    }
);

const uploadFolderPath = computed(() => {
  const safeKey = slugifyColorKey(form.color_key || form.color_name || 'custom') || 'Custom';
  return `${form.type}/${safeKey}`; });  const parsedFits = computed(() => form.fitsText .split(',') .map((s) => s.trim()) .filter(Boolean) );  function isFitSelected(fitKey: string): boolean { return parsedFits.value.some((f) => f.toLowerCase() === fitKey.toLowerCase()); }  function toggleFitChip(fitKey: string) { const current = parsedFits.value; const exists = isFitSelected(fitKey); const next = exists ? current.filter((f) => f.toLowerCase() !== fitKey.toLowerCase()) : [...current, fitKey]; form.fitsText = next.join(', '); }  function handleUploaded(count: number) { errorMessage.value = ''; statusMessage.value = t( `Uploaded ${count} photo(s) to previews bucket. Click "Save Color" to publish.`,
    `Caricate ${count} foto nel bucket previews. Clicca "Salva Colore" per pubblicare.`
);
}

function handleReset() {
  statusMessage.value = '';
  errorMessage.value = '';
  confirmDelete.value = false;
  if (props.selectedRow) {
    emit('reset');
  } else {
    resetToEmpty(props.activeType);
  }
}

async function saveColor() {
  errorMessage.value = '';
  statusMessage.value = '';

  const colorKey = slugifyColorKey(form.color_key || form.color_name);
  if (!colorKey || !form.color_name.trim()) {
    errorMessage.value = t(
        'Color Name and Color Key are required.',
        'Nome Colore e Color Key sono obbligatori.'
    );
    return;
  }

  const payload = {
    type: form.type,
    color_key: colorKey,
    color_name: form.color_name.trim(),
    color_name_it: form.color_name_it.trim() || form.color_name.trim(),
    color_hex: normalizeHex(form.color_hex),
    secondary_hex: form.secondary_hex.trim() ? normalizeHex(form.secondary_hex) : null,
    edition: form.edition,
    is_new: form.is_new,
    images: form.images,
    curseforge_url: form.curseforge_url.trim() || null,
    fits: parsedFits.value,
    sort_order: Number(form.sort_order) || 100,
    is_published: form.is_published,
    updated_at: new Date().toISOString()
  };

  saving.value = true;
  let savedId = form.id;
  let savedType: ScrubType = form.type;

  if (form.id) {
    const { data, error } = await supabase
        .from('scrubs')
        .update(payload)
        .eq('id', form.id)
        .select('id, type')
        .single();
    saving.value = false;
    if (error) {
      errorMessage.value = error.message;
      return;
    }
    if (data) {
      savedId = data.id;
      savedType = data.type as ScrubType;
    }
  } else {
    const { data, error } = await supabase
        .from('scrubs')
        .upsert(payload, { onConflict: 'type,color_key' })
        .select('id, type')
        .single();
    saving.value = false;
    if (error) {
      errorMessage.value = error.message;
      return;
    }
    if (data) {
      savedId = data.id;
      savedType = data.type as ScrubType;
    }
  }

  await Promise.all([
    refreshNuxtData('artek-scrubs-all'),
    refreshNuxtData(`artek-scrubs-type-${savedType}`)
  ]);

  if (savedId) {
    prevRowId.value = savedId;
    prevType.value = savedType;
    emit('saved', { id: savedId, type: savedType });
  }

  statusMessage.value = t(
      `Saved "${payload.color_name}" (${payload.type}) live on art3k.org/scrubs!`,
      `Salvato "${payload.color_name}" (${payload.type}) live su art3k.org/scrubs!`
  );
}

async function deleteColor() {
  if (!form.id) return;

  deleting.value = true;
  errorMessage.value = '';
  const targetType = form.type;

  const { error } = await supabase.from('scrubs').delete().eq('id', form.id);

  deleting.value = false;
  confirmDelete.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  await Promise.all([
    refreshNuxtData('artek-scrubs-all'),
    refreshNuxtData(`artek-scrubs-type-${targetType}`)
  ]);

  emit('deleted', targetType);
  statusMessage.value = t('Color removed.', 'Colore eliminato.');
}
</script>

<template>
  <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-6">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-clinical-border/80 pb-4">
      <div class="flex items-center gap-3">
        <span
            class="h-10 w-10 rounded-full border border-white/25 shadow-md"
            :style="{
            background: form.secondary_hex
              ? `linear-gradient(135deg, ${form.color_hex},${form.secondary_hex})`
              : form.color_hex
          }"
        />
        <div>
          <h3 class="text-base font-extrabold text-white">
            {{
              form.id
                  ? `${t('Edit Color', 'Modifica Colore')}:${form.color_name}`
                  : t('Create New Scrub Color', 'Crea Nuovo Colore Scrub')
            }}
          </h3>
          <p class="font-mono text-[11px] text-slate-400">
            public.scrubs · {{ form.type }} / {{ form.color_key || 'new_key' }}
          </p>
        </div>
      </div>

      <div v-if="form.id" class="flex items-center gap-2">
        <button
            v-if="!confirmDelete"
            type="button"
            :disabled="deleting"
            class="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
            @click="confirmDelete = true"
        >
          {{ t('Delete Color', 'Elimina') }}
        </button>
        <template v-else>
          <button
              type="button"
              class="rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
              @click="confirmDelete = false"
          >
            {{ t('Cancel', 'Annulla') }}
          </button>
          <button
              type="button"
              :disabled="deleting"
              class="rounded-xl bg-rose-500/30 px-3 py-1.5 text-xs font-bold text-rose-100 ring-1 ring-rose-500/50 transition hover:bg-rose-500/45 disabled:opacity-50"
              @click="deleteColor"
          >
            {{ deleting ? t('Deleting...', 'Eliminazione...') : t('Confirm Delete', 'Conferma Elimina') }}
          </button>
        </template>
      </div>
    </div>

    <p
        v-if="errorMessage"
        class="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
    >
      {{ errorMessage }}
    </p>

    <p
        v-if="statusMessage"
        class="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200"
    >
      {{ statusMessage }}
    </p>

    <form class="mt-5 space-y-5" @submit.prevent="saveColor">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">{{ t('Garment Type', 'Tipo Capo') }}</span>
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
          <span class="text-xs font-semibold text-slate-300">{{ t('Color Name (EN)', 'Nome Colore (EN)') }}</span>
          <input
              v-model="form.color_name"
              type="text"
              required
              placeholder="e.g. Ocean Teal"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">{{ t('Color Name (IT)', 'Nome Colore (IT)') }}</span>
          <input
              v-model="form.color_name_it"
              type="text"
              placeholder="es. Verde Oceano"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">Color Key (URL)</span>
          <input
              v-model="form.color_key"
              type="text"
              required
              placeholder="OceanTeal"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              @input="keyTouched = true"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">{{ t('Color HEX', 'Codice HEX') }}</span>
          <div class="flex items-center gap-2">
            <input
                v-model="form.color_hex"
                type="color"
                class="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-clinical-border bg-clinical-canvas p-0.5"
            />
            <input
                v-model="form.color_hex"
                type="text"
                required
                placeholder="#1c3b63"
                class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white uppercase focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">{{ t('Edition', 'Edizione') }}</span>
          <select
              v-model="form.edition"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          >
            <option value="core">Core</option>
            <option value="limited">Limited Edition</option>
            <option value="gradient">3D Ombré Gradient</option>
          </select>
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">{{ t('Sort Order', 'Ordine') }}</span>
          <input
              v-model.number="form.sort_order"
              type="number"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Secondary HEX (optional, for Ombré)', 'HEX Secondario (opzionale per Ombré)') }}
          </span>
          <input
              v-model="form.secondary_hex"
              type="text"
              placeholder="#5b2248"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">CurseForge URL</span>
          <input
              v-model="form.curseforge_url"
              type="url"
              placeholder="https://www.curseforge.com/inzoi/..."
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <div class="space-y-2">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Included Silhouettes / Fits (comma-separated)', 'Tagli / Modelli Inclusi (separati da virgola)') }}
          </span>
          <input
              v-model="form.fitsText"
              type="text"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <div v-if="silhouettes && silhouettes.length > 0" class="flex flex-wrap items-center gap-1.5">
          <span class="text-[10px] font-semibold text-slate-400 uppercase">
            {{ t('Quick toggle:', 'Toggle rapido:') }}
          </span>
          <button
              v-for="sil in silhouettes"
              :key="sil.id"
              type="button"
              class="rounded-lg px-2 py-0.5 text-[10px] font-semibold transition"
              :class="
              isFitSelected(sil.fitKey)
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
            "
              @click="toggleFitChip(sil.fitKey)"
          >
            {{ isFitSelected(sil.fitKey) ? '✓ ' : '+ ' }}{{ sil.fitKey }}
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-6">
        <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200">
          <input
              v-model="form.is_new"
              type="checkbox"
              class="h-4 w-4 rounded border-clinical-border accent-cyan-500"
          />
          <span>{{ t('Show "New" badge above swatch', 'Mostra badge "New" sopra lo swatch') }}</span>
        </label>

        <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200">
          <input
              v-model="form.is_published"
              type="checkbox"
              class="h-4 w-4 rounded border-clinical-border accent-cyan-500"
          />
          <span>{{ t('Published on art3k.org/scrubs', 'Pubblicato su art3k.org/scrubs') }}</span>
        </label>
      </div>

      <AdminScrubsImageUploader
          v-model="form.images"
          :folder-path="uploadFolderPath"
          :storage-prefix="form.type"
          :disabled="saving"
          @update:uploading="uploading = $event"
          @uploaded="handleUploaded"
          @error="errorMessage = $event"
      />

      <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
            type="button"
            class="rounded-xl border border-clinical-border bg-clinical-canvas px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
            @click="handleReset"
        >
          {{ t('Reset / New', 'Nuovo Colore') }}
        </button>
        <button
            type="submit"
            :disabled="saving || uploading"
            class="rounded-xl bg-clinical-teal px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_0_20px_rgba(8,145,178,0.3)] transition hover:bg-cyan-500 disabled:opacity-50"
        >
          {{
            saving
                ? t('Saving to Supabase...', 'Salvataggio su Supabase...')
                : t('Save Color to Database', 'Salva Colore nel Database')
          }}
        </button>
      </div>
    </form>
  </div>
</template>