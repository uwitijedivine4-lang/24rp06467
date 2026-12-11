const express = require('express');
const { Supervisor, Project, Student, ProjectMessage } = require('../models');
const { setSessionCookie } = require('../utils/auth');
const { requireSupervisor } = require('../middleware/authMiddleware');
const { renderSupervisorLoginPage, renderSupervisorDashboard } = require('../views/supervisorView');

const router = express.Router();


router.get('/supervisor/login', (req, res) => {
  res.send(
    renderSupervisorLoginPage({
      currentUser: req.currentUser,
      error: req.query.error,
    })
  );
});


router.post('/supervisor/login', async (req, res) => {
  const email = (req.body.SupervisorEmail || '').trim();
  const supervisor = await Supervisor.findByPk(email);

  if (!supervisor) {
    return res.redirect(
      '/supervisor/login?error=' +
        encodeURIComponent('Supervisor email not found. Ask the Program Coordinator to assign you to a project first.')
    );
  }

  setSessionCookie(res, {
    role: 'supervisor',
    id: supervisor.SupervisorEmail,
    name: `${supervisor.SpervisorFirstName} ${supervisor.SupervisorLastName}`,
  });

  res.redirect('/supervisor?success=' + encodeURIComponent('Welcome to the Supervisor Portal!'));
});

router.get('/supervisor', requireSupervisor, async (req, res) => {
  const supervisor = await Supervisor.findByPk(req.currentUser.id);
  if (!supervisor) {
    return res.redirect('/logout');
  }

  let project = null;
  let messages = [];

  if (supervisor.ProjectCode) {
    project = await Project.findByPk(supervisor.ProjectCode, {
      include: [{ model: Student }],
    });

    if (project) {
      messages = await ProjectMessage.findAll({
        where: { ProjectCode: project.ProjectCode },
        order: [['SentAt', 'ASC']],
      });
    }
  }

  res.send(
    renderSupervisorDashboard({
      currentUser: req.currentUser,
      supervisor,
      project,
      messages,
      success: req.query.success,
      error: req.query.error,
    })
  );
});


router.post('/supervisor/projects/:code/messages', requireSupervisor, async (req, res) => {
  const supervisor = await Supervisor.findByPk(req.currentUser.id);
  if (!supervisor || supervisor.ProjectCode !== req.params.code) {
    return res.redirect('/supervisor?error=' + encodeURIComponent('You are not assigned to this project.'));
  }

  const messageText = (req.body.MessageText || '').trim();
  if (!messageText) {
    return res.redirect('/supervisor?error=' + encodeURIComponent('Message cannot be empty.'));
  }

  await ProjectMessage.create({
    ProjectCode: supervisor.ProjectCode,
    SenderRole: 'Supervisor',
    SenderName: `${supervisor.SpervisorFirstName} ${supervisor.SupervisorLastName}`,
    MessageText: messageText,
  });

  res.redirect('/supervisor?success=' + encodeURIComponent('Message sent to student!'));
});

router.post('/supervisor/projects/:code/complete', requireSupervisor, async (req, res) => {
  const supervisor = await Supervisor.findByPk(req.currentUser.id);
  if (!supervisor || supervisor.ProjectCode !== req.params.code) {
    return res.redirect('/supervisor?error=' + encodeURIComponent('You are not assigned to this project.'));
  }

  const project = await Project.findByPk(supervisor.ProjectCode);
  if (project) {
    await project.update({ ProjectStatus: 'Completed' });
  }

  res.redirect('/supervisor?success=' + encodeURIComponent('Project marked as Completed!'));
});

module.exports = router;
