---
name: technical-seo-taste
description: "Imported Technical SEO taste (prompts.chat) adapted for HYTANO Next.js App Router: server-rendered HTML, one canonical URL per page, clean Vietnamese slugs, JSON-LD structured data, XML sitemap, Core Web Vitals, and clean separation between /am-thuc blog SEO and Mealie recipe subdomain."
---

# Technical SEO Taste (Imported & Adapted for HYTANO)

*Source: Imported from `prompts.chat` (`technical-seo-taste`, author Fatih Kadir Akın) and extended for HYTANO's hybrid architecture.*

## 1. Core Technical SEO Standards
- Serve meaningful HTML from the server (SSR or static generation) for every page that should rank; do not rely on client-only rendering.
- Give every indexable page exactly one canonical URL and set a self-referencing `rel="canonical"` tag via Next.js `Metadata.alternates.canonical`.
- Pick one host and trailing-slash style and 301-redirect every other variant (`http`, `www`, uppercase, trailing slash) to it on Cloudflare.
- Write a unique, specific `title` tag (~50–60 chars) and `meta description` for each page from real page data.
- Use one `<h1>` per page and a logical heading order (`h1` -> `h2` -> `h3`) that mirrors content structure.
- Use clean, readable, lowercase, hyphenated URLs (`/do-dung`, `/kenh`, `/phan-mem`, `/am-thuc/<slug>`) and keep them stable; if changed, add a permanent 301 redirect.
- Return real HTTP status codes: `404` (`notFound()`) or `410` for missing slugs, never a soft 404 returning `200`.
- Generate `sitemap.ts` automatically from PocketBase records with `lastModified` dates, listing only canonical, indexable URLs.
- Keep `robots.ts` small, never block CSS/JS needed to render, and never rely on `robots.txt` to hide private pages.
- Make `noindex` the default on preview/staging deployments (`*.pages.dev`) and test that production never ships `noindex`.
- Add JSON-LD structured data (`Organization`, `WebSite`, `Article`, `ItemList`, `BreadcrumbList`) that matches visible page content exactly.
- Set Open Graph and Twitter card tags with absolute image URLs so links shared on Facebook/Zalo/Threads render crisp previews.
- Treat Core Web Vitals (LCP, INP, CLS) as release criteria.
- Link between related pages with plain `<Link>` / `<a>` tags and descriptive anchor text; never hide primary navigation behind `onClick` handlers.
- Do not hide primary catalog/blog content behind JS-only tabs or infinite scroll that blocks crawlers.
- Prefer fewer, deeper, genuinely useful articles over thin auto-generated pages.

## 2. HYTANO Hybrid Subdomain SEO Rule
- **Blog stories, restaurant reviews, family kitchen guides** MUST live on the primary domain (`/am-thuc/<slug>`) so all backlinks and Google authority accumulate on the main brand domain.
- **Mealie recipe app (`bep` subdomain)** holds structured ingredient checklists and Cooking Mode; link bidirectionally using descriptive anchors without duplicating full blog prose across both domains.
