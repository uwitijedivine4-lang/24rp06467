const express = require('express');
const { Student, Option, Department, Project, Supervisor } = require('../models');
const { setSessionCookie } = require('../utils/auth');
const { requireProgram } = require('../middleware/authMiddleware');
const { renderProgramLoginPage, renderProgramDashboard } = require('../views/programView');

const router = express.Router();

const PROGRAM_USER = process.env.PROGRAM_USER || 'coordinator';
const PROGRAM_PASSWORD = process.env.PROGRAM_PASSWORD || 'fyp2026';


router.get('/program/login', (req, res) => {
  res.send(
    renderProgramLoginPage({
      currentUser: req.currentUser,
      error: req.query.error,
    })
  );
});


router.post('/program/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== PROGRAM_USER || password !== PROGRAM_PASSWORD) {
    return res.redirect('/program/login?error=' + encodeURIComponent('Invalid Program Coordinator credentials.'));
  }

  setSessionCookie(res, {
    role: 'program',
    id: 'coordinator',
    name: 'Program Coordinator',
  });

  res.redirect('/program?success=' + encodeURIComponent('Logged in as Program Coordinator.'));
});


router.get('/program', requireProgram, async (req, res) => {
  const [projects, options, departments] = await Promise.all([
    Project.findAll({
      include: [{ model: Student }, { model: Option }, { model: Supervisor }],
      order: [['ProjectCode', 'DESC']],
    }),
    Option.findAll({ order: [['OptionName', 'ASC']] }),
    Department.findAll({ order: [['DepartmentName', 'ASC']] }),
  ]);

  res.send(
    renderProgramDashboard({
      currentUser: req.currentUser,
      projects,
      options,
      departments,
      success: req.query.success,
      error: req.query.error,
    })
  );
});


router.post('/program/projects/:code/approve', requireProgram, async (req, res) => {
  const project = await Project.findByPk(req.params.code);
  if (!project) {
    return res.redirect('/program?error=' + encodeURIComponent('Project not found.'));
  }

  await project.update({ ProjectStatus: 'Approved' });
  res.redirect('/program?success=' + encodeURIComponent(`Project ${project.ProjectCode} has been approved.`));
});


router.post('/program/projects/:code/complete', requireProgram, async (req, res) => {
  const project = await Project.findByPk(req.params.code);
  if (!project) {
    return res.redirect('/program?error=' + encodeURIComponent('Project not found.'));
  }

  await project.update({ ProjectStatus: 'Completed' });
  res.redirect('/program?success=' + encodeURIComponent(`Project ${project.ProjectCode} marked as Completed!`));
});

router.post('/program/projects/:code/assign-supervisor', requireProgram, async (req, res) => {
  const project = await Project.findByPk(req.params.code);
  if (!project) {
    return res.redirect('/program?error=' + encodeURIComponent('Project not found.'));
  }

  const email = (req.body.SupervisorEmail || '').trim();
  const firstName = (req.body.SpervisorFirstName || '').trim();
  const lastName = (req.body.SupervisorLastName || '').trim();
  const phone = (req.body.SpervisorPhoneNumber || '').trim();

  if (!email || !firstName || !lastName || !phone) {
    return res.redirect('/program?error=' + encodeURIComponent('Please fill in all supervisor details.'));
  }

  await Supervisor.update(
    { ProjectCode: null },
    { where: { ProjectCode: project.ProjectCode } }
  );

  const existingSupervisor = await Supervisor.findByPk(email);
  if (existingSupervisor) {
    await existingSupervisor.update({
      SpervisorFirstName: firstName,
      SupervisorLastName: lastName,
      SpervisorPhoneNumber: phone,
      ProjectCode: project.ProjectCode,
    });
  } else {
    await Supervisor.create({
      SupervisorEmail: email,
      SpervisorFirstName: firstName,
      SupervisorLastName: lastName,
      SpervisorPhoneNumber: phone,
      ProjectCode: project.ProjectCode,
    });
  }

  if (project.ProjectStatus === 'Pending') {
    await project.update({ ProjectStatus: 'Approved' });
  }

  res.redirect(
    '/program?success=' +
      encodeURIComponent(`Supervisor ${firstName} ${lastName} assigned to ${project.ProjectCode}.`)
  );
});

router.post('/program/options', requireProgram, async (req, res) => {
  const code = (req.body.OptionCode || '').trim();
  const name = (req.body.OptionName || '').trim();

  if (!code || !name) {
    return res.redirect('/program?error=' + encodeURIComponent('Option Code and Option Name are required.'));
  }

  const existing = await Option.findByPk(code);
  if (existing) {
    return res.redirect('/program?error=' + encodeURIComponent(`Option "${code}" already exists.`));
  }

  await Option.create({ OptionCode: code, OptionName: name, StudnetRegNumber: null });
  res.redirect('/program?success=' + encodeURIComponent(`Option "${name}" added.`));
});

router.post('/program/departments', requireProgram, async (req, res) => {
  const code = (req.body.DepartmentCode || '').trim();
  const name = (req.body.DepartmentName || '').trim();
  const optionCode = (req.body.OptionCode || '').trim();

  if (!code || !name || !optionCode) {
    return res.redirect('/program?error=' + encodeURIComponent('All department fields are required.'));
  }

  const existing = await Department.findByPk(code);
  if (existing) {
    return res.redirect('/program?error=' + encodeURIComponent(`Department "${code}" already exists.`));
  }

  await Department.create({
    DepartmentCode: code,
    DepartmentName: name,
    OptionCode: optionCode,
  });

  res.redirect('/program?success=' + encodeURIComponent(`Department "${name}" added.`));
});

module.exports = router;
