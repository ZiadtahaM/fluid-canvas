import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const GEMINI_DIR = path.join(ROOT, '.gemini');
const SESSION_FILE = path.join(GEMINI_DIR, 'session.json');
const CHECKPOINT_DIR = path.join(GEMINI_DIR, 'checkpoints');

export function init() {
  if (!fs.existsSync(GEMINI_DIR)) fs.mkdirSync(GEMINI_DIR, { recursive: true });
  if (!fs.existsSync(CHECKPOINT_DIR)) fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
  
  if (!fs.existsSync(SESSION_FILE)) {
    const defaultSession = {
      session_id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      last_active: new Date().toISOString(),
      current_phase: 1,
      tests_passed: 0,
      tests_failed: 0,
      features_completed: [],
      bugs_fixed: [],
      checkpoint_hash: null,
      dirty_files: []
    };
    fs.writeFileSync(SESSION_FILE, JSON.stringify(defaultSession, null, 2));
  }
}

export function readSession() {
  init();
  return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf-8'));
}

export function writeSession(data) {
  init();
  data.last_active = new Date().toISOString();
  fs.writeFileSync(SESSION_FILE, JSON.stringify(data, null, 2));
}

export function createCheckpoint() {
  const session = readSession();
  const hash = crypto.randomBytes(8).toString('hex');
  const checkpoint = {
    ...session,
    checkpoint_hash: hash,
    timestamp: new Date().toISOString()
  };
  fs.writeFileSync(path.join(CHECKPOINT_DIR, `${hash}.json`), JSON.stringify(checkpoint, null, 2));
  return hash;
}
