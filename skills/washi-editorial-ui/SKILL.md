---
name: washi-editorial-ui
description: "HYTANO Washi Editorial UI Taste & Anti-AI-Slop Design System for Next.js + Tailwind CSS. Enforce warm Japanese print aesthetics (#F6F2EA paper, #1D1B18 sumi ink, #B83B2A hanko vermilion <10%, Newsreader + Be Vietnam Pro + JetBrains Mono, 1px hairlines, 2-4px radii, WCAG contrast) and forbid generic SaaS gradients, glassmorphism, neon shadows, and emoji clutter."
---

# Washi Editorial UI Taste Skill (HYTANO)

Apply this skill on **every** UI component, page, layout, and stylesheet edit inside `web/`.

## 1. Aesthetic Philosophy
- **Reference Print Culture:** *Casa BRUTUS*, *Kinfolk*, *MUJI Life* — calm, warm, tactile, authoritative yet intimate for a young Vietnamese family (IT DIY husband + practical home-goods wife).
- **Ma (間 — Breathing Space):** Separate sections with generous vertical rhythm (`pt-10 pb-12`) and crisp `1px` horizontal `.editorial-rule` dividers instead of nested boxes.

## 2. Hard Anti-AI-Slop Bans (Zero Tolerance)
NEVER generate:
1. Pure `#FFFFFF` backgrounds or pitch-black `#000000` full-screen surfaces.
2. Purple/blue/cyan SaaS gradients (`from-indigo-500`, `via-purple-500`), glowing blurs, or animated mesh blobs.
3. Heavy glassmorphism (`backdrop-blur-xl bg-white/10`), neon drop shadows, or bubbly `rounded-2xl` / `rounded-3xl` cards.
4. Emoji prefixes on headings or navigation tabs.
5. Hollow AI marketing copy (*"Khám phá thế giới..."*, *"Nâng tầm trải nghiệm..."*).

## 3. Mandatory 60 / 30 / 10 Color Discipline (`web/tailwind.config.ts`)
- **60% Paper Surfaces:** `bg-washi-100` (`#F6F2EA`) base + `bg-washi-50` (`#FBF9F5`) cards + subtle `.washi-grain` texture.
- **30% Ink & Hairlines:** `text-sumi-900` (`#1D1B18`) headings, `text-sumi-700` (`#423E38`) body (`max-w-reading` = `68ch`), `text-sumi-500` (`#756F65`) metadata, `border-washi-300` (`#DFD7C8`) `1px` borders.
- **<10% Semantic Accents:**
  - `shuiro` (`#B83B2A`): Hanko seal, section index (`No. 01`), primary Shopee CTA hover/link.
  - `matcha` (`#4F644A` / `matcha-soft`): Culinary journal, home goods, Mealie bridge.
  - `ai` (`#2E435A` / `ai-soft`): DIY/Tech, Self-host, Software referrals.
- **Button Contrast Floor:** Primary dark CTA buttons use `bg-sumi-900 text-washi-50` (contrast > 15:1) or high-contrast `#ffffff`/`#000000` accessible pairs; never low-contrast muted text on muted fills.

## 4. Typography & Geometry
- **Headings (`font-serif`):** `Newsreader` (weight `400`–`500`, tight tracking `-0.015em`; avoid `font-bold` / `font-extrabold`).
- **Body (`font-sans`):** `Be Vietnam Pro` for crisp Vietnamese diacritics.
- **Metadata (`font-mono`):** `JetBrains Mono` for prices (`~2.500.000đ`), dates, `@handles`, and `No. 01` labels.
- **Corner Radius:** `0px` to `4px` (`rounded-[2px]` / `rounded-[3px]`) to preserve print-editorial discipline.
- **Mobile Ergonomics (390px):** Keep affiliate links and category filters thumb-friendly (`min-h-[40px]`), horizontal scroll-safe navbar, zero horizontal overflow.

## 5. Pre-Delivery Visual Gate
Before declaring UI work complete, verify:
1. All tokens come from `washi / sumi / shuiro / matcha / ai` (no stray Tailwind default blues/purples).
2. Vietnamese diacritics render cleanly across `h1`–`h3`, body, and mono captions.
3. Visual inspection score `>= 92/100` when rendered in headless browser.
