const paymentService = require('../services/paymentService');

async function createOrder(req, res, next) {
  try {
    const order = await paymentService.createOrder(req.user.id, req.body);
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

async function verify(req, res, next) {
  try {
    const result = await paymentService.verifyMockPayment(req.user.id, req.body);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function history(req, res, next) {
  try {
    const items = await paymentService.listPaymentHistory(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, verify, history };
