// Load environment variables FIRST - before any other imports
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory
const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

// Debug: log loaded environment
console.log('🔧 Environment loaded from:', envPath);
console.log('📊 Environment:', process.env.NODE_ENV);
