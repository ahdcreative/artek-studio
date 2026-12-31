export type ScrubType =
    | 'top'
    | 'bottom'
    | 'underscrub'
    | 'lab-coat'
    | 'outerwear'
    | 'footwear';

export type ScrubEdition = 'core' | 'limited' | 'gradient';

export interface ScrubRow {
  id: string;
  type: ScrubType;
  color_key: string;
  color_name: string;
  color_name_it: string;
  color_hex: string;
  secondary_hex: string | null;
  edition: ScrubEdition;
  is_new: boolean;
  images: string[];
  curseforge_url: string | null;
  fits: string[];
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ScrubSilhouette {
  id: string;
  type: ScrubType;
  nameEn: string;
  nameIt: string;
  fitKey: string;
  pocketsEn: string;
  pocketsIt: string;
  fitEn: string;
  fitIt: string;
  shapeEn: string;
  shapeIt: string;
  shapeKind: 'collar' | 'leg';
  image: string;
  dotHex: string;
  sortOrder: number;
}

export interface ScrubTypeMeta {
  type: ScrubType;
  navLabelEn: string;
  navLabelIt: string;
  titleEn: string;
  titleIt: string;
  subtitleEn: string;
  subtitleIt: string;
  descriptionEn: string;
  descriptionIt: string;
  defaultCurseforgeUrl: string;
  specs: string[];
  badgeEn?: string;
  badgeIt?: string;
}

const STUDIO_CF = 'https://www.curseforge.com/members/darkartek/projects';

export const SCRUB_TYPE_LIST: ScrubTypeMeta[] = [
  {
    type: 'top',
    navLabelEn: 'Scrub Tops',
    navLabelIt: 'Casacche',
    titleEn: 'Artek Clinical Scrub Top',
    titleIt: 'Casacca Sanitaria Artek',
    subtitleEn: 'Classic Untucked · Summer Tucked · Winter Tucked',
    subtitleIt: 'Classica · Estiva Infilata · Invernale Infilata',
    descriptionEn:
        'Hospital-grade V-neck scrub tops calibrated across our core and limited-edition clinical palette, with laser-aligned sleeve badge, crisp pocket stitching, and 3 tailored silhouettes for every season in inZOI.',
    descriptionIt:
        'Casacche mediche con scollo a V calibrate in tutta la nostra palette core ed edizioni limitate, etichetta sulla manica allineata al laser e 3 silhouette sartoriali per ogni stagione in inZOI.',
    defaultCurseforgeUrl: 'https://www.curseforge.com/inzoi/createzoi/medical-scrub-top',
    specs: ['Core & Limited Shades', '3 Fits Included', '5 LODs', 'Zero Clipping'],
    badgeEn: 'CORE + LIMITED',
    badgeIt: 'CORE + LIMITED'
  },
  {
    type: 'bottom',
    navLabelEn: 'Scrub Pants',
    navLabelIt: 'Pantaloni',
    titleEn: 'Artek Clinical Scrub Trousers',
    titleIt: 'Pantaloni Sanitari Artek',
    subtitleEn: 'Cargo Jogger · Classic Straight · High-Waist Wide-Leg',
    subtitleIt: 'Jogger Cargo · Classic Straight · Vita Alta Wide-Leg',
    descriptionEn:
        'Three distinct medical trouser silhouettes featuring 3D dual cargo pockets, color-matched drawstrings, clean ankle cuff clearance for thick socks and clogs, and every matching clinical shade.',
    descriptionIt:
        'Tre silhouette distinte di pantaloni sanitari con doppie tasche cargo 3D, laccetti in tinta, polsino caviglia calibrato anti-calzino e tutte le tonalità cliniche coordinate.',
    defaultCurseforgeUrl: 'https://www.curseforge.com/inzoi/createzoi/medical-scrub-trousers',
    specs: ['Full Matching Palette', '3 Silhouettes', '3D Cargo Pockets', 'Zero Sock Poke'],
    badgeEn: 'CORE + LIMITED',
    badgeIt: 'CORE + LIMITED'
  },
  {
    type: 'underscrub',
    navLabelEn: 'Underscrubs',
    navLabelIt: 'Sottocasacche',
    titleEn: 'Artek Seamless Long-Sleeve Underscrub',
    titleIt: 'Sottocasacca Seamless Manica Lunga Artek',
    subtitleEn: '11 Solid Clinical Shades + 3 Seamless 3D Ombré Editions',
    subtitleIt: '11 Colori Solidi + 3 Edizioni Sfumate Ombré 3D',
    descriptionEn:
        'Second-skin seamless base layer engineered specifically to layer cleanly under Artek V-neck scrub tops. Welded zero-gap seams, everyday/winter comfort, and 3 bespoke 3D gradient ombré shades.',
    descriptionIt:
        'Strato base seamless effetto seconda pelle progettato per stare perfetto sotto le casacche a V Artek. Cuciture saldate a zero fessure e 3 esclusive varianti sfumate Ombré 3D.',
    defaultCurseforgeUrl: STUDIO_CF,
    specs: ['14 Variants', '3D Ombré Gradients', 'Zero-Gap Seams', '5 LODs'],
    badgeEn: 'JUST APPROVED',
    badgeIt: 'APPENA APPROVATA'
  },
  {
    type: 'lab-coat',
    navLabelEn: 'Lab Coats',
    navLabelIt: 'Camici Medici',
    titleEn: 'Artek Clinical Lab Coat Collection',
    titleIt: 'Collezione Camici Medici Artek',
    subtitleEn: 'Short Slim Open Blazer Cut (v1.3) · Full-Length Open · Classic Buttoned',
    subtitleIt: 'Corto Slim Aperto (v1.3) · Lungo Aperto · Classico Abbottonato',
    descriptionEn:
        'Tailored clinical white coats modeled 1:1 with realistic cotton-twill shading, clean sartorial back vent, sculpted chest pocket, and woven medical pocket emblem.',
    descriptionIt:
        'Camici medici sartoriali in bianco clinico ottico con trama realistica in cotone ospedaliero, spacco posteriore pulito, taschino sagomato ed etichetta tessuta.',
    defaultCurseforgeUrl: STUDIO_CF,
    specs: ['Optic White PBR', 'Sartorial Back Vent', '5 LODs', 'Free on CurseForge'],
    badgeEn: 'NEW SHORT COAT',
    badgeIt: 'NUOVO CAMICE CORTO'
  },
  {
    type: 'outerwear',
    navLabelEn: 'Fleece & Jackets',
    navLabelIt: 'Felpe & Giacche',
    titleEn: 'Artek Ward Micro-Fleece Jacket',
    titleIt: 'Giacca Micro-Pile da Reparto Artek',
    subtitleEn: 'Closed & Open Collarless Micro-Fleece · Obsidian Black & Midnight Navy',
    subtitleIt: 'Chiusa & Aperta senza Cappuccio · Nero Ossidiana & Blu Navy',
    descriptionEn:
        'Brushed matte hospital micro-fleece jacket available in both zipped-up and open silhouettes. Includes 3D chest zip pocket, lower pockets, and clean clinical cross emblem on the back shoulder.',
    descriptionIt:
        'Giacca in micro-pile ospedaliero opaco spazzolato disponibile sia chiusa sia aperta. Taschino 3D sul petto, tasche basse ed emblema clinico sulla scapola sinistra.',
    defaultCurseforgeUrl: STUDIO_CF,
    specs: ['Closed & Open Cuts', 'Matte Micro-Fleece', 'Everyday & Winter', 'Free'],
    badgeEn: 'JUST APPROVED',
    badgeIt: 'APPENA APPROVATA'
  },
  {
    type: 'footwear',
    navLabelEn: 'Footwear',
    navLabelIt: 'Calzature',
    titleEn: 'Artek Medical Clogs & Footwear',
    titleIt: 'Zoccoli & Calzature Sanitarie Artek',
    subtitleEn: 'Comfort Heel-Strap · Classic Perforated (29 Colors) · Ultralight & Leather Sets',
    subtitleIt: 'Zoccoli Comfort · Classici Traforati (29 Colori) · Ultraleggeri & Pelle',
    descriptionEn:
        'Anatomical hospital clogs calibrated 1:1 with flush footbeds, realistic PU sole treads, and anti-poke heel walls designed specifically to pair cleanly with thick clinical socks.',
    descriptionIt:
        'Zoccoli ospedalieri anatomici calibrati 1:1 con plantari a filo, suole PU scolpite e pareti tallone anti-calzino per una calzata impeccabile in inZOI.',
    defaultCurseforgeUrl: 'https://www.curseforge.com/inzoi/createzoi/medical-clogs-calzuro-classic',
    specs: ['5.0K+ Downloads', 'Sock-Safe Fit', '5 LODs', 'Free on CurseForge'],
    badgeEn: 'BESTSELLER',
    badgeIt: 'PIÙ SCARICATE'
  }
];

export const SCRUB_TYPE_MAP: Record<ScrubType, ScrubTypeMeta> = Object.fromEntries(
    SCRUB_TYPE_LIST.map((m) => [m.type, m])
) as Record<ScrubType, ScrubTypeMeta>;

function normalizeRow(raw: any): ScrubRow {
  return {
    id: String(raw.id),
    type: raw.type as ScrubType,
    color_key: String(raw.color_key),
    color_name: String(raw.color_name),
    color_name_it: String(raw.color_name_it || raw.color_name),
    color_hex: String(raw.color_hex || '#141518'),
    secondary_hex: raw.secondary_hex ? String(raw.secondary_hex) : null,
    edition: (raw.edition || 'core') as ScrubEdition,
    is_new: Boolean(raw.is_new),
    images: Array.isArray(raw.images)
        ? raw.images.filter((u: unknown) => typeof u === 'string' && u.length > 0)
        : [],
    curseforge_url: raw.curseforge_url ? String(raw.curseforge_url) : null,
    fits: Array.isArray(raw.fits) ? raw.fits.filter((f: unknown) => typeof f === 'string') : [],
    sort_order: Number(raw.sort_order ?? 100),
    is_published: raw.is_published !== false,
    created_at: raw.created_at,
    updated_at: raw.updated_at
  };
}

function normalizeSilhouetteRow(raw: any): ScrubSilhouette {
  return {
    id: String(raw.id),
    type: raw.type as ScrubType,
    fitKey: String(raw.fit_key),
    nameEn: String(raw.name_en),
    nameIt: String(raw.name_it || raw.name_en),
    pocketsEn: String(raw.pockets_en || ''),
    pocketsIt: String(raw.pockets_it || raw.pockets_en || ''),
    fitEn: String(raw.fit_en || ''),
    fitIt: String(raw.fit_it || raw.fit_en || ''),
    shapeEn: String(raw.shape_en || ''),
    shapeIt: String(raw.shape_it || raw.shape_en || ''),
    shapeKind: raw.shape_kind === 'leg' ? 'leg' : 'collar',
    image: String(raw.image || ''),
    dotHex: String(raw.dot_hex || '#141518'),
    sortOrder: Number(raw.sort_order ?? 100)
  };
}

export function useAllScrubs() {
  const supabase = useSupabaseClient();
  return useAsyncData<ScrubRow[]>('artek-scrubs-all', async () => {
    const { data, error } = await (supabase as any)
        .from('scrubs')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true });

    if (error) {
      console.error('Failed to load public.scrubs:', error.message);
      return [];
    }
    return (data ?? []).map(normalizeRow);
  });
}

export function useScrubsByType(typeRef: MaybeRef<ScrubType>) {
  const supabase = useSupabaseClient();
  return useAsyncData<ScrubRow[]>(
      () => `artek-scrubs-type-${unref(typeRef)}`,
      async () => {
        const currentType = unref(typeRef);
        const { data, error } = await (supabase as any)
            .from('scrubs')
            .select('*')
            .eq('type', currentType)
            .eq('is_published', true)
            .order('sort_order', { ascending: true });

        if (error) {
          console.error(`Failed to load scrubs (${currentType}):`, error.message);
          return [];
        }
        return (data ?? []).map(normalizeRow);
      },
      { watch: [() => unref(typeRef)] }
  );
}

export function useAllScrubSilhouettes() {
  const supabase = useSupabaseClient();
  return useAsyncData<ScrubSilhouette[]>('artek-scrub-silhouettes-all', async () => {
    const { data, error } = await (supabase as any)
        .from('scrub_silhouettes')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true });

    if (error) {
      console.error('Failed to load scrub_silhouettes:', error.message);
      return [];
    }
    return (data ?? []).map(normalizeSilhouetteRow);
  });
}

export function useScrubSilhouettesByType(typeRef: MaybeRef<ScrubType>) {
  const supabase = useSupabaseClient();
  return useAsyncData<ScrubSilhouette[]>(
      () => `artek-scrub-silhouettes-${unref(typeRef)}`,
      async () => {
        const currentType = unref(typeRef);
        const { data, error } = await (supabase as any)
            .from('scrub_silhouettes')
            .select('*')
            .eq('type', currentType)
            .eq('is_published', true)
            .order('sort_order', { ascending: true });

        if (error) {
          console.error(`Failed to load scrub_silhouettes (${currentType}):`, error.message);
          return [];
        }
        return (data ?? []).map(normalizeSilhouetteRow);
      },
      { watch: [() => unref(typeRef)] }
  );
}

/** Lightness helper to decide white vs black checkmark inside a circular swatch */
export function isLightHex(hex: string): boolean {
  const h = hex.replace('#', '');
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return luma > 185;
}

/** True when the asset is a transparent CAZ icon rather than a full lookbook photo */
export function isIconAsset(url?: string | null): boolean {
  if (!url) return false;
  return url.includes('/scrubs/tops/') || url.includes('/scrubs/pants/');
}