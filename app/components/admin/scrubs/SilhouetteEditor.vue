<script setup lang="ts">
import {
  SCRUB_TYPE_LIST,
  type ScrubType
} from '~/composables/useScrubsData';
import {
  normalizeHex,
  removeScrubImageIfOwned,
  slugifySilhouetteId
} from '~/utils/scrubImageUpload';
import {
  buildEmptySilhouetteForm,
  type AdminSilhouetteRow
} from '~/utils/scrubSilhouettes';

const props = defineProps<{
  activeType: ScrubType;
  selectedRow: AdminSilhouetteRow | null;
  nextSortOrder: number;
}>();

const emit = defineEmits<{
  saved: [payload: { id: string; type: ScrubType }];
  deleted: [type: ScrubType];
  reset: [];
}>();

const supabase = useSupabaseClient();
const { lang, t } = useLocale();

const saving = ref(false);
const uploading = ref(false);
const deleting = ref(false);
const confirmDelete = ref(false);
const idTouched = ref(false);
const fitKeyTouched = ref(false);
const statusMessage = ref('');
const errorMessage = ref('');

const form = reactive<AdminSilhouetteRow>(
    buildEmptySilhouetteForm(props.activeType, props.nextSortOrder)
);

const editingId = computed(() => props.selectedRow?.id ?? null);

function populateFromRow(row: AdminSilhouetteRow) {
  idTouched.value = true;
  fitKeyTouched.value = true;
  Object.assign(form, { ...row });
}

function resetToEmpty(type: ScrubType) {
  idTouched.value = false;
  fitKeyTouched.value = false;
  Object.assign(form, buildEmptySilhouetteForm(type, props.nextSortOrder));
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
    () => form.name_en,
    (val) => {
      if (!editingId.value && !idTouched.value) {
        form.id = slugifySilhouetteId(val);
      }
      if (!editingId.value && !fitKeyTouched.value) {
        form.fit_key = val.replace(/^Artek\s+/i, '').trim();
      }
    }
);

function handlePhotoUploaded() {
  errorMessage.value = '';
  statusMessage.value = t(
      'Silhouette photo uploaded to previews bucket. Click "Save Silhouette" to publish.',
      'Foto modello caricata nel bucket previews. Clicca "Salva Modello" per pubblicare.'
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

async function saveSilhouette() {
  errorMessage.value = '';
  statusMessage.value = '';

  const cleanId = slugifySilhouetteId(form.id || form.name_en);
  if (!cleanId || !form.name_en.trim() || !form.fit_key.trim() || !form.image.trim()) {
    errorMessage.value = t(
        'ID, Name (EN), Fit Key, and Image URL are required.',
        'ID, Nome (EN), Fit Key e URL Immagine sono obbligatori.'
    );
    return;
  }

  const previousType = props.selectedRow?.type;
  const payload = {
    id: cleanId,
    type: form.type,
    fit_key: form.fit_key.trim(),
    name_en: form.name_en.trim(),
    name_it: form.name_it.trim() || form.name_en.trim(),
    pockets_en: form.pockets_en.trim(),
    pockets_it: form.pockets_it.trim() || form.pockets_en.trim(),
    fit_en: form.fit_en.trim(),
    fit_it: form.fit_it.trim() || form.fit_en.trim(),
    shape_en: form.shape_en.trim(),
    shape_it: form.shape_it.trim() || form.shape_en.trim(),
    shape_kind: form.shape_kind,
    image: form.image.trim(),
    dot_hex: normalizeHex(form.dot_hex),
    sort_order: Number(form.sort_order) || 100,
    is_published: form.is_published,
    updated_at: new Date().toISOString()
  };

  saving.value = true;

  const query = editingId.value
      ? (supabase as any)
          .from('scrub_silhouettes')
          .update(payload)
          .eq('id', editingId.value)
      : (supabase as any)
          .from('scrub_silhouettes')
          .upsert(payload, { onConflict: 'id' });

  const { error } = await query;
  saving.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  const cacheKeys = new Set<string>([`artek-scrub-silhouettes-${payload.type}`]);
  if (previousType && previousType !== payload.type) {
    cacheKeys.add(`artek-scrub-silhouettes-${previousType}`);
  }
  await Promise.all(Array.from(cacheKeys, (key) => refreshNuxtData(key)));

  prevRowId.value = cleanId;
  prevType.value = payload.type;
  emit('saved', { id: cleanId, type: payload.type });

  statusMessage.value = t(
      `Saved silhouette "${payload.name_en}" live on art3k.org/scrubs/${payload.type}!`,
      `Modello "${payload.name_it}" salvato live su art3k.org/scrubs/${payload.type}!`
  );
}

async function deleteSilhouette() {
  if (!editingId.value) return;

  deleting.value = true;
  errorMessage.value = '';
  const targetId = editingId.value;
  const targetType = form.type;
  const oldImage = form.image;

  const { error } = await (supabase as any)
      .from('scrub_silhouettes')
      .delete()
      .eq('id', targetId);

  deleting.value = false;
  confirmDelete.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  await removeScrubImageIfOwned(supabase, oldImage, `silhouettes/${targetType}`);
  await refreshNuxtData(`artek-scrub-silhouettes-${targetType}`);

  emit('deleted', targetType);
  statusMessage.value = t('Silhouette removed.', 'Modello eliminato.');
}
</script>

<template>
  <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-6">
    <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-clinical-border/80 pb-4"
    >
      <div>
        <h3 class="text-base font-extrabold text-white">
          {{
            editingId
                ? `${t('Edit Silhouette', 'Modifica Modello')}: ${lang === 'it' ? form.name_it : form.name_en}`
                : t('Create New Silhouette', 'Crea Nuovo Modello')
          }}
        </h3>
        <p class="font-mono text-[11px] text-slate-400">
          public.scrub_silhouettes · {{ form.type }} / {{ form.id || 'new-id' }}
        </p>
      </div>

      <div v-if="editingId" class="flex items-center gap-2">
        <button
            v-if="!confirmDelete"
            type="button"
            :disabled="deleting"
            class="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
            @click="confirmDelete = true"
        >
          {{ t('Delete', 'Elimina') }}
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
              @click="deleteSilhouette"
          >
            {{
              deleting
                  ? t('Deleting...', 'Eliminazione...')
                  : t('Confirm Delete', 'Conferma Elimina')
            }}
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

    <form class="mt-5 space-y-5" @submit.prevent="saveSilhouette">
      <!-- Row 1: Category, ID, Sort Order -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">{{ t('Category', 'Categoria') }}</span>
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
              :disabled="Boolean(editingId)"
              type="text"
              required
              placeholder="classic-untucked"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 font-mono text-xs text-white placeholder-slate-500 disabled:opacity-60 focus:border-cyan-500 focus:outline-none"
              @input="idTouched = true"
          />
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
              @input="fitKeyTouched = true"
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

      <!-- Row 3: Bilingual Names -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Model Name (EN)', 'Nome Modello (EN)') }}
          </span>
          <input
              v-model="form.name_en"
              type="text"
              required
              placeholder="Artek Classic"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Model Name (IT)', 'Nome Modello (IT)') }}
          </span>
          <input
              v-model="form.name_it"
              type="text"
              placeholder="Artek Classic"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <!-- Row 4: Pockets -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Pockets (EN)', 'Tasche (EN)') }}
          </span>
          <input
              v-model="form.pockets_en"
              type="text"
              placeholder="1 Chest Pocket"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Pockets (IT)', 'Tasche (IT)') }}
          </span>
          <input
              v-model="form.pockets_it"
              type="text"
              placeholder="1 Taschino"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <!-- Row 5: Fit Labels -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Fit Label (EN)', 'Vestibilità (EN)') }}
          </span>
          <input
              v-model="form.fit_en"
              type="text"
              placeholder="Classic Untucked Fit"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Fit Label (IT)', 'Vestibilità (IT)') }}
          </span>
          <input
              v-model="form.fit_it"
              type="text"
              placeholder="Taglio Classico Fuori"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <!-- Row 6: Shape Details -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Shape Detail (EN)', 'Dettaglio Taglio (EN)') }}
          </span>
          <input
              v-model="form.shape_en"
              type="text"
              placeholder="V-Neck · Lightweight"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ t('Shape Detail (IT)', 'Dettaglio Taglio (IT)') }}
          </span>
          <input
              v-model="form.shape_it"
              type="text"
              placeholder="Scollo a V · Leggera"
              class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </label>
      </div>

      <AdminScrubsSingleImageUploader
          v-model="form.image"
          :folder-path="`silhouettes/${form.type}`"
          :alt="form.name_en || 'Silhouette preview'"
          :label="t('Model Cover Image URL', 'URL Immagine Modello')"
          :upload-label="t('Upload Silhouette Photo ↑', 'Carica Foto Modello ↑')"
          required
          :disabled="saving"
          @update:uploading="uploading = $event"
          @uploaded="handlePhotoUploaded"
          @error="errorMessage = $event"
      />

      <label
          class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-200"
      >
        <input
            v-model="form.is_published"
            type="checkbox"
            class="h-4 w-4 rounded border-clinical-border accent-cyan-500"
        />
        <span>
          {{ t('Published on category showcase', 'Pubblicato nella vetrina categoria') }}
        </span>
      </label>

      <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
            type="button"
            class="rounded-xl border border-clinical-border bg-clinical-canvas px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
            @click="handleReset"
        >
          {{ t('Reset / New', 'Nuovo Modello') }}
        </button>
        <button
            type="submit"
            :disabled="saving || uploading"
            class="rounded-xl bg-clinical-teal px-6 py-2.5 text-xs font-extrabold text-white shadow-[0_0_20px_rgba(8,145,178,0.3)] transition hover:bg-cyan-500 disabled:opacity-50"
        >
          {{
            saving
                ? t('Saving...', 'Salvataggio...')
                : t('Save Silhouette to Database', 'Salva Modello nel Database')
          }}
        </button>
      </div>
    </form>
  </div>
</template>