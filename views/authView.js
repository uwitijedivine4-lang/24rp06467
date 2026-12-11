const { escapeHtml, renderLayout } = require('./layout');

function renderRegisterPage({ currentUser, options, error }) {
  const optionItems = options
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.OptionCode)}">${escapeHtml(opt.OptionName)} (${escapeHtml(opt.OptionCode)})</option>`
    )
    .join('');

  const content = `
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h2 class="h4 fw-bold text-rp-green mb-1">Student Account Registration</h2>
            <p class="text-muted mb-4">Create your account using your RP Musanze Registration Number.</p>

            <form method="POST" action="/register">
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="StudentRegNumber">Registration Number (PK)</label>
                  <input class="form-control" type="text" id="StudentRegNumber" name="StudentRegNumber" placeholder="e.g. 22RP00123" required />
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="StudentGender">Gender</label>
                  <select class="form-select" id="StudentGender" name="StudentGender" required>
                    <option value="">-- Select Gender --</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="StudentFirstName">First Name</label>
                  <input class="form-control" type="text" id="StudentFirstName" name="StudentFirstName" required />
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="StudentLastName">Last Name</label>
                  <input class="form-control" type="text" id="StudentLastName" name="StudentLastName" required />
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="StudentEmail">Email Address</label>
                  <input class="form-control" type="email" id="StudentEmail" name="StudentEmail" required />
                </div>

                <div class="col-md-6">
                  <label class="form-label fw-semibold" for="StudentPhoneNumber">Phone Number</label>
                  <input class="form-control" type="text" id="StudentPhoneNumber" name="StudentPhoneNumber" placeholder="e.g. 0788000000" required />
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold" for="OptionCode">Your Program / Option (Optional)</label>
                <select class="form-select" id="OptionCode" name="OptionCode">
                  <option value="">-- Choose Option --</option>
                  ${optionItems}
                </select>
              </div>

              <div class="mb-4">
                <label class="form-label fw-semibold" for="Password">Password</label>
                <input class="form-control" type="password" id="Password" name="Password" minlength="4" required />
              </div>

              <div class="d-flex flex-wrap gap-2">
                <button type="submit" class="btn btn-primary">Create Student Account</button>
                <a href="/login" class="btn btn-outline-secondary">Already have an account? Login</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Student Register',
    currentUser,
    error,
    content,
  });
}

function renderLoginPage({ currentUser, success, error }) {
  const content = `
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-5">
        <div class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h2 class="h4 fw-bold text-rp-green mb-1">Student Login</h2>
            <p class="text-muted mb-4">Log in with your Registration Number and Password.</p>

            <form method="POST" action="/login">
              <div class="mb-3">
                <label class="form-label fw-semibold" for="StudentRegNumber">Registration Number</label>
                <input class="form-control" type="text" id="StudentRegNumber" name="StudentRegNumber" placeholder="e.g. 22RP00123" required />
              </div>

              <div class="mb-4">
                <label class="form-label fw-semibold" for="Password">Password</label>
                <input class="form-control" type="password" id="Password" name="Password" required />
              </div>

              <div class="d-flex flex-wrap gap-2">
                <button type="submit" class="btn btn-primary">Login</button>
                <a href="/register" class="btn btn-outline-secondary">Create Account</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderLayout({
    title: 'Student Login',
    currentUser,
    success,
    error,
    content,
  });
}

module.exports = {
  renderRegisterPage,
  renderLoginPage,
};
