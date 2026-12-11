const express = require('express');
const { Op } = require('sequelize');
const { Student, Option, Department, Project, Supervisor, ProjectMessage } = require('../models');
const { requireStudent } = require('../middleware/authMiddleware');
const {
  renderStudentDashboard,
  renderSearchProjectsPage,
  renderProjectFormPage,
  renderProjectDetailPage,
} = require('../views/studentView');

const router = express.Router();

router.get('/dashboard', requireStudent, async (req, res) => {
  const student = await Student.findByPk(req.currentUser.id);
  if (!student) {
    return res.redirect('/logout');
  }

  const projects = await Project.findAll({
    where: { StudentRegNumber: student.StudentRegNumber },
    include: [{ model: Option }, { model: Supervisor }],
    order: [['ProjectCode', 'DESC']],
  });

  res.send(
    renderStudentDashboard({
      currentUser: req.currentUser,
      student,
      projects,
      success: req.query.success,
      error: req.query.error,
    })
  );
});

router.get('/projects/search', async (req, res) => {
  if (!req.currentUser) {
    if (req.query.ajax === '1') {
      return res.status(401).json({ error: 'Please log in to search projects.' });
    }
    return res.redirect('/login?error=' + encodeURIComponent('Please log in to search projects.'));
  }

  const query = (req.query.q || '').trim();
  const whereClause = query
    ? {
        [Op.or]: [
          { ProjectCode: { [Op.like]: `%${query}%` } },
          { ProjectName: { [Op.like]: `%${query}%` } },
          { ProjectProblems: { [Op.like]: `%${query}%` } },
          { ProjectSolutions: { [Op.like]: `%${query}%` } },
          { ProjectAbstract: { [Op.like]: `%${query}%` } },
        ],
      }
    : {};

  const projects = await Project.findAll({
    where: whereClause,
    include: [
      {
        model: Option,
        include: [{ model: Department }],
      },
    ],
    order: [['ProjectCode', 'DESC']],
  });

  if (req.query.ajax === '1') {
    return res.json({ query, projects });
  }

  res.send(
    renderSearchProjectsPage({
      currentUser: req.currentUser,
      query,
      projects,
      success: req.query.success,
      error: req.query.error,
    })
  );
});

router.get('/projects/new', requireStudent, async (req, res) => {
  const options = await Option.findAll({
    include: [{ model: Department }],
    order: [['OptionName', 'ASC']],
  });

  const count = await Project.count();
  const suggestedCode = `PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

  res.send(
    renderProjectFormPage({
      currentUser: req.currentUser,
      mode: 'create',
      project: null,
      options,
      suggestedCode,
      error: req.query.error,
    })
  );
});


router.post('/projects/new', requireStudent, async (req, res) => {
  const {
    ProjectCode,
    OptionCode,
    ProjectName,
    ProjectProblems,
    ProjectSolutions,
    ProjectAbstract,
    ProjectDissertation,
    ProjectSourceCodes,
  } = req.body;

  const code = (ProjectCode || '').trim();
  if (!code || !OptionCode || !ProjectName || !ProjectProblems || !ProjectSolutions || !ProjectAbstract) {
    return res.redirect('/projects/new?error=' + encodeURIComponent('Please fill in all required proposal fields.'));
  }

  const existing = await Project.findByPk(code);
  if (existing) {
    return res.redirect('/projects/new?error=' + encodeURIComponent(`Project Code "${code}" already exists. Choose another.`));
  }

  await Project.create({
    ProjectCode: code,
    ProjectName: ProjectName.trim(),
    ProjectProblems: ProjectProblems.trim(),
    ProjectSolutions: ProjectSolutions.trim(),
    ProjectAbstract: ProjectAbstract.trim(),
    ProjectDissertation: (ProjectDissertation || '').trim() || 'Pending submission',
    ProjectSourceCodes: (ProjectSourceCodes || '').trim() || 'Pending submission',
    OptionCode,
    StudentRegNumber: req.currentUser.id,
    ProjectStatus: 'Pending',
  });


  const option = await Option.findByPk(OptionCode);
  if (option && !option.StudnetRegNumber) {
    await option.update({ StudnetRegNumber: req.currentUser.id });
  }

  res.redirect('/dashboard?success=' + encodeURIComponent('Project proposal submitted! It is Pending Program approval.'));
});


router.get('/projects/:code', async (req, res) => {
  if (!req.currentUser) {
    return res.redirect('/login?error=' + encodeURIComponent('Please log in to view project details.'));
  }

  const project = await Project.findByPk(req.params.code, {
    include: [
      { model: Student },
      { model: Option, include: [{ model: Department }] },
      { model: Supervisor },
    ],
  });

  if (!project) {
    return res.redirect('/projects/search?error=' + encodeURIComponent('Project not found.'));
  }

  const messages = await ProjectMessage.findAll({
    where: { ProjectCode: project.ProjectCode },
    order: [['SentAt', 'ASC']],
  });

  res.send(
    renderProjectDetailPage({
      currentUser: req.currentUser,
      project,
      messages,
      success: req.query.success,
      error: req.query.error,
    })
  );
});


router.get('/projects/:code/edit', requireStudent, async (req, res) => {
  const project = await Project.findByPk(req.params.code);

  if (!project || project.StudentRegNumber !== req.currentUser.id) {
    return res.redirect('/dashboard?error=' + encodeURIComponent('Project not found in your account.'));
  }

  if (project.ProjectStatus !== 'Pending') {
    return res.redirect(
      `/projects/${encodeURIComponent(project.ProjectCode)}?error=` +
        encodeURIComponent('You cannot modify a project after it has been approved.')
    );
  }

  const options = await Option.findAll({
    include: [{ model: Department }],
    order: [['OptionName', 'ASC']],
  });

  res.send(
    renderProjectFormPage({
      currentUser: req.currentUser,
      mode: 'edit',
      project,
      options,
      suggestedCode: project.ProjectCode,
      error: req.query.error,
    })
  );
});


router.post('/projects/:code/edit', requireStudent, async (req, res) => {
  const project = await Project.findByPk(req.params.code);

  if (!project || project.StudentRegNumber !== req.currentUser.id) {
    return res.redirect('/dashboard?error=' + encodeURIComponent('Project not found in your account.'));
  }

  if (project.ProjectStatus !== 'Pending') {
    return res.redirect(
      `/projects/${encodeURIComponent(project.ProjectCode)}?error=` +
        encodeURIComponent('Modification blocked: this project is already approved.')
    );
  }

  const {
    OptionCode,
    ProjectName,
    ProjectProblems,
    ProjectSolutions,
    ProjectAbstract,
    ProjectDissertation,
    ProjectSourceCodes,
  } = req.body;

  await project.update({
    OptionCode,
    ProjectName: (ProjectName || '').trim(),
    ProjectProblems: (ProjectProblems || '').trim(),
    ProjectSolutions: (ProjectSolutions || '').trim(),
    ProjectAbstract: (ProjectAbstract || '').trim(),
    ProjectDissertation: (ProjectDissertation || '').trim() || 'Pending submission',
    ProjectSourceCodes: (ProjectSourceCodes || '').trim() || 'Pending submission',
  });

  res.redirect(
    `/projects/${encodeURIComponent(project.ProjectCode)}?success=` +
      encodeURIComponent('Project proposal updated successfully!')
  );
});

router.post('/projects/:code/delete', requireStudent, async (req, res) => {
  const project = await Project.findByPk(req.params.code);

  if (!project || project.StudentRegNumber !== req.currentUser.id) {
    return res.redirect('/dashboard?error=' + encodeURIComponent('Project not found in your account.'));
  }

  if (project.ProjectStatus !== 'Pending') {
    return res.redirect(
      '/dashboard?error=' + encodeURIComponent('Deletion blocked: approved projects cannot be deleted.')
    );
  }

  await project.destroy();
  res.redirect('/dashboard?success=' + encodeURIComponent('Pending project proposal deleted.'));
});


router.post('/projects/:code/messages', requireStudent, async (req, res) => {
  const project = await Project.findByPk(req.params.code, {
    include: [{ model: Supervisor }],
  });

  if (!project || project.StudentRegNumber !== req.currentUser.id) {
    return res.redirect('/dashboard?error=' + encodeURIComponent('Project not found in your account.'));
  }

  if (!project.Supervisor) {
    return res.redirect(
      `/projects/${encodeURIComponent(project.ProjectCode)}?error=` +
        encodeURIComponent('A supervisor has not been assigned to this project yet.')
    );
  }

  const messageText = (req.body.MessageText || '').trim();
  if (!messageText) {
    return res.redirect(
      `/projects/${encodeURIComponent(project.ProjectCode)}?error=` +
        encodeURIComponent('Message cannot be empty.')
    );
  }

  await ProjectMessage.create({
    ProjectCode: project.ProjectCode,
    SenderRole: 'Student',
    SenderName: req.currentUser.name,
    MessageText: messageText,
  });

  res.redirect(
    `/projects/${encodeURIComponent(project.ProjectCode)}?success=` +
      encodeURIComponent('Message sent to supervisor!')
  );
});

module.exports = router;
