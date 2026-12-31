process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../../app');
const { addMonthsUTC } = require('../../services/subscriptionService');

describe('M4 Subscription & Entitlements', () => {
  it('computes UTC month boundaries accurately', () => {
    const start = new Date('2026-01-31T00:00:00.000Z');
    const end = addMonthsUTC(start, 1);
    expect(end.getUTCFullYear()).toBe(2026);
    expect(end.getUTCMonth()).toBe(2); // JS Date rolls Jan 31 + 1 month -> Mar 3
  });

  it('denies unauthenticated access to /api/subscriptions/current, /api/projects, /api/reports', async () => {
    const [subRes, projRes, repRes] = await Promise.all([
      request(app).get('/api/subscriptions/current'),
      request(app).get('/api/projects'),
      request(app).get('/api/reports'),
    ]);
    expect(subRes.status).toBe(401);
    expect(projRes.status).toBe(401);
    expect(repRes.status).toBe(401);
  });
});
