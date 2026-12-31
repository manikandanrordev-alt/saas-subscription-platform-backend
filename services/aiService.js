const KnowledgeDocument = require('../models/KnowledgeDocument');
const KnowledgeChunk = require('../models/KnowledgeChunk');
const ChatSession = require('../models/ChatSession');
const ChatMessage = require('../models/ChatMessage');
const AIUsage = require('../models/AIUsage');
const { computeChecksum, chunkText } = require('../ai/ingestion/chunker');
const { embed, generate } = require('../ai/providers/aiProvider');
const { retrievePublishedChunks } = require('../ai/retrieval/retriever');
const { buildSupportPrompt } = require('../ai/prompts/supportPrompt');
const { getEntitlements, reserveMonthlyQuota, commitQuota, releaseQuota } = require('./entitlementService');

async function ingestDocument({ title, content, status = 'published', ownerId = null }) {
  const checksum = computeChecksum(`${title}:${content}`);
  const existing = await KnowledgeDocument.findOne({ checksum });
  if (existing) return existing;

  const doc = await KnowledgeDocument.create({ title, content, checksum, status, ownerId });
  const parts = chunkText(content);
  for (const part of parts) {
    const embedding = await embed(part);
    await KnowledgeChunk.create({
      documentId: doc._id,
      title: doc.title,
      version: doc.version,
      status: doc.status,
      ownerId,
      text: part,
      embedding,
    });
  }
  return doc;
}

async function chatSupport(userId, { sessionId, message }) {
  const { plan } = await getEntitlements(userId);
  const reservation = await reserveMonthlyQuota(userId, 'aiAnswers', plan.limits.aiAnswersPerMonth);

  try {
    let session = sessionId ? await ChatSession.findOne({ _id: sessionId, userId }) : null;
    if (!session) {
      session = await ChatSession.create({ userId, title: message.slice(0, 60) });
    }

    await ChatMessage.create({ sessionId: session._id, userId, role: 'user', text: message });

    const chunks = await retrievePublishedChunks({ userId, queryText: message, k: 5 });
    const { systemPrompt, userPrompt } = buildSupportPrompt({ question: message, chunks });
    const result = await generate({ systemPrompt, userPrompt, retrievedChunks: chunks });

    await ChatMessage.create({
      sessionId: session._id,
      userId,
      role: 'assistant',
      text: result.answer,
      citations: result.citations,
      status: result.status,
    });

    await AIUsage.create({ userId, feature: 'support_chat', model: 'adapter', status: 'success' });
    await commitQuota(reservation?._id);

    return {
      sessionId: session._id.toString(),
      answer: result.answer,
      citations: result.citations,
      status: result.status,
    };
  } catch (err) {
    await releaseQuota(reservation?._id);
    throw err;
  }
}

async function listSessions(userId) {
  return ChatSession.find({ userId }).sort({ updatedAt: -1 });
}

function recommendPlanDeterministic({ currentPlanKey, neededProjects, neededReports }) {
  if (neededProjects > 50 || neededReports > 500) {
    return { recommendedKey: 'enterprise', reason: 'Requested capacity exceeds Professional limits.', requiresUserCheckout: true };
  }
  if (neededProjects > 10 || neededReports > 50) {
    return { recommendedKey: 'professional', reason: 'Supports up to 50 projects, 500 reports, and AI summaries.', requiresUserCheckout: true };
  }
  if (neededProjects > 3 || neededReports > 10) {
    return { recommendedKey: 'starter', reason: 'Supports up to 10 projects and 50 monthly reports.', requiresUserCheckout: true };
  }
  return { recommendedKey: currentPlanKey || 'free', reason: 'Current Free tier covers your stated usage.', requiresUserCheckout: false };
}

module.exports = { ingestDocument, chatSupport, listSessions, recommendPlanDeterministic };
