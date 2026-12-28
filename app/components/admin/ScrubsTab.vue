<script setup lang="ts">
import {
  isLightHex,
  SCRUB_TYPE_LIST,
  SCRUB_TYPE_MAP,
  type ScrubEdition,
  type ScrubRow,
  type ScrubType
} from '~/composables/useScrubsData';

const emit = defineEmits<{
  updated: [];
}>();

const supabase = useSupabaseClient();
const { lang, t } = useLocale();

const activeType = ref<ScrubType>('top');
const search = ref('');
const rows = ref<ScrubRow[]>([]);
const loading = ref(false);
const saving = ref(false);
const uploading = ref(false);
const deleting = ref(false);
const isDragOver = ref(false);
const statusMessage = ref('');
const errorMessage = ref('');
const manualImageUrl = ref('');
const autoCrop45 = ref(true);
const convertToWebp = ref(true);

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

function makeEmptyForm(type: ScrubType): ScrubFormState {
  const meta = SCRUB_TYPE_MAP[type];
  const nextOrder =
    rows.value
      .filter((r) => r.type === type)
      .reduce((max, r) => Math.max(max, r.sort_order), 0) + 1;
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
    curseforge_url: meta.defaultCurseforgeUrl,
    fitsText: DEFAULT_FITS_BY_TYPE[type],
    sort_order: nextOrder,
    is_published: true
  };
}

const form = reactive<ScrubFormState>(makeEmptyForm('top'));
const selectedId = ref<string | null>(null);
const keyTouched = ref(false);

function normalizeRow(raw: any): ScrubRow {
  return {
    id: String(raw.id),
    type: raw.type as ScrubType,
    color_key: String(raw.color_key),
    color_name: String(raw.color_name),
    color_name_it: String(raw.color_name_it || raw.color_name),
    color_hex: String(raw.color_hex || '#141518'),
    secondary_hex: raw.secondary_hex ? String(raw.secondary_hex) : null,
    edition: (raw.edition || 'core') as ScrubEdition,
    is_new: Boolean(raw.is_new),
    images: Array.isArray(raw.images)
      ? raw.images.filter((u: unknown) => typeof u === 'string' && u.length > 0)
      : [],
    curseforge_url: raw.curseforge_url ? String(raw.curseforge_url) : null,
    fits: Array.isArray(raw.fits) ? raw.fits.filter((f: unknown) => typeof f === 'string') : [],
    sort_order: Number(raw.sort_order ?? 100),
    is_published: raw.is_published !== false,
    created_at: raw.created_at,
    updated_at: raw.updated_at
  };
}

async function loadScrubs() {
  loading.value = true;
  errorMessage.value = '';
  const { data, error } = await (supabase as any)
    .from('scrubs')
    .select('*')
    .order('type', { ascending: true })
    .order('sort_order', { ascending: true });
  loading.value = false;
  if (error) {
    errorMessage.value = error.message;
    return;
  }
  rows.value = (data ?? []).map(normalizeRow);
  if (selectedId.value) {
    const updated = rows.value.find((r) => r.id === selectedId.value);
    if (updated) {
      populateForm(updated);
      return;
    }
  }
  const firstOfType = rows.value.find((r) => r.type === activeType.value);
  if (firstOfType) {
    populateForm(firstOfType);
  }
}

onMounted(() => {
  loadScrubs();
});

const countsByType = computed<Record<ScrubType, number>>(() => {
  const counts: Record<ScrubType, number> = {
    top: 0,
    bottom: 0,
    underscrub: 0,
    'lab-coat': 0,
    outerwear: 0,
    footwear: 0
  };
  for (const r of rows.value) {
    if (counts[r.type] !== undefined) counts[r.type] += 1;
  }
  return counts;
});

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase();
  return rows.value.filter((r) => {
    if (r.type !== activeType.value) return false;
    if (!q) return true;
    return (
      r.color_name.toLowerCase().includes(q) ||
      r.color_name_it.toLowerCase().includes(q) ||
      r.color_key.toLowerCase().includes(q) ||
      r.color_hex.toLowerCase().includes(q)
    );
  });
});

function populateForm(row: ScrubRow) {
  selectedId.value = row.id;
  keyTouched.value = true;
  statusMessage.value = '';
  errorMessage.value = '';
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

function startNewColor() {
  selectedId.value = null;
  keyTouched.value = false;
  statusMessage.value = '';
  errorMessage.value = '';
  Object.assign(form, makeEmptyForm(activeType.value));
}

function switchType(type: ScrubType) {
  activeType.value = type;
  const first = rows.value.find((r) => r.type === type);
  if (first) {
    populateForm(first);
  } else {
    startNewColor();
  }
}

function slugifyColorKey(input: string): string {
  return input
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
}

watch(
  () => form.color_name,
  (val) => {
    if (!form.id && !keyTouched.value) {
      form.color_key = slugifyColorKey(val);
    }
  }
);

function normalizeHex(hex: string): string {
  const clean = hex.trim();
  if (!clean) return '#141518';
  return clean.startsWith('#') ? clean : `#${clean}`;
}

async function processImageForUpload(file: File): Promise<{ blob: Blob; ext: string; mime: string }> {
  if (!import.meta.client || (!autoCrop45.value && !convertToWebp.value)) {
    const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
    return { blob: file, ext, mime: file.type || 'image/webp' };
  }

  try {
    const bitmap = await createImageBitmap(file);
    const srcW = bitmap.width;
    const srcH = bitmap.height;

    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;

    // Auto-crop landscape 16:9 inZOI screenshots (e.g. 1920x1080) cleanly to 4:5 (864x1080),
    // automatically removing the top-right "Uniforms" badge and side studio margins!
    if (autoCrop45.value && srcW / srcH > 1.05) {
      sw = Math.min(srcW, Math.round(srcH * 0.8));
      sx = Math.round((srcW - sw) * 0.5);
    }

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
      return { blob: file, ext, mime: file.type || 'image/png' };
    }
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, sw, sh);
    bitmap.close();

    const targetMime = convertToWebp.value ? 'image/webp' : file.type || 'image/png';
    const targetExt = convertToWebp.value
      ? 'webp'
      : (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');

    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, targetMime, convertToWebp.value ? 0.94 : undefined)
    );
    if (outBlob) {
      return { blob: outBlob, ext: targetExt, mime: targetMime };
    }
  } catch (err) {
    console.warn('Client-side image crop/webp fallback to raw file:', err);
  }

  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  return { blob: file, ext, mime: file.type || 'image/png' };
}

async function uploadFiles(fileList: FileList | File[]) {
  const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
  if (files.length === 0) return;

  const safeKey = slugifyColorKey(form.color_key || form.color_name || 'custom') || 'Custom';
  uploading.value = true;
  errorMessage.value = '';
  statusMessage.value = '';

  const uploadedUrls: string[] = [];

  for (const file of files) {
    const processed = await processImageForUpload(file);
    const baseName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '_')
      .slice(0, 40);
    const storagePath = `scrubs/${form.type}/${safeKey}/${Date.now()}_${baseName || 'shot'}.${processed.ext}`;

    const { error } = await supabase.storage.from('previews').upload(storagePath, processed.blob, {
      upsert: true,
      contentType: processed.mime
    });

    if (error) {
      errorMessage.value = `Upload failed (${file.name}): ${error.message}`;
      continue;
    }

    const { data: pub } = supabase.storage.from('previews').getPublicUrl(storagePath);
    if (pub?.publicUrl) {
      uploadedUrls.push(pub.publicUrl);
    }
  }

  uploading.value = false;

  if (uploadedUrls.length > 0) {
    // If only an icon fallback was present before, put new HD studio shots FIRST!
    const existing = form.images;
    const onlyIconFallback =
      existing.length === 1 &&
      (existing[0]!.includes('/scrubs/tops/') || existing[0]!.includes('/scrubs/pants/'));
    if (onlyIconFallback) {
      form.images = [...uploadedUrls, ...existing];
    } else {
      form.images = [...existing, ...uploadedUrls];
    }
    statusMessage.value = t(
      `Uploaded ${uploadedUrls.length} photo(s) to previews bucket. Click "Save Color" to publish.`,
      `Caricate ${uploadedUrls.length} foto nel bucket previews. Clicca "Salva Colore" per pubblicare.`
    );
  }
}

function handleFileInput(e: Event) {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    uploadFiles(target.files);
    target.value = '';
  }
}

function handleDrop(e: DragEvent) {
  isDragOver.value = false;
  if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
    uploadFiles(e.dataTransfer.files);
  }
}

function addManualUrl() {
  const u = manualImageUrl.value.trim();
  if (!u) return;
  if (!form.images.includes(u)) {
    form.images.push(u);
  }
  manualImageUrl.value = '';
}

function moveImage(idx: number, dir: -1 | 1) {
  const target = idx + dir;
  if (target < 0 || target >= form.images.length) return;
  const copy = [...form.images];
  const [item] = copy.splice(idx, 1);
  copy.splice(target, 0, item!);
  form.images = copy;
}

async function removeImage(idx: number) {
  const url = form.images[idx];
  form.images.splice(idx, 1);
  // Best-effort delete from previews bucket if it's a custom uploaded scrubs shot
  const marker = '/storage/v1/object/public/previews/';
  if (url && url.includes(marker)) {
    const path = decodeURIComponent(url.split(marker)[1] || '');
    if (path.startsWith(`scrubs/${form.type}/`)) {
      await supabase.storage.from('previews').remove([path]);
    }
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

  const fits = form.fitsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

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
    fits,
    sort_order: Number(form.sort_order) || 100,
    is_published: form.is_published,
    updated_at: new Date().toISOString()
  };

  saving.value = true;
  let savedRow: any = null;

  if (form.id) {
    const { data, error } = await (supabase as any)
      .from('scrubs')
      .update(payload)
      .eq('id', form.id)
      .select()
      .single();
    saving.value = false;
    if (error) {
      errorMessage.value = error.message;
      return;
    }
    savedRow = data;
  } else {
    const { data, error } = await (supabase as any)
      .from('scrubs')
      .upsert(payload, { onConflict: 'type,color_key' })
      .select()
      .single();
    saving.value = false;
    if (error) {
      errorMessage.value = error.message;
      return;
    }
    savedRow = data;
  }

  if (savedRow) {
    selectedId.value = String(savedRow.id);
    activeType.value = savedRow.type as ScrubType;
  }

  await Promise.all([
    loadScrubs(),
    refreshNuxtData('artek-scrubs-all'),
    refreshNuxtData(`artek-scrubs-type-${form.type}`)
  ]);
  emit('updated');

  statusMessage.value = t(
    `Saved "${payload.color_name}" (${payload.type}) live on art3k.org/scrubs!`,
    `Salvato "${payload.color_name}" (${payload.type}) live su art3k.org/scrubs!`
  );
}

async function deleteColor() {
  if (!form.id) return;
  if (
    import.meta.client &&
    !window.confirm(
      t(
        `Delete color "${form.color_name}" (${form.type}) from Supabase?`,
        `Eliminare il colore "${form.color_name}" (${form.type}) da Supabase?`
      )
    )
  ) {
    return;
  }

  deleting.value = true;
  errorMessage.value = '';
  const { error } = await (supabase as any).from('scrubs').delete().eq('id', form.id);
  deleting.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  selectedId.value = null;
  await Promise.all([
    loadScrubs(),
    refreshNuxtData('artek-scrubs-all'),
    refreshNuxtData(`artek-scrubs-type-${form.type}`)
  ]);
  emit('updated');
  statusMessage.value = t('Color removed.', 'Colore eliminato.');
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header + Type Tabs -->
    <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-5">
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 class="text-lg font-extrabold text-white">
            {{ t('Scrubs Boutique & Color Catalog', 'Boutique Scrub & Catalogo Colori') }}
          </h2>
          <p class="mt-0.5 text-xs text-slate-400">
            {{
              t(
                'Manage public.scrubs rows and upload HD screenshots directly to Supabase Storage (previews/scrubs/).',
                'Gestisci la tabella public.scrubs e carica foto HD direttamente sul bucket Supabase (previews/scrubs/).'
              )
            }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <NuxtLink
            :to="`/scrubs/${activeType}${form.color_key ? `?color=${form.color_key}` : ''}`"
            target="_blank"
            class="rounded-xl border border-clinical-border bg-clinical-canvas px-3.5 py-2 text-xs font-semibold text-cyan-300 transition hover:border-cyan-500/50 hover:text-cyan-200"
          >
            {{ t('Preview Live PDP ↗', 'Anteprima Scheda Live ↗') }}
          </NuxtLink>
          <button
            type="button"
            class="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
            @click="startNewColor"
          >
            + {{ t('Add New Color', 'Nuovo Colore') }}
          </button>
        </div>
      </div>

      <!-- Type Selector Pills -->
      <div class="mt-4 flex flex-wrap gap-2">
        <button
          v-for="meta in SCRUB_TYPE_LIST"
          :key="meta.type"
          type="button"
          class="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition"
          :class="
            activeType === meta.type
              ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
              : 'border border-clinical-border bg-clinical-canvas text-slate-400 hover:text-white'
          "
          @click="switchType(meta.type)"
        >
          <span>{{ lang === 'it' ? meta.navLabelIt : meta.navLabelEn }}</span>
          <span class="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
            {{ countsByType[meta.type] }}
          </span>
        </button>
      </div>
    </div>

    <!-- Main 2-Column Split: Color List + Editor / Bucket Uploader -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <!-- Left Color Roster -->
      <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-4 lg:col-span-4">
        <input
          v-model="search"
          type="search"
          :placeholder="t('Filter by color or #hex...', 'Filtra per colore o #hex...')"
          class="w-full rounded-xl border border-clinical-border bg-clinical-canvas px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
        />

        <div v-if="loading" class="py-10 text-center text-xs text-slate-400">
          {{ t('Loading scrubs table...', 'Caricamento tabella scrubs...') }}
        </div>

        <div v-else class="mt-3 max-h-[640px] space-y-1.5 overflow-y-auto pr-1">
          <button
            v-for="row in filteredRows"
            :key="row.id"
            type="button"
            class="flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition"
            :class="
              selectedId === row.id
                ? 'border-cyan-500/60 bg-cyan-500/10 text-white'
                : 'border-clinical-border/60 bg-clinical-canvas/60 text-slate-300 hover:border-slate-600'
            "
            @click="populateForm(row)"
          >
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 shadow-inner"
              :style="{
                background: row.secondary_hex
                  ? `linear-gradient(135deg, ${row.color_hex}, ${row.secondary_hex})`
                  : row.color_hex
              }"
            >
              <span
                v-if="selectedId === row.id"
                class="text-[11px] font-bold"
                :class="isLightHex(row.color_hex) ? 'text-black' : 'text-white'"
              >
                ✓
              </span>
            </span>

            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="truncate text-xs font-bold">{{ row.color_name }}</span>
                <span
                  v-if="row.is_new"
                  class="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300 uppercase"
                >
                  NEW
                </span>
                <span
                  v-if="!row.is_published"
                  class="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-bold text-amber-300 uppercase"
                >
                  DRAFT
                </span>
              </div>
              <div class="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                <span>{{ row.color_hex.toUpperCase() }}</span>
                <span>·</span>
                <span class="uppercase">{{ row.edition }}</span>
              </div>
            </div>

            <span
              class="shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold"
              :class="
                row.images.some((u) => !u.includes('/scrubs/tops/') && !u.includes('/scrubs/pants/'))
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-800 text-slate-400'
              "
              :title="t('Images attached', 'Foto allegate')"
            >
              {{ row.images.length }} img
            </span>
          </button>
        </div>
      </div>

      <!-- Right Color Form + Storage Bucket Multi-Uploader -->
      <div class="rounded-2xl border border-clinical-border bg-clinical-surface/90 p-6 lg:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-clinical-border/80 pb-4">
          <div class="flex items-center gap-3">
            <span
              class="h-10 w-10 rounded-full border border-white/25 shadow-md"
              :style="{
                background: form.secondary_hex
                  ? `linear-gradient(135deg, ${form.color_hex}, ${form.secondary_hex})`
                  : form.color_hex
              }"
            />
            <div>
              <h3 class="text-base font-extrabold text-white">
                {{
                  form.id
                    ? `${t('Edit Color', 'Modifica Colore')}: ${form.color_name}`
                    : t('Create New Scrub Color', 'Crea Nuovo Colore Scrub')
                }}
              </h3>
              <p class="font-mono text-[11px] text-slate-400">
                public.scrubs · {{ form.type }} / {{ form.color_key || 'new_key' }}
              </p>
            </div>
          </div>

          <button
            v-if="form.id"
            type="button"
            :disabled="deleting"
            class="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
            @click="deleteColor"
          >
            {{ deleting ? t('Deleting...', 'Eliminazione...') : t('Delete Color', 'Elimina') }}
          </button>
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

          <!-- Supabase Storage Bucket Multi-Image Uploader -->
          <div class="rounded-2xl border border-clinical-border bg-clinical-canvas/80 p-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 class="text-xs font-bold tracking-wider text-cyan-300 uppercase">
                  {{ t('HD Lookbook Photos (Supabase Storage: previews/scrubs/)', 'Foto HD Lookbook (Bucket Supabase: previews/scrubs/)') }}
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
              <span class="font-mono text-[11px] text-slate-400">{{ form.images.length }} foto</span>
            </div>

            <!-- Auto-crop 4:5 & WebP toggles -->
            <div class="mt-3 flex flex-wrap items-center gap-5 rounded-xl border border-clinical-border/60 bg-clinical-surface/60 px-3.5 py-2 text-[11px] text-slate-300">
              <label class="inline-flex cursor-pointer items-center gap-2 font-semibold">
                <input
                  v-model="autoCrop45"
                  type="checkbox"
                  class="h-3.5 w-3.5 rounded accent-cyan-500"
                />
                <span>{{ t('Auto-crop 4:5 from 16:9 (strips "Uniforms" badge)', 'Auto-crop 4:5 da 16:9 (taglia via il badge "Uniforms")') }}</span>
              </label>
              <label class="inline-flex cursor-pointer items-center gap-2 font-semibold">
                <input
                  v-model="convertToWebp"
                  type="checkbox"
                  class="h-3.5 w-3.5 rounded accent-cyan-500"
                />
                <span>{{ t('Convert to HD WebP (q94) before upload', 'Converti in WebP HD (q94) prima dell\'upload') }}</span>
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
                :disabled="uploading"
                @change="handleFileInput"
              />
              <span class="text-xs font-bold text-white">
                {{
                  uploading
                    ? t('Uploading to Supabase Storage...', 'Caricamento su Supabase Storage...')
                    : t('Drop HD PNG / WebP / JPG screenshots here or click to browse', 'Trascina qui gli screenshot HD (PNG / WebP / JPG) o clicca per selezionarli')
                }}
              </span>
              <span class="mt-1 text-[11px] text-slate-400">
                {{ t('Multi-file supported · Saved to previews/scrubs/' + form.type + '/', 'Multi-file supportato · Salvati in previews/scrubs/' + form.type + '/') }}
              </span>
            </label>

            <!-- Uploaded Photos Grid with Reorder & Delete -->
            <div v-if="form.images.length > 0" class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div
                v-for="(url, idx) in form.images"
                :key="`${url}-${idx}`"
                class="group relative overflow-hidden rounded-xl border border-clinical-border bg-clinical-surface"
              >
                <div class="relative aspect-[4/5] w-full overflow-hidden bg-slate-900">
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
                      :disabled="idx === form.images.length - 1"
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

          <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              class="rounded-xl border border-clinical-border bg-clinical-canvas px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
              @click="startNewColor"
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
    </div>
  </div>
</template>
