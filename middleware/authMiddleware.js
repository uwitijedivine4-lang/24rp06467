const { getSessionFromRequest } = require('../utils/auth');


function attachCurrentUser(req, res, next) {
  req.currentUser = getSessionFromRequest(req);
  next();
}


function requireStudent(req, res, next) {
  if (!req.currentUser || req.currentUser.role !== 'student') {
    return res.redirect('/login?error=' + encodeURIComponent('Please log in with your Student Registration Number first.'));
  }
  next();
}

function requireProgram(req, res, next) {
  if (!req.currentUser || req.currentUser.role !== 'program') {
    return res.redirect('/program/login?error=' + encodeURIComponent('Please log in as Program Coordinator.'));
  }
  next();
}


function requireSupervisor(req, res, next) {
  if (!req.currentUser || req.currentUser.role !== 'supervisor') {
    return res.redirect('/supervisor/login?error=' + encodeURIComponent('Please log in with your Supervisor Email.'));
  }
  next();
}

module.exports = {
  attachCurrentUser,
  requireStudent,
  requireProgram,
  requireSupervisor,
};
