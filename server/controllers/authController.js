import Admin from '../models/Admin.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

export async function login(ctx) {
  const { username, password } = ctx.request.body;
  if (!username || !password) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名和密码不能为空' };
    return;
  }
  const admin = await Admin.findOne({ username });
  if (!admin || !(await admin.comparePassword(password))) {
    ctx.status = 401;
    ctx.body = { code: 401, message: '用户名或密码错误' };
    return;
  }
  const payload = { id: admin._id, username: admin.username, role: admin.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  ctx.body = {
    code: 0,
    data: { accessToken, refreshToken, user: { id: admin._id, username: admin.username, role: admin.role, avatar: admin.avatar } },
  };
}

export async function refresh(ctx) {
  const { refreshToken } = ctx.request.body;
  if (!refreshToken) {
    ctx.status = 400;
    ctx.body = { code: 400, message: 'refreshToken 不能为空' };
    return;
  }
  try {
    const payload = verifyRefreshToken(refreshToken);
    const newAccessToken = generateAccessToken({ id: payload.id, username: payload.username, role: payload.role });
    ctx.body = { code: 0, data: { accessToken: newAccessToken } };
  } catch {
    ctx.status = 401;
    ctx.body = { code: 401, message: 'refreshToken 无效' };
  }
}

export async function me(ctx) {
  const admin = await Admin.findById(ctx.state.admin.id).select('-password');
  ctx.body = { code: 0, data: admin };
}

export async function logout(ctx) {
  ctx.body = { code: 0, message: '已退出' };
}
