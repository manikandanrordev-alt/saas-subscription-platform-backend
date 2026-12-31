const Invoice = require('../models/Invoice');
const AppError = require('../utils/AppError');

async function listInvoices(userId) {
  return Invoice.find({ userId }).sort({ issuedAt: -1 });
}

async function getInvoice(userId, invoiceId) {
  const invoice = await Invoice.findOne({ _id: invoiceId, userId });
  if (!invoice) throw new AppError('Invoice not found', 404, 'NOT_FOUND');
  return invoice;
}

function streamInvoicePdf(invoice, res) {
  const PDFDocument = require('pdfkit');
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
  doc.pipe(res);

  doc.fontSize(20).text('Subscription-Based SaaS Management Platform', { align: 'left' });
  doc.moveDown(0.5);
  doc.fontSize(12).text(`Invoice Number: ${invoice.invoiceNumber}`);
  doc.text(`Issued At (UTC): ${new Date(invoice.issuedAt).toISOString()}`);
  doc.text(`Customer: ${invoice.customerSnapshot?.name || ''} (${invoice.customerSnapshot?.email || ''})`);
  doc.text(`Plan: ${invoice.planSnapshot?.name || ''}`);
  doc.text(`Amount: INR ${(invoice.amountPaise / 100).toFixed(2)}`);
  doc.end();
}

module.exports = { listInvoices, getInvoice, streamInvoicePdf };
