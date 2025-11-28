# SOW Contract Management POC

A modern web application for managing Statement of Work (SOW) contracts with AI-powered document extraction, status tracking, and comparison features.

## 🚀 Features

- **📄 PDF Upload & AI Extraction**: Upload SOW PDFs and automatically extract key information using Claude AI
- **📊 Dashboard**: Centralized view of all contracts with status tracking
- **🔄 Status Management**: Track contract status from Started to Completed
- **⚖️ SOW Comparison**: Compare two SOWs to identify material changes
- **⏰ Renewal Alerts**: Get notified about contracts expiring soon
- **✍️ Mock Signature Flow**: Track signatory status (Client & BairesDev)

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- TailwindCSS (styling)
- React Router (navigation)
- Axios (API calls)

### Backend
- Node.js + Express
- TypeScript
- pdf-parse (PDF text extraction)
- Claude AI API (field extraction)
- Supabase (database & storage) - optional

## 📁 Project Structure

```
Contract_management/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── lib/             # Utilities & API client
│   │   └── types/           # TypeScript interfaces
│   └── package.json
├── backend/                  # Node.js API
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── middleware/      # Express middleware
│   └── package.json
├── samples/                  # Sample SOW documents
└── .claude/                  # Project documentation
```

## 🏃‍♂️ Quick Start

### Prerequisites
- Node.js 18+
- npm

### 1. Clone and Install

```bash
cd Contract_management

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

Backend (`backend/.env`):
```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CLAUDE_API_KEY=your-claude-api-key     # Optional
SUPABASE_URL=your-supabase-url         # Optional
SUPABASE_SERVICE_KEY=your-service-key  # Optional
```

Frontend (`frontend/.env.local`):
```env
VITE_API_URL=http://localhost:3001
```

### 3. Start Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 4. Open Browser

Visit http://localhost:5173

## 📄 Sample SOW Documents

The `samples/` folder contains sample SOW documents for testing:

| File | Client | Duration | Purpose |
|------|--------|----------|---------|
| SOW_001 | XYZ Corp | 6 months | Basic SOW |
| SOW_002 | ABC Tech | 3 months | Multiple profiles |
| SOW_003 | Acme Inc | 12 months | Enterprise engagement |
| SOW_004 | XYZ Corp | 6 months | Renewal with rate changes |
| SOW_005 | StartUp Labs | 3 months | Near expiration |

### Converting to PDF

Use one of these methods to convert markdown to PDF:
1. VS Code "Markdown PDF" extension
2. Online: https://www.markdowntopdf.com/
3. CLI: `pandoc SOW_001.md -o SOW_001.pdf`

Or run the PDF generator script:
```bash
cd backend
npm run generate-pdfs
```

## 🔌 API Endpoints

### SOW Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sows/upload` | Upload SOW PDF |
| GET | `/api/sows` | List all SOWs |
| GET | `/api/sows/:id` | Get SOW details |
| PUT | `/api/sows/:id/status` | Update status |
| DELETE | `/api/sows/:id` | Delete SOW |

### Comparison
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/compare` | Compare two SOWs |
| GET | `/api/compare/:id` | Get comparison result |

### Other
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sows/expiring/soon` | Get expiring SOWs |
| GET | `/api/sows/:id/history` | Get status history |
| GET | `/api/health` | Health check |

## 🚢 Deployment to Vercel

### Frontend

```bash
cd frontend
npm run build
# Deploy to Vercel
vercel --prod
```

### Backend

The backend can be deployed as Vercel serverless functions or to a separate service like Railway/Render.

### Environment Variables

Set in Vercel dashboard:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `CLAUDE_API_KEY`
- `FRONTEND_URL`

## 📊 Status Flow

```
Started → Reviewed → Approved → Sent for Signature → Signed by Client → Signed by BairesDev → Completed
```

## 🔧 Configuration

### Without Claude API
The app works without Claude API - it uses regex-based extraction as fallback.

### Without Supabase
The app works without Supabase - it uses in-memory storage for development.

## 📝 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
