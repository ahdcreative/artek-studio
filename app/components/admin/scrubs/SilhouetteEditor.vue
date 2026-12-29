<script setup lang="ts">
import type { ScrubType } from '~/composables/useScrubsData';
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

const form = ref<AdminSilhouetteRow>(
    buildEmptySilhouetteForm(props.activeType, props.nextSortOrder)
);

const editingId = computed(() => props.selectedRow?.id ?? null);

const headerTitle = computed(() => {
  if (!editingId.value) return t('Create New Silhouette', 'Crea Nuovo Modello');
  const label = lang.value === 'it' ? form.value.name_it : form.value.name_en;
  return `${t('Edit Silhouette', 'Modifica Modello')}: ${label}`;
});

const headerSubtitle = computed(
    () => `public.scrub_silhouettes · ${form.value.type} / ${form.value.id || 'new-id'}`
);

function populateFromRow(row: AdminSilhouetteRow) {
  idTouched.value = true;
  fitKeyTouched.value = true;
  form.value = { ...row };
}

function resetToEmpty(type: ScrubType) {
  idTouched.value = false;
  fitKeyTouched.value = false;
  form.value = buildEmptySilhouetteForm(type, props.nextSortOrder);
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
    () => form.value.name_en,
    (val) => {
      if (!editingId.value && !idTouched.value) {
        form.value.id = slugifySilhouetteId(val);
      }
      if (!editingId.value && !fitKeyTouched.value) {
        form.value.fit_key = val.replace(/^Artek\s+/i, '').trim();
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

  const current = form.value;
  const cleanId = slugifySilhouetteId(current.id || current.name_en);
  if (!cleanId || !current.name_en.trim() || !current.fit_key.trim() || !current.image.trim()) {
    errorMessage.value = t(
        'ID, Name (EN), Fit Key, and Image URL are required.',
        'ID, Nome (EN), Fit Key e URL Immagine sono obbligatori.'
    );
    return;
  }

  const previousType = props.selectedRow?.type;
  const payload = {
    id: cleanId,
    type: current.type,
    fit_key: current.fit_key.trim(),
    name_en: current.name_en.trim(),
    name_it: current.name_it.trim() || current.name_en.trim(),
    pockets_en: current.pockets_en.trim(),
    pockets_it: current.pockets_it.trim() || current.pockets_en.trim(),
    fit_en: current.fit_en.trim(),
    fit_it: current.fit_it.trim() || current.fit_en.trim(),
    shape_en: current.shape_en.trim(),
    shape_it: current.shape_it.trim() || current.shape_en.trim(),
    shape_kind: current.shape_kind,
    image: current.image.trim(),
    dot_hex: normalizeHex(current.dot_hex),
    sort_order: Number(current.sort_order) || 100,
    is_published: current.is_published,
    updated_at: new Date().toISOString()
  };

  saving.value = true;

  const query = editingId.value
      ? (supabase as any).from('scrub_silhouettes').update(payload).eq('id', editingId.value)
      : (supabase as any).from('scrub_silhouettes').upsert(payload, { onConflict: 'id' });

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
  const targetType = form.value.type;
  const oldImage = form.value.image;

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
    <AdminScrubsColorEditorHeader
        v-model:confirm-delete="confirmDelete"
        :editing="Boolean(editingId)"
        :title="headerTitle"
        :subtitle="headerSubtitle"
        :deleting="deleting"
        :error-message="errorMessage"
        :status-message="statusMessage"
        @delete="deleteSilhouette"
    />

    <form class="mt-5 space-y-5" @submit.prevent="saveSilhouette">
      <AdminScrubsSilhouetteFormFields
          v-model="form"
          :editing="Boolean(editingId)"
          @touch-id="idTouched = true"
          @touch-fit-key="fitKeyTouched = true"
      />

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