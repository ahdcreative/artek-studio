<script setup lang="ts">
import { SCRUB_TYPE_LIST } from '~/composables/useScrubsData';
import { DEFAULT_CURSEFORGE_URL, DEFAULT_PATREON_URL } from '~/composables/useStudioData';
import { buildReferralUrl, EXTERNAL_LINK_REL } from '~/utils/referral';

const route = useRoute();
const supabase = useSupabaseClient();
const { lang, toggleLang, t } = useLocale();
const { items: shiftKit, drawerOpen, hydrate } = useShiftKit();

const [{ data: settings }, { data: scrubColorCount }] = await Promise.all([
  useStudioSettings(),
  useAsyncData<number | null>('artek-scrubs-color-count', async () => {
    const { count, error } = await (supabase as any)
        .from('scrubs')
        .select('id', { count: 'exact', head: true })
        .eq('type', 'top')
        .eq('is_published', true);
    if (error || typeof count !== 'number') return null;
    return count;
  })
]);

const announcementText = computed(() => {
  const n = scrubColorCount.value;
  if (n && n > 0) {
    return t(
        `ARTEK MEDICAL APPAREL · ${n} CLINICAL SCRUB COLORS + SHORT SLIM LAB COAT · 100% FREE FOR INZOI`,
        `ARTEK MEDICAL APPAREL · ${n} COLORI CLINICI + CAMICE CORTO SLIM · 100% GRATIS PER INZOI`
    );
  }
  return t(
      'ARTEK MEDICAL APPAREL · CLINICAL SCRUB COLORS + SHORT SLIM LAB COAT · 100% FREE FOR INZOI',
      'ARTEK MEDICAL APPAREL · COLORI CLINICI + CAMICE CORTO SLIM · 100% GRATIS PER INZOI'
  );
});

const searchQuery = useState<string>('artek-scrubs-search', () => '');

onMounted(() => {
  hydrate();
});

const isBoutiqueHome = computed(() => route.path === '/scrubs' || route.path === '/scrubs/');
const activeRouteType = computed(() => String(route.params.type || '').toLowerCase());

const patreonUrl = computed(() =>
    buildReferralUrl(settings.value?.patreon_url || DEFAULT_PATREON_URL, 'scrubs_boutique', 'patreon')
);

const curseforgeStudioUrl = computed(() =>
    buildReferralUrl(DEFAULT_CURSEFORGE_URL, 'scrubs_boutique', 'curseforge-all')
);
</script>

<template>
  <div class="flex min-h-screen flex-col bg-white text-[#111111] selection:bg-[#111111] selection:text-white">
    <!-- Top Editorial Announcement Bar -->
    <div class="bg-[#111111] px-4 py-2.5 text-center text-[11px] font-semibold tracking-[0.16em] text-white uppercase">
      <div class="mx-auto flex max-w-360 flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <span>{{ announcementText }}</span>
        <NuxtLink
            to="/scrubs/lab-coat/optic-white-short"
            class="underline underline-offset-4 transition hover:text-neutral-300"
        >
          {{ t('EXPLORE LAB COAT', 'SCOPRI IL CAMICE') }}
        </NuxtLink>
      </div>
    </div>

    <!-- Sticky Minimal White Apparel Header -->
    <header class="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
      <div class="mx-auto flex h-16 max-w-360 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <!-- Brand Monogram -->
        <div class="flex shrink-0 items-center gap-3.5">
          <NuxtLink
              to="/scrubs"
              class="group flex shrink-0 items-center gap-2.5 text-left"
              @click="searchQuery = ''"
          >
            <img
                src="/favicon.svg"
                alt="Artek Medical"
                class="h-8 w-8 shrink-0 rounded-lg shadow-xs transition group-hover:scale-105"
            />
            <span class="flex flex-col leading-none whitespace-nowrap">
              <span class="text-[16px] font-extrabold tracking-[0.18em] text-[#111111] uppercase">
                ARTEK
              </span>
              <span class="mt-0.5 text-[9px] font-semibold tracking-[0.2em] text-neutral-500 uppercase">
                MEDICAL APPAREL
              </span>
            </span>
          </NuxtLink>

          <NuxtLink
              to="/"
              class="hidden shrink-0 items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-neutral-600 transition hover:border-neutral-900 hover:text-neutral-900 2xl:inline-flex"
          >
            <span>←</span>
            <span>{{ t('Studio Home', 'Studio') }}</span>
          </NuxtLink>
        </div>

        <!-- Center Category Links (strictly single-line) -->
        <nav class="hidden items-center gap-0.5 lg:flex">
          <NuxtLink
              to="/scrubs"
              class="shrink-0 px-2.5 py-2 text-[12.5px] font-medium whitespace-nowrap transition"
              :class="
              isBoutiqueHome
                ? 'border-b-2 border-[#111111] text-[#111111]'
                : 'text-neutral-600 hover:text-[#111111]'
            "
          >
            {{ t('All Apparel', 'Tutta la Linea') }}
          </NuxtLink>
          <NuxtLink
              v-for="item in SCRUB_TYPE_LIST"
              :key="item.type"
              :to="`/scrubs/${item.type}`"
              class="shrink-0 px-2.5 py-2 text-[12.5px] font-medium whitespace-nowrap transition"
              :class="
              !isBoutiqueHome && activeRouteType === item.type
                ? 'border-b-2 border-[#111111] text-[#111111]'
                : 'text-neutral-600 hover:text-[#111111]'
            "
          >
            {{ lang === 'it' ? item.navLabelIt : item.navLabelEn }}
          </NuxtLink>
        </nav>

        <!-- Right Utility Controls (Shift Kit always visible) -->
        <div class="flex shrink-0 items-center gap-2">
          <div v-if="isBoutiqueHome" class="relative hidden md:block">
            <input
                v-model="searchQuery"
                type="search"
                :placeholder="t('Search...', 'Cerca...')"
                class="w-36 rounded-full border border-neutral-300 bg-neutral-50 py-1.5 pr-3 pl-3 text-xs text-neutral-900 placeholder:text-neutral-400 transition focus:w-48 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <button
              type="button"
              class="shrink-0 rounded-full border border-neutral-200 px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900"
              @click="toggleLang"
          >
            {{ lang === 'en' ? 'EN' : 'IT' }}
          </button>

          <button
              type="button"
              class="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#111111] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition hover:bg-neutral-800"
              @click="drawerOpen = true"
          >
            <span>{{ t('Shift Kit', 'Kit Turno') }}</span>
            <span
                class="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#111111]"
            >
              {{ shiftKit.length }}
            </span>
          </button>
        </div>
      </div>

      <!-- Mobile Category Strip -->
      <div class="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-neutral-100 px-4 py-2 lg:hidden">
        <NuxtLink
            to="/"
            class="shrink-0 rounded-full border border-neutral-200 px-3 py-1 text-[11px] font-medium text-neutral-600"
        >
          ← Studio
        </NuxtLink>
        <NuxtLink
            to="/scrubs"
            class="shrink-0 rounded-full px-3 py-1 text-xs font-medium"
            :class="isBoutiqueHome ? 'bg-[#111111] text-white' : 'bg-neutral-100 text-neutral-700'"
        >
          {{ t('All Apparel', 'Boutique') }}
        </NuxtLink>
        <NuxtLink
            v-for="item in SCRUB_TYPE_LIST"
            :key="item.type"
            :to="`/scrubs/${item.type}`"
            class="shrink-0 rounded-full px-3 py-1 text-xs font-medium"
            :class="
            !isBoutiqueHome && activeRouteType === item.type
              ? 'bg-[#111111] text-white'
              : 'bg-neutral-100 text-neutral-700'
          "
        >
          {{ lang === 'it' ? item.navLabelIt : item.navLabelEn }}
        </NuxtLink>
      </div>
    </header>

    <!-- Page Body -->
    <div class="flex-1">
      <slot />
    </div>

    <!-- Unified Editorial Brand Footer -->
    <footer class="border-t border-neutral-200 bg-[#111111] text-white">
      <div class="mx-auto flex max-w-360 flex-col items-start justify-between gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-10">
        <div>
          <div class="flex items-center gap-2.5">
            <img
                src="/favicon.svg"
                alt="Artek Medical"
                class="h-8 w-8 rounded-lg border border-white/15"
            />
            <span class="text-base font-extrabold tracking-[0.2em] uppercase">ARTEK MEDICAL</span>
          </div>
          <p class="mt-2 max-w-md text-xs leading-relaxed text-neutral-400">
            {{
              t(
                  'Original healthcare apparel & clinical equipment mods for inZOI, designed 1:1 by practicing hospital doctors. 100% free on CurseForge — zero permanent paywalls.',
                  'Mod originali di abbigliamento e attrezzature sanitarie per inZOI, progettate 1:1 da medici ospedalieri. 100% gratis su CurseForge.'
              )
            }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <NuxtLink
              to="/"
              class="rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-neutral-200 transition hover:border-white hover:text-white"
          >
            ← {{ t('Back to art3k.org Studio', 'Torna a art3k.org Studio') }}
          </NuxtLink>
          <a
              :href="curseforgeStudioUrl"
              target="_blank"
              :rel="EXTERNAL_LINK_REL"
              class="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#111111] transition hover:bg-neutral-200"
          >
            CurseForge ↗
          </a>
          <a
              :href="patreonUrl"
              target="_blank"
              :rel="EXTERNAL_LINK_REL"
              class="rounded-full border border-neutral-700 px-4 py-2 text-xs font-semibold text-neutral-200 transition hover:border-white hover:text-white"
          >
            Patreon (Free) ↗
          </a>
        </div>
      </div>
    </footer>

    <!-- Global Shift Kit Drawer -->
    <ScrubsShiftKitDrawer />
  </div>
</template>

<style scoped>
.no-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>