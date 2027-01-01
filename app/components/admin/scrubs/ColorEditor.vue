<script setup lang="ts">
import type { ScrubRow, ScrubSilhouette, ScrubType } from '~/composables/useScrubsData';
import {
  buildColorDbPayload,
  buildEmptyColorForm,
  colorFormFromRow,
  type ColorFormState
} from '~/utils/scrubColorForm';
import { removeScrubImageIfOwned, slugifyColorKey } from '~/utils/scrubImageUpload';

const props = defineProps<{
  activeType: ScrubType;
  selectedRow: ScrubRow | null;
  nextSortOrder: number;
  silhouettes?: ScrubSilhouette[];
}>();

const emit = defineEmits<{
  saved: [payload: { id: string; type: ScrubType }];
  'cover-updated': [];
  deleted: [];
  reset: [];
}>();

const supabase = useSupabaseClient();
const { lang, t } = useLocale();

const saving = ref(false);
const uploading = ref(false);
const deleting = ref(false);
const confirmDelete = ref(false);
const colorKeyTouched = ref(false);
const statusMessage = ref('');
const errorMessage = ref('');

const form = ref<ColorFormState>(
    buildEmptyColorForm(props.activeType, props.nextSortOrder, props.silhouettes ?? [])
);

const editingId = computed(() => props.selectedRow?.id ?? null);

const availableSilhouettes = computed(() =>
    (props.silhouettes ?? []).filter((s) => s.type === form.value.type)
);

const resolvedColorKey = computed(
    () => slugifyColorKey(form.value.color_key || form.value.color_name) || 'Custom'
);

const headerTitle = computed(() => {
  if (!editingId.value) return t('Create New Color', 'Crea Nuovo Colore');
  const label = lang.value === 'it' ? form.value.color_name_it : form.value.color_name;
  return `${t('Edit Color', 'Modifica Colore')}: ${label}`;
});

const headerSubtitle = computed(
    () => `public.scrubs · ${form.value.type} / ${resolvedColorKey.value}`
);

function populateFromRow(row: ScrubRow) {
  colorKeyTouched.value = true;
  form.value = colorFormFromRow(row);
}

function resetToEmpty(type: ScrubType) {
  colorKeyTouched.value = false;
  form.value = buildEmptyColorForm(type, props.nextSortOrder, props.silhouettes ?? []);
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

      if (!switchedSelection) return;

      statusMessage.value = '';
      errorMessage.value = '';
      confirmDelete.value = false;

      if (row) {
        populateFromRow(row);
      } else {
        resetToEmpty(type);
      }
    },
    { immediate: true }
);

watch(
    () => form.value.color_name,
    (val) => {
      if (!editingId.value && !colorKeyTouched.value) {
        form.value.color_key = slugifyColorKey(val);
      }
    }
);

function handlePhotosUploaded(count: number) {
  errorMessage.value = '';
  statusMessage.value = t(
      `Uploaded ${count} photo(s) to Supabase Storage. Click "Save Color to Database" to publish.`,
      `${count} foto caricate su Supabase Storage. Clicca "Salva Colore nel Database" per pubblicare.`
  );
}

async function handlePhotosMoved(payload: { count: number; targetLabel: string }) {
  errorMessage.value = '';

  if (!editingId.value) {
    statusMessage.value = t(
        `Moved ${payload.count} photo(s) to ${payload.targetLabel}. Save the color to persist.`,
        `Spostate ${payload.count} foto in ${payload.targetLabel}. Salva il colore per confermare.`
    );
    return;
  }

  const { error } = await (supabase as any)
      .from('scrubs')
      .update({
        images: [...form.value.images],
        updated_at: new Date().toISOString()
      })
      .eq('id', editingId.value);

  if (error) {
    errorMessage.value = t(
        `Photos moved in Storage, but DB update failed: ${error.message}`,
        `Foto spostate nello Storage, ma aggiornamento DB fallito: ${error.message}`
    );
    return;
  }

  await refreshNuxtData(`artek-scrubs-${form.value.type}`);
  emit('saved', { id: editingId.value, type: form.value.type });

  statusMessage.value = t(
      `Moved ${payload.count} photo(s) to ${payload.targetLabel} and synced database live!`,
      `Spostate ${payload.count} foto in ${payload.targetLabel} e database aggiornato live!`
  );
}

function handleCoverUpdated(payload: {
  silhouetteId: string;
  silhouetteLabel: string;
  url: string;
}) {
  errorMessage.value = '';
  emit('cover-updated');
  statusMessage.value = t(
      `Updated "${payload.silhouetteLabel}" category cover live on art3k.org/scrubs/${form.value.type}!`,
      `Copertina "${payload.silhouetteLabel}" aggiornata live su art3k.org/scrubs/${form.value.type}!`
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

  const payload = buildColorDbPayload(form.value);
  if (!payload.color_key || !payload.color_name) {
    errorMessage.value = t(
        'Color Name (EN) and Color Key are required.',
        'Nome Colore (EN) e Color Key sono obbligatori.'
    );
    return;
  }

  const previousType = props.selectedRow?.type;
  saving.value = true;

  const query = editingId.value
      ? (supabase as any)
          .from('scrubs')
          .update(payload)
          .eq('id', editingId.value)
          .select('id')
          .single()
      : (supabase as any)
          .from('scrubs')
          .upsert(payload, { onConflict: 'type,color_key' })
          .select('id')
          .single();

  const { data, error } = await query;
  saving.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  const savedId = String(data?.id || editingId.value || '');
  const cacheKeys = new Set<string>([`artek-scrubs-${payload.type}`]);
  if (previousType && previousType !== payload.type) {
    cacheKeys.add(`artek-scrubs-${previousType}`);
  }
  await Promise.all(Array.from(cacheKeys, (key) => refreshNuxtData(key)));

  prevRowId.value = savedId;
  prevType.value = payload.type;
  emit('saved', { id: savedId, type: payload.type });

  statusMessage.value = t(
      `Saved "${payload.color_name}" live on art3k.org/scrubs/${payload.type}?color=${payload.color_key}!`,
      `Salvato "${payload.color_name_it}" live su art3k.org/scrubs/${payload.type}?color=${payload.color_key}!`
  );
}

async function deleteColor() {
  if (!editingId.value) return;

  deleting.value = true;
  errorMessage.value = '';
  const targetId = editingId.value;
  const targetType = form.value.type;
  const oldImages = [...form.value.images];

  const { error } = await (supabase as any).from('scrubs').delete().eq('id', targetId);

  deleting.value = false;
  confirmDelete.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  await Promise.all(oldImages.map((url) => removeScrubImageIfOwned(supabase, url, targetType)));
  await refreshNuxtData(`artek-scrubs-${targetType}`);

  emit('deleted');
  statusMessage.value = t('Color removed.', 'Colore eliminato.');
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
        @delete="deleteColor"
    />

    <form class="mt-5 space-y-5" @submit.prevent="saveColor">
      <AdminScrubsColorFormFields
          v-model="form"
          :silhouettes="availableSilhouettes"
          @touch-color-key="colorKeyTouched = true"
      />

      <AdminScrubsImageUploader
          v-model="form.images"
          :garment-type="form.type"
          :color-key="resolvedColorKey"
          :silhouettes="availableSilhouettes"
          :disabled="saving || deleting"
          @update:uploading="uploading = $event"
          @uploaded="handlePhotosUploaded"
          @moved="handlePhotosMoved"
          @cover-updated="handleCoverUpdated"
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
                ? t('Saving...', 'Salvataggio...')
                : t('Save Color to Database', 'Salva Colore nel Database')
          }}
        </button>
      </div>
    </form>
  </div>
</template>