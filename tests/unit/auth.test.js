process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../../app');
const { assertPasswordPolicy } = require('../../security/authService');
const { signAccessToken, verifyAccessToken } = require('../../security/tokenService');

describe('M3 Backend Foundation & Security', () => {
  it('GET /api/health and /api/v1/health return 200', async () => {
    const res1 = await request(app).get('/api/health');
    const res2 = await request(app).get('/api/v1/health');
    expect(res1.status).toBe(200);
    expect(res1.body.success).toBe(true);
    expect(res2.status).toBe(200);
    expect(res2.body.success).toBe(true);
  });

  it('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nonexistent-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('enforces 12+ char password and 72-byte bcrypt limit', () => {
    expect(() => assertPasswordPolicy('short')).toThrow();
    expect(() => assertPasswordPolicy('a'.repeat(73))).toThrow();
    expect(() => assertPasswordPolicy('ValidPassword123!')).not.toThrow();
  });

  it('signs and verifies access JWT with issuer and audience', () => {
    const token = signAccessToken({ userId: 'u1', role: 'customer', sessionId: 's1' });
    const decoded = verifyAccessToken(token);
    expect(decoded.sub).toBe('u1');
    expect(decoded.role).toBe('customer');
    expect(decoded.sid).toBe('s1');
  });

  it('denies unauthenticated access to /api/auth/me and /api/admin/plans', async () => {
    const meRes = await request(app).get('/api/auth/me');
    const adminRes = await request(app).post('/api/admin/plans').send({});
    expect(meRes.status).toBe(401);
    expect(adminRes.status).toBe(401);
  });

  it('validates ObjectId params on /api/plans/:id', async () => {
    const res = await request(app).get('/api/plans/not-an-object-id');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});
