const aiService = require('../services/aiService');

async function chat(req, res, next) {
  try {
    const data = await aiService.chatSupport(req.user.id, req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function listSessions(req, res, next) {
  try {
    const sessions = await aiService.listSessions(req.user.id);
    res.status(200).json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

async function ingestKnowledge(req, res, next) {
  try {
    const doc = await aiService.ingestDocument(req.body);
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
}

async function recommendPlan(req, res, next) {
  try {
    const data = aiService.recommendPlanDeterministic(req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { chat, listSessions, ingestKnowledge, recommendPlan };
