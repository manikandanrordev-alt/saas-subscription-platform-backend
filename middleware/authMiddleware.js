const User = require('../models/User');
const RefreshSession = require('../models/RefreshSession');
const AppError = require('../utils/AppError');
const { verifyAccessToken } = require('../security/tokenService');

async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7);
    const payload = verifyAccessToken(token);

    const [user, session] = await Promise.all([
      User.findById(payload.sub),
      RefreshSession.findById(payload.sid),
    ]);

    if (!user || user.status !== 'active') {
      throw new AppError('Account unavailable or suspended', 401, 'UNAUTHORIZED');
    }
    if (!session || session.revokedAt) {
      throw new AppError('Session has been revoked', 401, 'SESSION_REVOKED');
    }

    req.user = user.toJSON();
    req.sessionId = session._id.toString();
    next();
  } catch (err) {
    next(err);
  }
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
