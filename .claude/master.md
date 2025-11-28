# SOW Contract Management POC - MASTER PROMPT

**Use this prompt in Claude in VS Code. Copy-paste into Claude to continue conversation.**

---

## CONTEXT: You are an Expert Full-Stack Developer

You are helping me build a **Statement of Work (SOW) Contract Management Proof of Concept** for a hackathon.

### The Problem We're Solving
BairesDev renews SOWs with clients every 3-6 months. Currently:
- Status tracking happens via email + Slack + DocuSign (invisible to teams)
- Legal/Admin teams manually hunt for document updates
- Changes to agreements are hard to spot (dates, rates, scope)
- Renewal reminders get missed
- No centralized visibility

### The Solution We're Building
A web app that:
1. **Uploads SOW PDFs** → Stores them
2. **Auto-extracts key fields** (SOW#, dates, rates, client, scope) using Claude AI
3. **Tracks status** (Started → Reviewed → Approved → Sent for Signature → Signed Client → Signed BairesDev → Completed)
4. **Compares SOW versions** (old vs new) to highlight material changes
5. **Shows renewal reminders** (agreements expiring in 30 days)
6. **Mocks DocuSign flow** (simple signature status tracking)

---

## TECH STACK (Fixed)
- **Frontend**: React 18 + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Node.js + Express + TypeScript
- **Database**: Supabase (PostgreSQL)
- **File Storage**: Supabase Storage (1GB free)
- **PDF Processing**: `pdfjs-dist` (browser) + `pdf-parse` (Node.js)
- **AI**: Claude API (free tier, ~100 calls/month budget)
- **Hosting**: Vercel (frontend + API routes)
- **Package Manager**: npm

---

## KEY CONSTRAINTS (Critical!)
- **Solo developer** (you) + Claude (me)
- **48-hour hackathon** (realistic timeline: 20-24 hours of actual work)
- **Free tier only** (no paid APIs, no premium services)
- **Claude API calls budget**: ~80-100 calls max (use wisely!)
- **PDFs as input** (not web links, not DocuSign integration)
- **Mock DocuSign** (UI flow only, no real API integration)

---

## WHAT WE'RE BUILDING (MVP Scope)

### TIER 1: MUST HAVE (Core POC Value)
✅ PDF upload & storage  
✅ Auto-extract SOW fields (Claude AI)  
✅ Status dashboard (list all SOWs + update status)  
✅ SOW comparison (old vs new, highlight changes)  
✅ Renewal alert (show if expiring in 30 days)  

### TIER 2: NICE-TO-HAVE (If Time Permits)
⚠️ Mock signature flow (UI to track signatory status)  
⚠️ Change history/audit log  
⚠️ Email notification mock  

### TIER 3: OUT OF SCOPE (Hackathon)
❌ Real DocuSign integration  
❌ Real email/Slack notifications  
❌ Advanced analytics  
❌ Mobile app  

---

## SAMPLE SOW (Context for AI Extraction)

You'll be processing SOWs like this:

```
STATEMENT OF WORK 003

This Statement of Work ("SOW") by and between XYZ Corp ("Client") 
and BairesDev LLC ("BairesDev") is entered into effective as of 
November 21st, 2025.

Scope of SOW:
- Development of platforms for Client
- Systems Design tasks
- Quality Control tasks

Minimum Engagement: six (6) months

Assumptions:
- BairesDev will be compensated on an hourly basis
- Client will assign tasks on full-time basis (9 working hours/day)
- Minimum billing: 9 hours per working day per Team Member

Profiles and Rates:
- UX/UI Engineer: $62/hour
- Backend Engineer: $75/hour

[SIGNATURE PAGE]
Effective Date: November 21st, 2025
Client Name: XYZ Corp
BairesDev Signatory: [To be signed]
```

**Key fields to extract**:
- `sowNumber`: "003"
- `client`: "XYZ Corp"
- `effectiveStartDate`: "2025-11-21"
- `minimumEngagementMonths`: 6
- `scope`: ["Development of platforms", "Systems Design tasks", "Quality Control tasks"]
- `rates`: { "UX/UI Engineer": 62, "Backend Engineer": 75 }
- `hourlyMinimum`: 9
- `workingDaysPerMonth`: 20

---

## DATABASE SCHEMA (Supabase PostgreSQL)

```sql
-- SOWs Table
CREATE TABLE sows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_number VARCHAR(10) UNIQUE NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  version INT DEFAULT 1,
  status VARCHAR(50) NOT NULL DEFAULT 'Started',
  effective_start_date DATE NOT NULL,
  effective_end_date DATE NOT NULL,
  minimum_engagement_months INT,
  scope TEXT,
  hourly_rates JSONB,
  pdf_url VARCHAR(500),
  extracted_data JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  expires_in_days INT GENERATED ALWAYS AS (
    EXTRACT(DAY FROM effective_end_date::timestamp - NOW())
  ) STORED
);

-- Status History (Audit Trail)
CREATE TABLE status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
  old_status VARCHAR(50),
  new_status VARCHAR(50) NOT NULL,
  changed_by VARCHAR(100),
  changed_at TIMESTAMP DEFAULT NOW()
);

-- Signatories (Mock DocuSign)
CREATE TABLE signatories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
  party VARCHAR(50) NOT NULL, -- 'Client' or 'BairesDev'
  name VARCHAR(255),
  title VARCHAR(100),
  email VARCHAR(100),
  signed_at TIMESTAMP,
  status VARCHAR(50) DEFAULT 'Pending' -- Pending, Signed, Declined
);

-- SOW Comparisons (Store diff results)
CREATE TABLE comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_1_id UUID REFERENCES sows(id),
  sow_2_id UUID REFERENCES sows(id),
  changes JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## API ENDPOINTS (Node.js + Express)

### Document Management
```
POST   /api/sows/upload           - Upload PDF, extract fields, store
GET    /api/sows                  - List all SOWs
GET    /api/sows/:id              - Get one SOW details
PUT    /api/sows/:id              - Update SOW metadata
DELETE /api/sows/:id              - Delete SOW
```

### Status Management
```
PUT    /api/sows/:id/status       - Update status (Started → Completed)
GET    /api/sows/:id/history      - Get status audit trail
```

### Signatories (Mock DocuSign)
```
PUT    /api/sows/:id/signatories  - Update signatory status
GET    /api/sows/:id/signatories  - Get all signatories for SOW
```

### Comparison
```
POST   /api/compare               - Compare two SOWs
GET    /api/compare/:comparisonId - Get comparison results
```

### Dashboard
```
GET    /api/dashboard             - Get summary (total SOWs, expiring soon, by status)
GET    /api/sows/expiring/soon    - SOWs expiring in 30 days
```

---

## CLAUDE API USAGE STRATEGY (Budget: ~100 Calls)

### When to Call Claude:
✅ **User uploads new PDF** → Extract fields (1 call per SOW)  
✅ **User compares 2 SOWs** → Identify changes (1 call per comparison)  
✅ **First-time setup** → Test extraction on sample SOW (1-2 calls)  

### When NOT to Call Claude:
❌ Don't re-extract same SOW (cache results in DB)  
❌ Don't call per page of PDF (process whole document at once)  
❌ Don't use for status updates (that's just DB updates)  

### Sample Extraction Prompt:
```
Extract the following fields from this SOW document and return ONLY valid JSON:
{
  "sowNumber": string,
  "client": string,
  "effectiveStartDate": "YYYY-MM-DD",
  "effectiveEndDate": "YYYY-MM-DD", 
  "minimumEngagementMonths": number,
  "scope": string[],
  "hourlyRates": { "profileName": number },
  "hourlyMinimum": number,
  "workingDaysPerMonth": number
}

SOW TEXT:
[INSERT PDF TEXT HERE]

If a field is not found, use null. Return ONLY JSON, no markdown.
```

### Sample Comparison Prompt:
```
Compare these two SOWs and identify MATERIAL CHANGES (ignore formatting):
- Changes to dates, rates, scope, terms count as material
- Formatting or grammar changes do NOT count
- Return JSON with: { "hasChanges": boolean, "changes": [] }

OLD SOW:
[OLD EXTRACTED JSON]

NEW SOW:
[NEW EXTRACTED JSON]

Return ONLY valid JSON.
```

---

## FOLDER STRUCTURE (What We're Building)

```
sow-poc/
├── frontend/                    # React app
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadForm.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── SOWDetail.tsx
│   │   │   ├── Comparison.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── RenewalAlert.tsx
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Compare.tsx
│   │   │   └── Detail.tsx
│   │   ├── lib/
│   │   │   ├── supabase.ts
│   │   │   ├── api.ts
│   │   │   └── utils.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                     # Node.js API
│   ├── src/
│   │   ├── routes/
│   │   │   ├── sows.ts
│   │   │   ├── signatories.ts
│   │   │   └── compare.ts
│   │   ├── services/
│   │   │   ├── pdfService.ts      # Extract text from PDF
│   │   │   ├── claudeService.ts   # Call Claude API
│   │   │   └── supabaseService.ts # DB operations
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── errorHandler.ts
│   │   ├── server.ts
│   │   └── config.ts
│   ├── api/
│   │   └── [...].ts               # Vercel serverless functions
│   ├── tsconfig.json
│   └── package.json
│
├── README.md
├── PROGRESS.md                  # Hour-by-hour checklist
└── TECH_SETUP.md                # Account setup guide
```

---

## WHAT YOU'LL SAY TO ME (Claude)

When asking me for help, use these prompts:

**For Frontend Components:**
```
"Build me a React component for [UploadForm/Dashboard/Comparison]. 
Use TypeScript, TailwindCSS, shadcn/ui. Props: [list]. 
Make it work with [specific API endpoint]."
```

**For Backend Routes:**
```
"Create Express route [POST /api/sows/upload]. 
It should: [action 1], [action 2], [action 3].
Use Supabase SDK, handle errors gracefully.
Return JSON response."
```

**For API Calls:**
```
"Build the API client function to [action].
Use fetch or axios. Endpoint: [path].
Return type: [TypeScript interface]."
```

**For Claude Integration:**
```
"Create a function that calls Claude API to extract SOW fields.
Input: PDF text.
Output: { sowNumber, client, rates, ... } as JSON.
Handle errors & timeouts."
```

---

## SUCCESS CRITERIA (Definition of Done)

By end of hackathon, you should be able to:

✅ Upload a PDF SOW  
✅ See extracted fields auto-filled  
✅ View all SOWs on a dashboard  
✅ Update status (drag or button click)  
✅ Upload 2 PDFs and see comparison of changes  
✅ See renewal alert if expiring in 30 days  
✅ Record mock signatory status  
✅ Deploy live on Vercel (shareable link)  

---

## TIME ESTIMATE PER FEATURE

| Feature | Time | Priority |
|---------|------|----------|
| Setup (GitHub, Supabase, Vercel, packages) | 1-2h | CRITICAL |
| PDF Upload UI + Storage | 2h | MUST |
| PDF Text Extraction (backend) | 1.5h | MUST |
| Claude Field Extraction | 2h | MUST |
| Status Dashboard (UI + DB) | 3h | MUST |
| Status Update Logic | 1.5h | MUST |
| SOW Comparison Engine | 3h | MUST |
| Renewal Alerts | 1h | NICE |
| Mock Signature Flow | 2h | NICE |
| Polish + Testing | 2h | MUST |
| **TOTAL** | **~18-20h** | |

---

## HOW TO USE THIS PROMPT

1. **Read this entire doc** (you're doing it now!)
2. **Copy the next section** (IMPLEMENTATION_GUIDE) into a fresh Claude conversation
3. **Follow the step-by-step tasks** (ask me for code, I'll provide)
4. **Paste my code into your files** (I'll give you exact filenames)
5. **Run locally** (`npm run dev` in frontend & backend)
6. **Deploy to Vercel** (git push, auto-deploys)
7. **Test in browser** (upload PDF, see it work!)

---

## CRITICAL REMINDERS

🚨 **Free Tier Claude API**:
- You have ~100 free calls/month
- Each PDF extraction = 1-2 calls
- Use wisely! Cache results.
- Don't waste calls on testing—test locally with mock data first

🚨 **Supabase Free Tier**:
- 500MB storage (PDF files)
- 2GB database (plenty for SOWs)
- RLS (Row Level Security) enabled by default—disable for POC or set public access
- No automatic backups (fine for hackathon)

🚨 **Vercel Deployment**:
- Free tier supports unlimited deployments
- Serverless functions: 12 seconds timeout (should be fine)
- Environment variables: set in Vercel dashboard

🚨 **PDF Processing**:
- Large PDFs (10+ MB) will slow down extraction
- Use `pdf-parse` on backend (faster than browser)
- Test with your sample SOW first

---

## NEXT STEPS (AFTER THIS PROMPT)

When you're ready to code, ask me for:

1. **"Build the initial project structure"** → I'll give you package.json, tsconfig, configs
2. **"Create Supabase schema & RLS setup"** → I'll give you SQL
3. **"Build the upload API"** → I'll give you Express route + file handling
4. **"Create the extraction function"** → I'll give you Claude API integration
5. **"Build dashboard UI"** → I'll give you React components
6. **"Build comparison engine"** → I'll give you diff logic + Claude prompt
7. **"Deploy to Vercel"** → I'll give you deployment checklist

---

## YOU'RE READY! 🚀

This prompt has everything you need to ship a working POC in 24-48 hours.

**Next message**: Ask me for **"Initial Project Setup"** and we'll start building!