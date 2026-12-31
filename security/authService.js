const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const RefreshSession = require('../models/RefreshSession');
const AccountActionToken = require('../models/AccountActionToken');
const AppError = require('../utils/AppError');
const env = require('../config/env');
const logger = require('../utils/logger');
const { signAccessToken, generateOpaqueToken, hashToken } = require('./tokenService');

const BCRYPT_COST = 12;
const DUMMY_HASH = '$2a$12$CwTycUXWue0Thq9StjUM0uJ8p9W3p8p9W3p8p9W3p8p9W3p8p9W3p';

function assertPasswordPolicy(password) {
  if (typeof password !== 'string' || password.length < 12) {
    throw new AppError('Password must be at least 12 characters long', 400, 'VALIDATION_ERROR');
  }
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new AppError('Password exceeds maximum 72-byte length', 400, 'VALIDATION_ERROR');
  }
}

async function registerCustomer({ name, email, password }) {
  assertPasswordPolicy(password);
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'customer',
    status: 'active',
  });

  return user.toJSON();
}

async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  const hashToCompare = user ? user.passwordHash : DUMMY_HASH;
  const isMatch = await bcrypt.compare(password, hashToCompare);

  if (!user || !isMatch) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  if (user.status !== 'active') {
    throw new AppError('Account is suspended', 403, 'ACCOUNT_SUSPENDED');
  }

  const rawRefresh = generateOpaqueToken();
  const familyId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  const session = await RefreshSession.create({
    userId: user._id,
    tokenHash: hashToken(rawRefresh),
    familyId,
    expiresAt,
  });

  const accessToken = signAccessToken({
    userId: user._id.toString(),
    role: user.role,
    sessionId: session._id.toString(),
  });

  return { user: user.toJSON(), accessToken, rawRefresh, expiresAt };
}

async function rotateRefresh(rawRefresh) {
  if (!rawRefresh) {
    throw new AppError('Refresh token missing', 401, 'UNAUTHORIZED');
  }
  const tokenHash = hashToken(rawRefresh);
  const session = await RefreshSession.findOne({ tokenHash }).select('+tokenHash');

  if (!session) {
    throw new AppError('Invalid refresh session', 401, 'UNAUTHORIZED');
  }
  if (session.revokedAt) {
    // Reuse detected: revoke entire family
    await RefreshSession.updateMany({ familyId: session.familyId }, { revokedAt: new Date() });
    throw new AppError('Refresh token reuse detected; session revoked', 401, 'SESSION_REVOKED');
  }
  if (session.expiresAt < new Date()) {
    throw new AppError('Refresh token expired', 401, 'UNAUTHORIZED');
  }

  const user = await User.findById(session.userId);
  if (!user || user.status !== 'active') {
    throw new AppError('Account unavailable', 401, 'UNAUTHORIZED');
  }

  session.revokedAt = new Date();
  await session.save();

  const nextRawRefresh = generateOpaqueToken();
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  const nextSession = await RefreshSession.create({
    userId: user._id,
    tokenHash: hashToken(nextRawRefresh),
    familyId: session.familyId,
    expiresAt,
  });

  const accessToken = signAccessToken({
    userId: user._id.toString(),
    role: user.role,
    sessionId: nextSession._id.toString(),
  });

  return { user: user.toJSON(), accessToken, rawRefresh: nextRawRefresh, expiresAt };
}

async function logout(rawRefresh) {
  if (!rawRefresh) return;
  await RefreshSession.updateOne({ tokenHash: hashToken(rawRefresh) }, { revokedAt: new Date() });
}

async function logoutAll(userId) {
  await RefreshSession.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
}

async function requestPasswordReset(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) return;

  const rawToken = generateOpaqueToken();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await AccountActionToken.create({
    userId: user._id,
    tokenHash: hashToken(rawToken),
    purpose: 'password_reset',
    expiresAt,
  });

  const resetUrl = `${process.env.FRONTEND_AUTH_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;
  if (process.env.EMAIL_PROVIDER === 'smtp' && process.env.EMAIL_USER && process.env.EMAIL_API_KEY) {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT || 587),
      secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_API_KEY },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: normalizedEmail,
      subject: 'Reset your password — Subscription-Based SaaS Management Platform',
      text: `Click the link below to reset your password (valid for 15 minutes):\n\n${resetUrl}`,
    });
  } else if (env.NODE_ENV === 'development') {
    logger.info('Dev password reset link generated', { email: normalizedEmail, resetUrl });
  }
}

async function resetPassword({ token, password }) {
  assertPasswordPolicy(password);
  const record = await AccountActionToken.findOneAndUpdate(
    {
      tokenHash: hashToken(token),
      purpose: 'password_reset',
      consumedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { $set: { consumedAt: new Date() } },
    { new: true }
  );
  if (!record) {
    throw new AppError('Invalid or expired password reset token', 400, 'INVALID_TOKEN');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  await User.updateOne({ _id: record.userId }, { $set: { passwordHash } });
  await logoutAll(record.userId);
}

module.exports = {
  registerCustomer,
  login,
  rotateRefresh,
  logout,
  logoutAll,
  requestPasswordReset,
  resetPassword,
  assertPasswordPolicy,
};
