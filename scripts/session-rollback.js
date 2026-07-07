import fs from 'fs';
import path from 'path';
import { writeSession } from './session-manager.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const CHECKPOINT_DIR = path.join(ROOT, '.gemini', 'checkpoints');

const hashArg = process.argv.find(arg => arg.startsWith('--checkpoint='));
if (!hashArg) {
  console.error('Usage: npm run session:rollback -- --checkpoint=<hash>');
  process.exit(1);
}

const hash = hashArg.split('=')[1];
const cpFile = path.join(CHECKPOINT_DIR, `${hash}.json`);

if (fs.existsSync(cpFile)) {
  const cpData = JSON.parse(fs.readFileSync(cpFile, 'utf-8'));
  writeSession(cpData);
  console.log(`Rolled back to checkpoint: ${hash}`);
} else {
  console.error(`Checkpoint ${hash} not found.`);
  process.exit(1);
}
