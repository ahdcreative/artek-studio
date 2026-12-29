<script setup lang="ts">
import type { ScrubType } from '~/composables/useScrubsData';
import {
  normalizeAdminSilhouetteRow,
  type AdminSilhouetteRow
} from '~/utils/scrubSilhouettes';

const props = defineProps<{
  activeType: ScrubType;
}>();

const emit = defineEmits<{
  updated: [];
}>();

const supabase = useSupabaseClient();

const rows = ref<AdminSilhouetteRow[]>([]);
const selectedId = ref<string | null>(null);
const loading = ref(false);
const errorMessage = ref('');

const filteredRows = computed(() =>
    rows.value
        .filter((r) => r.type === props.activeType)
        .sort((a, b) => a.sort_order - b.sort_order)
);

const selectedRow = computed<AdminSilhouetteRow | null>(() => {
  if (!selectedId.value) return null;
  return filteredRows.value.find((r) => r.id === selectedId.value) ?? null;
});

const nextSortOrder = computed(
    () =>
        filteredRows.value.reduce((max, r) => Math.max(max, r.sort_order), 0) + 10
);

async function loadSilhouettes(preferredId?: string | null) {
  loading.value = true;
  errorMessage.value = '';

  const { data, error } = await (supabase as any)
      .from('scrub_silhouettes')
      .select('*')
      .order('type', { ascending: true })
      .order('sort_order', { ascending: true });

  loading.value = false;

  if (error) {
    errorMessage.value = error.message;
    return;
  }

  rows.value = (data ?? []).map(normalizeAdminSilhouetteRow);

  const targetId = preferredId !== undefined ? preferredId : selectedId.value;
  if (targetId && filteredRows.value.some((r) => r.id === targetId)) {
    selectedId.value = targetId;
    return;
  }

  selectedId.value = filteredRows.value[0]?.id ?? null;
}

onMounted(() => {
  loadSilhouettes();
});

watch(
    () => props.activeType,
    () => {
      selectedId.value = filteredRows.value[0]?.id ?? null;
    }
);

function handleSelect(row: AdminSilhouetteRow) {
  selectedId.value = row.id;
}

function handleCreate() {
  selectedId.value = null;
}

async function handleSaved(payload: { id: string; type: ScrubType }) {
  const nextId = payload.type === props.activeType ? payload.id : null;
  await loadSilhouettes(nextId);
  emit('updated');
}

async function handleDeleted() {
  selectedId.value = null;
  await loadSilhouettes(null);
  emit('updated');
}
</script>

<template>
  <div class="space-y-4">
    <p
        v-if="errorMessage"
        class="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
    >
      {{ errorMessage }}
    </p>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div class="lg:col-span-4">
        <AdminScrubsSilhouetteRoster
            :active-type="activeType"
            :rows="filteredRows"
            :selected-id="selectedId"
            :loading="loading"
            @select="handleSelect"
            @create="handleCreate"
        />
      </div>

      <div class="lg:col-span-8">
        <AdminScrubsSilhouetteEditor
            :active-type="activeType"
            :selected-row="selectedRow"
            :next-sort-order="nextSortOrder"
            @saved="handleSaved"
            @deleted="handleDeleted"
            @reset="handleCreate"
        />
      </div>
    </div>
  </div>
</template>