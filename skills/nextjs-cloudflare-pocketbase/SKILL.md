---
name: nextjs-cloudflare-pocketbase
description: "Hybrid Next.js 15 App Router (Cloudflare Pages Edge) + Self-Hosted PocketBase & Mealie architecture rules for HYTANO: RSC-first, minimal client islands, graceful offline mock fallback, zero Node-only Edge crashes, and Umami click telemetry."
---

# Next.js 15 + Cloudflare Pages + PocketBase Skill

## 1. Rendering & Runtime Invariants
- **RSC by Default:** Keep pages (`page.tsx`) and layout components as React Server Components. Add `"use client"` ONLY for interactive leaves (category filter tabs, search input, copy-code button).
- **Edge-Safe Compatibility:** Frontend deploys to **Cloudflare Pages** via `@cloudflare/next-on-pages`. NEVER import Node-only APIs (`fs`, `child_process`, `sharp`) inside runtime routes or components. Keep `images: { unoptimized: true }` in `web/next.config.mjs`.
- **Package Manager:** Standardize on `npm` (`package-lock.json`); avoid mixing `pnpm`/`yarn`.

## 2. PocketBase Integration & Resilience
- **Read-Only Public Surface:** Frontend reads exclusively via `NEXT_PUBLIC_POCKETBASE_URL` using `filter=(published=true)&sort=sort_order,-created`. Never embed admin credentials or superuser tokens in `web/`.
- **Graceful Mini PC Offline Fallback:** Because PocketBase runs on a home Mini PC via Cloudflare Tunnel, every `fetchCollection` helper in `web/src/lib/pocketbase.ts` MUST:
  1. Set ISR cache (`next: { revalidate: 300 }`) so Cloudflare Edge serves warm responses.
  2. Catch network timeouts/non-200 errors cleanly and fall back to typed seed arrays (`MOCK_*`) so the site NEVER shows a 500 error if the home server restarts.
- **Schema Alignment:** Keep TypeScript interfaces strictly synchronized with `infra/pb_schema.json` collections:
  - `affiliate_products`
  - `social_channels`
  - `software_referrals`
  - `food_articles`

## 3. Affiliate & Referral Telemetry (Umami)
- Attach semantic `data-umami-event` attributes to outbound monetization links without blocking navigation:
  - Shopee Affiliate: `data-umami-event="click-shopee-aff"` + `data-umami-event-product={item.name}`
  - Software Referral: `data-umami-event="click-software-ref"` + `data-umami-event-tool={sw.name}`
- Always pair external links with `target="_blank" rel="noopener noreferrer"`.

## 4. Verification Checklist
- Run `npm run lint` and `npx tsc --noEmit` inside `web/` after code changes.
- Verify no hardcoded `localhost` URLs leak into production defaults when `NEXT_PUBLIC_*` env vars are set.
