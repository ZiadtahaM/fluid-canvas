# Fluid Canvas Architecture Overview

## Introduction
Fluid Canvas is an offline-first, local spatial knowledge workspace. It allows users to paste disparate pieces of content (URLs, text, PDFs, images) into a unified, infinite 2D canvas. The system automatically extracts insights, generates summaries, and mathematically determines relationships between nodes to build a glowing "neural map" of the user's brain.

## Technology Stack
- **Frontend (Client):** 
  - Framework: React (v18) via Vite
  - Styling: Tailwind CSS for atomic utilities
  - Animations: Framer Motion (handling the spatial canvas logic, panning, zooming, layout shifts)
  - State Management: React useState / useMemo (with Zustand available in dependencies for future expansion)
- **Backend (Server):**
  - Runtime: Node.js (v18+) packaged via `pkg` for zero-dependency execution
  - Framework: Express.js (handling API routes for node CRUD operations and exporting)
  - Database: SQLite (via `better-sqlite3` for high-performance synchronous operations)
  - ORM: Drizzle ORM (for type-safe schema definitions and migrations)
- **Extension:** A Chrome Extension that communicates with the local server to clip active web pages.

## Core Features & Implementation

### 1. The Spatial Canvas (Infinite Panning & Zooming)
The canvas is implemented entirely in React using `framer-motion` for fluid drag and drop constraints. The viewport state (pan X/Y, zoom level) is continually saved to `localStorage` to ensure persistence across sessions. Elements on the canvas are mapped to standard Cartesian coordinates.

### 2. Node Capture System (Ctrl+V)
A global `paste` event listener intercepts clipboard data. When a user pastes content, the app classifies it (e.g. `link` if it starts with 'http', otherwise `note`). The backend then receives the text and generates a natural language summary to represent the node in the UI.

### 3. Smart Auto-Connect Algorithm
Whenever a new node is created, the Express server executes a text-processing pipeline:
1. Tokenizes the new node's text.
2. Removes common stop-words and filters words shorter than 3 characters.
3. Compares the word set against all existing nodes using the **Jaccard Similarity Index** (Intersection over Union).
4. If similarity exceeds 30%, it automatically inserts a relationship edge in the `connections` SQLite table.

### 4. Data Persistence & Export
Because it's designed to be local-first, the database is a single `data.db` SQLite file operating in WAL (Write-Ahead Logging) mode for concurrency. Users can export their entire canvas to a ZIP file containing markdown files (with YAML frontmatter) for interoperability with tools like Obsidian or Notion.

## File Structure
- `/src`: Frontend React application. Contains `App.tsx` (the core canvas and UI overlay logic).
- `/server`: Node.js Express server and Drizzle ORM definitions (`index.ts`, `schema.ts`).
- `/extension`: The Chrome extension manifest and background scripts.
- `/dist`: The bundled production output for both the client (`dist/public`) and the server (`dist/index.cjs`).

## Future Roadmap (Phases)
- **Phase 1-3:** Addressed core capture mechanics, persistence, and focus modes.
- **Phase 4:** UI/UX Polish, Context Menus, Onboarding sequences.
- **Phase 5:** Electron/Tauri migration for a true native app experience (currently running via local Node server wrapped in a batch script).
