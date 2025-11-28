# SOW POC - PROGRESS TRACKER

**Use this to track what you've built. Check off as you go!**

---

## PHASE 0: SETUP (1-2 Hours) ⚙️

### Accounts & Services
- [ ] GitHub repo created (`sow-poc`)
- [ ] Supabase account created (free tier)
- [ ] Supabase project created
- [ ] Vercel account linked to GitHub
- [ ] Claude API key saved (from console.anthropic.com)
- [ ] Environment variables file created (`.env.local`)

### Local Setup
- [ ] Node.js v18+ installed (`node -v`)
- [ ] npm packages installed (`npm install`)
- [ ] Git initialized & first commit
- [ ] `frontend/` and `backend/` folders created
- [ ] `package.json` files created for both
- [ ] TypeScript configs (`tsconfig.json`) created

### GitHub & Vercel
- [ ] First push to GitHub (`git push`)
- [ ] Vercel connected to GitHub repo
- [ ] Auto-deploy enabled
- [ ] Environment variables added to Vercel dashboard

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 1: DATABASE & BACKEND SETUP (2-3 Hours) 📦

### Supabase Schema
- [ ] `sows` table created with all fields
- [ ] `status_history` table created
- [ ] `signatories` table created
- [ ] `comparisons` table created
- [ ] Indexes created on `sow_number`, `client_name`, `effective_end_date`
- [ ] RLS policies disabled (for hackathon, enable later)

### Node.js Backend
- [ ] Express server created (`backend/src/server.ts`)
- [ ] TypeScript configured
- [ ] CORS middleware added
- [ ] Error handling middleware added
- [ ] Environment variables loaded
- [ ] Health check route `/api/health` working

### Supabase Client
- [ ] `supabaseService.ts` created
- [ ] Supabase client initialized
- [ ] Database connection tested
- [ ] Authentication setup (if needed)

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 2: PDF UPLOAD & STORAGE (2 Hours) 📄

### Frontend: Upload Form
- [ ] Upload form component created (`UploadForm.tsx`)
- [ ] File input accepts only PDFs
- [ ] Preview of selected file shows
- [ ] Upload button triggers API call
- [ ] Loading state shown during upload
- [ ] Success/error messages displayed
- [ ] Form styling with TailwindCSS + shadcn/ui

### Backend: Upload Endpoint
- [ ] `POST /api/sows/upload` route created
- [ ] Multer configured for file handling
- [ ] File validation (PDF only)
- [ ] Supabase Storage integration (upload PDF file)
- [ ] File URL returned
- [ ] Error handling for large files

### Database: SOW Record
- [ ] SOW record created in `sows` table
- [ ] PDF URL stored
- [ ] Status set to "Started"
- [ ] Metadata (client, dates) initially blank (will be filled by extraction)

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 3: PDF EXTRACTION & CLAUDE AI (2-3 Hours) 🤖

### PDF Text Extraction
- [ ] `pdfService.ts` created
- [ ] `pdf-parse` installed and configured
- [ ] PDF → Text conversion working
- [ ] Text extraction handles multi-page PDFs
- [ ] Error handling for corrupted PDFs

### Claude API Integration
- [ ] `claudeService.ts` created
- [ ] Claude API client initialized
- [ ] Extraction prompt optimized
- [ ] Function returns structured JSON (sowNumber, client, rates, dates)
- [ ] Error handling for API failures
- [ ] Timeouts handled gracefully

### Backend: Extraction Endpoint
- [ ] `POST /api/sows/extract` route created (or integrated with upload)
- [ ] Extracts text from uploaded PDF
- [ ] Calls Claude to parse fields
- [ ] Stores extracted data in `extracted_data` JSONB column
- [ ] Updates SOW record with: `client_name`, `effective_start_date`, `effective_end_date`, `hourly_rates`
- [ ] Returns extracted data to frontend

### Frontend: Display Extracted Fields
- [ ] Upload → Extraction → Results shown
- [ ] Extracted fields displayed in read-only format
- [ ] User can review before confirming
- [ ] "Confirm & Save" button saves to DB

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 4: STATUS DASHBOARD (3 Hours) 📊

### Dashboard Layout
- [ ] Dashboard component created (`Dashboard.tsx`)
- [ ] Layout: List of all SOWs with key info
- [ ] Columns: SOW#, Client, Status, Start Date, End Date, Actions
- [ ] Responsive design (mobile-friendly)
- [ ] TailwindCSS + shadcn/ui styling

### Fetch All SOWs
- [ ] `GET /api/sows` endpoint created
- [ ] Returns all SOWs with key fields
- [ ] Sorting: by status, by client, by date
- [ ] Pagination (if needed for large datasets)

### Status Display
- [ ] Status badges with colors: Started (gray), Reviewed (blue), Approved (green), etc.
- [ ] Each status clickable to view detail
- [ ] Renewal alert badge: "⚠️ EXPIRING IN 30 DAYS"

### Status Update UI
- [ ] Status dropdown or button menu on dashboard
- [ ] User clicks to change status: Started → Reviewed → Approved → etc.
- [ ] Confirmation dialog before status change
- [ ] Status history logged

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 5: STATUS MANAGEMENT BACKEND (1-2 Hours) 🔄

### Update Status Endpoint
- [ ] `PUT /api/sows/:id/status` route created
- [ ] Validates new status (must be one of the 7 stages)
- [ ] Updates `sows.status` column
- [ ] Creates record in `status_history` table
- [ ] Returns updated SOW + history

### Status History Tracking
- [ ] `GET /api/sows/:id/history` endpoint created
- [ ] Returns all status changes with timestamps
- [ ] Shows who changed it (if user tracking added)

### Real-time Updates (Optional)
- [ ] Frontend polls `/api/sows/:id` every 5 seconds OR
- [ ] WebSocket for real-time updates (if time permits)

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 6: SOW COMPARISON ENGINE (3-4 Hours) 🔍

### Frontend: Comparison UI
- [ ] Comparison page created (`Comparison.tsx`)
- [ ] Two file upload areas: "Old SOW" and "New SOW"
- [ ] Or: Dropdown to select 2 SOWs from existing list
- [ ] "Compare" button triggers comparison
- [ ] Loading state during comparison

### Backend: Comparison Logic
- [ ] `POST /api/compare` endpoint created
- [ ] Accepts: `sow1_id` and `sow2_id` (or uploads)
- [ ] Retrieves extracted data from both SOWs
- [ ] Calls Claude API with comparison prompt
- [ ] Claude identifies material changes
- [ ] Results stored in `comparisons` table

### Results Display
- [ ] Side-by-side view of old vs new SOW extracted data
- [ ] Changes highlighted in red/bold: dates changed, rates changed, scope changed, terms changed
- [ ] Summary at top: "2 material changes found"
- [ ] Details of each change listed
- [ ] Status: "✅ No material changes" or "⚠️ Changes detected"

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 7: RENEWAL REMINDERS (1 Hour) ⏰

### Expiring Soon Query
- [ ] `GET /api/sows/expiring/soon` endpoint created
- [ ] Returns SOWs expiring within 30 days
- [ ] Sorted by days remaining (closest first)

### Dashboard Alerts
- [ ] Renewal alert badge on dashboard SOWs
- [ ] Badge color: orange/amber for "30 days or less"
- [ ] Badge text: "⚠️ EXPIRES IN 25 DAYS"
- [ ] Click badge to view details

### Optional: Email Mock
- [ ] Mock email composition UI (don't actually send)
- [ ] Pre-filled with SOW details
- [ ] User can click "Send Renewal Reminder" (logs to console or DB)

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 8: MOCK DOCSIGN FLOW (1-2 Hours) 📝

### Signatories Management
- [ ] `PUT /api/sows/:id/signatories` route created
- [ ] Accepts signatory data: name, email, party (Client/BairesDev), status
- [ ] Stores in `signatories` table

### Frontend: Signature UI
- [ ] Modal/drawer: "Signature Status"
- [ ] Two sections: Client & BairesDev signatories
- [ ] Each shows: Name, Status (Pending/Signed)
- [ ] Mock buttons: "Mark as Signed" (simulates DocuSign)
- [ ] Date field auto-filled with current date

### Status Flow
- [ ] When all signatories marked "Signed", update main SOW status to "Completed"
- [ ] Visual indicators: ✅ Signed, ⏳ Pending, ❌ Declined

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 9: POLISH & TESTING (2 Hours) 🎨

### Frontend Polish
- [ ] All pages have consistent styling
- [ ] Navigation between pages works
- [ ] Loading spinners on API calls
- [ ] Error messages are user-friendly
- [ ] Responsive design tested on mobile
- [ ] Forms validate input before submission

### Testing
- [ ] Upload a sample PDF → Extract → See fields
- [ ] Update status → See history
- [ ] Compare two PDFs → See differences
- [ ] Expiring soon → See alert
- [ ] Mock sign → See status change to "Completed"

### Documentation
- [ ] README.md created with setup instructions
- [ ] API documentation (endpoints + responses)
- [ ] Sample SOW for testing provided
- [ ] Known limitations documented

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## PHASE 10: DEPLOYMENT (1 Hour) 🚀

### Vercel Deployment
- [ ] Environment variables set in Vercel dashboard
- [ ] Frontend deployed
- [ ] Backend API deployed (Vercel Functions or separate Node.js service)
- [ ] URLs tested (frontend loads, API endpoints respond)

### Database
- [ ] Supabase connection string in Vercel env vars
- [ ] Database accessible from deployed backend

### Testing Deployed Version
- [ ] Upload PDF on live site
- [ ] See extraction work
- [ ] Update status
- [ ] Run comparison
- [ ] All features work on deployed version

### Demo Preparation
- [ ] Sample SOW PDF ready
- [ ] Screenshot/GIF of workflow
- [ ] Demo script written (what to show judges)
- [ ] Deployment link shared (QR code optional)

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## OPTIONAL: TIER 2 FEATURES (If Time Permits)

- [ ] Change history / audit log view
- [ ] Email notification mock (Slack integration?)
- [ ] Document versioning (track all versions of a SOW)
- [ ] Bulk operations (update multiple SOWs at once)
- [ ] Search SOWs by client name or SOW number
- [ ] Export SOW summary as PDF
- [ ] Dark mode toggle

**Status**: ⏳ Not Started | 🔄 In Progress | ✅ Done

---

## FINAL CHECKLIST ✅

- [ ] All PHASE 1-10 complete
- [ ] No console errors
- [ ] No database errors
- [ ] Vercel deployment successful
- [ ] Demo link works
- [ ] README complete
- [ ] Git commits regular & meaningful
- [ ] Ready to present! 🎉

---

## TIMELINE ESTIMATE

```
Hour 0-1:    PHASE 0 (Setup)
Hour 1-3:    PHASE 1 (DB & Backend)
Hour 3-5:    PHASE 2 (Upload & Storage)
Hour 5-8:    PHASE 3 (Extraction & Claude)
Hour 8-11:   PHASE 4 (Dashboard UI)
Hour 11-13:  PHASE 5 (Status Management)
Hour 13-17:  PHASE 6 (Comparison Engine)
Hour 17-18:  PHASE 7 (Renewal Reminders)
Hour 18-20:  PHASE 8 (Mock DocuSign)
Hour 20-22:  PHASE 9 (Polish)
Hour 22-24:  PHASE 10 (Deploy)
```

**Total: ~24 hours. If hackathon is 48 hours, you have 24 hours buffer for extras!**

---

## HOW TO USE THIS

1. **Print or open in sidebar**
2. **Check off each item as done**
3. **Update status (⏳/🔄/✅) per phase**
4. **Link to GitHub commits** when complete

Good luck! 🚀