import type { ScrubType } from '~/composables/useScrubsData';

export interface AdminSilhouetteRow {
    id: string;
    type: ScrubType;
    fit_key: string;
    name_en: string;
    name_it: string;
    pockets_en: string;
    pockets_it: string;
    fit_en: string;
    fit_it: string;
    shape_en: string;
    shape_it: string;
    shape_kind: 'collar' | 'leg';
    image: string;
    dot_hex: string;
    sort_order: number;
    is_published: boolean;
}

export function normalizeAdminSilhouetteRow(raw: Record<string, any>): AdminSilhouetteRow {
    return {
        id: String(raw.id),
        type: raw.type as ScrubType,
        fit_key: String(raw.fit_key || ''),
        name_en: String(raw.name_en || ''),
        name_it: String(raw.name_it || raw.name_en || ''),
        pockets_en: String(raw.pockets_en || ''),
        pockets_it: String(raw.pockets_it || raw.pockets_en || ''),
        fit_en: String(raw.fit_en || ''),
        fit_it: String(raw.fit_it || raw.fit_en || ''),
        shape_en: String(raw.shape_en || ''),
        shape_it: String(raw.shape_it || raw.shape_en || ''),
        shape_kind: raw.shape_kind === 'leg' ? 'leg' : 'collar',
        image: String(raw.image || ''),
        dot_hex: String(raw.dot_hex || '#141518'),
        sort_order: Number(raw.sort_order ?? 100),
        is_published: raw.is_published !== false
    };
}

export function buildEmptySilhouetteForm(
    type: ScrubType,
    nextSortOrder = 10
): AdminSilhouetteRow {
    return {
        id: '',
        type,
        fit_key: '',
        name_en: '',
        name_it: '',
        pockets_en: type === 'bottom' ? '6 Pockets · Dual 3D Cargo' : '1 Chest Pocket',
        pockets_it: type === 'bottom' ? '6 Tasche · Doppio Cargo 3D' : '1 Taschino',
        fit_en: '',
        fit_it: '',
        shape_en: type === 'bottom' ? 'Jogger Ankle Cuff' : 'V-Neck',
        shape_it: type === 'bottom' ? 'Polsino Caviglia Jogger' : 'Scollo a V',
        shape_kind: type === 'bottom' ? 'leg' : 'collar',
        image: '',
        dot_hex: '#141518',
        sort_order: nextSortOrder,
        is_published: true
    };
}