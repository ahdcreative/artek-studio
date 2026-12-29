<script setup lang="ts">
defineProps<{
  editing: boolean;
  title: string;
  subtitle: string;
  deleting: boolean;
  errorMessage: string;
  statusMessage: string;
}>();

const confirmDelete = defineModel<boolean>('confirmDelete', { required: true });

const emit = defineEmits<{
  delete: [];
}>();

const { t } = useLocale();
</script>

<template>
  <div>
    <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-clinical-border/80 pb-4"
    >
      <div>
        <h3 class="text-base font-extrabold text-white">
          {{ title }}
        </h3>
        <p class="font-mono text-[11px] text-slate-400">
          {{ subtitle }}
        </p>
      </div>

      <div v-if="editing" class="flex items-center gap-2">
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
              @click="emit('delete')"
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
  </div>
</template>