<script setup lang="ts">
import {
  removeScrubImageIfOwned,
  uploadScrubImages
} from '~/utils/scrubImageUpload';

const props = defineProps<{
  folderPath: string;
  storagePrefix: string;
  disabled?: boolean;
}>();

const images = defineModel<string[]>({ required: true });

const emit = defineEmits<{
  'update:uploading': [value: boolean];
  uploaded: [count: number];
  error: [message: string];
}>();

const supabase = useSupabaseClient();
const { t } = useLocale();

const uploading = ref(false);
const isDragOver = ref(false);
const autoCrop45 = ref(true);
const convertToWebp = ref(true);
const manualImageUrl = ref('');

async function handleFiles(fileList: FileList | File[]) {
  uploading.value = true;
  emit('update:uploading', true);

  const { uploadedUrls, errors } = await uploadScrubImages(
      supabase,
      props.folderPath,
      fileList,
      {
        autoCrop45: autoCrop45.value,
        convertToWebp: convertToWebp.value
      }
  );

  uploading.value = false;
  emit('update:uploading', false);

  if (errors.length > 0) {
    emit('error', errors.join(' | '));
  }

  if (uploadedUrls.length > 0) {
    const existing = images.value;
    const onlyIconFallback =
        existing.length === 1 &&
        (existing[0]!.includes('/scrubs/tops/') || existing[0]!.includes('/scrubs/pants/'));

    images.value = onlyIconFallback
        ? [...uploadedUrls, ...existing]
        : [...existing, ...uploadedUrls];

    emit('uploaded', uploadedUrls.length);
  }
}

function handleFileInput(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    handleFiles(target.files);
    target.value = '';
  }
}

function handleDrop(e: DragEvent) {
  isDragOver.value = false;
  if (props.disabled || uploading.value) return;
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    handleFiles(e.dataTransfer.files);
  }
}

function addManualUrl() {
  const url = manualImageUrl.value.trim();
  if (!url) return;
  if (!images.value.includes(url)) {
    images.value = [...images.value, url];
  }
  manualImageUrl.value = '';
}

function moveImage(idx: number, dir: -1 | 1) {
  const target = idx + dir;
  if (target < 0 || target >= images.value.length) return;
  const copy = [...images.value];
  const [item] = copy.splice(idx, 1);
  copy.splice(target, 0, item!);
  images.value = copy;
}

async function removeImage(idx: number) {
  const url = images.value[idx];
  const copy = [...images.value];
  copy.splice(idx, 1);
  images.value = copy;

  await removeScrubImageIfOwned(supabase, url, props.storagePrefix);
}
</script>

<template>
  <div class="rounded-2xl border border-clinical-border bg-clinical-canvas/80 p-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h4 class="text-xs font-bold tracking-wider text-cyan-300 uppercase">
          {{
            t(
                'HD Lookbook Photos (Supabase Storage: previews/scrubs/)',
                'Foto HD Lookbook (Bucket Supabase: previews/scrubs/)'
            )
          }}
        </h4>
        <p class="mt-0.5 text-[11px] text-slate-400">
          {{
            t(
                'Recommended poses: Front/Back (In Piedi 5) · Editorial (Posa per le Foto) · Side + Sleeve (Su una gamba sola). First image = main PDP cover.',
                'Pose standard: Davanti/Dietro (In Piedi 5) · Posa per le Foto · Lato/+ Manica (Su una gamba sola). La 1ª foto è la copertina.'
            )
          }}
        </p>
      </div>
      <span class="font-mono text-[11px] text-slate-400">
        {{ images.length }} {{ t('photos', 'foto') }}
      </span>
    </div>

    <!-- Auto-crop 4:5 & WebP toggles -->
    <div
        class="mt-3 flex flex-wrap items-center gap-5 rounded-xl border border-clinical-border/60 bg-clinical-surface/60 px-3.5 py-2 text-[11px] text-slate-300"
    >
      <label class="inline-flex cursor-pointer items-center gap-2 font-semibold">
        <input
            v-model="autoCrop45"
            type="checkbox"
            class="h-3.5 w-3.5 rounded accent-cyan-500"
        />
        <span>
          {{
            t(
                'Auto-crop 4:5 from 16:9 (strips "Uniforms" badge)',
                'Auto-crop 4:5 da 16:9 (taglia via il badge "Uniforms")'
            )
          }}
        </span>
      </label>
      <label class="inline-flex cursor-pointer items-center gap-2 font-semibold">
        <input
            v-model="convertToWebp"
            type="checkbox"
            class="h-3.5 w-3.5 rounded accent-cyan-500"
        />
        <span>
          {{
            t(
                'Convert to HD WebP (q94) before upload',
                'Converti in WebP HD (q94) prima dell\'upload'
            )
          }}
        </span>
      </label>
    </div>

    <!-- Drag & Drop Zone -->
    <label
        class="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition"
        :class="
        isDragOver
          ? 'border-cyan-400 bg-cyan-500/10'
          : 'border-slate-700 bg-clinical-surface/60 hover:border-cyan-500/60'
      "
        @dragover.prevent="isDragOver = true"
        @dragleave.prevent="isDragOver = false"
        @drop.prevent="handleDrop"
    >
      <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          class="hidden"
          :disabled="uploading || disabled"
          @change="handleFileInput"
      />
      <span class="text-xs font-bold text-white">
        {{
          uploading
              ? t('Uploading to Supabase Storage...', 'Caricamento su Supabase Storage...')
              : t(
                  'Drop HD PNG / WebP / JPG screenshots here or click to browse',
                  'Trascina qui gli screenshot HD (PNG / WebP / JPG) o clicca per selezionarli'
              )
        }}
      </span>
      <span class="mt-1 text-[11px] text-slate-400">
        {{
          t(
              `Multi-file supported · Saved to previews/scrubs/${folderPath}/`,
              `Multi-file supportato · Salvati in previews/scrubs/${folderPath}/`
          )
        }}
      </span>
    </label>

    <!-- Uploaded Photos Grid with Reorder & Delete -->
    <div v-if="images.length > 0" class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div
          v-for="(url, idx) in images"
          :key="`${url}-${idx}`"
          class="group relative overflow-hidden rounded-xl border border-clinical-border bg-clinical-surface"
      >
        <div class="relative aspect-4/5 w-full overflow-hidden bg-slate-900">
          <img
              :src="url"
              :alt="`Photo ${idx + 1}`"
              class="h-full w-full object-cover object-top"
          />
          <span
              v-if="idx === 0"
              class="absolute top-1.5 left-1.5 rounded bg-cyan-500 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950 uppercase"
          >
            COVER
          </span>
          <span
              class="absolute top-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-white"
          >
            #{{ idx + 1 }}
          </span>
        </div>

        <div class="flex items-center justify-between gap-1 p-1.5">
          <div class="flex gap-1">
            <button
                type="button"
                :disabled="idx === 0"
                class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30"
                @click="moveImage(idx, -1)"
            >
              ←
            </button>
            <button
                type="button"
                :disabled="idx === images.length - 1"
                class="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-30"
                @click="moveImage(idx, 1)"
            >
              →
            </button>
          </div>
          <button
              type="button"
              class="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/35"
              @click="removeImage(idx)"
          >
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Optional manual URL input -->
    <div class="mt-3 flex gap-2">
      <input
          v-model="manualImageUrl"
          type="url"
          :placeholder="t('Or paste an image URL...', 'Oppure incolla un URL immagine...')"
          class="flex-1 rounded-xl border border-clinical-border bg-clinical-surface px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
      />
      <button
          type="button"
          class="rounded-xl border border-clinical-border bg-clinical-surface px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50"
          @click="addManualUrl"
      >
        + URL
      </button>
    </div>
  </div>
</template>