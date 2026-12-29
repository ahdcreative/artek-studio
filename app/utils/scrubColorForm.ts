import {
    SCRUB_TYPE_MAP,
    type ScrubEdition,
    type ScrubRow,
    type ScrubSilhouette,
    type ScrubType
} from '~/composables/useScrubsData';
import { normalizeHex, slugifyColorKey } from '~/utils/scrubImageUpload';

export interface ColorFormState {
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
    fits_text: string;
    sort_order: number;
    is_published: boolean;
}

export function parseFitsText(fitsText: string): string[] {
    return fitsText
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
}

export function buildEmptyColorForm(
    type: ScrubType,
    nextSortOrder: number,
    silhouettes: ScrubSilhouette[] = []
): ColorFormState {
    const defaultFits = silhouettes
        .filter((s) => s.type === type)
        .map((s) => s.fitKey);

    return {
        type,
        color_key: '',
        color_name: '',
        color_name_it: '',
        color_hex: '#141518',
        secondary_hex: '',
        edition: 'core',
        is_new: false,
        images: [],
        curseforge_url: SCRUB_TYPE_MAP[type]?.defaultCurseforgeUrl ?? '',
        fits_text: defaultFits.join(', '),
        sort_order: nextSortOrder,
        is_published: true
    };
}

export function colorFormFromRow(row: ScrubRow): ColorFormState {
    return {
        type: row.type,
        color_key: row.color_key,
        color_name: row.color_name,
        color_name_it: row.color_name_it,
        color_hex: row.color_hex || '#141518',
        secondary_hex: row.secondary_hex || '',
        edition: row.edition || 'core',
        is_new: Boolean(row.is_new),
        images: [...row.images],
        curseforge_url: row.curseforge_url || '',
        fits_text: row.fits.join(', '),
        sort_order: row.sort_order,
        is_published: row.is_published !== false
    };
}

export function buildColorDbPayload(form: ColorFormState) {
    const cleanKey = slugifyColorKey(form.color_key || form.color_name);
    return {
        type: form.type,
        color_key: cleanKey,
        color_name: form.color_name.trim(),
        color_name_it: form.color_name_it.trim() || form.color_name.trim(),
        color_hex: normalizeHex(form.color_hex),
        secondary_hex: form.secondary_hex.trim() ? normalizeHex(form.secondary_hex) : null,
        edition: form.edition,
        is_new: form.is_new,
        images: form.images.filter((u) => typeof u === 'string' && u.trim().length > 0),
        curseforge_url: form.curseforge_url.trim() || null,
        fits: parseFitsText(form.fits_text),
        sort_order: Number(form.sort_order) || 100,
        is_published: form.is_published,
        updated_at: new Date().toISOString()
    };
}