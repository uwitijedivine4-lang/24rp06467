
function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


function renderStatusBadge(status) {
  const safeStatus = escapeHtml(status || 'Pending');
  if (status === 'Completed') {
    return `<span class="badge text-bg-success">${safeStatus}</span>`;
  }
  if (status === 'Approved') {
    return `<span class="badge text-bg-primary">${safeStatus}</span>`;
  }
  return `<span class="badge text-bg-warning">${safeStatus}</span>`;
}


function renderLayout({ title, currentUser, success, error, content }) {
  let navLinks = `<li class="nav-item"><a class="nav-link" href="/">Home</a></li>`;

  if (currentUser && currentUser.role === 'student') {
    navLinks += `
      <li class="nav-item"><a class="nav-link" href="/dashboard">My Dashboard</a></li>
      <li class="nav-item"><a class="nav-link" href="/projects/search">Search Projects</a></li>
      <li class="nav-item"><a class="nav-link" href="/projects/new">Submit Proposal</a></li>
      <li class="nav-item d-flex align-items-center mx-lg-2">
        <span class="badge rounded-pill text-bg-light text-success">Student: ${escapeHtml(currentUser.id)}</span>
      </li>
      <li class="nav-item"><a class="nav-link" href="/logout">Logout</a></li>
    `;
  } else if (currentUser && currentUser.role === 'program') {
    navLinks += `
      <li class="nav-item"><a class="nav-link" href="/program">Program Coordinator</a></li>
      <li class="nav-item"><a class="nav-link" href="/projects/search">All Projects</a></li>
      <li class="nav-item d-flex align-items-center mx-lg-2">
        <span class="badge rounded-pill text-bg-light text-success">Program Admin</span>
      </li>
      <li class="nav-item"><a class="nav-link" href="/logout">Logout</a></li>
    `;
  } else if (currentUser && currentUser.role === 'supervisor') {
    navLinks += `
      <li class="nav-item"><a class="nav-link" href="/supervisor">Supervisor Portal</a></li>
      <li class="nav-item d-flex align-items-center mx-lg-2">
        <span class="badge rounded-pill text-bg-light text-success">Supervisor: ${escapeHtml(currentUser.name)}</span>
      </li>
      <li class="nav-item"><a class="nav-link" href="/logout">Logout</a></li>
    `;
  } else {
    navLinks += `
      <li class="nav-item"><a class="nav-link" href="/register">Student Register</a></li>
      <li class="nav-item"><a class="nav-link" href="/login">Student Login</a></li>
      <li class="nav-item"><a class="nav-link" href="/supervisor/login">Supervisor Login</a></li>
      <li class="nav-item"><a class="nav-link" href="/program/login">Program Login</a></li>
    `;
  }

  const successBanner = success
    ? `<div class="alert alert-success alert-dismissible fade show" role="alert">
         ${escapeHtml(success)}
         <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
       </div>`
    : '';
  const errorBanner = error
    ? `<div class="alert alert-danger alert-dismissible fade show" role="alert">
         ${escapeHtml(error)}
         <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
       </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} - RP Musanze FYP Portal</title>
  <!-- Bootstrap 5 CSS Framework -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
  <link rel="stylesheet" href="/style.css" />
</head>
<body class="d-flex flex-column min-vh-100">
  <nav class="navbar navbar-expand-lg navbar-dark bg-rp-green rp-navbar shadow-sm">
    <div class="container">
      <a class="navbar-brand fw-bold" href="/">RP Musanze College &mdash; RP/FYP Portal</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="mainNavbar">
        <ul class="navbar-nav ms-auto mb-2 mb-lg-0">
          ${navLinks}
        </ul>
      </div>
    </div>
  </nav>

  <main class="container my-4 flex-grow-1">
    ${successBanner}
    ${errorBanner}
    ${content}
  </main>

  <footer class="text-center text-success-emphasis py-3 border-top small mt-auto" style="background-color: #e6f4ec;">
    RP Musanze College &bull; Final Year Project (FYP) Management &amp; Innovation Portal
  </footer>

  <!-- Bootstrap 5 JavaScript Bundle (for navbar menu & alert close buttons) -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`;
}

module.exports = {
  escapeHtml,
  renderStatusBadge,
  renderLayout,
};
