# MMCG India Solution — Production Deployment & Go-Live Checklist

> **Important:** Do not deploy with dev defaults (`USE_MEMORY_DB=true` or fallback dev passwords). Always configure secrets via your hosting provider's environment variables.

---

## 1. Database Setup (MongoDB Atlas)
1. Create a production cluster in MongoDB Atlas.
2. Create a dedicated least-privilege database user and restrict network access (IP allowlist / VPC peering).
3. Copy the connection string into `MONGODB_URI` inside your backend host.

---

## 2. Backend Environment Variables (`server/.env`)

Copy [server/.env.example](./server/.env.example) and configure:

| Variable | Requirement |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `PORT` | `5000` (or host-assigned port) |
| `CLIENT_ORIGINS` | Exact comma-separated frontend origins (e.g. `https://mmcgindiasolution.com,https://www.mmcgindiasolution.com`) |
| `MONGODB_URI` | Production MongoDB Atlas SRV URI |
| `USE_MEMORY_DB` | `false` |
| `JWT_SECRET` | Cryptographically random string, **64+ characters** |
| `JWT_EXPIRES_IN` | `12h` (recommended) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Verified transactional SMTP credentials (e.g. Google Workspace, Zoho Mail, Amazon SES, Resend SMTP) |
| `FOUNDER_EMAIL_SUPER_ADMIN`, `FOUNDER_EMAIL_TRAINING`, `FOUNDER_EMAIL_PLACEMENT`, `FOUNDER_EMAIL_OPERATIONS` | All 4 founder notification recipient email addresses |
| `SEED_*_NAME`, `SEED_*_EMAIL`, `SEED_*_PASSWORD` | Strong unique credentials used **once** when running `npm run seed` |

### Seeding the 4 Production Founder Accounts
```bash
cd server
NODE_ENV=production npm run seed
```
After confirming all 4 founders can sign in at `/admin/login`, rotate or remove the `SEED_*_PASSWORD` values from the host dashboard.

---

## 3. Hosting Options

### Option A — Split Hosting (Recommended)
- **Frontend (`client/`):** Deploy to **Vercel** (uses [client/vercel.json](./client/vercel.json) SPA rewrites & security headers) or **Netlify** (uses [client/public/_redirects](./client/public/_redirects)).
  - Root Directory: `client`
  - Build Command: `npm run build`
  - Output Directory: `dist`
  - Set `VITE_API_URL=https://api.your-domain.com/api/v1` and your official `VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_WHATSAPP_NUMBER`, `VITE_OFFICE_LOCATION`.
- **Backend (`server/`):** Deploy via Docker ([server/Dockerfile](./server/Dockerfile)) or native Node 22+ to **Render**, **Railway**, **Fly.io**, or AWS/GCP.
  - Health Check Path: `/api/v1/health`

### Option B — Single-Host Container / VPS
1. Build frontend: `cd client && npm ci && npm run build`
2. Set `SERVE_CLIENT=true` in the backend environment so `server/src/app.js` serves `../client/dist` alongside `/api/v1/*`.
3. Terminate TLS/HTTPS via Nginx, Caddy, or your cloud load balancer.

---

## 4. Pre-Launch Security & QA Checklist

- [ ] `NODE_ENV=production`, `USE_MEMORY_DB=false`, strong unique `JWT_SECRET` set
- [ ] `CLIENT_ORIGINS` locked strictly to your HTTPS domain(s)
- [ ] All 4 founder SMTP emails tested with a live Student, College, and Corporate enquiry (verify `Founders Notified` and `Confirmation Sent` badges in `/admin/enquiries`)
- [ ] Confirm `POST /api/v1/admin/auth/register` returns `404`
- [ ] Confirm `/portal/student`, `/portal/college`, `/portal/industry` deep links reload cleanly without `404`
- [ ] Confirm real contact email, phone, WhatsApp number, and registered office address are configured in `client/.env`
- [ ] Automated MongoDB Atlas backups enabled
- [ ] Official unmodified MMCG logo renders crisply over HTTPS on desktop & mobile
