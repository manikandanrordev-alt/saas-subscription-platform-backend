const dotenv = require('dotenv');
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const isTest = NODE_ENV === 'test';

if (!isTest) {
  if (!process.env.MONGO_URI) {
    throw new Error('FATAL: MONGO_URI environment variable is required.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('FATAL: JWT_SECRET environment variable must be at least 32 characters.');
  }
}

module.exports = {
  NODE_ENV,
  isTest,
  PORT: parseInt(process.env.PORT || '5000', 10),
  MONGO_URI: process.env.MONGO_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || (isTest ? 'test-only-jwt-secret-key-minimum-32-chars!!' : ''),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',
  JWT_ISSUER: process.env.JWT_ISSUER || 'saas-subscription-platform',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE || 'saas-subscription-platform-users',
  CORS_ORIGIN: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((s) => s.trim()),
  REFRESH_TOKEN_TTL_DAYS: parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || '7', 10),
  AUTH_COOKIE_SECURE: process.env.AUTH_COOKIE_SECURE === 'true',
  AUTH_COOKIE_SAME_SITE: process.env.AUTH_COOKIE_SAME_SITE || 'lax',
  RATE_LIMIT_AUTH_WINDOW_MS: parseInt(process.env.RATE_LIMIT_AUTH_WINDOW_MS || '900000', 10),
  RATE_LIMIT_AUTH_MAX: parseInt(process.env.RATE_LIMIT_AUTH_MAX || '20', 10),
};
