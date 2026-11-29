# Responsive Asset Recipe

## Source and delivery

Create and approve a full-resolution master first, outside `public/assets`:

- Dragon and transparent character masters: `1024x1024` PNG with real alpha.
- Tall character scenes: preserve the approved aspect ratio and a master long edge of at least `1536px`.
- Planet maps and battle backgrounds: `1536x1024` PNG.
- Location art and globes: `1024x1024` transparent PNG.

The approved master is the archive/creative source. Do not place it under `public/assets`; the deployed app stores optimized derivatives only.

## Required deployed variants

| Asset family | Variants |
| --- | --- |
| Dragon artwork | `-256.webp`, `-512.webp` |
| Planet globes | `-512.webp`, `-512.avif`, `-1024.webp`, `-1024.avif` |
| Map locations and character portraits | `-512.webp`, `-512.avif`, `-1024.webp`, `-1024.avif` |
| Maps and battle backgrounds | `-1280.webp`, `-1280.avif`, `-1536.webp`, `-1536.avif` |
| Tall champion scenes | `-1280.webp`, `-1280.avif`, `-1536.webp`, `-1536.avif` |

The number in a filename is the target **long edge**, not always the width. For example, a 2:3 portrait may be `853x1280` and correctly named `-1280`.

Preserve transparency in WebP/AVIF for cutout assets. Use quality around 78–84 for WebP and 50–60 for AVIF as a starting point; increase only if important edges, lettering, or fine highlights degrade.

## Naming

Keep the logical source name and append the long edge plus format:

```text
dragon-024.png          # approved archive master
dragon-024-256.webp    # deployed
dragon-024-512.webp    # deployed
gym-luminara.png       # approved archive master
gym-luminara-1280.webp # deployed
gym-luminara-1536.avif # deployed
```

Never invent separate runtime names. `assetVariantUrl()` and `assetSrcSet()` derive the deployed filename from the logical source path.

## Integration

- Use `DragonIcon`, `MapLocationCard`, `assetVariantUrl()`, and `assetSrcSet()` instead of direct PNG references.
- Use `image-set()` for CSS background images, with AVIF first and WebP fallback.
- Keep original logical paths in code (`assets/dragons/dragon-024.png`); helpers derive the optimized variants.
- Use `loading="lazy"` and `decoding="async"` except for active battle sprites and other immediately visible assets.
- Set `sizes` to the rendered slot size, not the largest possible viewport.

## Verification

Run:

```text
npm run audit:assets
```

The audit checks:

- every expected logical asset exists;
- every required responsive variant exists;
- no unexpected optimized filename is present;
- WebP/AVIF long-edge dimensions match their filename;
- full raster masters are not committed under `public/assets`.

Run the audit whenever artwork is added or replaced, then run the production build.
