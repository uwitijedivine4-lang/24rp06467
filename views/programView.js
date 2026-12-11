const { escapeHtml, renderStatusBadge, renderLayout } = require('./layout');

function renderProgramLoginPage({ currentUser, error }) {
  const content = `
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h2 class="h4 fw-bold text-rp-green mb-1">Program Coordinator Login</h2>
            <p class="text-muted mb-3">
              Log in to approve student project proposals, assign supervisors, and mark completed innovations.
            </p>
            <div class="alert alert-info small">
              <strong>Default Demo Credentials:</strong><br />
              Username: <code>coordinator</code><br />
              Password: <code>fyp2026</code>
            </div>

            <form method="POST" action="/program/login">
              <div class="mb-3">
                <label class="form-label fw-semibold" for="username">Username</label>
                <input class="form-control" type="text" id="username" name="username" value="coordinator" required />
              </div>
              <div class="mb-4">
                <label class="form-label fw-semibold" for="password">Password</label>
                <input class="form-control" type="password" id="password" name="password" required />
              </div>
              <button type="submit" class="btn btn-primary w-100">Login as Program Coordinator</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Program Login',
    currentUser,
    error,
    content,
  });
}

function renderProgramDashboard({ currentUser, projects, options, departments, success, error }) {
  const projectCards =
    projects.length === 0
      ? `<p class="text-muted">No projects have been submitted yet.</p>`
      : projects
          .map((proj) => {
            const studentLabel = proj.Student
              ? `${proj.Student.StudentFirstName} ${proj.Student.StudentLastName} (${proj.Student.StudentRegNumber})`
              : 'Sample / External Record';

            const optionLabel = proj.Option
              ? `${proj.Option.OptionName} (${proj.Option.OptionCode})`
              : proj.OptionCode;

            const supervisorBlock = proj.Supervisor
              ? `<p class="mb-2"><strong>Assigned Supervisor:</strong> ${escapeHtml(proj.Supervisor.SpervisorFirstName)} ${escapeHtml(proj.Supervisor.SupervisorLastName)} (${escapeHtml(proj.Supervisor.SupervisorEmail)}, ${escapeHtml(proj.Supervisor.SpervisorPhoneNumber)})</p>`
              : `<p class="text-muted mb-2">No supervisor assigned yet.</p>`;

            return `
              <div class="card border-0 shadow-sm mb-3">
                <div class="card-body p-4">
                  <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <h3 class="h5 fw-bold text-rp-green mb-0">${escapeHtml(proj.ProjectCode)} &mdash; ${escapeHtml(proj.ProjectName)}</h3>
                    <div>${renderStatusBadge(proj.ProjectStatus)}</div>
                  </div>
                  <p class="small text-secondary mb-2"><strong>Student:</strong> ${escapeHtml(studentLabel)} &bull; <strong>Option:</strong> ${escapeHtml(optionLabel)}</p>
                  <p class="mb-1"><strong>Problems:</strong> ${escapeHtml(proj.ProjectProblems)}</p>
                  <p class="mb-2"><strong>Solutions:</strong> ${escapeHtml(proj.ProjectSolutions)}</p>
                  ${supervisorBlock}

                  <div class="d-flex flex-wrap gap-2 mb-3">
                    ${
                      proj.ProjectStatus === 'Pending'
                        ? `<form method="POST" action="/program/projects/${encodeURIComponent(proj.ProjectCode)}/approve" class="d-inline">
                             <button type="submit" class="btn btn-primary btn-sm">Approve Project</button>
                           </form>`
                        : ''
                    }
                    ${
                      proj.ProjectStatus === 'Approved'
                        ? `<form method="POST" action="/program/projects/${encodeURIComponent(proj.ProjectCode)}/complete" class="d-inline">
                             <button type="submit" class="btn btn-success btn-sm">Mark as Completed (Promote)</button>
                           </form>`
                        : ''
                    }
                    <a class="btn btn-outline-secondary btn-sm" href="/projects/${encodeURIComponent(proj.ProjectCode)}">View Full Details</a>
                  </div>

                  <details class="border rounded p-3 bg-light">
                    <summary class="fw-semibold text-rp-green" style="cursor: pointer;">Assign / Update Supervisor for ${escapeHtml(proj.ProjectCode)}</summary>
                    <form method="POST" action="/program/projects/${encodeURIComponent(proj.ProjectCode)}/assign-supervisor" class="mt-3">
                      <div class="row g-3 mb-2">
                        <div class="col-md-6">
                          <label class="form-label small fw-semibold">Supervisor Email (PK)</label>
                          <input class="form-control form-control-sm" type="email" name="SupervisorEmail" value="${escapeHtml(proj.Supervisor ? proj.Supervisor.SupervisorEmail : '')}" placeholder="supervisor@rp.ac.rw" required />
                        </div>
                        <div class="col-md-6">
                          <label class="form-label small fw-semibold">Phone Number</label>
                          <input class="form-control form-control-sm" type="text" name="SpervisorPhoneNumber" value="${escapeHtml(proj.Supervisor ? proj.Supervisor.SpervisorPhoneNumber : '')}" placeholder="0788123456" required />
                        </div>
                      </div>
                      <div class="row g-3 mb-3">
                        <div class="col-md-6">
                          <label class="form-label small fw-semibold">First Name</label>
                          <input class="form-control form-control-sm" type="text" name="SpervisorFirstName" value="${escapeHtml(proj.Supervisor ? proj.Supervisor.SpervisorFirstName : '')}" required />
                        </div>
                        <div class="col-md-6">
                          <label class="form-label small fw-semibold">Last Name</label>
                          <input class="form-control form-control-sm" type="text" name="SupervisorLastName" value="${escapeHtml(proj.Supervisor ? proj.Supervisor.SupervisorLastName : '')}" required />
                        </div>
                      </div>
                      <button type="submit" class="btn btn-primary btn-sm">Assign Supervisor to Project</button>
                    </form>
                  </details>
                </div>
              </div>
            `;
          })
          .join('');

  const optionSelect = options
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.OptionCode)}">${escapeHtml(opt.OptionName)} (${escapeHtml(opt.OptionCode)})</option>`
    )
    .join('');

  const deptRows = departments
    .map(
      (d) => `
      <tr>
        <td>${escapeHtml(d.DepartmentCode)}</td>
        <td>${escapeHtml(d.DepartmentName)}</td>
        <td>${escapeHtml(d.OptionCode)}</td>
      </tr>
    `
    )
    .join('');

  const content = `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h2 class="h4 fw-bold text-rp-green mb-1">Program Coordinator Dashboard</h2>
        <p class="text-muted mb-0">
          Approve student proposals, assign supervisors to projects, and manage Options &amp; Departments.
        </p>
      </div>
    </div>

    <h3 class="h5 fw-bold text-rp-green mb-3">All Student Projects</h3>
    ${projectCards}

    <div class="row g-4 my-2">
      <div class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body p-4">
            <h3 class="h5 fw-bold text-rp-green mb-3">Add New Option (Program)</h3>
            <form method="POST" action="/program/options">
              <div class="mb-3">
                <label class="form-label fw-semibold">Option Code (PK)</label>
                <input class="form-control" type="text" name="OptionCode" placeholder="e.g. OPT-SE" required />
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Option Name</label>
                <input class="form-control" type="text" name="OptionName" placeholder="e.g. Software Engineering" required />
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Add Option</button>
            </form>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body p-4">
            <h3 class="h5 fw-bold text-rp-green mb-3">Add New Department</h3>
            <form method="POST" action="/program/departments">
              <div class="mb-3">
                <label class="form-label fw-semibold">Department Code (PK)</label>
                <input class="form-control" type="text" name="DepartmentCode" placeholder="e.g. DEPT-SWE" required />
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Department Name</label>
                <input class="form-control" type="text" name="DepartmentName" placeholder="e.g. Software Department" required />
              </div>
              <div class="mb-3">
                <label class="form-label fw-semibold">Linked Option (FK)</label>
                <select class="form-select" name="OptionCode" required>
                  ${optionSelect}
                </select>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Add Department</button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mt-3">
      <div class="card-body p-4">
        <h3 class="h5 fw-bold text-rp-green mb-3">Registered Departments</h3>
        <div class="table-responsive">
          <table class="table table-striped table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Department Code</th>
                <th>Department Name</th>
                <th>Option Code</th>
              </tr>
            </thead>
            <tbody>
              ${deptRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Program Coordinator',
    currentUser,
    success,
    error,
    content,
  });
}

module.exports = {
  renderProgramLoginPage,
  renderProgramDashboard,
};
