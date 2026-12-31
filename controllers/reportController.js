const reportService = require('../services/reportService');

async function list(req, res, next) {
  try {
    const reports = await reportService.listReports(req.user.id);
    res.status(200).json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const report = await reportService.createReport(req.user.id, req.body);
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
}

async function exportOne(req, res, next) {
  try {
    const report = await reportService.exportReport(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, exportOne };
