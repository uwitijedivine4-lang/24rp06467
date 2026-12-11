const { renderLayout } = require('./layout');

function renderHomePage({ currentUser, success, error, stats }) {
  const content = `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h1 class="h3 fw-bold text-rp-green mb-2">Welcome to RP Musanze College &mdash; RP/FYP Portal</h1>
        <p class="mb-3 text-secondary">
          This portal helps students check whether a Final Year Project (FYP) has already been
          developed before submitting a proposal, connects approved projects to assigned supervisors,
          and tracks completed innovations for promotion to the market.
        </p>
        <div class="d-flex flex-wrap gap-2">
          <span class="badge text-bg-light border text-dark px-3 py-2">${stats.projects} Projects</span>
          <span class="badge text-bg-light border text-dark px-3 py-2">${stats.options} Options</span>
          <span class="badge text-bg-light border text-dark px-3 py-2">${stats.departments} Departments</span>
        </div>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm">
          <div class="card-body d-flex flex-column">
            <h3 class="h5 fw-bold text-rp-green">1. Student Portal</h3>
            <p class="text-secondary flex-grow-1">
              Create your student account, log in with your Registration Number, search past projects
              to avoid duplication, and submit or edit your proposal before approval.
            </p>
            <div class="d-flex flex-wrap gap-2 mt-2">
              ${
                currentUser && currentUser.role === 'student'
                  ? `<a class="btn btn-primary" href="/dashboard">Go to Student Dashboard</a>`
                  : `<a class="btn btn-primary" href="/register">Create Account</a>
                     <a class="btn btn-outline-secondary" href="/login">Student Login</a>`
              }
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm">
          <div class="card-body d-flex flex-column">
            <h3 class="h5 fw-bold text-rp-green">2. Program Coordinator</h3>
            <p class="text-secondary flex-grow-1">
              Review student proposals, approve projects, assign supervisors to projects,
              and mark completed innovations for follow-up and promotion.
            </p>
            <div class="mt-2">
              <a class="btn btn-primary" href="/program">Open Program Portal</a>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-4">
        <div class="card h-100 border-0 shadow-sm">
          <div class="card-body d-flex flex-column">
            <h3 class="h5 fw-bold text-rp-green">3. Supervisor Portal</h3>
            <p class="text-secondary flex-grow-1">
              View the student project assigned to you, interact directly with the student,
              guide dissertation &amp; source code completion, and follow up on completion.
            </p>
            <div class="mt-2">
              <a class="btn btn-primary" href="/supervisor">Open Supervisor Portal</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Home',
    currentUser,
    success,
    error,
    content,
  });
}

module.exports = { renderHomePage };
