// middleware/requireAuth.js
// Protects API routes that require a logged-in user (e.g. placing an order).

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ error: 'You must be logged in to do that.' });
}

module.exports = requireAuth;
