process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../../app');
const { computeMetrics } = require('../../services/analyticsService');

describe('M5 Payments, Invoices & Analytics', () => {
  it('computes MRR, ARR, ARPU, and churn accurately including zero-denominator handling', () => {
    const empty = computeMetrics({ activePayingSubs: [], startingPayingCustomers: 0, lostPayingCustomers: 0 });
    expect(empty.mrrPaise).toBe(0);
    expect(empty.arrPaise).toBe(0);
    expect(empty.arpuPaise).toBeNull();
    expect(empty.churnRatePercent).toBeNull();

    const populated = computeMetrics({
      activePayingSubs: [{ priceSnapshotPaise: 49900 }, { priceSnapshotPaise: 99900 }],
      startingPayingCustomers: 10,
      lostPayingCustomers: 1,
    });
    expect(populated.mrrPaise).toBe(149800);
    expect(populated.arrPaise).toBe(1797600);
    expect(populated.arpuPaise).toBe(74900);
    expect(populated.churnRatePercent).toBe(10);
  });

  it('denies unauthenticated access to /api/payments/history, /api/invoices, /api/admin/dashboard', async () => {
    const [payRes, invRes, admRes] = await Promise.all([
      request(app).get('/api/payments/history'),
      request(app).get('/api/invoices'),
      request(app).get('/api/admin/dashboard'),
    ]);
    expect(payRes.status).toBe(401);
    expect(invRes.status).toBe(401);
    expect(admRes.status).toBe(401);
  });
});
