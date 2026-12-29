import type { SupabaseClient } from '@supabase/supabase-js';

export interface ImageProcessOptions {
    autoCrop45?: boolean;
    convertToWebp?: boolean;
}

export interface UploadScrubImagesResult {
    uploadedUrls: string[];
    errors: string[];
}

export function slugifyColorKey(input: string): string {
    return input
        .trim()
        .replace(/[^a-zA-Z0-9\s-]/g, '')
        .split(/[\s-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join('');
}

export function slugifySilhouetteId(input: string): string {
    return input
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]+/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

export function normalizeHex(hex: string, fallback = '#141518'): string {
    const clean = hex.trim();
    if (!clean) return fallback;
    return clean.startsWith('#') ? clean : `#${clean}`;
}

export async function processImageForUpload(
    file: File,
    options: ImageProcessOptions = {}
): Promise<{ blob: Blob; ext: string; mime: string }> {
    const autoCrop45 = options.autoCrop45 ?? true;
    const convertToWebp = options.convertToWebp ?? true;

    if (!import.meta.client || (!autoCrop45 && !convertToWebp)) {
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
        // automatically removing the top-right "Uniforms" badge and side studio margins.
        if (autoCrop45 && srcW / srcH > 1.05) {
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

        const targetMime = convertToWebp ? 'image/webp' : file.type || 'image/png';
        const targetExt = convertToWebp
            ? 'webp'
            : (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');

        const outBlob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, targetMime, convertToWebp ? 0.94 : undefined)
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

export async function uploadScrubImages(
    supabase: SupabaseClient<any>,
    folderPath: string,
    fileList: FileList | File[],
    options: ImageProcessOptions = {}
): Promise<UploadScrubImagesResult> {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    const uploadedUrls: string[] = [];
    const errors: string[] = [];

    if (files.length === 0) {
        return { uploadedUrls, errors };
    }

    const cleanFolder = folderPath.replace(/^\/+|\/+$/g, '');

    for (const file of files) {
        const processed = await processImageForUpload(file, options);
        const baseName = file.name
            .replace(/\.[^/.]+$/, '')
            .toLowerCase()
            .replace(/[^a-z0-9-_]/g, '_')
            .slice(0, 40);

        const storagePath = `scrubs/${cleanFolder}/${Date.now()}_${baseName || 'shot'}.${processed.ext}`;

        const { error } = await supabase.storage.from('previews').upload(storagePath, processed.blob, {
            upsert: true,
            contentType: processed.mime
        });

        if (error) {
            errors.push(`Upload failed (${file.name}): ${error.message}`);
            continue;
        }

        const { data: pub } = supabase.storage.from('previews').getPublicUrl(storagePath);
        if (pub?.publicUrl) {
            uploadedUrls.push(pub.publicUrl);
        }
    }

    return { uploadedUrls, errors };
}

export async function removeScrubImageIfOwned(
    supabase: SupabaseClient<any>,
    url: string | undefined,
    allowedPrefix: string
): Promise<void> {
    const marker = '/storage/v1/object/public/previews/';
    if (!url || !url.includes(marker)) return;

    const path = decodeURIComponent(url.split(marker)[1] || '').split('?')[0] || '';
    const cleanPrefix = allowedPrefix.replace(/^\/+|\/+$/g, '');
    if (path.startsWith(`scrubs/${cleanPrefix}/`)) {
        await supabase.storage.from('previews').remove([path]);
    }
}