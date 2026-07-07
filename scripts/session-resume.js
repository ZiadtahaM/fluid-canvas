import fs from 'fs';
import path from 'path';
import { readSession, writeSession } from './session-manager.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const CHECKPOINT_DIR = path.join(ROOT, '.gemini', 'checkpoints');

console.log('Resuming session...');
const session = readSession();

if (!session.checkpoint_hash) {
  console.log('No recent checkpoint found to resume.');
} else {
  const cpFile = path.join(CHECKPOINT_DIR, `${session.checkpoint_hash}.json`);
  if (fs.existsSync(cpFile)) {
    const cpData = JSON.parse(fs.readFileSync(cpFile, 'utf-8'));
    writeSession(cpData);
    console.log(`Resumed session from checkpoint: ${session.checkpoint_hash}`);
  } else {
    console.log(`Checkpoint ${session.checkpoint_hash} not found.`);
  }
}
