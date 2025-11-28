# Quick Reference Card - Contract Management POC

## 🚀 Quick Start Commands

### Run Locally (Development)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
```

**Access:** http://localhost:5173

---

## 🔑 Environment Variables

### Backend (.env)
```env
PORT=3001
NODE_ENV=development
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGc...
CLAUDE_API_KEY=sk-ant-api03-...
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

---

## 📊 Database Tables

| Table | Purpose |
|-------|---------|
| `sows` | Main contract records |
| `status_history` | Track status changes |
| `signatories` | People who sign contracts |
| `comparisons` | Contract version comparisons |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/sows/upload` | Upload PDF |
| GET | `/api/sows` | List all SOWs |
| GET | `/api/sows/:id` | Get SOW details |
| PUT | `/api/sows/:id/status` | Update status |
| GET | `/api/sows/:id/signatories` | Get signatories |
| POST | `/api/sows/:id/signatories` | Add signatory |
| PUT | `/api/sows/:id/signatories/:sigId/sign` | Sign contract |

---

## 📁 Project Structure

```
Contract_Management---POC/
├── frontend/          # React application
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── pages/        # Page views
│   │   ├── lib/          # Utilities & API
│   │   └── types/        # TypeScript types
│   └── package.json
│
├── backend/           # Node.js API server
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── middleware/   # Express middleware
│   └── package.json
│
├── samples/           # Sample SOW documents
└── SETUP_GUIDE.md     # Full setup instructions
```

---

## 🔄 Contract Status Flow

```
Started → Reviewed → Approved → Sent for Signature → Signed by Client → Signed by BairesDev → Completed
```

---

## 🛠️ Common Commands

| Task | Command |
|------|---------|
| Install dependencies | `npm install` |
| Run development | `npm run dev` |
| Build for production | `npm run build` |
| Push to GitHub | `git add . && git commit -m "message" && git push` |

---

## 🔗 Important URLs

| Service | URL |
|---------|-----|
| GitHub Repo | https://github.com/Monkey-D-luffy-beep/Contract_Management---POC |
| Supabase Console | https://supabase.com/dashboard |
| Vercel Dashboard | https://vercel.com/dashboard |
| Claude Console | https://console.anthropic.com |

---

## ⚡ Vercel Deployment Settings

### Backend
- Root Directory: `backend`
- Build Command: `npm run build`
- Output Directory: `dist`

### Frontend
- Root Directory: `frontend`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

---

*Keep this card handy for quick reference!*
