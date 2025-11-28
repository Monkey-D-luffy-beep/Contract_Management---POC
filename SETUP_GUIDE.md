# Contract Management POC - Complete Setup Guide

## 📋 Overview

This guide will help you set up and deploy the Contract Management application from scratch. No prior technical experience is required - just follow each step carefully.

**What this application does:**
- Upload and manage contract PDFs (Statement of Work documents)
- Extract key information from contracts using AI
- Track contract status through approval workflow
- Digital signature capability
- Renewal reminders for expiring contracts
- Compare different contract versions

---

# PART 1: CREATE REQUIRED ACCOUNTS (Do this first!)

## Step 1: Create a GitHub Account (Free)

GitHub is where the code is stored.

1. Go to https://github.com
2. Click **"Sign up"** (top right)
3. Enter your email address
4. Create a password
5. Choose a username
6. Complete the verification puzzle
7. Check your email and verify your account
8. **Save your credentials somewhere safe!**

---

## Step 2: Create a Vercel Account (Free)

Vercel is where your app will be hosted online.

1. Go to https://vercel.com
2. Click **"Sign Up"** (top right)
3. Click **"Continue with GitHub"** (easiest option)
4. Authorize Vercel to access your GitHub
5. Complete the onboarding questions
6. You're done!

---

## Step 3: Create a Supabase Account (Free)

Supabase is the database that stores your contract data.

1. Go to https://supabase.com
2. Click **"Start your project"** (top right)
3. Click **"Continue with GitHub"**
4. Authorize Supabase
5. You're now in the Supabase dashboard!

### Create a New Supabase Project:

1. Click **"New Project"**
2. Fill in:
   - **Name:** `contract-management`
   - **Database Password:** Create a strong password (SAVE THIS!)
   - **Region:** Choose closest to you
3. Click **"Create new project"**
4. Wait 2-3 minutes for setup to complete

### Get Your Supabase Credentials:

1. In your project, click **"Project Settings"** (gear icon, bottom left)
2. Click **"API"** in the left menu
3. You'll see:
   - **Project URL** - Copy and save this
   - **anon/public key** - Copy and save this
   - **service_role key** - Click "Reveal" and copy (KEEP SECRET!)

### Set Up the Database Tables:

1. In Supabase, click **"SQL Editor"** (left menu)
2. Click **"New query"**
3. Copy and paste this entire SQL code:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- SOWs (Statement of Work) table
CREATE TABLE IF NOT EXISTS sows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_number VARCHAR(50) UNIQUE NOT NULL,
    client_name VARCHAR(255) NOT NULL,
    version INTEGER DEFAULT 1,
    status VARCHAR(50) DEFAULT 'Started',
    effective_start_date DATE,
    effective_end_date DATE,
    minimum_engagement_months INTEGER,
    scope TEXT,
    hourly_rates JSONB,
    pdf_url TEXT,
    extracted_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Status History table
CREATE TABLE IF NOT EXISTS status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Signatories table
CREATE TABLE IF NOT EXISTS signatories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    party VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255),
    email VARCHAR(255),
    signed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'Pending',
    signature_data TEXT
);

-- Comparisons table
CREATE TABLE IF NOT EXISTS comparisons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sow_1_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    sow_2_id UUID REFERENCES sows(id) ON DELETE CASCADE,
    changes JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_sows_status ON sows(status);
CREATE INDEX IF NOT EXISTS idx_sows_client ON sows(client_name);
CREATE INDEX IF NOT EXISTS idx_sows_end_date ON sows(effective_end_date);
CREATE INDEX IF NOT EXISTS idx_status_history_sow ON status_history(sow_id);
CREATE INDEX IF NOT EXISTS idx_signatories_sow ON signatories(sow_id);
```

4. Click **"Run"** (or press Ctrl+Enter)
5. You should see "Success" message

### Create Storage Bucket for PDFs:

1. Click **"Storage"** (left menu)
2. Click **"New bucket"**
3. Name: `sow-pdfs`
4. Toggle **"Public bucket"** to ON
5. Click **"Create bucket"**

---

## Step 4: Get a Claude API Key (For AI Features)

Claude AI extracts information from your PDF contracts.

1. Go to https://console.anthropic.com
2. Click **"Sign up"**
3. Create account with email or Google
4. Verify your email
5. Once logged in, click **"API Keys"** (left menu)
6. Click **"Create Key"**
7. Name it: `contract-management`
8. Copy the key (starts with `sk-ant-`) - **SAVE THIS SECURELY!**

> ⚠️ **Note:** Claude API has usage costs. New accounts get some free credits. Check pricing at https://www.anthropic.com/pricing

---

# PART 2: INSTALL REQUIRED SOFTWARE

## Step 5: Install Cursor IDE

Cursor is a code editor with AI assistance.

1. Go to https://cursor.sh
2. Click **"Download"**
3. Run the installer
4. Follow installation prompts
5. Open Cursor when done

---

## Step 6: Install Node.js

Node.js runs the application code.

1. Go to https://nodejs.org
2. Download the **LTS version** (green button)
3. Run the installer
4. Click "Next" through all prompts (use defaults)
5. Finish installation

### Verify Installation:
1. Open **Command Prompt** (Windows) or **Terminal** (Mac)
2. Type: `node --version`
3. You should see a version number like `v20.x.x`

---

## Step 7: Install Git

Git downloads and manages code.

1. Go to https://git-scm.com/downloads
2. Download for your operating system
3. Run installer with default settings
4. Restart your computer after installation

---

# PART 3: DOWNLOAD AND SET UP THE CODE

## Step 8: Fork the Repository to Your GitHub

1. Go to: https://github.com/Monkey-D-luffy-beep/Contract_Management---POC
2. Click **"Fork"** button (top right)
3. Click **"Create fork"**
4. You now have your own copy!

---

## Step 9: Clone the Code in Cursor

1. Open **Cursor**
2. Press `Ctrl+Shift+P` (Windows) or `Cmd+Shift+P` (Mac)
3. Type: `Git: Clone`
4. Press Enter
5. Paste your forked repository URL:
   ```
   https://github.com/YOUR-USERNAME/Contract_Management---POC.git
   ```
   (Replace YOUR-USERNAME with your GitHub username)
6. Choose a folder to save it (e.g., `Documents`)
7. Click **"Open"** when asked to open the cloned repository

---

## Step 10: Set Up Environment Variables

### Backend Environment File:

1. In Cursor, navigate to the `backend` folder
2. Find the file `.env.example`
3. Right-click → **Copy**
4. Right-click → **Paste**
5. Rename the copy to `.env`
6. Open `.env` and fill in your values:

```env
# Server
PORT=3001
NODE_ENV=development

# Supabase (from Step 3)
SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here

# Claude AI (from Step 4)
CLAUDE_API_KEY=sk-ant-your-key-here

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment File:

1. Navigate to the `frontend` folder
2. Find `.env.example`
3. Copy and rename to `.env`
4. Open and fill in:

```env
VITE_API_URL=http://localhost:3001
VITE_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
```

---

## Step 11: Install Dependencies

1. In Cursor, open the Terminal:
   - Click **Terminal** → **New Terminal** (top menu)
   - Or press `` Ctrl+` ``

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

---

## Step 12: Run the Application Locally

### Start the Backend:

1. Open a new terminal in Cursor
2. Run:
```bash
cd backend
npm run dev
```
3. You should see: `🚀 Contract Management Backend` and `Server: http://localhost:3001`

### Start the Frontend:

1. Open another new terminal (keep backend running)
2. Run:
```bash
cd frontend
npm run dev
```
3. You should see: `Local: http://localhost:5173`

### View Your App:

1. Open your web browser
2. Go to: http://localhost:5173
3. 🎉 Your application is running!

---

# PART 4: DEPLOY TO THE INTERNET

## Step 13: Push Your Changes to GitHub

1. In Cursor terminal, from the main project folder:
```bash
git add .
git commit -m "Add my configuration"
git push
```
2. If asked, log into GitHub

---

## Step 14: Deploy Backend to Vercel

1. Go to https://vercel.com
2. Click **"Add New..."** → **"Project"**
3. Find and click **"Import"** next to your `Contract_Management---POC` repo
4. Configure the project:
   - **Framework Preset:** Other
   - **Root Directory:** Click "Edit" → Select `backend` → Click "Continue"
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

5. Click **"Environment Variables"** and add:
   | Name | Value |
   |------|-------|
   | `PORT` | `3001` |
   | `NODE_ENV` | `production` |
   | `SUPABASE_URL` | Your Supabase URL |
   | `SUPABASE_SERVICE_KEY` | Your service role key |
   | `CLAUDE_API_KEY` | Your Claude API key |
   | `FRONTEND_URL` | (leave empty for now) |

6. Click **"Deploy"**
7. Wait for deployment (2-3 minutes)
8. Copy your backend URL (e.g., `https://your-project-backend.vercel.app`)

---

## Step 15: Deploy Frontend to Vercel

1. In Vercel, click **"Add New..."** → **"Project"**
2. Import the same repository again
3. Configure:
   - **Root Directory:** Select `frontend`
   - **Framework Preset:** Vite

4. Add Environment Variables:
   | Name | Value |
   |------|-------|
   | `VITE_API_URL` | Your backend URL from Step 14 |
   | `VITE_SUPABASE_URL` | Your Supabase URL |
   | `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |

5. Click **"Deploy"**
6. Copy your frontend URL when done

---

## Step 16: Update Backend with Frontend URL

1. In Vercel, go to your **backend** project
2. Click **"Settings"** → **"Environment Variables"**
3. Add/Update: `FRONTEND_URL` = Your frontend URL from Step 15
4. Click **"Redeploy"** (Deployments tab → Three dots → Redeploy)

---

# 🎉 CONGRATULATIONS!

Your Contract Management application is now live on the internet!

**Your URLs:**
- Frontend: `https://your-frontend.vercel.app`
- Backend: `https://your-backend.vercel.app`

Share your frontend URL with anyone who needs to use the application!

---

# 📚 HOW TO USE THE APPLICATION

## Uploading a Contract

1. Click **"Upload"** in the navigation
2. Drag a PDF file or click to browse
3. Wait for AI to extract information
4. View your contract in the Dashboard

## Managing Contracts

1. Go to **"Dashboard"** to see all contracts
2. Click on any contract to view details
3. Update status as the contract progresses:
   - Started → Reviewed → Approved → Sent for Signature → Completed

## Digital Signatures

1. Add signatories to a contract
2. Change status to "Sent for Signature"
3. Click "Sign" to draw or type a signature
4. View signatures after signing

## Renewal Reminders

1. Click **"Reminders"** in navigation
2. See contracts expiring soon
3. Send reminder notifications

---

# 🆘 TROUBLESHOOTING

## "npm is not recognized"
- Restart your computer after installing Node.js

## "Cannot connect to database"
- Check your Supabase URL and keys are correct in `.env`

## "Deployment failed"
- Check all environment variables are set correctly
- Look at the error logs in Vercel

## "PDF upload failed"
- Make sure the storage bucket exists in Supabase
- Check the bucket is set to "Public"

## Need Help?
- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- Node.js Docs: https://nodejs.org/docs

---

# 📝 IMPORTANT CREDENTIALS TO SAVE

Keep these safe and secure:

| Service | What to Save |
|---------|--------------|
| GitHub | Username, Password |
| Vercel | (Uses GitHub login) |
| Supabase | Project URL, Anon Key, Service Key, DB Password |
| Claude | API Key |

---

*Document created for Contract Management POC handover*
*Last updated: November 2025*
