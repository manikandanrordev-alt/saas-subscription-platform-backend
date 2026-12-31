const KnowledgeChunk = require('../../models/KnowledgeChunk');

async function retrievePublishedChunks({ userId, queryText, k = 5 }) {
  // Enforce status: 'published' and ownership/public scope inside retrieval
  const filter = {
    status: 'published',
    $or: [{ ownerId: null }, { ownerId: userId }],
  };
  const candidates = await KnowledgeChunk.find(filter).limit(50);
  const terms = queryText.toLowerCase().split(/\s+/).filter((t) => t.length > 2);

  const scored = candidates.map((chunk) => {
    const lower = chunk.text.toLowerCase();
    const score = terms.reduce((acc, term) => (lower.includes(term) ? acc + 1 : acc), 0);
    return { chunk, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((s) => s.chunk);
}

module.exports = { retrievePublishedChunks };
