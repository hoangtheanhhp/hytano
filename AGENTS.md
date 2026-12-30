# AGENTS.md — HYTANO Ecosystem Multi-Agent Workspace Guide

This file configures AI coding agents (**Codex**, **Antigravity**, **Claude Code**, **Cursor**, and **Local MCP subagents**) working on the **HYTANO** family brand platform (`web/` + `infra/`).

## 1. Architecture Snapshot
- **Frontend (`web/`):** Next.js 15 (App Router, TypeScript strict, Tailwind CSS) deployed on **Cloudflare Pages**.
- **Backend Self-Host (`infra/`):** Docker Compose running on Mini PC / Proxmox (**PocketBase** Admin CMS `:8090`, **Mealie** Recipes `:9925`, **Umami + Postgres** Analytics `:3001`, optional **Cloudflared** tunnel).
- **Visual Identity:** **Washi Editorial** (warm Japanese paper `#F6F2EA`, sumi ink `#1D1B18`, vermilion hanko `#B83B2A` <10%, Newsreader + Be Vietnam Pro + JetBrains Mono, 1px hairlines).

## 2. Active Skill Registry

### A. Session MCP Harness Skills (`mcp-library`)
- `smart-planner` — Intent routing & context-diff skill loading.
- `local-workspace` — Explicit `workspace: "sample"`, redactor safety, visual gate.
- `ponytail` — YAGNI, minimal-diff edits, falsifiable TDD, root-cause debugging.
- `ecosystem-toolkit` — `sg` (ast-grep), `rtk` output compression, `agent-browser`, `chrome-devtools`.

### B. Project Workspace Skills (`./skills/<name>/SKILL.md`)
| Skill Folder | When to Load / Apply |
| :--- | :--- |
| `skills/washi-editorial-ui/SKILL.md` | Every UI component, layout, CSS, or Tailwind change in `web/` |
| `skills/nextjs-cloudflare-pocketbase/SKILL.md` | App Router pages, PocketBase API integration, Cloudflare Pages build, Umami tracking |
| `skills/technical-seo-taste/SKILL.md` | Metadata, canonical URLs, JSON-LD, sitemap/robots, `/am-thuc` SEO |
| `skills/image-optimization-taste/SKILL.md` | Product thumbnails, food photos, LCP/CLS optimization, PocketBase `?thumb=` |
| `skills/docker-compose-config-auditor/SKILL.md` | Auditing & hardening `infra/docker-compose.yml` before deploying to Mini PC |
| `skills/hytano-brand-ecosystem/SKILL.md` | Brand names, channel directory, Shopee Aff copy, honest disclosure rules |

## 3. Specialist Agent Routing (`./agents/`)

| Task Domain | Specialist Agent File | Primary Skills | Default Verification |
| :--- | :--- | :--- | :--- |
| UI design, layout, Washi Editorial styling, mobile polish | `agents/ui-taste-artisan.md` | `washi-editorial-ui`, `image-optimization-taste`, `ponytail` | Contrast check, Tailwind token check, visual eval `>=92/100` |
| Next.js features, filters, PocketBase fetching, SEO | `agents/fullstack-nextjs-engineer.md` | `nextjs-cloudflare-pocketbase`, `technical-seo-taste`, `ponytail` | `tsc --noEmit`, `npm run lint`, `npm run build` |
| Docker Compose, Cloudflare Tunnel, PocketBase schema, backups | `agents/selfhost-devops-engineer.md` | `docker-compose-config-auditor`, `ponytail` | `python -P skills/docker-compose-config-auditor/scripts/compose_audit.py` |
| Product reviews, SNS directory, blog copy, Mealie cross-links | `agents/ecosystem-content-editor.md` | `hytano-brand-ecosystem`, `technical-seo-taste` | Fact/handle consistency, honest disclosure, zero clickbait |

## 4. Non-Negotiable Workspace Invariants
1. Never commit real secrets (`infra/.env`, `web/.env.local`, `infra/data/`).
2. Never ship generic AI SaaS gradients, glassmorphism, or `rounded-3xl` cards.
3. Never expose PocketBase Admin (`/_/*`) publicly without Cloudflare Zero Trust Access OTP.
4. Keep every PocketBase fetch resilient with ISR + mock fallback so `web/` stays up even during Mini PC maintenance.
