const projectService = require('../services/projectService');

async function list(req, res, next) {
  try {
    const projects = await projectService.listProjects(req.user.id);
    res.status(200).json({ success: true, data: projects });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const project = await projectService.createProject(req.user.id, req.body);
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const project = await projectService.updateProject(req.user.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await projectService.deleteProject(req.user.id, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, update, remove };
