# SOW POC - IMPLEMENTATION QUICKSTART

**Follow this in order. Ask Claude for each step in a NEW conversation.**

---

## 🎯 WORKFLOW: How to Get Code from Claude

### For Each Step Below:
1. **Copy the request exactly** (or adapt to your needs)
2. **Paste into Claude** (create new conversation or continue)
3. **Claude gives you code**
4. **Copy code to your file** (I'll tell you which file)
5. **Run and test** (I'll tell you how)
6. **Move to next step**

---

## ✅ STEP 1: BACKEND PROJECT STRUCTURE & INIT (30 min)

### What You'll Ask Claude:
```
Build the initial Node.js + Express backend structure for SOW POC.

Requirements:
- Use TypeScript
- Create src/server.ts (main Express app)
- Create src/config.ts (environment variables)
- Create src/services/supabaseService.ts (DB client)
- Create src/middleware/errorHandler.ts
- CORS enabled for localhost:5173 (frontend)
- Health check route: GET /api/health returns { status: "ok" }

Make it production-ready but simple. All files should have proper TypeScript types.
```

### Files You'll Create:
- `backend/src/server.ts`
- `backend/src/config.ts`
- `backend/src/services/supabaseService.ts`
- `backend/src/middleware/errorHandler.ts`
- `backend/tsconfig.json`

### Test:
```bash
cd backend
npm run dev
# Visit http://localhost:3001/api/health
# Should see: { "status": "ok" }
```

### ✅ When Done:
- [ ] Backend runs without errors
- [ ] Health check endpoint works
- [ ] No console errors about missing dependencies

---

## ✅ STEP 2: PDF UPLOAD API (1 hour)

### What You'll Ask Claude:
```
Create the backend PDF upload endpoint for SOW POC.

Endpoint: POST /api/sows/upload
- Accepts multipart form data with file field "pdf"
- Validates file is PDF
- Uploads to Supabase Storage bucket "sow-pdfs"
- Creates SOW record in "sows" table with:
  - sow_number: auto-generated (format: "SOW-001", increment)
  - client_name: initially empty (will be filled by extraction)
  - status: "Started"
  - pdf_url: URL from Supabase Storage
  - extracted_data: null (will be filled later)
- Returns: { id, sow_number, pdf_url, status }

Use multer for file handling.
Error handling: reject files > 10MB, wrong format.
```

### Files You'll Create/Update:
- `backend/src/routes/sows.ts` (new)
- `backend/src/server.ts` (add route)
- `backend/src/services/storageService.ts` (new - helper)

### Test:
```bash
# Use Postman or curl:
curl -X POST http://localhost:3001/api/sows/upload \
  -F "pdf=@sample.pdf"

# Should return: { "id": "xxx", "sow_number": "SOW-001", "pdf_url": "https://..." }
```

### ✅ When Done:
- [ ] POST /api/sows/upload works
- [ ] PDF file appears in Supabase Storage
- [ ] SOW record created in database
- [ ] SOW number auto-increments

---

## ✅ STEP 3: PDF TEXT EXTRACTION SERVICE (45 min)

### What You'll Ask Claude:
```
Create the PDF text extraction service for SOW POC.

Create src/services/pdfService.ts with function:
- extractTextFromPDF(pdfPath: string): Promise<string>
- Downloads PDF from Supabase Storage OR reads from local path
- Uses pdf-parse to extract all text
- Returns full text as string
- Error handling for corrupted PDFs, timeouts

Also create a helper function:
- extractTextFromBuffer(buffer: Buffer): Promise<string>

Make it robust - PDFs can be messy.
```

### Files You'll Create:
- `backend/src/services/pdfService.ts`

### Test:
```bash
# Test with sample SOW PDF
# Create test file to verify extraction works

# You should see full text from PDF printed to console
```

### ✅ When Done:
- [ ] Can extract text from sample SOW PDF
- [ ] Text includes: SOW number, client name, rates, dates
- [ ] No errors for multi-page PDFs

---

## ✅ STEP 4: CLAUDE API EXTRACTION SERVICE (1 hour)

### What You'll Ask Claude:
```
Create the Claude API integration for extracting SOW fields.

Create src/services/claudeService.ts with function:
- extractSOWFields(pdfText: string): Promise<SOWExtraction>

Where SOWExtraction interface has:
{
  sowNumber: string;
  client: string;
  effectiveStartDate: string; // "YYYY-MM-DD"
  effectiveEndDate: string;
  minimumEngagementMonths: number;
  scope: string[];
  hourlyRates: { [profileName: string]: number };
  hourlyMinimum: number;
}

Function should:
- Call Claude API (claude-3-5-sonnet-20241022)
- Send optimized extraction prompt
- Parse response as JSON
- Handle errors (API failures, rate limits)
- Return typed response

Use this exact prompt structure:
"Extract these fields from SOW: [list]. Return ONLY valid JSON, no markdown."

Include proper error handling with timeout (10 seconds max).
```

### Files You'll Create:
- `backend/src/services/claudeService.ts`

### Test:
```bash
# Test locally with sample SOW text
# Should return JSON: { sowNumber: "003", client: "XYZ Corp", ... }
```

### ✅ When Done:
- [ ] Claude API integration working
- [ ] Extracts SOW fields with 80%+ accuracy
- [ ] Error handling for API failures
- [ ] Response time < 10 seconds

---

## ✅ STEP 5: INTEGRATION - UPLOAD + EXTRACT ENDPOINT (45 min)

### What You'll Ask Claude:
```
Update POST /api/sows/upload to automatically extract SOW fields.

Flow:
1. Upload PDF (existing code)
2. Extract text from PDF (using pdfService)
3. Call Claude to extract fields (using claudeService)
4. Update SOW record with extracted data:
   - client_name
   - effective_start_date
   - effective_end_date
   - hourly_rates
   - extracted_data (full JSON)
5. Return updated SOW record

Error handling:
- If extraction fails, still keep PDF + SOW record
- Return both: { sow: {...}, extraction: {...}, error?: "..." }
- Graceful degradation

Log Claude API calls for budget tracking.
```

### Files You'll Update:
- `backend/src/routes/sows.ts`

### Test:
```bash
curl -X POST http://localhost:3001/api/sows/upload \
  -F "pdf=@sample-sow.pdf"

# Should return SOW record with extracted fields filled in
```

### ✅ When Done:
- [ ] Upload → Extraction → Database all in one flow
- [ ] Sample SOW extracts correctly
- [ ] Can see extracted data in Supabase
- [ ] Error handling works (extraction optional)

---

## ✅ STEP 6: STATUS API ENDPOINTS (30 min)

### What You'll Ask Claude:
```
Create status management endpoints for SOW POC.

Create in src/routes/sows.ts:

GET /api/sows - List all SOWs
- Returns: array of { id, sow_number, client, status, effective_end_date, ... }
- Optional query: ?status=Approved (filter by status)

GET /api/sows/:id - Get one SOW detail
- Returns: full SOW record with extracted_data

PUT /api/sows/:id/status - Update status
- Body: { newStatus: "Reviewed" | "Approved" | ... }
- Valid statuses: Started, Reviewed, Approved, Sent for Signature, Signed by Client, Signed by BairesDev, Completed
- Updates sows.status
- Creates entry in status_history table
- Returns: { sow: updated, history: [...] }

GET /api/sows/:id/history - Get status change history
- Returns: array of { old_status, new_status, changed_at }
```

### Files You'll Update:
- `backend/src/routes/sows.ts`

### Test:
```bash
# Test each endpoint
curl http://localhost:3001/api/sows
curl http://localhost:3001/api/sows/SOW-001-ID
curl -X PUT http://localhost:3001/api/sows/SOW-001-ID/status \
  -H "Content-Type: application/json" \
  -d '{"newStatus":"Reviewed"}'
```

### ✅ When Done:
- [ ] GET /api/sows returns all SOWs
- [ ] PUT status endpoint works
- [ ] Status history tracked in DB
- [ ] No database errors

---

## ✅ STEP 7: COMPARISON ENDPOINT (1 hour)

### What You'll Ask Claude:
```
Create the SOW comparison endpoint.

Endpoint: POST /api/compare
Body: { sowId1: "uuid", sowId2: "uuid" }

Logic:
1. Fetch both SOWs from DB
2. Extract their extracted_data JSON
3. Call Claude with comparison prompt:
   - "Compare these two SOWs. Find MATERIAL CHANGES (dates, rates, scope, terms).
     Ignore: formatting, whitespace. Return JSON with:
     { hasChanges: boolean, changes: [ { field: string, old: any, new: any } ] }"
4. Store comparison in comparisons table
5. Return: { comparison_id, hasChanges, changes: [...] }

Endpoint: GET /api/compare/:comparisonId
- Returns stored comparison results

Make sure Claude prompt is optimized - we want clean, actionable diffs.
```

### Files You'll Create/Update:
- `backend/src/routes/compare.ts` (new)
- `backend/src/server.ts` (add route)

### Test:
```bash
# Upload 2 SOWs, then compare
curl -X POST http://localhost:3001/api/compare \
  -H "Content-Type: application/json" \
  -d '{"sowId1":"xxx","sowId2":"yyy"}'

# Should return: { hasChanges: true, changes: [...] }
```

### ✅ When Done:
- [ ] Can compare two SOWs
- [ ] Changes detected correctly
- [ ] Comparison results stored
- [ ] Claude API call optimized

---

## ✅ STEP 8: RENEWAL REMINDERS ENDPOINT (20 min)

### What You'll Ask Claude:
```
Create the renewal reminders endpoint.

Endpoint: GET /api/sows/expiring/soon
- Query params: ?days=30 (default 30)
- Returns: array of SOWs expiring within X days
- Sorted by: days remaining (ascending)
- Include: { sow_number, client_name, effective_end_date, days_remaining }

Use this SQL logic (Supabase):
WHERE effective_end_date <= NOW() + INTERVAL 'X days'
AND effective_end_date >= NOW()
ORDER BY effective_end_date ASC
```

### Files You'll Update:
- `backend/src/routes/sows.ts`

### Test:
```bash
curl http://localhost:3001/api/sows/expiring/soon?days=30
# Should return SOWs expiring soon, sorted
```

### ✅ When Done:
- [ ] Endpoint returns expiring SOWs
- [ ] Sorted by days remaining
- [ ] Works with different days parameter

---

## ✅ STEP 9: SIGNATORIES (MOCK DOCSIGN) ENDPOINTS (30 min)

### What You'll Ask Claude:
```
Create signatory management endpoints (mock DocuSign).

POST /api/sows/:id/signatories
- Body: { party: "Client" | "BairesDev", name, title, email }
- Creates signatory records

PUT /api/sows/:id/signatories/:sigId/sign
- Body: { status: "Signed" | "Declined" }
- Marks signatory as signed, sets signed_at timestamp
- If ALL signatories signed, auto-update main SOW status to "Completed"

GET /api/sows/:id/signatories
- Returns all signatories for that SOW

Make it simple but functional.
```

### Files You'll Create/Update:
- `backend/src/routes/signatories.ts` (new)
- `backend/src/server.ts` (add route)

### Test:
```bash
curl -X POST http://localhost:3001/api/sows/:id/signatories \
  -d '{"party":"Client","name":"John Doe","title":"CEO","email":"john@xyz.com"}'
```

### ✅ When Done:
- [ ] Can add signatories
- [ ] Can mark as signed
- [ ] Status auto-completes when all signed

---

## ✅ STEP 10: FRONTEND - SETUP & ROUTING (45 min)

### What You'll Ask Claude:
```
Create the React frontend structure for SOW POC.

Files needed:
- src/App.tsx (main router)
- src/pages/Home.tsx (welcome/upload page)
- src/pages/Dashboard.tsx (list all SOWs)
- src/pages/Detail.tsx (view one SOW)
- src/pages/Compare.tsx (compare two SOWs)
- src/lib/api.ts (API client functions)
- src/lib/supabase.ts (Supabase client setup)
- src/components/Navbar.tsx (navigation)
- src/types/index.ts (TypeScript interfaces)

Use React Router for navigation.
Use Tailwind CSS + shadcn/ui for styling.
TypeScript throughout.

App structure:
- Navbar at top
- Router with 4 main pages
- API client with axios
- Supabase client initialized

Make it clean, organized, easy to extend.
```

### Files You'll Create:
- `frontend/src/App.tsx`
- `frontend/src/pages/*.tsx`
- `frontend/src/lib/*.ts`
- `frontend/src/types/index.ts`
- `frontend/src/components/Navbar.tsx`
- `frontend/vite.config.ts`

### Test:
```bash
cd frontend
npm run dev
# Visit http://localhost:5173
# Should see home page with navigation
```

### ✅ When Done:
- [ ] Frontend runs without errors
- [ ] Navigation works
- [ ] Navbar visible
- [ ] Can see all 4 pages

---

## ✅ STEP 11: UPLOAD FORM COMPONENT (1 hour)

### What You'll Ask Claude:
```
Create the UploadForm component for SOW POC.

File: src/pages/Home.tsx (or src/components/UploadForm.tsx)

Features:
- Drag-drop zone for PDF files
- File input button as fallback
- Show selected file name
- Upload button (disabled until file selected)
- Loading spinner during upload
- Success/error messages
- After upload: show extracted fields
- "Confirm & Save" button to finalize
- Show: SOW#, Client, Dates, Rates

Use shadcn/ui components for consistent styling.
Call POST /api/sows/upload on form submit.
Display extracted data in read-only format.

Make it look professional and polished.
```

### Files You'll Create/Update:
- `frontend/src/pages/Home.tsx`
- `frontend/src/lib/api.ts` (add uploadSOW function)

### Test:
```bash
# Go to http://localhost:5173
# Try uploading sample SOW PDF
# Should see extraction results
```

### ✅ When Done:
- [ ] Can upload PDF
- [ ] Extracted fields displayed
- [ ] Loading/error states work
- [ ] Submit to confirm

---

## ✅ STEP 12: DASHBOARD COMPONENT (1.5 hours)

### What You'll Ask Claude:
```
Create the Dashboard component to list all SOWs.

File: src/pages/Dashboard.tsx

Features:
- Table/list of all SOWs:
  Columns: SOW#, Client, Status, Start Date, End Date, Days to Expire, Actions
- Load data from GET /api/sows on mount
- Status badge with colors:
  - Started: gray
  - Reviewed: blue
  - Approved: green
  - Sent for Signature: orange
  - Signed by Client: light green
  - Signed by BairesDev: light green
  - Completed: dark green
- Renewal alert badge: "⚠️ EXPIRING IN X DAYS" (orange) if < 30 days
- Click row to view detail page
- Status dropdown on each row to change status
- Loading state while fetching
- Empty state if no SOWs yet
- Refresh button

Use shadcn/ui Table component or cards layout.
Make it responsive & clean.
```

### Files You'll Create/Update:
- `frontend/src/pages/Dashboard.tsx`
- `frontend/src/lib/api.ts` (add getSOWs, updateStatus functions)
- `frontend/src/components/StatusBadge.tsx` (new)

### Test:
```bash
# Go to Dashboard after uploading SOW
# Should see SOW in list
# Try updating status
# Should see it change in UI
```

### ✅ When Done:
- [ ] Dashboard loads all SOWs
- [ ] Status badges display correctly
- [ ] Can update status from dropdown
- [ ] Renewal alerts show
- [ ] Responsive design

---

## ✅ STEP 13: DETAIL PAGE (30 min)

### What You'll Ask Claude:
```
Create the SOW Detail page.

File: src/pages/Detail.tsx

Features:
- View one SOW (get id from URL param)
- Display all extracted fields:
  - SOW Number, Client, Dates, Rates, Scope, Min Engagement
- Show status and status history (previous statuses with timestamps)
- Show signatory section:
  - Add signatories (modal/form)
  - List current signatories
  - Mark as signed button for each
- Edit button to change basic info (optional for hackathon)
- Delete button (careful - confirm dialog)
- Back button to dashboard

Use TypeScript interfaces for SOW data.
Make it organized and readable.
```

### Files You'll Create/Update:
- `frontend/src/pages/Detail.tsx`
- `frontend/src/lib/api.ts` (add getSOW, getHistory functions)

### Test:
```bash
# Click on a SOW in dashboard
# Should see detail page
# Can view all info, history, signatories
```

### ✅ When Done:
- [ ] Detail page displays all SOW info
- [ ] Status history visible
- [ ] Signatory section works
- [ ] Back button works

---

## ✅ STEP 14: COMPARISON PAGE (1 hour)

### What You'll Ask Claude:
```
Create the Comparison page.

File: src/pages/Compare.tsx

Features:
- Two file upload areas: "Old SOW" and "New SOW"
- OR: Two dropdown selects to choose existing SOWs
- "Compare" button
- Loading spinner during comparison
- Results section showing:
  - "✅ No material changes" or "⚠️ Material changes found"
  - List of changes: field name, old value, new value
  - Highlight changed fields in orange/red
- Side-by-side view (optional):
  - Left: Old SOW extracted data
  - Right: New SOW extracted data
  - Changes highlighted
- Option to use for approval workflow

Make it clear and easy to scan.
Use colors to highlight changes.
```

### Files You'll Create/Update:
- `frontend/src/pages/Compare.tsx`
- `frontend/src/lib/api.ts` (add compareSOWs function)

### Test:
```bash
# Create 2 SOWs with different dates/rates
# Go to Compare page
# Upload or select both
# Should see differences highlighted
```

### ✅ When Done:
- [ ] Can compare two SOWs
- [ ] Changes displayed clearly
- [ ] No errors from API
- [ ] UI is polished

---

## ✅ STEP 15: POLISH & STYLING (1-2 hours)

### What You'll Ask Claude:
```
Polish the frontend UI/UX.

Tasks:
1. Consistent styling across all pages
2. TailwindCSS theme (colors, spacing, fonts)
3. Dark mode toggle (nice to have)
4. Responsive design check:
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (1920px)
5. Loading spinners on all API calls
6. Error messages user-friendly & visible
7. Success toast notifications
8. Form validation & error states
9. Navbar active page indicator
10. Favicon + page titles

Make it look like a real, polished product.
```

### Files You'll Update:
- All `.tsx` files
- `frontend/tailwind.config.js`
- `frontend/index.html`

### Test:
```bash
# Visual inspection on different screen sizes
# Check all interactive elements
# Verify error handling
```

### ✅ When Done:
- [ ] Consistent styling throughout
- [ ] Responsive on all devices
- [ ] Professional appearance
- [ ] All animations smooth

---

## ✅ STEP 16: DEPLOYMENT (1 hour)

### What You'll Ask Claude:
```
Deploy the SOW POC to Vercel.

Checklist:
1. Frontend build: npm run build (check for errors)
2. Backend deployment:
   - Create Vercel serverless function OR
   - Deploy backend separately (Railway, Render, etc.)
3. Environment variables in Vercel dashboard:
   - All SUPABASE, CLAUDE_API_KEY, DATABASE_URL
4. Test deployed URLs:
   - Frontend loads
   - API endpoints respond
   - Upload works end-to-end
   - Comparison works
5. Create public demo link (QR code optional)

Provide deployment checklist & testing steps.
```

### Test:
```bash
# Visit Vercel deployment URL
# Test all features end-to-end
# Check browser console for errors
```

### ✅ When Done:
- [ ] Frontend deployed on Vercel
- [ ] Backend deployed (somewhere accessible)
- [ ] All features work on live site
- [ ] Share demo link

---

## 🎉 YOU'RE DONE!

You've built a complete SOW POC:
- ✅ PDF upload & storage
- ✅ AI-powered field extraction
- ✅ Status tracking dashboard
- ✅ SOW comparison engine
- ✅ Renewal reminders
- ✅ Mock signature flow
- ✅ Deployed & live

---

## TOTAL TIME ESTIMATE

- STEP 1-9 (Backend): ~6-7 hours
- STEP 10-15 (Frontend): ~7-8 hours
- STEP 16 (Deploy): ~1 hour
- **TOTAL: ~14-16 hours actual coding**

Leaves ~8-10 hours for polish, fixes, and bonus features!

---

## HOW TO USE THIS GUIDE

1. **Go through steps IN ORDER** (don't skip ahead)
2. **Ask Claude for each step** in a single request (copy the prompt)
3. **Test each step** before moving to next
4. **Commit to git** after each step (`git commit -m "Step N done"`)
5. **Check off the checklist** as you go

Good luck! 🚀