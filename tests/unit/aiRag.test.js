process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../../app');
const { computeChecksum, chunkText } = require('../../ai/ingestion/chunker');
const { generate } = require('../../ai/providers/aiProvider');
const { recommendPlanDeterministic } = require('../../services/aiService');

describe('M7 & M8 RAG & Advanced AI', () => {
  it('recommends plans deterministically without autonomous checkout', () => {
    const pro = recommendPlanDeterministic({ currentPlanKey: 'free', neededProjects: 20, neededReports: 100 });
    expect(pro.recommendedKey).toBe('professional');
    expect(pro.requiresUserCheckout).toBe(true);
  });
  it('chunks text deterministically and computes stable checksums', () => {
    const text = 'Paragraph one about billing.\n\nParagraph two about cancellation.';
    const chunks = chunkText(text, 40, 10);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    expect(computeChecksum(text)).toBe(computeChecksum(text));
  });

  it('returns insufficient_context when no retrieved chunks match', async () => {
    const res = await generate({ systemPrompt: 'sys', userPrompt: 'q', retrievedChunks: [] });
    expect(res.status).toBe('insufficient_context');
    expect(res.citations).toEqual([]);
  });

  it('denies unauthenticated access to /api/ai/chat and /api/ai/sessions', async () => {
    const [chatRes, sessRes] = await Promise.all([
      request(app).post('/api/ai/chat').send({ message: 'hello' }),
      request(app).get('/api/ai/sessions'),
    ]);
    expect(chatRes.status).toBe(401);
    expect(sessRes.status).toBe(401);
  });
});
