# MMCG India Solution Private Limited — Digital Business Platform

**PLACEMENT • TRAINING • INDUSTRY CONNECT**

A 100% **Light-Theme**, international SaaS-inspired MERN platform comprising:

1. **Public Corporate Website** (`/`, `/about`, `/training`, `/placement`, `/industry-connect`, `/team`, `/careers`, `/contact`, `/enquire/{student|college|corporate}`)
2. **Stakeholder Operational Portals** (`/portal/login`, `/portal/register`, `/portal/student`, `/portal/college`, `/portal/industry`)
3. **Private 4-Founder Admin CRM Dashboard** (`/admin/login`, `/admin/dashboard`, `/admin/enquiries`, `/admin/training`, `/admin/placements`, `/admin/partnerships`, `/admin/users`, `/admin/activity`, `/admin/settings`)

---

## Repository Structure

```text
MMCG comany/
├── assets/brand/                  # Lossless unmodified logo cutouts (source sheet untouched)
├── client/                        # React 19 + Vite + Tailwind CSS v4 + Motion + Recharts
├── server/                        # Node.js + Express + Mongoose + JWT + bcrypt + Nodemailer
├── DESIGN.md                      # Locked Light-Theme SaaS design system tokens
└── DEPLOYMENT.md                  # Production environment, hosting & security checklist
```

---

## Quick Start (Local Development — Windows PowerShell)

```powershell
# Terminal 1 — Backend API (auto-seeds 4 founder accounts in dev memory DB)
cd "server"
$env:USE_MEMORY_DB='true'
node src/server.js

# Terminal 2 — Frontend (http://localhost:5173)
cd "client"
npm.cmd run dev
```

**Dev-only local Admin CRM login:** `founder@mmcg.local` / `FounderPass@123`  
*(Other seeded roles: `training@mmcg.local`, `placement@mmcg.local`, `operations@mmcg.local`. Strictly rotate and set via environment variables before any production deployment.)*

---

## Automated Tests & Production Build

```powershell
# Backend integration tests (Vitest + Supertest + real MongoDB 7.0 in-memory)
cd "server"; npm.cmd run test

# Frontend unit & component tests + production build
cd "client"; npm.cmd run test; npm.cmd run build
```

---

## Role-Based Security Model

- **Admin CRM (`scope: 'ADMIN'`):** 4 roles — `SUPER_ADMIN`, `TRAINING_MANAGER`, `PLACEMENT_MANAGER`, `OPERATIONS_MANAGER`. **No public admin registration.**
- **Stakeholder Portals (`scope: 'PORTAL'`):** `STUDENT`, `COLLEGE`, `INDUSTRY` — strictly isolated from `/api/v1/admin/*` (`403 Forbidden`) and from each other's routes and private company records.
- **Resilient Enquiry Alerts:** Every enquiry saves to MongoDB first with a unique `MMCG-ENQ-YYYYMMDD-XXXX` ID and 15-minute duplicate detection. SMTP alert failures (to all 4 founder addresses from `.env`) and confirmation failures are logged on the record without losing the enquiry.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment and go-live checklists.
