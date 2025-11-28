# SOW POC - TECH SETUP GUIDE

**Complete this before you start coding. Should take 30-45 minutes.**

---

## 1. CREATE ACCOUNTS (Free Tier) 🆓

### GitHub
- Go to https://github.com/signup
- Create free account
- Verify email
- Enable 2FA (optional but recommended)

### Supabase (PostgreSQL Database)
- Go to https://supabase.com
- Sign up with GitHub account (easiest)
- Create new organization (name: e.g., "BairesDev")
- Create new project:
  - **Name**: `sow-poc`
  - **Database Password**: Save this! (use strong password)
  - **Region**: Choose closest to you
  - Click "Create new project" (wait 2-3 minutes)

### Vercel (Hosting)
- Go to https://vercel.com
- Sign up with GitHub account (easiest)
- This will auto-connect to your GitHub account

### Claude API (AI)
- Go to https://console.anthropic.com
- Sign up (use email)
- Navigate to "API Keys"
- Create new API key
- **Save this key safely** (you'll need it in `.env`)
- You get ~$5 free credits (100 API calls/month limit on free tier)

---

## 2. CREATE GITHUB REPOSITORY 📦

```bash
# Create repo on GitHub UI
# Go to https://github.com/new
# Repository name: sow-poc
# Description: SOW Contract Management POC for Hackathon
# Visibility: Public (so you can share it)
# Add .gitignore: Node.js
# Add README: Yes
# Click "Create repository"

# Clone to your machine
git clone https://github.com/YOUR_USERNAME/sow-poc.git
cd sow-poc
```

---

## 3. SETUP SUPABASE DATABASE 🗄️

### Get Connection String
1. Go to Supabase dashboard: https://app.supabase.com
2. Select your project `sow-poc`
3. Go to **Settings** → **Database**
4. Copy "Connection string" (PostgreSQL connection)
5. Save it somewhere safe (you'll use in `.env`)

### Create Tables (SQL)
1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Copy-paste this SQL and run it:

```sql
-- Create SOWS table
CREATE TABLE sows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_number VARCHAR(10) UNIQUE NOT NULL,
  client_name VARCHAR(255) NOT NULL,
  version INT DEFAULT 1,
  status VARCHAR(50) NOT NULL DEFAULT 'Started',
  effective_start_date DATE,
  effective_end_date DATE,
  minimum_engagement_months INT,
  scope TEXT,
  hourly_rates JSONB,
  pdf_url VARCHAR(500),
  extracted_data JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create STATUS_HISTORY table
CREATE TABLE status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
  old_status VARCHAR(50),
  new_status VARCHAR(50) NOT NULL,
  changed_at TIMESTAMP DEFAULT NOW()
);

-- Create SIGNATORIES table
CREATE TABLE signatories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_id UUID REFERENCES sows(id) ON DELETE CASCADE,
  party VARCHAR(50) NOT NULL,
  name VARCHAR(255),
  title VARCHAR(100),
  email VARCHAR(100),
  signed_at TIMESTAMP,
  status VARCHAR(50) DEFAULT 'Pending'
);

-- Create COMPARISONS table
CREATE TABLE comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sow_1_id UUID REFERENCES sows(id),
  sow_2_id UUID REFERENCES sows(id),
  changes JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX idx_sows_sow_number ON sows(sow_number);
CREATE INDEX idx_sows_client_name ON sows(client_name);
CREATE INDEX idx_sows_status ON sows(status);
CREATE INDEX idx_sows_end_date ON sows(effective_end_date);
```

4. Click **Run** and verify tables appear in left sidebar

### Enable Supabase Storage
1. Go to **Storage** in sidebar
2. Click **Create new bucket**
3. **Bucket name**: `sow-pdfs`
4. **Privacy**: Public (so frontend can access)
5. Click **Create bucket**

### Get Supabase Keys
1. Go to **Settings** → **API**
2. Copy **Project URL**
3. Copy **anon public key** (for frontend)
4. Copy **service_role key** (for backend - keep secret!)
5. Save all three

---

## 4. SETUP LOCAL ENVIRONMENT 🖥️

### Install Node.js
```bash
# Check if installed
node -v  # Should be v18+
npm -v   # Should be v9+

# If not, download from https://nodejs.org (LTS version)
```

### Create Project Structure
```bash
cd sow-poc

# Create folders
mkdir frontend backend

# Initialize both as Node projects
cd frontend
npm init -y
cd ../backend
npm init -y

# Go back to root
cd ..
```

### Create Environment Files

**`frontend/.env.local`**
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key-here
VITE_API_URL=http://localhost:3001
```

**`backend/.env`**
```env
NODE_ENV=development
PORT=3001
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here
DATABASE_URL=your-postgres-connection-string
CLAUDE_API_KEY=your-claude-api-key-here
```

**`backend/.env.production`** (for Vercel deployment)
```env
NODE_ENV=production
PORT=3001
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key-here
DATABASE_URL=your-postgres-connection-string
CLAUDE_API_KEY=your-claude-api-key-here
```

### Install Frontend Dependencies

**`frontend/package.json`** (copy this whole thing)
```json
{
  "name": "sow-poc-frontend",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@supabase/supabase-js": "^2.38.0",
    "@radix-ui/react-dialog": "^1.1.1",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-select": "^2.0.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0",
    "lucide-react": "^0.292.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.37",
    "@types/react-dom": "^18.2.15",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.2.2",
    "vite": "^5.0.2",
    "tailwindcss": "^3.3.0",
    "postcss": "^8.4.31",
    "autoprefixer": "^10.4.16"
  }
}
```

```bash
cd frontend
npm install
```

### Install Backend Dependencies

**`backend/package.json`** (copy this whole thing)
```json
{
  "name": "sow-poc-backend",
  "version": "0.1.0",
  "type": "module",
  "main": "dist/server.js",
  "scripts": {
    "dev": "node --loader tsx ./src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "@supabase/supabase-js": "^2.38.0",
    "pdf-parse": "^1.1.1",
    "pdfjs-dist": "^3.14.0",
    "axios": "^1.6.0",
    "@anthropic-ai/sdk": "^0.9.0",
    "multer": "^1.4.5-lts.1",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.20",
    "@types/node": "^20.10.0",
    "@types/multer": "^1.4.11",
    "typescript": "^5.3.2",
    "tsx": "^4.7.0"
  }
}
```

```bash
cd ../backend
npm install
```

---

## 5. SETUP VERCEL DEPLOYMENT 🚀

### Link GitHub to Vercel
1. Go to https://vercel.com/dashboard
2. Click **Add New...** → **Project**
3. Select your `sow-poc` repository
4. Click **Import**
5. **Framework Preset**: Other (will auto-detect)
6. **Root Directory**: `frontend`
7. Click **Deploy**

### Add Environment Variables in Vercel
1. After deployment, go to **Settings** → **Environment Variables**
2. Add these for frontend:
   ```
   VITE_SUPABASE_URL=xxx
   VITE_SUPABASE_ANON_KEY=xxx
   VITE_API_URL=https://your-backend-domain.com
   ```
3. For backend (if deploying separately):
   ```
   DATABASE_URL=xxx
   SUPABASE_SERVICE_KEY=xxx
   CLAUDE_API_KEY=xxx
   ```

---

## 6. VERIFY EVERYTHING IS CONNECTED ✅

### Test Supabase Connection
```bash
cd backend

# Create test file: test-connection.ts
cat > test-connection.ts << 'EOF'
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const { data, error } = await supabase
    .from("sows")
    .select("*")
    .limit(1);

  if (error) {
    console.error("❌ Connection failed:", error);
  } else {
    console.log("✅ Connection successful! Tables accessible.");
  }
}

test();
EOF

npx tsx test-connection.ts
```

Expected output: `✅ Connection successful! Tables accessible.`

### Test Claude API
```bash
# Create test file: test-claude.ts
cat > test-claude.ts << 'EOF'
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

async function test() {
  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 100,
    messages: [
      {
        role: "user",
        content: "Say 'Hello from Claude API' if you can hear me.",
      },
    ],
  });

  console.log("✅ Claude API working!");
  console.log(message.content[0].type === "text" ? message.content[0].text : "");
}

test();
EOF

npx tsx test-claude.ts
```

Expected output: `✅ Claude API working! Hello from Claude API`

---

## 7. START DEVELOPMENT 🎯

```bash
# Terminal 1: Backend
cd backend
npm run dev
# Should see: Server running on http://localhost:3001

# Terminal 2: Frontend
cd frontend
npm run dev
# Should see: Local: http://localhost:5173
```

---

## 8. GIT SETUP 📝

```bash
# Initialize git
cd sow-poc
git config user.name "Your Name"
git config user.email "your@email.com"

# Add all files
git add .

# First commit
git commit -m "Initial setup: Backend, Frontend, DB schema"

# Push to GitHub
git push -u origin main
```

---

## 9. TROUBLESHOOTING 🐛

### "Cannot find module '@supabase/supabase-js'"
```bash
npm install @supabase/supabase-js
```

### "SUPABASE_URL is undefined"
Check your `.env` file has the keys. Restart `npm run dev`

### "Claude API key invalid"
Verify key from https://console.anthropic.com/account/keys

### "Port 3001 already in use"
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### PDF upload failing
Check Supabase Storage bucket is set to "Public"

---

## 10. YOU'RE READY! 🎉

All accounts set up, environment configured, local dev running.

**Next**: Ask Claude for **"Initial Project Setup"** to create your first components!

---

## CHECKLIST

- [ ] GitHub repo created
- [ ] Supabase project created
- [ ] Supabase tables created (SQL run successfully)
- [ ] Supabase Storage bucket created
- [ ] Vercel account connected
- [ ] Claude API key obtained
- [ ] All 3 `.env` files created with values
- [ ] Frontend & backend dependencies installed
- [ ] Test connection scripts passed (✅ both)
- [ ] `npm run dev` works on both frontend + backend
- [ ] First git commit pushed

When all checked, you're ready to code! 🚀