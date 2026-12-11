const { escapeHtml, renderStatusBadge, renderLayout } = require('./layout');

function renderSupervisorLoginPage({ currentUser, error }) {
  const content = `
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h2 class="h4 fw-bold text-rp-green mb-1">Supervisor Login</h2>
            <p class="text-muted mb-4">
              Enter the Supervisor Email assigned to you by the Program Coordinator.
            </p>

            <form method="POST" action="/supervisor/login">
              <div class="mb-4">
                <label class="form-label fw-semibold" for="SupervisorEmail">Supervisor Email</label>
                <input class="form-control" type="email" id="SupervisorEmail" name="SupervisorEmail" placeholder="supervisor@rp.ac.rw" required />
              </div>
              <button type="submit" class="btn btn-primary w-100">Open Assigned Project</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Supervisor Login',
    currentUser,
    error,
    content,
  });
}

function renderSupervisorDashboard({ currentUser, supervisor, project, messages, success, error }) {
  if (!project) {
    const content = `
      <div class="card border-0 shadow-sm">
        <div class="card-body p-4">
          <h2 class="h4 fw-bold text-rp-green mb-2">Supervisor Portal</h2>
          <p>Welcome, <strong>${escapeHtml(supervisor.SpervisorFirstName)} ${escapeHtml(supervisor.SupervisorLastName)}</strong>.</p>
          <p class="text-muted mb-0">You do not have a project assigned yet. Please check with the Program Coordinator.</p>
        </div>
      </div>
    `;
    return renderLayout({
      title: 'Supervisor Portal',
      currentUser,
      success,
      error,
      content,
    });
  }

  const studentInfo = project.Student
    ? `${project.Student.StudentFirstName} ${project.Student.StudentLastName} (${project.Student.StudentRegNumber}) &mdash; ${project.Student.StudentEmail}, ${project.Student.StudentPhoneNumber}`
    : 'Not linked';

  const messageItems =
    messages.length === 0
      ? `<p class="text-muted">No messages yet. Start interacting with the student below!</p>`
      : messages
          .map((msg) => {
            const roleClass = msg.SenderRole === 'Supervisor' ? 'message-supervisor' : 'message-student';
            const timeText = msg.SentAt ? new Date(msg.SentAt).toLocaleString() : '';
            return `
              <div class="p-3 rounded border mb-2 ${roleClass}">
                <div class="small fw-semibold text-secondary mb-1">${escapeHtml(msg.SenderRole)} &mdash; ${escapeHtml(msg.SenderName)} (${escapeHtml(timeText)})</div>
                <div>${escapeHtml(msg.MessageText)}</div>
              </div>
            `;
          })
          .join('');

  const content = `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <h2 class="h4 fw-bold text-rp-green mb-0">Supervisor Portal &mdash; ${escapeHtml(supervisor.SpervisorFirstName)} ${escapeHtml(supervisor.SupervisorLastName)}</h2>
          <div>${renderStatusBadge(project.ProjectStatus)}</div>
        </div>
        <p class="text-muted small mb-0">Email: ${escapeHtml(supervisor.SupervisorEmail)} &bull; Phone: ${escapeHtml(supervisor.SpervisorPhoneNumber)}</p>
      </div>
    </div>

    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h3 class="h5 fw-bold text-rp-green mb-3">Assigned Project: ${escapeHtml(project.ProjectCode)} &mdash; ${escapeHtml(project.ProjectName)}</h3>
        <p><strong>Student:</strong> ${escapeHtml(studentInfo)}</p>
        <p><strong>Problems:</strong><br />${escapeHtml(project.ProjectProblems)}</p>
        <p><strong>Solutions:</strong><br />${escapeHtml(project.ProjectSolutions)}</p>
        <p><strong>Abstract:</strong><br />${escapeHtml(project.ProjectAbstract)}</p>
        <p class="mb-1"><strong>Dissertation Book:</strong> ${escapeHtml(project.ProjectDissertation || 'Pending submission')}</p>
        <p class="mb-3"><strong>Source Codes:</strong> ${escapeHtml(project.ProjectSourceCodes || 'Pending submission')}</p>

        ${
          project.ProjectStatus !== 'Completed'
            ? `
              <form method="POST" action="/supervisor/projects/${encodeURIComponent(project.ProjectCode)}/complete">
                <button type="submit" class="btn btn-success">Mark Project as Completed</button>
              </form>
            `
            : `<div class="alert alert-success mb-0">This project is marked <strong>Completed</strong> and ready for follow-up &amp; promotion.</div>`
        }
      </div>
    </div>

    <div class="card border-0 shadow-sm">
      <div class="card-body p-4">
        <h3 class="h5 fw-bold text-rp-green mb-1">Direct Interaction with Student</h3>
        <p class="text-muted small mb-3">Give feedback during development and verify final deliverables upon project completion.</p>
        <div class="mb-3">
          ${messageItems}
        </div>

        <form method="POST" action="/supervisor/projects/${encodeURIComponent(project.ProjectCode)}/messages">
          <div class="mb-3">
            <label class="form-label fw-semibold" for="MessageText">Message to Student</label>
            <textarea class="form-control" rows="3" id="MessageText" name="MessageText" placeholder="Write feedback, review notes, or completion follow-up..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Send Message</button>
        </form>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Supervisor Portal',
    currentUser,
    success,
    error,
    content,
  });
}

module.exports = {
  renderSupervisorLoginPage,
  renderSupervisorDashboard,
};
