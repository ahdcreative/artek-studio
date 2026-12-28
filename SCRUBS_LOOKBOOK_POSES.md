# Artek Medical Apparel — Standard CAZ Lookbook Poses

Protocollo fotografico ufficiale di **Artek Medical** (`art3k.org/scrubs`) per mantenere tutte le schede colore uniformi in alta definizione (senza badge `Uniforms` in alto a destra):

## Pose Canoniche (inZOI CAZ Studio)
1. **Davanti & Dietro (Front / Back):** `In Piedi 5, Mani Unite`
   - Scatto frontale (copertina `#1`, Tucked / Classic)
   - Scatto posteriore (mostra spacco/schiena e taglio)
2. **Editoriale (Hero / Lookbook):** `Posa per le Foto`
3. **Lato & Dettaglio Manica `+` (Side Profile):** `Su una gamba sola`

## Specifiche Tecniche Export & Upload
- **Inquadratura & Luce fissa in CAZ:** stessa altezza camera e stessa luce studio su tutti i colori per mantenere lo scorrimento del carosello uniforme come un vero lookbook fotografico (CSS card quadrate impostate su `object-cover object-[50%_15%]` così fronte e volto restano sempre ben centrati nel riquadro).
- **Sorgente:** Screenshot originali HD (`1920×1080` PNG) in `C:\Users\Luca Forzutti\Pictures\Screenshots\`
- **Formato Web:** Crop verticale `4:5` (`864×1080` WebP, qualità `94`, tagliando via la pillola `Uniforms` in alto a destra) — **automatico in `/admin` → Scrubs & Colors** tramite i toggle `Auto-crop 4:5 da 16:9` e `Converti in WebP HD (q94)` + delivery `<NuxtImg>` (WebP/AVIF via Cloudflare Image Transformations)
- **Bucket Supabase:** `previews/scrubs/<type>/<color_key>/`
- **Caricamento autonomo:** `/admin` → tab **Scrubs & Colors** (drag & drop multi-file, la foto `#1` è la copertina principale della PDP)
