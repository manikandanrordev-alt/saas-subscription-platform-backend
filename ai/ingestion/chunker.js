const crypto = require('crypto');

function computeChecksum(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function chunkText(text, maxChars = 1800, overlap = 200) {
  const paragraphs = text.split(/\n\s*\n/).filter(Boolean);
  const chunks = [];
  let current = '';

  for (const para of paragraphs) {
    if ((current + '\n\n' + para).length > maxChars && current.length > 0) {
      chunks.push(current.trim());
      current = current.slice(-overlap) + '\n\n' + para;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

module.exports = { computeChecksum, chunkText };
