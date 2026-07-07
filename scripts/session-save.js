import { createCheckpoint, readSession, writeSession } from './session-manager.js';

console.log('Saving session...');
const hash = createCheckpoint();
const session = readSession();
session.checkpoint_hash = hash;
writeSession(session);
console.log(`Session saved successfully. Checkpoint hash: ${hash}`);
