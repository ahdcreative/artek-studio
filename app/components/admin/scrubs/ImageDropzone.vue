<script setup lang="ts">
import type { ScrubSilhouette } from '~/composables/useScrubsData';

const props = defineProps<{
  silhouettes: ScrubSilhouette[];
  uploadSilhouetteId: string;
  activeUploadFolder: string;
  folderCounts: Record<string, number>;
  totalPhotos: number;
  uploading: boolean;
  busy: boolean;
}>();

const autoCrop45 = defineModel<boolean>('autoCrop45', { required: true });
const convertToWebp = defineModel<boolean>('convertToWebp', { required: true });

const emit = defineEmits<{
  'select-folder': [silhouetteId: string];
  files: [fileList: FileList];
}>();

const { t } = useLocale();
const isDragOver = ref(false);

function handleFileInput(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    emit('files', target.files);
    target.value = '';
  }
}

function handleDrop(e: DragEvent) {
  isDragOver.value = false;
  if (props.busy) return;
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    emit('files', e.dataTransfer.files);
  }
}
</script>

<template>
  <div class="space-y-3">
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
        {{ totalPhotos }} {{ t('photos', 'foto') }}
      </span>
    </div>

    <!-- Upload Destination Silhouette Selector -->
    <div
        v-if="silhouettes.length > 0"
        class="rounded-xl border border-cyan-500/25 bg-clinical-surface/80 p-3"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
          {{ t('Upload Folder (Silhouette)', 'Cartella di Upload (Modello)') }}
        </span>
        <span class="font-mono text-[10px] text-slate-400">
          previews/scrubs/{{ activeUploadFolder }}/
        </span>
      </div>

      <div class="mt-2 flex flex-wrap gap-1.5">
        <button
            v-for="sil in silhouettes"
            :key="sil.id"
            type="button"
            class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition"
            :class="
            uploadSilhouetteId === sil.id
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/50'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
            @click="emit('select-folder', sil.id)"
        >
          {{ sil.fitKey }}
          <span class="ml-1 font-mono text-[10px] opacity-75">
            ({{ folderCounts[sil.id] ?? 0 }})
          </span>
        </button>

        <button
            type="button"
            class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition"
            :class="
            uploadSilhouetteId === ''
              ? 'bg-slate-600/40 text-white ring-1 ring-slate-400/50'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
            @click="emit('select-folder', '')"
        >
          {{ t('Generic (Root)', 'Generico (Root)') }}
          <span class="ml-1 font-mono text-[10px] opacity-75">
            ({{ folderCounts.__root__ ?? 0 }})
          </span>
        </button>
      </div>
    </div>

    <!-- Auto-crop 4:5 & WebP toggles -->
    <div
        class="flex flex-wrap items-center gap-5 rounded-xl border border-clinical-border/60 bg-clinical-surface/60 px-3.5 py-2 text-[11px] text-slate-300"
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
        class="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition"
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
          :disabled="busy"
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
      <span class="mt-1 font-mono text-[11px] text-slate-400">
        {{
          t(
              `Multi-file supported · Saved to previews/scrubs/${activeUploadFolder}/`,
              `Multi-file supportato · Salvati in previews/scrubs/${activeUploadFolder}/`
          )
        }}
      </span>
    </label>
  </div>
</template>