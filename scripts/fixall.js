import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Starting Full System Validation...');

function run(cmd, desc) {
  console.log(`\n--- ${desc} ---`);
  try {
    execSync(cmd, { stdio: 'inherit' });
    console.log(`✅ ${desc} Passed`);
    return true;
  } catch (e) {
    console.error(`❌ ${desc} Failed`);
    return false;
  }
}

const steps = [
  { cmd: 'npm run test:phase1', desc: 'Phase 1: Critical Bug Fixes' },
  { cmd: 'npm run test:phase2', desc: 'Phase 2: Core Productivity' },
  { cmd: 'npm run test:phase3', desc: 'Phase 3: Advanced Sharing' },
  { cmd: 'npm run test:phase4', desc: 'Phase 4: UI/UX Polish' },
  { cmd: 'npm run test:phase5', desc: 'Phase 5: Packaging' },
];

let allPassed = true;
for (const step of steps) {
  if (!run(step.cmd, step.desc)) {
    allPassed = false;
    console.log('🛑 Validation halted due to critical failure.');
    process.exit(1);
  }
}

console.log('\n--- Verifying Build Artifacts ---');
const artifacts = [
  'dist/index.cjs',
  'dist/public/index.html',
  'dist/public/assets',
  'data.db'
];

for (const art of artifacts) {
  if (fs.existsSync(art)) {
    console.log(`✅ Found ${art}`);
  } else {
    console.error(`❌ Missing ${art}`);
    allPassed = false;
  }
}

if (allPassed) {
  console.log('\n🎉 ALL SYSTEMS GO. Fluid Canvas is production-ready.');
} else {
  console.log('\n⚠️ Some validation steps failed.');
  process.exit(1);
}
