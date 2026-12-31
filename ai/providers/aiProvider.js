const env = require('../../config/env');

async function embed(text) {
  if (env.isTest || process.env.AI_ENABLED !== 'true') {
    // Deterministic 8-dim test embedding
    const seed = text.length % 10;
    return Array.from({ length: 8 }, (_, i) => Number(((seed + i) / 20).toFixed(3)));
  }
  throw new Error('Live AI provider requires AI_API_KEY configuration');
}

async function generate({ systemPrompt, userPrompt, retrievedChunks }) {
  if (env.isTest || process.env.AI_ENABLED !== 'true') {
    if (!retrievedChunks || retrievedChunks.length === 0) {
      return {
        answer: 'I do not have enough published documentation to answer that question.',
        citations: [],
        status: 'insufficient_context',
      };
    }
    const top = retrievedChunks[0];
    return {
      answer: `Based on ${top.title}: ${top.text.slice(0, 140)}`,
      citations: [
        {
          sourceId: top.documentId.toString(),
          title: top.title,
          section: top.section,
          version: top.version,
          chunkId: top._id.toString(),
        },
      ],
      status: 'grounded',
    };
  }
  throw new Error('Live AI provider requires AI_API_KEY configuration');
}

module.exports = { embed, generate };
