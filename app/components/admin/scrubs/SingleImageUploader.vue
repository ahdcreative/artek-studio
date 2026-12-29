<script setup lang="ts">
import { uploadScrubImages } from '~/utils/scrubImageUpload';

const props = withDefaults(
    defineProps<{
      folderPath: string;
      alt?: string;
      label?: string;
      uploadLabel?: string;
      placeholder?: string;
      required?: boolean;
      disabled?: boolean;
    }>(),
    {
      alt: 'Preview image',
      label: '',
      uploadLabel: '',
      placeholder: 'https://...supabase.co/storage/v1/object/public/previews/scrubs/...',
      required: false,
      disabled: false
    }
);

const imageUrl = defineModel<string>({ required: true });

const emit = defineEmits<{
  'update:uploading': [value: boolean];
  uploaded: [url: string];
  error: [message: string];
}>();

const supabase = useSupabaseClient();
const { t } = useLocale();

const uploading = ref(false);
const autoCrop45 = ref(true);
const convertToWebp = ref(true);

const resolvedLabel = computed(
    () => props.label || t('Cover Image URL', 'URL Immagine')
);

const resolvedUploadLabel = computed(
    () => props.uploadLabel || t('Upload Photo ↑', 'Carica Foto ↑')
);

async function handleImageUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const firstFile = input.files?.[0];
  if (!firstFile) return;

  uploading.value = true;
  emit('update:uploading', true);

  const { uploadedUrls, errors } = await uploadScrubImages(
      supabase,
      props.folderPath,
      [firstFile],
      {
        autoCrop45: autoCrop45.value,
        convertToWebp: convertToWebp.value
      }
  );

  uploading.value = false;
  emit('update:uploading', false);
  input.value = '';

  if (errors.length > 0) {
    emit('error', errors.join(' | '));
    return;
  }

  const uploadedUrl = uploadedUrls[0];
  if (uploadedUrl) {
    imageUrl.value = uploadedUrl;
    emit('uploaded', uploadedUrl);
  }
}
</script>

<template>
  <div class="rounded-2xl border border-clinical-border bg-clinical-canvas/80 p-4">
    <div class="flex flex-col gap-4 sm:flex-row">
      <div
          class="aspect-4/5 w-28 shrink-0 overflow-hidden rounded-xl border border-clinical-border bg-slate-900"
      >
        <img
            v-if="imageUrl"
            :src="imageUrl"
            :alt="alt"
            class="h-full w-full object-cover object-top"
        />
        <div
            v-else
            class="flex h-full w-full items-center justify-center px-2 text-center text-[10px] text-slate-500"
        >
          {{ t('No image', 'Nessuna foto') }}
        </div>
      </div>

      <div class="flex-1 space-y-3">
        <label class="block space-y-1">
          <span class="text-xs font-semibold text-slate-300">
            {{ resolvedLabel }}
          </span>
          <input
              v-model="imageUrl"
              type="url"
              :required="required"
              :placeholder="placeholder"
              class="w-full rounded-xl border border-clinical-border bg-clinical-surface px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </label>

        <div class="flex flex-wrap items-center gap-4 text-[11px] text-slate-300">
          <label class="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
            <input v-model="autoCrop45" type="checkbox" class="h-3.5 w-3.5 accent-cyan-500" />
            <span>{{ t('Auto-crop 4:5', 'Auto-crop 4:5') }}</span>
          </label>
          <label class="inline-flex cursor-pointer items-center gap-1.5 font-semibold">
            <input v-model="convertToWebp" type="checkbox" class="h-3.5 w-3.5 accent-cyan-500" />
            <span>{{ t('WebP q94', 'WebP q94') }}</span>
          </label>
        </div>

        <label
            class="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25"
            :class="{ 'pointer-events-none opacity-50': uploading || disabled }"
        >
          <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="hidden"
              :disabled="uploading || disabled"
              @change="handleImageUpload"
          />
          <span>
            {{ uploading ? t('Uploading...', 'Caricamento...') : resolvedUploadLabel }}
          </span>
        </label>
      </div>
    </div>
  </div>
</template>