const Report = require('../models/Report');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { getEntitlements, reserveMonthlyQuota, commitQuota, releaseQuota } = require('./entitlementService');

async function listReports(userId) {
  return Report.find({ userId }).sort({ createdAt: -1 });
}

async function createReport(userId, { projectId, title, reportType }) {
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');

  const { plan } = await getEntitlements(userId);
  const reservation = await reserveMonthlyQuota(userId, 'reports', plan.limits.reportsPerMonth);

  try {
    const report = await Report.create({
      userId,
      projectId,
      title,
      reportType: reportType || 'summary',
      data: { projectName: project.name, generatedAt: new Date().toISOString() },
    });
    await commitQuota(reservation?._id);
    return report;
  } catch (err) {
    await releaseQuota(reservation?._id);
    throw err;
  }
}

async function exportReport(userId, reportId) {
  const { plan } = await getEntitlements(userId);
  if (!plan.features.reportExport) {
    throw new AppError('Report export requires Professional or Enterprise plan', 403, 'FEATURE_NOT_INCLUDED');
  }
  const report = await Report.findOne({ _id: reportId, userId });
  if (!report) throw new AppError('Report not found', 404, 'NOT_FOUND');
  return report;
}

module.exports = { listReports, createReport, exportReport };
