const crypto = require('crypto');

// Secret key used to sign session cookies (override with SESSION_SECRET in production)
const SESSION_SECRET = process.env.SESSION_SECRET || 'rp-musanze-fyp-portal-secret-key';
const COOKIE_NAME = 'fyp_session';

/**
 * Hashes a plain password using a random salt and Node's built-in scrypt.
 * Saved format: "salt:hashedPassword"
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Checks if a plain password matches the stored "salt:hashedPassword".
 */
function verifyPassword(password, storedValue) {
  if (!storedValue || !storedValue.includes(':')) {
    return false;
  }
  const [salt, originalHash] = storedValue.split(':');
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHash, 'hex');

  if (hashBuffer.length !== originalBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(hashBuffer, originalBuffer);
}

/**
 * Signs a session object (for example { role: 'student', id: '22RP00123', name: 'Alice' })
 * and stores it in an HTTP-only cookie.
 */
function setSessionCookie(res, sessionData) {
  const payload = Buffer.from(JSON.stringify(sessionData), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const token = `${payload}.${signature}`;
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

/**
 * Clears the session cookie on logout.
 */
function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

/**
 * Reads and verifies the session cookie from the incoming request.
 * Returns the decoded session object or null if missing/invalid.
 */
function getSessionFromRequest(req) {
  const rawCookieHeader = req.headers.cookie;
  if (!rawCookieHeader) {
    return null;
  }

  // Parse "key=value; key2=value2" into a simple object
  const cookies = {};
  for (const part of rawCookieHeader.split(';')) {
    const index = part.indexOf('=');
    if (index > -1) {
      const key = part.slice(0, index).trim();
      const value = part.slice(index + 1).trim();
      cookies[key] = decodeURIComponent(value);
    }
  }

  const token = cookies[COOKIE_NAME];
  if (!token || !token.includes('.')) {
    return null;
  }

  const [payload, signature] = token.split('.');
  const expectedSignature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  if (signature !== expectedSignature) {
    return null;
  }

  try {
    const json = Buffer.from(payload, 'base64url').toString('utf8');
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSessionCookie,
  getSessionFromRequest,
};
