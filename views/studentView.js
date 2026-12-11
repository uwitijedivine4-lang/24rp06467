const { escapeHtml, renderStatusBadge, renderLayout } = require('./layout');


function renderViewIconButton(projectCode, label = 'View / Interact') {
  const encodedCode = encodeURIComponent(projectCode);
  return `
    <a
      class="btn-icon btn-icon-view"
      href="/projects/${encodedCode}"
      title="${escapeHtml(label)}"
      aria-label="${escapeHtml(label)}"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    </a>
  `;
}


function renderPendingActionButtons(projectCode) {
  const encodedCode = encodeURIComponent(projectCode);
  return `
    <a
      class="btn-icon btn-icon-edit"
      href="/projects/${encodedCode}/edit"
      title="Edit Proposal"
      aria-label="Edit Proposal"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
      </svg>
    </a>
    <form
      method="POST"
      action="/projects/${encodedCode}/delete"
      class="d-inline"
      onsubmit="return confirm('Delete this pending project proposal?');"
    >
      <button
        type="submit"
        class="btn-icon btn-icon-delete"
        title="Delete Proposal"
        aria-label="Delete Proposal"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          <path d="M10 11v6"/>
          <path d="M14 11v6"/>
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>
    </form>
  `;
}

function renderStudentDashboard({ currentUser, student, projects, success, error }) {
  const projectRows =
    projects.length === 0
      ? `<tr><td colspan="6" class="text-muted">You have not submitted any project proposal yet. Search existing projects first, then submit your proposal!</td></tr>`
      : projects
          .map((proj) => {
            const optionName = proj.Option ? proj.Option.OptionName : proj.OptionCode;
            const supervisorInfo = proj.Supervisor
              ? `${escapeHtml(proj.Supervisor.SpervisorFirstName)} ${escapeHtml(proj.Supervisor.SupervisorLastName)}<div class="small text-muted">${escapeHtml(proj.Supervisor.SupervisorEmail)}</div>`
              : `<span class="text-muted small">Not assigned yet</span>`;

            const canEditOrDelete = proj.ProjectStatus === 'Pending';

            return `
              <tr>
                <td class="fw-bold">${escapeHtml(proj.ProjectCode)}</td>
                <td>${escapeHtml(proj.ProjectName)}</td>
                <td>${escapeHtml(optionName)}</td>
                <td>${renderStatusBadge(proj.ProjectStatus)}</td>
                <td>${supervisorInfo}</td>
                <td>
                  <div class="d-flex flex-wrap gap-2 align-items-center">
                    ${renderViewIconButton(proj.ProjectCode, 'View / Interact')}
                    ${
                      canEditOrDelete
                        ? renderPendingActionButtons(proj.ProjectCode)
                        : `<span class="text-muted small">Locked after approval</span>`
                    }
                  </div>
                </td>
              </tr>
            `;
          })
          .join('');

  const content = `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h2 class="h4 fw-bold text-rp-green mb-2">Student Dashboard</h2>
        <p class="mb-3">
          Welcome, <strong>${escapeHtml(student.StudentFirstName)} ${escapeHtml(student.StudentLastName)}</strong>
          (Reg No: <strong>${escapeHtml(student.StudentRegNumber)}</strong>)
        </p>
        <div class="d-flex flex-wrap gap-2">
          <a class="btn btn-primary" href="/projects/search">1. Search Done Projects (Avoid Duplication)</a>
          <a class="btn btn-success" href="/projects/new">2. Submit Project Proposal</a>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h3 class="h5 fw-bold text-rp-green mb-1">Automatic Quick Search: Verify If a Project Already Exists</h3>
        <p class="text-muted small mb-3">Start typing below and matching projects will appear automatically.</p>
        <form class="row g-2" method="GET" action="/projects/search">
          <div class="col-md-9">
            <input id="dashboardSearchInput" class="form-control" type="text" name="q" autocomplete="off" placeholder="Start typing project title, problem, or keyword (e.g. Irrigation, Hostel)..." />
          </div>
          <div class="col-md-3 d-grid">
            <button type="submit" class="btn btn-primary">Open Full Search</button>
          </div>
        </form>
        <div id="dashboardSearchResults" class="mt-3"></div>
      </div>
    </div>

    <div class="card border-0 shadow-sm">
      <div class="card-body p-4">
        <h3 class="h5 fw-bold text-rp-green mb-1">My Final Year Projects</h3>
        <p class="text-muted small mb-3">
          Rule: You can <strong>modify or delete</strong> a project proposal only while its status is <strong>Pending</strong> (before Program approval).
        </p>
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Project Name</th>
                <th>Option / Program</th>
                <th>Status</th>
                <th>Assigned Supervisor</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${projectRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <script>
      // Automatic search as the student types in Quick Search
      (function () {
        const input = document.getElementById('dashboardSearchInput');
        const resultsBox = document.getElementById('dashboardSearchResults');
        let timer = null;

        function escapeText(str) {
          const div = document.createElement('div');
          div.textContent = str || '';
          return div.innerHTML;
        }

        input.addEventListener('input', function () {
          clearTimeout(timer);
          const q = input.value.trim();

          if (!q) {
            resultsBox.innerHTML = '';
            return;
          }

          timer = setTimeout(async function () {
            try {
              const response = await fetch('/projects/search?q=' + encodeURIComponent(q) + '&ajax=1');
              if (!response.ok) return;
              const data = await response.json();

              if (data.projects.length === 0) {
                resultsBox.innerHTML = '<div class="alert alert-success py-2 mb-0 small">No matching projects found for "<strong>' + escapeText(q) + '</strong>". Your idea looks unique!</div>';
                return;
              }

              const items = data.projects.slice(0, 5).map(function (p) {
                return '<a href="/projects/' + encodeURIComponent(p.ProjectCode) + '" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center">' +
                  '<div><strong>' + escapeText(p.ProjectCode) + '</strong> &mdash; ' + escapeText(p.ProjectName) +
                  '<div class="small text-muted">' + escapeText(p.ProjectAbstract) + '</div></div>' +
                  '<span class="badge text-bg-success ms-2">' + escapeText(p.ProjectStatus) + '</span>' +
                  '</a>';
              }).join('');

              resultsBox.innerHTML = '<div class="small fw-semibold text-success mb-2">Found ' + data.projects.length + ' matching project(s):</div>' +
                '<div class="list-group">' + items + '</div>';
            } catch (err) {
              // Ignore temporary network errors while typing
            }
          }, 250);
        });
      })();
    </script>
  `;

  return renderLayout({
    title: 'Student Dashboard',
    currentUser,
    success,
    error,
    content,
  });
}

function renderSearchProjectsPage({ currentUser, query, projects, success, error }) {
  const rows =
    projects.length === 0
      ? `<tr><td colspan="6" class="text-muted">No matching projects found. Your idea looks unique! You can submit a new proposal.</td></tr>`
      : projects
          .map((proj) => {
            const optionName = proj.Option ? proj.Option.OptionName : proj.OptionCode;
            const deptName =
              proj.Option && proj.Option.Departments && proj.Option.Departments.length > 0
                ? proj.Option.Departments[0].DepartmentName
                : '-';

            return `
              <tr>
                <td class="fw-bold">${escapeHtml(proj.ProjectCode)}</td>
                <td>
                  <div class="fw-semibold">${escapeHtml(proj.ProjectName)}</div>
                  <div class="small text-muted">${escapeHtml(proj.ProjectAbstract)}</div>
                </td>
                <td>
                  <div>${escapeHtml(optionName)}</div>
                  <div class="small text-muted">${escapeHtml(deptName)}</div>
                </td>
                <td>${renderStatusBadge(proj.ProjectStatus)}</td>
                <td class="small">
                  <div><strong>Diss:</strong> ${escapeHtml(proj.ProjectDissertation || '-')}</div>
                  <div><strong>Code:</strong> ${escapeHtml(proj.ProjectSourceCodes || '-')}</div>
                </td>
                <td>
                  ${renderViewIconButton(proj.ProjectCode, 'View Details')}
                </td>
              </tr>
            `;
          })
          .join('');

  const duplicateNotice =
    query && projects.length > 0
      ? `<div class="alert alert-success">Found <strong>${projects.length}</strong> existing project(s) matching "<strong>${escapeHtml(query)}</strong>". Review them to avoid duplicating already developed solutions.</div>`
      : '';

  const content = `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h2 class="h4 fw-bold text-rp-green mb-1">Automatic Project Search</h2>
        <p class="text-muted mb-3">
          Start typing a Project Name, Problem, Solution, or Abstract &mdash; results update automatically to help you check if a project already exists at RP Musanze College.
        </p>
        <form class="row g-2 align-items-center" method="GET" action="/projects/search">
          <div class="col-md-6">
            <input id="liveSearchInput" class="form-control" type="text" name="q" value="${escapeHtml(query)}" autocomplete="off" placeholder="Start typing to search automatically..." />
          </div>
          <div class="col-auto">
            <button type="submit" class="btn btn-primary">Search</button>
          </div>
          <div class="col-auto">
            <a id="clearSearchBtn" class="btn btn-outline-secondary" href="/projects/search">Show All</a>
          </div>
          ${
            currentUser && currentUser.role === 'student'
              ? `<div class="col-auto"><a class="btn btn-success" href="/projects/new">Submit New Proposal</a></div>`
              : ''
          }
        </form>
      </div>
    </div>

    <div id="liveDuplicateNotice">${duplicateNotice}</div>

    <div class="card border-0 shadow-sm">
      <div class="card-body p-4">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Project Name &amp; Abstract</th>
                <th>Option &amp; Department</th>
                <th>Status</th>
                <th>Dissertation &amp; Source Codes</th>
                <th>View</th>
              </tr>
            </thead>
            <tbody id="searchResultsBody">
              ${rows}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <script>
      // Automatic live search: updates table rows as you type without reloading the page
      (function () {
        const input = document.getElementById('liveSearchInput');
        const tbody = document.getElementById('searchResultsBody');
        const notice = document.getElementById('liveDuplicateNotice');
        let timer = null;

        function escapeText(str) {
          const div = document.createElement('div');
          div.textContent = str || '';
          return div.innerHTML;
        }

        function statusBadge(status) {
          const safe = escapeText(status || 'Pending');
          if (status === 'Completed') return '<span class="badge text-bg-success">' + safe + '</span>';
          if (status === 'Approved') return '<span class="badge text-bg-primary">' + safe + '</span>';
          return '<span class="badge text-bg-warning">' + safe + '</span>';
        }

        async function runSearch(q) {
          try {
            const response = await fetch('/projects/search?q=' + encodeURIComponent(q) + '&ajax=1');
            if (!response.ok) return;
            const data = await response.json();

            // Update notice banner
            if (q && data.projects.length > 0) {
              notice.innerHTML = '<div class="alert alert-success">Found <strong>' + data.projects.length + '</strong> existing project(s) matching "<strong>' + escapeText(q) + '</strong>". Review them to avoid duplicating already developed solutions.</div>';
            } else if (q && data.projects.length === 0) {
              notice.innerHTML = '<div class="alert alert-info">No existing projects matched "<strong>' + escapeText(q) + '</strong>". Your project idea looks original!</div>';
            } else {
              notice.innerHTML = '';
            }

            // Update table rows
            if (data.projects.length === 0) {
              tbody.innerHTML = '<tr><td colspan="6" class="text-muted">No matching projects found. Your idea looks unique! You can submit a new proposal.</td></tr>';
              return;
            }

            tbody.innerHTML = data.projects.map(function (proj) {
              const optionName = proj.Option ? proj.Option.OptionName : proj.OptionCode;
              const deptName = (proj.Option && proj.Option.Departments && proj.Option.Departments.length > 0)
                ? proj.Option.Departments[0].DepartmentName
                : '-';

              return '<tr>' +
                '<td class="fw-bold">' + escapeText(proj.ProjectCode) + '</td>' +
                '<td><div class="fw-semibold">' + escapeText(proj.ProjectName) + '</div><div class="small text-muted">' + escapeText(proj.ProjectAbstract) + '</div></td>' +
                '<td><div>' + escapeText(optionName) + '</div><div class="small text-muted">' + escapeText(deptName) + '</div></td>' +
                '<td>' + statusBadge(proj.ProjectStatus) + '</td>' +
                '<td class="small"><div><strong>Diss:</strong> ' + escapeText(proj.ProjectDissertation || '-') + '</div><div><strong>Code:</strong> ' + escapeText(proj.ProjectSourceCodes || '-') + '</div></td>' +
                '<td><a class="btn-icon btn-icon-view" href="/projects/' + encodeURIComponent(proj.ProjectCode) + '" title="View Details" aria-label="View Details"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></a></td>' +
                '</tr>';
            }).join('');
          } catch (err) {
            // Keep existing results if request fails
          }
        }

        input.addEventListener('input', function () {
          clearTimeout(timer);
          const q = input.value.trim();
          timer = setTimeout(function () {
            runSearch(q);
          }, 250);
        });
      })();
    </script>
  `;

  return renderLayout({
    title: 'Search Projects',
    currentUser,
    success,
    error,
    content,
  });
}

function renderProjectFormPage({ currentUser, mode, project, options, suggestedCode, error }) {
  const isEdit = mode === 'edit';
  const formAction = isEdit
    ? `/projects/${encodeURIComponent(project.ProjectCode)}/edit`
    : '/projects/new';

  const selectedOption = project ? project.OptionCode : '';
  const optionItems = options
    .map((opt) => {
      const dept =
        opt.Departments && opt.Departments.length > 0
          ? ` - ${opt.Departments[0].DepartmentName}`
          : '';
      const selected = opt.OptionCode === selectedOption ? 'selected' : '';
      return `<option value="${escapeHtml(opt.OptionCode)}" ${selected}>${escapeHtml(opt.OptionName)} (${escapeHtml(opt.OptionCode)})${escapeHtml(dept)}</option>`;
    })
    .join('');

  const content = `
    <div class="row justify-content-center">
      <div class="col-lg-9">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h2 class="h4 fw-bold text-rp-green mb-1">${isEdit ? 'Modify Project Proposal (Before Approval)' : 'Submit New Project Proposal'}</h2>
            <p class="text-muted mb-4">
              ${
                isEdit
                  ? 'You can update your proposal details because it has not been approved yet.'
                  : 'As you type your Project Name, the system automatically checks for similar existing projects.'
              }
            </p>

            <form method="POST" action="${formAction}">
              <div class="row g-3 mb-3">
                <div class="col-md-5">
                  <label class="form-label fw-semibold" for="ProjectCode">Project Code (PK)</label>
                  <input
                    class="form-control"
                    type="text"
                    id="ProjectCode"
                    name="ProjectCode"
                    value="${escapeHtml(isEdit ? project.ProjectCode : suggestedCode)}"
                    ${isEdit ? 'readonly' : 'required'}
                  />
                </div>

                <div class="col-md-7">
                  <label class="form-label fw-semibold" for="OptionCode">Program / Option (FK)</label>
                  <select class="form-select" id="OptionCode" name="OptionCode" required>
                    <option value="">-- Select Option --</option>
                    ${optionItems}
                  </select>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold" for="ProjectName">Project Name</label>
                <input class="form-control" type="text" id="ProjectName" name="ProjectName" autocomplete="off" value="${escapeHtml(project ? project.ProjectName : '')}" required />
                <div id="duplicateCheckResult" class="mt-2"></div>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold" for="ProjectProblems">Project Problems (What problem does it solve?)</label>
                <textarea class="form-control" rows="3" id="ProjectProblems" name="ProjectProblems" required>${escapeHtml(project ? project.ProjectProblems : '')}</textarea>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold" for="ProjectSolutions">Project Solutions (How does your system solve it?)</label>
                <textarea class="form-control" rows="3" id="ProjectSolutions" name="ProjectSolutions" required>${escapeHtml(project ? project.ProjectSolutions : '')}</textarea>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold" for="ProjectAbstract">Project Abstract</label>
                <textarea class="form-control" rows="3" id="ProjectAbstract" name="ProjectAbstract" required>${escapeHtml(project ? project.ProjectAbstract : '')}</textarea>
              </div>

              <div class="row g-3 mb-4">
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="ProjectDissertation">Dissertation Book (File name / Link)</label>
                  <input class="form-control" type="text" id="ProjectDissertation" name="ProjectDissertation" value="${escapeHtml(project ? project.ProjectDissertation : '')}" placeholder="e.g. Proposal_Draft.pdf or Google Drive link" />
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="ProjectSourceCodes">Source Codes (GitHub URL / Folder path)</label>
                  <input class="form-control" type="text" id="ProjectSourceCodes" name="ProjectSourceCodes" value="${escapeHtml(project ? project.ProjectSourceCodes : '')}" placeholder="e.g. https://github.com/student/project" />
                </div>
              </div>

              <div class="d-flex flex-wrap gap-2">
                <button type="submit" class="btn btn-success">${isEdit ? 'Save Changes' : 'Submit Proposal'}</button>
                <a href="/dashboard" class="btn btn-outline-secondary">Cancel</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <script>
      // Automatic duplicate check while typing a new Project Name
      (function () {
        const nameInput = document.getElementById('ProjectName');
        const resultBox = document.getElementById('duplicateCheckResult');
        let timer = null;

        function escapeText(str) {
          const div = document.createElement('div');
          div.textContent = str || '';
          return div.innerHTML;
        }

        nameInput.addEventListener('input', function () {
          clearTimeout(timer);
          const q = nameInput.value.trim();

          if (q.length < 3) {
            resultBox.innerHTML = '';
            return;
          }

          timer = setTimeout(async function () {
            try {
              const response = await fetch('/projects/search?q=' + encodeURIComponent(q) + '&ajax=1');
              if (!response.ok) return;
              const data = await response.json();

              if (data.projects.length === 0) {
                resultBox.innerHTML = '<div class="small text-success fw-semibold">Automatic check: No existing project matches this title yet.</div>';
                return;
              }

              const list = data.projects.slice(0, 3).map(function (p) {
                return '<li><strong>' + escapeText(p.ProjectCode) + '</strong>: ' + escapeText(p.ProjectName) + ' (' + escapeText(p.ProjectStatus) + ')</li>';
              }).join('');

              resultBox.innerHTML = '<div class="alert alert-warning py-2 mb-0 small">' +
                '<strong>Similar existing project(s) found:</strong>' +
                '<ul class="mb-0 mt-1">' + list + '</ul>' +
                '</div>';
            } catch (err) {
              // Ignore temporary errors
            }
          }, 300);
        });
      })();
    </script>
  `;

  return renderLayout({
    title: isEdit ? 'Modify Proposal' : 'Submit Proposal',
    currentUser,
    error,
    content,
  });
}

function renderProjectDetailPage({ currentUser, project, messages, success, error }) {
  const isOwner =
    currentUser &&
    currentUser.role === 'student' &&
    project.StudentRegNumber === currentUser.id;
  const canEdit = isOwner && project.ProjectStatus === 'Pending';

  const optionText = project.Option
    ? `${project.Option.OptionName} (${project.Option.OptionCode})`
    : project.OptionCode;

  const deptText =
    project.Option && project.Option.Departments && project.Option.Departments.length > 0
      ? project.Option.Departments.map((d) => `${d.DepartmentName} (${d.DepartmentCode})`).join(', ')
      : 'Not linked';

  const studentText = project.Student
    ? `${project.Student.StudentFirstName} ${project.Student.StudentLastName} (${project.Student.StudentRegNumber})`
    : 'Archived / Sample Record';

  const supervisorBlock = project.Supervisor
    ? `
      <p class="mb-1"><strong>Name:</strong> ${escapeHtml(project.Supervisor.SpervisorFirstName)} ${escapeHtml(project.Supervisor.SupervisorLastName)}</p>
      <p class="mb-1"><strong>Email:</strong> ${escapeHtml(project.Supervisor.SupervisorEmail)}</p>
      <p class="mb-0"><strong>Phone:</strong> ${escapeHtml(project.Supervisor.SpervisorPhoneNumber)}</p>
    `
    : `<p class="text-muted mb-0">No supervisor assigned yet. The Program Coordinator assigns a supervisor after reviewing the proposal.</p>`;

  const messageItems =
    messages.length === 0
      ? `<p class="text-muted">No interaction messages yet.</p>`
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

  const canSendMessage = isOwner && Boolean(project.Supervisor);

  const interactionSection = project.Supervisor
    ? `
      <div class="card border-0 shadow-sm">
        <div class="card-body p-4">
          <h3 class="h5 fw-bold text-rp-green mb-1">Direct Interaction with Supervisor</h3>
          <p class="text-muted small mb-3">
            Use this section to communicate directly with your supervisor during implementation and upon project completion.
          </p>
          <div class="mb-3">
            ${messageItems}
          </div>
          ${
            canSendMessage
              ? `
                <form method="POST" action="/projects/${encodeURIComponent(project.ProjectCode)}/messages">
                  <div class="mb-3">
                    <label class="form-label fw-semibold" for="MessageText">Send Message to Supervisor</label>
                    <textarea class="form-control" rows="3" id="MessageText" name="MessageText" placeholder="Share progress update, ask a question, or notify supervisor of project completion..." required></textarea>
                  </div>
                  <button type="submit" class="btn btn-primary">Send Message</button>
                </form>
              `
              : ''
          }
        </div>
      </div>
    `
    : '';

  const content = `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 class="h4 fw-bold text-rp-green mb-0">${escapeHtml(project.ProjectName)}</h2>
          <div>${renderStatusBadge(project.ProjectStatus)}</div>
        </div>

        <div class="row g-2 mb-3">
          <div class="col-md-6"><strong>Project Code:</strong> ${escapeHtml(project.ProjectCode)}</div>
          <div class="col-md-6"><strong>Student:</strong> ${escapeHtml(studentText)}</div>
          <div class="col-md-6"><strong>Option / Program:</strong> ${escapeHtml(optionText)}</div>
          <div class="col-md-6"><strong>Department:</strong> ${escapeHtml(deptText)}</div>
        </div>

        <hr />
        <p><strong>Problems Identified:</strong><br />${escapeHtml(project.ProjectProblems)}</p>
        <p><strong>Proposed Solutions:</strong><br />${escapeHtml(project.ProjectSolutions)}</p>
        <p><strong>Abstract:</strong><br />${escapeHtml(project.ProjectAbstract)}</p>
        <p class="mb-1"><strong>Dissertation Book:</strong> ${escapeHtml(project.ProjectDissertation || 'Pending submission')}</p>
        <p class="mb-3"><strong>Source Codes:</strong> ${escapeHtml(project.ProjectSourceCodes || 'Pending submission')}</p>

        <div class="d-flex flex-wrap align-items-center gap-2">
          <a class="btn btn-outline-secondary" href="${currentUser && currentUser.role === 'student' ? '/dashboard' : '/projects/search'}">Back</a>
          ${canEdit ? renderPendingActionButtons(project.ProjectCode) : ''}
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h3 class="h5 fw-bold text-rp-green mb-2">Assigned Supervisor</h3>
        ${supervisorBlock}
      </div>
    </div>

    ${interactionSection}
  `;

  return renderLayout({
    title: `Project ${project.ProjectCode}`,
    currentUser,
    success,
    error,
    content,
  });
}

module.exports = {
  renderStudentDashboard,
  renderSearchProjectsPage,
  renderProjectFormPage,
  renderProjectDetailPage,
};
