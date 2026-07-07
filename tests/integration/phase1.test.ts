import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../server/index.js';

describe('Phase 1: Backend and API Tests', () => {

  it('/api/status health test', async () => {
    const res = await request(app).get('/api/status');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('CORS extension POST test', async () => {
    const res = await request(app)
      .options('/api/nodes')
      .set('Origin', 'chrome-extension://someid')
      .set('Access-Control-Request-Method', 'POST');
    
    expect(res.headers['access-control-allow-origin']).toBe('*');
  });

  it('invalid paste rejection test (missing required fields)', async () => {
    const res = await request(app)
      .post('/api/nodes')
      .set('Content-Type', 'application/json')
      .send({});
      
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('missing');
  });
  
  it('Ctrl+V URL capture test (backend simulation)', async () => {
    const res = await request(app)
      .post('/api/nodes')
      .set('Content-Type', 'application/json')
      .send({ type: 'link', title: 'Test Link', url: 'https://example.com' });
      
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
  });

  it('database persistence test (data survives in sqlite)', async () => {
    const res = await request(app).get('/api/nodes');
    expect(res.status).toBe(200);
    const nodes = res.body;
    expect(nodes.length).toBeGreaterThan(0);
    const linkNode = nodes.find(n => n.url === 'https://example.com');
    expect(linkNode).toBeDefined();
  });
});
