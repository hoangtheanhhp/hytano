---
name: image-optimization-taste
description: "Imported Image Optimization taste (prompts.chat) adapted for HYTANO Cloudflare Pages + PocketBase: AVIF/WebP formats, explicit dimensions for zero CLS, lazy-loading below the fold, high-priority LCP hero, EXIF stripping, and mobile payload budgets."
---

# Image Optimization Taste (Imported & Adapted for HYTANO)

*Source: Imported from `prompts.chat` (`image-optimization-taste`, author Fatih Kadir Akın) and adapted for HYTANO product cards & food photography.*

## 1. Format, Sizing & Delivery Rules
- Serve **AVIF** first with **WebP** fallback (or WebP via PocketBase `?thumb=WxH` + Cloudflare Image Resizing), keeping JPEG/PNG only as last resort.
- Always set explicit `width` and `height` (or CSS `aspect-[4/3]` / `aspect-square`) on every image so layout shift (`CLS`) stays at `0`.
- Use `srcset` with width descriptors and honest `sizes` attributes so mobile phones never download desktop-sized assets.
- Add `loading="lazy"` and `decoding="async"` to all images below the fold (product catalog cards, blog list thumbnails); **NEVER** lazy-load the hero or LCP image.
- Give the LCP image `fetchpriority="high"` (or `priority` in Next.js).
- Cap generated widths at ~2x largest rendered CSS size; never serve raw 4000px phone photos directly to visitors.
- Pick quality per format: ~50–60 for AVIF, ~70–80 for WebP, verified visually on real food/product photography.
- Use optimized SVG (SVGO) for icons, Hanko badge, and logos; never use raster images for UI chrome CSS can draw.
- Strip EXIF and GPS metadata from home/kitchen photos before upload/serving for family privacy and smaller bytes.
- Use a calm warm paper placeholder (`bg-washi-200`) while images load — never flashy spinners.
- Prefer CSS `object-cover` / `object-position` over exporting duplicate crops.
- Always write descriptive Vietnamese `alt` text for products and dishes, and `alt=""` for purely decorative elements.
- Target `< 500 KB` total initial mobile image payload per page.

## 2. PocketBase Thumbnail Pattern for HYTANO
- When rendering product thumbnails or article covers from PocketBase, request resized thumbnails (`?thumb=640x480` for cards, `?thumb=1200x675` for article covers) instead of original multi-megabyte uploads.
