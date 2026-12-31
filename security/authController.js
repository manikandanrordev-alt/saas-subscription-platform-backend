const authService = require('./authService');
const env = require('../config/env');

function setRefreshCookie(res, token, expiresAt) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.AUTH_COOKIE_SECURE,
    sameSite: env.AUTH_COOKIE_SAME_SITE,
    path: '/api',
    expires: expiresAt,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: env.AUTH_COOKIE_SECURE,
    sameSite: env.AUTH_COOKIE_SAME_SITE,
    path: '/api',
  });
}

async function register(req, res, next) {
  try {
    const user = await authService.registerCustomer(req.body);
    res.status(201).json({ success: true, message: 'Registration successful', data: { user } });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { user, accessToken, rawRefresh, expiresAt } = await authService.login(req.body);
    setRefreshCookie(res, rawRefresh, expiresAt);
    res.status(200).json({ success: true, data: { user, accessToken } });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { user, accessToken, rawRefresh, expiresAt } = await authService.rotateRefresh(req.cookies?.refreshToken);
    setRefreshCookie(res, rawRefresh, expiresAt);
    res.status(200).json({ success: true, data: { user, accessToken } });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    await authService.logout(req.cookies?.refreshToken);
    clearRefreshCookie(res);
    res.status(200).json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

async function logoutAll(req, res, next) {
  try {
    await authService.logoutAll(req.user.id);
    clearRefreshCookie(res);
    res.status(200).json({ success: true, message: 'All sessions revoked' });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  res.status(200).json({ success: true, data: { user: req.user } });
}

async function forgotPassword(req, res, next) {
  try {
    await authService.requestPasswordReset(req.body.email || '');
    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    await authService.resetPassword(req.body);
    res.status(200).json({ success: true, message: 'Password updated. Please sign in.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout, logoutAll, me, forgotPassword, resetPassword };
