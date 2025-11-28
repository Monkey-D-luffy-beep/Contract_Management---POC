import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Supabase
  supabase: {
    url: process.env.SUPABASE_URL || '',
    serviceKey: process.env.SUPABASE_SERVICE_KEY || '',
  },
  
  // Claude API
  claude: {
    apiKey: process.env.CLAUDE_API_KEY || '',
    model: 'claude-sonnet-4-20250514',
  },
  
  // Frontend URL for CORS
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // Upload settings
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    uploadDir: path.join(process.cwd(), 'uploads'),
    allowedMimeTypes: ['application/pdf'],
  },
};

// Validate required config
export function validateConfig() {
  const required: string[] = [
    // 'SUPABASE_URL',
    // 'SUPABASE_SERVICE_KEY',
    // 'CLAUDE_API_KEY',
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.warn(`Warning: Missing environment variables: ${missing.join(', ')}`);
    console.warn('Some features may not work properly.');
  }
}
