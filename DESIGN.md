# MMCG India Solution Private Limited — Light SaaS Design System

**Status:** Approved & Locked (Phase 3)  
**Scope:** Public Corporate Website (Phases 4–5) & Private Admin CRM Dashboard (Phases 6–8)  
**Stitch Project:** https://stitch.google.com/projects/16373803103144669850

---

## 1. Brand Identity
- **Company:** `MMCG INDIA SOLUTION PRIVATE LIMITED`
- **Tagline:** `PLACEMENT • TRAINING • INDUSTRY CONNECT`
- **Core Services (6):** Student Training, Placement Services, Internship Opportunities, College Partnerships, Corporate Partnerships, Industry Connect
- **Hero CTAs:** Primary `Explore Our Services` · Secondary `Connect With Us`
- **Official Logo Assets (Unmodified Lossless Cutouts):**
  - Horizontal lockup (Navbar / Footer): `assets/brand/mmcg-logo-horizontal.png` → `client/public/brand/mmcg-logo-horizontal.png` (`1497×331`, aspect `1497/331`)
  - Standalone monogram (Favicon / Compact Sidebar): `assets/brand/mmcg-monogram.png` → `client/public/brand/mmcg-monogram.png` (`1103×503`)
  - Original untouched master sheet: `Gemini_Generated_Image_399305e26ddaa099.png`

---

## 2. Approved Hybrid Architecture
- **Public Corporate Website:** Best-of-breed hybrid of **Stitch Concept 1 (Architectural Editorial SaaS)** + **Concept 2's Three-Audience Ecosystem Gateway & 4-Stage Industry Connect Workflow Bridge**.
- **Private Admin CRM Dashboard (Planned Phases 6–8):** **Concept 1 (Executive Bento Command)** overview + **Concept 2** filterable Enquiry table with inline Founder assignee dropdowns + **Concept 3** slide-over Enquiry Detail & Notes drawer displaying SMTP delivery status badges (`Founders Notified ✓` / `Confirmation Sent ✓`).

---

## 3. Strict 100% Light-Theme Palette
| Token | Hex | Role |
| :--- | :--- | :--- |
| Primary Background | `#FFFFFF` | Dominant canvas, cards, sticky navbar, sidebar, tables, modals, footer |
| Secondary Background | `#F7FAFC` | Alternating page bands, Admin workspace canvas, subtle surface frames |
| Border / Divider | `#E8EDF2` | Crisp `1px` structural hairlines, grid dividers, table rows |
| Primary Text | `#293638` | High-contrast body copy and UI labels |
| Muted Text | `#718096` | Secondary copy, metadata, timestamps, axis labels |
| Deep Teal | `#123B45` | Display headings, primary solid buttons, brand ink (never dark full-bleed sections) |
| Primary Emerald | `#19A987` | Primary brand accent, College accent, active/success indicators |
| Soft Baby Blue | `#EAF3FF` | Student accent, hero highlight tint, conversion CTA surface |
| Soft Baby Pink | `#FCE7F3` | Corporate accent, follow-up attention highlights |

---

## 4. Typography & Motion
- **Display / Headings:** `Plus Jakarta Sans` (`600`, `700`), tight tracking (`-0.025em`), `text-wrap: balance`, fluid `clamp()` sizing (max `<= 2.5×` min).
- **Body / UI / Data:** `Inter` (`400`, `500`, `600`, `700`), unitless `line-height: 1.55`, `text-wrap: pretty`, `tabular-nums` for metrics and reference IDs.
- **Motion:** `motion/react` wrapped in `<MotionConfig reducedMotion="user">`, compositor-only properties (`opacity`, `transform`), easing `[0.22, 1, 0.36, 1]`, no excessive bouncing or parallax.

---

## 5. Honest Content Policy
Zero fabricated metrics, fake client/partner logos, invented street addresses, fake phone numbers, synthetic testimonials, or invented founder biographies. Contact info is strictly environment-configured (`VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_WHATSAPP_NUMBER`).
