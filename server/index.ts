import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'path';
import fs from 'fs';
import { nodes, tags, connections } from './schema.js';
import crypto from 'crypto';
import JSZip from 'jszip';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE'], allowedHeaders: ['Content-Type'] }));
app.use(express.json());
app.use(express.static('dist/public'));

const isPkg = typeof process.pkg !== 'undefined';
const dbPath = path.join(isPkg ? path.dirname(process.execPath) : process.cwd(), 'data.db');
const sqlite = new Database(dbPath);

sqlite.pragma('journal_mode = WAL');

const db = drizzle(sqlite);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY, type TEXT NOT NULL, title TEXT NOT NULL,
    content TEXT, url TEXT, summary TEXT,
    x REAL NOT NULL, y REAL NOT NULL,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS connections (
    id TEXT PRIMARY KEY, source_id TEXT NOT NULL, target_id TEXT NOT NULL,
    strength REAL DEFAULT 1.0,
    FOREIGN KEY(source_id) REFERENCES nodes(id),
    FOREIGN KEY(target_id) REFERENCES nodes(id)
  );
`);

/**
 * Health check endpoint
 * @route GET /api/status
 * @returns {Object} JSON object containing status and version
 */
app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', version: '2.0' });
});

/**
 * Retrieve all nodes from the database
 * @route GET /api/nodes
 * @returns {Array<Node>} List of all nodes
 */
app.get('/api/nodes', (req, res) => {
  const allNodes = db.select().from(nodes).all();
  res.json(allNodes);
});

// Feature 6: Export to Markdown
/**
 * Export all nodes to a downloadable zip file containing markdown files.
 * Each file includes frontmatter with metadata.
 * @route GET /api/export
 * @returns {Buffer} ZIP file stream
 */
app.get('/api/export', async (req, res) => {
  const allNodes = db.select().from(nodes).all();
  const zip = new JSZip();
  
  allNodes.forEach(node => {
    const fileName = `${node.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'untitled'}_${node.id.substring(0,4)}.md`;
    const frontmatter = `---
id: ${node.id}
title: "${node.title}"
type: ${node.type}
created_at: ${node.created_at}
---
`;
    const body = node.content || '';
    zip.file(fileName, frontmatter + '\n' + body);
  });
  
  const content = await zip.generateAsync({ type: 'nodebuffer' });
  res.set('Content-Type', 'application/zip');
  res.set('Content-Disposition', 'attachment; filename=fluidcanvas_export.zip');
  res.send(content);
});

/**
 * Calculate Jaccard similarity index between two strings based on common words.
 * Used for auto-connecting nodes that share vocabulary.
 * @param {string} text1 - First string
 * @param {string} text2 - Second string
 * @returns {number} Similarity score between 0 and 1
 */
function calculateSimilarity(text1: string, text2: string) {
  const words1 = new Set(text1.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  const words2 = new Set(text2.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  if (words1.size === 0 || words2.size === 0) return 0;
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  return intersection.size / union.size;
}

app.post('/api/nodes', (req, res) => {
  if (req.headers['content-type'] !== 'application/json') {
    return res.status(400).json({ error: 'Content-Type must be application/json' });
  }

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Request body is missing required fields' });
  }

  const { type, title, content, url, x = 0, y = 0 } = req.body;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  let extractedSummary = '';
  if (content && content.length > 100) {
    const sentences = content.match(/[^.!?]+[.!?]+/g) || [content];
    if (sentences.length > 5) {
      extractedSummary = sentences.slice(0, 5).join(' ').trim();
    } else {
      extractedSummary = content.substring(0, 200);
    }
  }

  try {
    const insertTx = sqlite.transaction(() => {
      db.insert(nodes).values({
        id, type: type || 'note', title: title || 'Untitled',
        content, url, x, y, summary: extractedSummary, created_at: now, updated_at: now
      }).run();
      
      // Feature 5: Smart Auto-Connect
      const allNodes = db.select().from(nodes).all();
      const nodeText = (title + ' ' + (content || '')).toLowerCase();
      
      for (const existingNode of allNodes) {
        if (existingNode.id === id) continue;
        const existingText = (existingNode.title + ' ' + (existingNode.content || '')).toLowerCase();
        const sim = calculateSimilarity(nodeText, existingText);
        if (sim > 0.3) {
          db.insert(connections).values({
            id: crypto.randomUUID(),
            source_id: id,
            target_id: existingNode.id,
            strength: sim
          }).run();
        }
      }
    });
    insertTx();
    
    sqlite.pragma('wal_checkpoint(PASSIVE)');
    res.status(201).json({ id, type, title, summary: extractedSummary, created_at: now });
  } catch (error) {
    res.status(500).json({ error: 'Database write failed' });
  }
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export default app;
