import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/types/database.types';

interface SitemapImage {
    loc: string;
    title?: string;
}

interface SitemapUrlEntry {
    loc: string;
    lastmod?: string;
    changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority?: number;
    images?: SitemapImage[];
}

function slugifySegment(raw: string): string {
    return raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export default defineEventHandler(async (event): Promise<SitemapUrlEntry[]> => {
    const supabase = await serverSupabaseClient<Database>(event);

    const [{ data: projects }, { data: scrubs }, { data: silhouettes }] = await Promise.all([
        supabase
            .from('projects')
            .select('slug, title, updated_at, preview_url, status')
            .eq('is_published', true)
            .order('updated_at', { ascending: false }),
        (supabase as any)
            .from('scrubs')
            .select('type, images, updated_at')
            .eq('is_published', true)
            .order('sort_order', { ascending: true }),
        (supabase as any)
            .from('scrub_silhouettes')
            .select('id, type, fit_key, name_en, image, updated_at')
            .eq('is_published', true)
            .order('sort_order', { ascending: true })
    ]);

    const urls: SitemapUrlEntry[] = [
        {
            loc: '/scrubs',
            changefreq: 'weekly',
            priority: 1.0
        }
    ];

    // Categorie scrub canoniche (/scrubs/top, /scrubs/bottom, ...)
    const typeMeta = new Map<string, { lastmod?: string; image?: string }>();
    for (const row of (scrubs ?? []) as Array<{
        type: string;
        images?: string[];
        updated_at?: string;
    }>) {
        const existing = typeMeta.get(row.type) ?? {};
        if (!existing.image && Array.isArray(row.images) && row.images[0]) {
            existing.image = row.images[0];
        }
        if (row.updated_at && (!existing.lastmod || row.updated_at > existing.lastmod)) {
            existing.lastmod = row.updated_at;
        }
        typeMeta.set(row.type, existing);
    }

    for (const [type, info] of typeMeta.entries()) {
        const entry: SitemapUrlEntry = {
            loc: `/scrubs/${type}`,
            lastmod: info.lastmod,
            changefreq: 'weekly',
            priority: 0.9
        };
        if (info.image) {
            entry.images = [{ loc: info.image, title: `Artek Medical ${type}` }];
        }
        urls.push(entry);
    }

    // Modelli / Silhouette canonici (/scrubs/bottom/classic-straight, ...)
    for (const sil of (silhouettes ?? []) as Array<{
        id: string;
        type: string;
        fit_key?: string;
        name_en?: string;
        image?: string;
        updated_at?: string;
    }>) {
        const slug = slugifySegment(sil.fit_key || sil.id);
        if (!slug) continue;

        const entry: SitemapUrlEntry = {
            loc: `/scrubs/${sil.type}/${slug}`,
            lastmod: sil.updated_at,
            changefreq: 'weekly',
            priority: 0.85
        };
        if (sil.image) {
            entry.images = [{ loc: sil.image, title: sil.name_en || sil.fit_key || sil.id }];
        }
        urls.push(entry);
    }

    // Progetti / Mods esistenti
    for (const project of projects ?? []) {
        const entry: SitemapUrlEntry = {
            loc: `/mods/${project.slug}`,
            lastmod: project.updated_at,
            changefreq: project.status === 3 ? 'monthly' : 'weekly',
            priority: project.status === 3 ? 0.9 : 0.7
        };

        if (project.preview_url) {
            entry.images = [{ loc: project.preview_url, title: project.title }];
        }

        urls.push(entry);
    }

    setResponseHeader(event, 'Cache-Control', 'public, max-age=3600, s-maxage=3600');

    return urls;
});