const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const { assertProjectLimit } = require('./entitlementService');

async function listProjects(userId) {
  return Project.find({ userId }).sort({ createdAt: -1 });
}

async function createProject(userId, data) {
  await assertProjectLimit(userId);
  return Project.create({ userId, name: data.name, description: data.description || '' });
}

async function updateProject(userId, projectId, data) {
  const project = await Project.findOneAndUpdate(
    { _id: projectId, userId },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  return project;
}

async function deleteProject(userId, projectId) {
  const project = await Project.findOneAndDelete({ _id: projectId, userId });
  if (!project) throw new AppError('Project not found', 404, 'NOT_FOUND');
  return project;
}

module.exports = { listProjects, createProject, updateProject, deleteProject };
