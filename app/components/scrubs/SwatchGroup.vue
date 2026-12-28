<script setup lang="ts">
import { isLightHex, type ScrubRow } from '~/composables/useScrubsData';

const props = defineProps<{
  label: string;
  items: ScrubRow[];
  activeId?: string;
  gradient?: boolean;
}>();

const emit = defineEmits<{
  select: [variant: ScrubRow];
}>();

const { lang } = useLocale();

function swatchStyle(v: ScrubRow) {
  if (props.gradient && v.secondary_hex) {
    return {
      background: `linear-gradient(135deg, ${v.color_hex} 0%, ${v.secondary_hex} 100%)`
    };
  }
  return { backgroundColor: v.color_hex };
}
</script>

<template>
  <div v-if="items.length > 0" class="mt-4">
    <div class="mb-3 text-xs font-semibold text-neutral-600">
      {{ label }}
    </div>
    <div class="flex flex-wrap gap-x-2 gap-y-4">
      <button
          v-for="v in items"
          :key="v.id"
          type="button"
          :title="lang === 'it' ? v.color_name_it : v.color_name"
          class="group relative flex h-7 w-7 items-center justify-center rounded-full border transition-transform hover:scale-110"
          :class="
          activeId === v.id
            ? 'border-[#111111] ring-2 ring-[#111111] ring-offset-2'
            : 'border-black/20'
        "
          :style="swatchStyle(v)"
          @click="emit('select', v)"
      >
        <span
            v-if="v.is_new"
            class="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 text-[8.5px] font-bold tracking-tight text-[#111111]"
        >
          New
        </span>
        <svg
            v-if="activeId === v.id"
            viewBox="0 0 16 16"
            fill="none"
            class="h-3.5 w-3.5"
            :class="!gradient && isLightHex(v.color_hex) ? 'text-[#111111]' : 'text-white'"
        >
          <path
              d="M3.5 8.5L6.5 11.5L12.5 4.5"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
  </div>
</template>