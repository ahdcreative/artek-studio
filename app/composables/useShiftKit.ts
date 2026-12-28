import type { ScrubType } from '~/composables/useScrubsData';

export interface ShiftKitItem {
    type: ScrubType;
    titleEn: string;
    titleIt: string;
    colorKey: string;
    colorName: string;
    colorHex: string;
    secondaryHex?: string | null;
    image: string;
    curseforgeUrl: string;
}

const STORAGE_KEY = 'artek-shift-kit-v1';

export function useShiftKit() {
    const items = useState<ShiftKitItem[]>('artek-shift-kit-items', () => []);
    const drawerOpen = useState<boolean>('artek-shift-kit-open', () => false);
    const hydrated = useState<boolean>('artek-shift-kit-hydrated', () => false);

    function hydrate() {
        if (!import.meta.client || hydrated.value) return;
        hydrated.value = true;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    items.value = parsed;
                }
            }
        } catch {
            // Ignore malformed storage
        }
    }

    function persist() {
        if (!import.meta.client) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
        } catch {
            // Ignore quota errors
        }
    }

    function hasItem(type: ScrubType, colorKey: string): boolean {
        return items.value.some(
            (i) => i.type === type && i.colorKey.toLowerCase() === colorKey.toLowerCase()
        );
    }

    function addItem(item: ShiftKitItem, openAfterAdd = true) {
        if (!hasItem(item.type, item.colorKey)) {
            items.value = [...items.value, item];
            persist();
        }
        if (openAfterAdd) {
            drawerOpen.value = true;
        }
    }

    function removeItem(idx: number) {
        items.value = items.value.filter((_, i) => i !== idx);
        persist();
    }

    function clearKit() {
        items.value = [];
        persist();
    }

    return {
        items,
        drawerOpen,
        hydrate,
        hasItem,
        addItem,
        removeItem,
        clearKit
    };
}