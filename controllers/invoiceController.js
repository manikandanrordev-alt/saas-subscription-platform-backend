const invoiceService = require('../services/invoiceService');

async function list(req, res, next) {
  try {
    const items = await invoiceService.listInvoices(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const invoice = await invoiceService.getInvoice(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
}

async function download(req, res, next) {
  try {
    const invoice = await invoiceService.getInvoice(req.user.id, req.params.id);
    invoiceService.streamInvoicePdf(invoice, res);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, download };
