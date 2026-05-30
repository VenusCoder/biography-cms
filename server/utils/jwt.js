import jwt from 'jsonwebtoken';
import config from '../config/index.js';

export function generateAccessToken(payload) {
  return jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpiresIn });
}

export function generateRefreshToken(payload) {
  return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

export function generateUserAccessToken(payload) {
  return jwt.sign(payload, config.userJwt.accessSecret, { expiresIn: config.userJwt.accessExpiresIn });
}

export function generateUserRefreshToken(payload) {
  return jwt.sign(payload, config.userJwt.refreshSecret, { expiresIn: config.userJwt.refreshExpiresIn });
}

export function verifyUserAccessToken(token) {
  return jwt.verify(token, config.userJwt.accessSecret);
}

export function verifyUserRefreshToken(token) {
  return jwt.verify(token, config.userJwt.refreshSecret);
}
