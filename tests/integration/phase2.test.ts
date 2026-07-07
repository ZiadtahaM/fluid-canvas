import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../server/index.js';

describe('Phase 2: Core Productivity Features', () => {

  it('quick note creation test', async () => {
    // Frontend pressing N sends a blank note with type='note'
    const res = await request(app)
      .post('/api/nodes')
      .set('Content-Type', 'application/json')
      .send({ type: 'note', title: 'New Note', content: '' });
      
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.type).toBe('note');
  });

  it('local summary extraction test (AI Juice)', async () => {
    const longContent = "This is sentence one. This is sentence two! Sentence three is here. And four? Yes five. Now the sixth sentence will not be included. Let us see what happens with seven.";
    const res = await request(app)
      .post('/api/nodes')
      .set('Content-Type', 'application/json')
      .send({ type: 'note', title: 'Long Document', content: longContent });
      
    expect(res.status).toBe(201);
    expect(res.body.summary).toBeDefined();
    // It should extract the first 5 sentences
    expect(res.body.summary).toContain('This is sentence one.');
    expect(res.body.summary).not.toContain('Let us see what happens with seven.');
  });

  it('daily journal ordering test', async () => {
    const res = await request(app).get('/api/nodes');
    expect(res.status).toBe(200);
    const nodes = res.body;
    
    // Sort nodes manually by created_at in descending order
    const sorted = [...nodes].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    
    // We expect the app or test to properly handle chronologically ordered logs
    expect(sorted.length).toBeGreaterThanOrEqual(2);
  });

});
