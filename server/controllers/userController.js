import User from '../models/User.js';
import { generateUserAccessToken, generateUserRefreshToken, verifyUserRefreshToken } from '../utils/jwt.js';

export async function register(ctx) {
  const { username, password, email } = ctx.request.body;
  if (!username || !password) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名和密码不能为空' };
    return;
  }
  if (username.length < 3 || username.length > 20) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名长度需要 3-20 个字符' };
    return;
  }
  if (password.length < 6) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '密码长度不能少于 6 个字符' };
    return;
  }
  const existing = await User.findOne({ username });
  if (existing) {
    ctx.status = 409;
    ctx.body = { code: 409, message: '用户名已存在' };
    return;
  }
  const user = await User.create({ username, password, email: email || '' });
  ctx.body = {
    code: 0,
    data: { id: user._id, username: user.username, email: user.email, avatar: user.avatar },
  };
}

export async function login(ctx) {
  const { username, password } = ctx.request.body;
  if (!username || !password) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名和密码不能为空' };
    return;
  }
  const user = await User.findOne({ username });
  if (!user || !(await user.comparePassword(password))) {
    ctx.status = 401;
    ctx.body = { code: 401, message: '用户名或密码错误' };
    return;
  }
  const payload = { id: user._id, username: user.username };
  const accessToken = generateUserAccessToken(payload);
  const refreshToken = generateUserRefreshToken(payload);
  ctx.body = {
    code: 0,
    data: {
      accessToken,
      refreshToken,
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar },
    },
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
    const payload = verifyUserRefreshToken(refreshToken);
    const newAccessToken = generateUserAccessToken({ id: payload.id, username: payload.username });
    ctx.body = { code: 0, data: { accessToken: newAccessToken } };
  } catch {
    ctx.status = 401;
    ctx.body = { code: 401, message: 'refreshToken 无效' };
  }
}

export async function me(ctx) {
  const user = await User.findById(ctx.state.user.id).select('-password');
  if (!user) {
    ctx.status = 404;
    ctx.body = { code: 404, message: '用户不存在' };
    return;
  }
  ctx.body = { code: 0, data: user };
}

export async function logout(ctx) {
  ctx.body = { code: 0, message: '已退出' };
}
