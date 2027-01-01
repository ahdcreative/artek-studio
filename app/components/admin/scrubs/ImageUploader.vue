<script setup lang="ts">
import type { AnnotatedPhotoItem } from '~/components/admin/scrubs/ImagePhotoGrid.vue';
import type { ScrubSilhouette, ScrubType } from '~/composables/useScrubsData';
import {
  buildScrubUploadFolder,
  detectImageSilhouetteFolder,
  extractScrubStoragePath,
  moveScrubImageToFolder,
  removeScrubImageIfOwned,
  uploadScrubImages
} from '~/utils/scrubImageUpload';

const props = defineProps<{
  garmentType: ScrubType;
  colorKey: string;
  silhouettes?: ScrubSilhouette[];
  disabled?: boolean;
}>();

const images = defineModel<string[]>({ required: true });

const emit = defineEmits<{
  'update:uploading': [value: boolean];
  uploaded: [count: number];
  moved: [payload: { count: number; targetLabel: string }];
  'cover-updated': [payload: { silhouetteId: string; silhouetteLabel: string; url: string }];
  error: [message: string];
}>();

const supabase = useSupabaseClient();
const { t } = useLocale();

const uploading = ref(false);
const moving = ref(false);
const movingIdx = ref<number | null>(null);
const settingCoverIdx = ref<number | null>(null);
const autoCrop45 = ref(true);
const convertToWebp = ref(true);
const manualImageUrl = ref('');

// '' = root folder ({type}/{ColorKey})
const uploadSilhouetteId = ref('');
// 'all' | '__root__' | silhouette.id
const gridFilter = ref('all');
const bulkTargetId = ref('');

const silhouetteList = computed(() => props.silhouettes ?? []);
const knownSilhouetteIds = computed(() => silhouetteList.value.map((s) => s.id));
const isBusy = computed(
    () => uploading.value || moving.value || settingCoverIdx.value !== null || Boolean(props.disabled)
);

watch(
    [() => props.garmentType, silhouetteList],
    ([, list]) => {
      gridFilter.value = 'all';
      const firstId = list[0]?.id ?? '';
      if (!uploadSilhouetteId.value || !list.some((s) => s.id === uploadSilhouetteId.value)) {
        uploadSilhouetteId.value = firstId;
      }
      if (!bulkTargetId.value || !list.some((s) => s.id === bulkTargetId.value)) {
        bulkTargetId.value = firstId;
      }
    },
    { immediate: true }
);

const activeUploadFolder = computed(() =>
    buildScrubUploadFolder(
        props.garmentType,
        props.colorKey || 'Custom',
        uploadSilhouetteId.value || null
    )
);

const ownedPrefix = computed(() => `scrubs/${props.garmentType}/`);

function silhouetteLabel(id: string | null): string {
  if (!id) return 'ROOT';
  const match = silhouetteList.value.find((s) => s.id.toLowerCase() === id.toLowerCase());
  return match?.fitKey ?? id;
}

function stripQuery(u?: string | null): string {
  return (u || '').split('?')[0] || '';
}

const annotatedImages = computed<AnnotatedPhotoItem[]>(() =>
    images.value.map((url, globalIdx) => {
      const storagePath = extractScrubStoragePath(url);
      const isOwned = Boolean(storagePath && storagePath.startsWith(ownedPrefix.value));
      const folder = isOwned
          ? detectImageSilhouetteFolder(url, props.garmentType, knownSilhouetteIds.value)
          : null;
      const sil = folder
          ? silhouetteList.value.find((s) => s.id.toLowerCase() === folder.toLowerCase())
          : undefined;
      const isSilhouetteCover = Boolean(
          sil && sil.image && stripQuery(sil.image) === stripQuery(url)
      );
      return {
        url,
        globalIdx,
        folder,
        folderLabel: silhouetteLabel(folder),
        isOwned,
        isSilhouetteCover
      };
    })
);

const movableRootImages = computed(() =>
    annotatedImages.value.filter((item) => item.isOwned && item.folder === null)
);

const folderCounts = computed(() => {
  const counts: Record<string, number> = { __root__: 0 };
  for (const sil of silhouetteList.value) {
    counts[sil.id] = 0;
  }
  for (const item of annotatedImages.value) {
    if (!item.folder) {
      counts.__root__ = (counts.__root__ ?? 0) + 1;
    } else {
      counts[item.folder] = (counts[item.folder] ?? 0) + 1;
    }
  }
  return counts;
});

const visibleImages = computed(() => {
  if (gridFilter.value === 'all') return annotatedImages.value;
  if (gridFilter.value === '__root__') {
    return annotatedImages.value.filter((item) => item.folder === null);
  }
  const needle = gridFilter.value.toLowerCase();
  return annotatedImages.value.filter(
      (item) => item.folder !== null && item.folder.toLowerCase() === needle
  );
});

function selectUploadTarget(silId: string) {
  uploadSilhouetteId.value = silId;
  if (gridFilter.value !== 'all') {
    gridFilter.value = silId || '__root__';
  }
}

async function handleFiles(fileList: FileList | File[]) {
  uploading.value = true;
  emit('update:uploading', true);

  const { uploadedUrls, errors } = await uploadScrubImages(
      supabase,
      activeUploadFolder.value,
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

async function moveSingleImage(payload: { globalIdx: number; targetSilhouetteId: string }) {
  const { globalIdx, targetSilhouetteId } = payload;
  const currentUrl = images.value[globalIdx];
  if (!currentUrl || isBusy.value) return;

  const targetFolder = buildScrubUploadFolder(
      props.garmentType,
      props.colorKey || 'Custom',
      targetSilhouetteId || null
  );

  moving.value = true;
  movingIdx.value = globalIdx;
  emit('update:uploading', true);

  const result = await moveScrubImageToFolder(
      supabase,
      currentUrl,
      targetFolder,
      props.garmentType
  );

  moving.value = false;
  movingIdx.value = null;
  emit('update:uploading', false);

  if (result.error) {
    emit('error', result.error);
    return;
  }

  if (result.moved && result.newUrl) {
    const copy = [...images.value];
    copy[globalIdx] = result.newUrl;
    images.value = copy;
    emit('moved', {
      count: 1,
      targetLabel: silhouetteLabel(targetSilhouetteId || null)
    });
  }
}

async function moveAllRootImages() {
  if (!bulkTargetId.value || movableRootImages.value.length === 0 || isBusy.value) return;

  const targetFolder = buildScrubUploadFolder(
      props.garmentType,
      props.colorKey || 'Custom',
      bulkTargetId.value
  );

  moving.value = true;
  emit('update:uploading', true);

  const copy = [...images.value];
  const errors: string[] = [];
  let movedCount = 0;

  for (const item of movableRootImages.value) {
    const result = await moveScrubImageToFolder(
        supabase,
        item.url,
        targetFolder,
        props.garmentType
    );

    if (result.error) {
      errors.push(result.error);
    } else if (result.moved && result.newUrl) {
      copy[item.globalIdx] = result.newUrl;
      movedCount += 1;
    }
  }

  moving.value = false;
  emit('update:uploading', false);

  if (errors.length > 0) {
    emit('error', errors.join(' | '));
  }

  if (movedCount > 0) {
    images.value = copy;
    emit('moved', {
      count: movedCount,
      targetLabel: silhouetteLabel(bulkTargetId.value)
    });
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

function reorderVisibleImage(payload: { visibleIdx: number; dir: -1 | 1 }) {
  const current = visibleImages.value[payload.visibleIdx];
  const target = visibleImages.value[payload.visibleIdx + payload.dir];
  if (!current || !target) return;

  const copy = [...images.value];
  const temp = copy[current.globalIdx]!;
  copy[current.globalIdx] = copy[target.globalIdx]!;
  copy[target.globalIdx] = temp;
  images.value = copy;
}

async function setAsSilhouetteCover(globalIdx: number) {
  const item = annotatedImages.value.find((x) => x.globalIdx === globalIdx);
  if (!item || !item.folder || isBusy.value) return;

  settingCoverIdx.value = globalIdx;
  const { error } = await (supabase as any)
      .from('scrub_silhouettes')
      .update({
        image: item.url,
        updated_at: new Date().toISOString()
      })
      .eq('id', item.folder);

  settingCoverIdx.value = null;

  if (error) {
    emit('error', error.message);
    return;
  }

  await Promise.all([
    refreshNuxtData(`artek-scrub-silhouettes-${props.garmentType}`),
    refreshNuxtData('artek-scrub-silhouettes-all')
  ]);

  emit('cover-updated', {
    silhouetteId: item.folder,
    silhouetteLabel: item.folderLabel,
    url: item.url
  });
}

async function removeImage(globalIdx: number) {
  const url = images.value[globalIdx];
  const copy = [...images.value];
  copy.splice(globalIdx, 1);
  images.value = copy;

  await removeScrubImageIfOwned(supabase, url, props.garmentType);
}
</script>

<template>
  <div class="space-y-3 rounded-2xl border border-clinical-border bg-clinical-canvas/80 p-4">
    <AdminScrubsImageDropzone
        v-model:auto-crop45="autoCrop45"
        v-model:convert-to-webp="convertToWebp"
        :silhouettes="silhouetteList"
        :upload-silhouette-id="uploadSilhouetteId"
        :active-upload-folder="activeUploadFolder"
        :folder-counts="folderCounts"
        :total-photos="images.length"
        :uploading="uploading"
        :busy="isBusy"
        @select-folder="selectUploadTarget"
        @files="handleFiles"
    />

    <AdminScrubsImagePhotoGrid
        v-model:grid-filter="gridFilter"
        v-model:bulk-target-id="bulkTargetId"
        :items="visibleImages"
        :silhouettes="silhouetteList"
        :folder-counts="folderCounts"
        :total-photos="images.length"
        :movable-root-count="movableRootImages.length"
        :busy="isBusy"
        :moving="moving"
        :moving-idx="movingIdx"
        :setting-cover-idx="settingCoverIdx"
        @move-all-root="moveAllRootImages"
        @move-single="moveSingleImage"
        @set-cover="setAsSilhouetteCover"
        @reorder="reorderVisibleImage"
        @remove="removeImage"
    />

    <!-- Optional manual URL input -->
    <div class="flex gap-2">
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