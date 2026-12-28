<script setup lang="ts">
import { isIconAsset } from '~/composables/useScrubsData';
import { DEFAULT_CURSEFORGE_URL } from '~/composables/useStudioData';
import { buildReferralUrl, EXTERNAL_LINK_REL } from '~/utils/referral';

const { lang, t } = useLocale();
const { items, drawerOpen, removeItem } = useShiftKit();

const curseforgeStudioUrl = computed(() =>
    buildReferralUrl(DEFAULT_CURSEFORGE_URL, 'scrubs_boutique', 'curseforge-all')
);
</script>

<template>
  <Teleport to="body">
    <div
        v-if="drawerOpen"
        class="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
        @click.self="drawerOpen = false"
    >
      <div class="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div class="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
          <div>
            <h3 class="text-sm font-extrabold tracking-[0.14em] text-[#111111] uppercase">
              {{ t('Your Shift Kit', 'Il Tuo Kit Turno') }} ({{ items.length }})
            </h3>
            <p class="text-[11px] text-neutral-500">
              {{ t('100% Free inZOI Mods · Direct CurseForge Links', 'Mod inZOI 100% Gratis · Link Diretti CurseForge') }}
            </p>
          </div>
          <button
              type="button"
              aria-label="Close Shift Kit"
              class="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
              @click="drawerOpen = false"
          >
            ✕
          </button>
        </div>

        <div class="border-b border-neutral-100 bg-neutral-50 px-6 py-2.5 text-[11px] leading-snug text-neutral-600">
          {{
            t(
                'Your free outfit checklist — click each item to download on CurseForge.',
                'La tua checklist gratuita — clicca su ogni capo per scaricarlo gratis su CurseForge.'
            )
          }}
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5">
          <div v-if="items.length === 0" class="py-16 text-center">
            <p class="text-sm font-semibold text-neutral-800">
              {{ t('Your Shift Kit is empty.', 'Il tuo Kit Turno è vuoto.') }}
            </p>
            <p class="mt-1 text-xs text-neutral-500">
              {{
                t(
                    'Pick a Scrub Top, Trousers, Lab Coat, and Clogs to build your hospital uniform checklist.',
                    'Scegli Casacca, Pantaloni, Camice e Zoccoli per comporre la tua divisa da reparto.'
                )
              }}
            </p>
          </div>

          <ul v-else class="space-y-4">
            <li
                v-for="(item, idx) in items"
                :key="`${item.type}-${item.colorKey}`"
                class="flex gap-3.5 rounded-xl border border-neutral-200 p-3"
            >
              <NuxtImg
                  :src="item.image"
                  :alt="item.titleEn"
                  width="128"
                  height="128"
                  quality="85"
                  format="webp"
                  class="h-16 w-16 shrink-0 rounded-lg"
                  :class="
                  isIconAsset(item.image)
                    ? 'bg-[#181a1f] object-contain p-1.5'
                    : 'bg-neutral-100 object-cover object-top'
                "
              />
              <div class="min-w-0 flex-1">
                <div class="truncate text-xs font-bold text-[#111111]">
                  {{ lang === 'it' ? item.titleIt : item.titleEn }}
                </div>
                <div class="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-600">
                  <span
                      class="inline-block h-3 w-3 rounded-full border border-black/20"
                      :style="{
                      background: item.secondaryHex
                        ? `linear-gradient(135deg, ${item.colorHex}, ${item.secondaryHex})`
                        : item.colorHex
                    }"
                  />
                  <span>{{ item.colorName }}</span>
                </div>
                <div class="mt-2 flex items-center gap-3">
                  <a
                      :href="buildReferralUrl(item.curseforgeUrl, 'shift_kit', item.type)"
                      target="_blank"
                      :rel="EXTERNAL_LINK_REL"
                      class="text-[11px] font-bold text-[#111111] underline underline-offset-2 hover:text-neutral-600"
                  >
                    {{ t('Download on CurseForge ↗', 'Scarica su CurseForge ↗') }}
                  </a>
                  <button
                      type="button"
                      class="text-[11px] text-neutral-400 hover:text-red-600"
                      @click="removeItem(idx)"
                  >
                    {{ t('Remove', 'Rimuovi') }}
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <div class="border-t border-neutral-200 bg-neutral-50 px-6 py-4">
          <div class="mb-3 flex items-center justify-between text-xs font-bold text-[#111111]">
            <span>{{ t('Total Price', 'Costo Totale') }}</span>
            <span class="font-mono text-emerald-700">100% FREE</span>
          </div>
          <a
              :href="curseforgeStudioUrl"
              target="_blank"
              :rel="EXTERNAL_LINK_REL"
              class="block w-full rounded-full bg-[#111111] py-3 text-center text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-neutral-800"
          >
            {{ t('Open Artek CurseForge Catalog ↗', 'Apri Catalogo CurseForge Artek ↗') }}
          </a>
        </div>
      </div>
    </div>
  </Teleport>
</template>