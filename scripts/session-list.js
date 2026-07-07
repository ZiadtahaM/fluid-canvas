import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.join(__dirname, '..');
const CHECKPOINT_DIR = path.join(ROOT, '.gemini', 'checkpoints');

console.log('Available Checkpoints:');
if (fs.existsSync(CHECKPOINT_DIR)) {
  const files = fs.readdirSync(CHECKPOINT_DIR);
  if (files.length === 0) {
    console.log('  No checkpoints found.');
  } else {
    files.forEach(f => {
      const data = JSON.parse(fs.readFileSync(path.join(CHECKPOINT_DIR, f), 'utf-8'));
      console.log(`  - ${f.replace('.json', '')} (Phase ${data.current_phase}) - ${data.timestamp}`);
    });
  }
} else {
  console.log('  No checkpoint directory.');
}
