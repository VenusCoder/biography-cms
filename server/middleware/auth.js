import { verifyAccessToken } from '../utils/jwt.js';

export function auth(ctx, next) {
  const header = ctx.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    ctx.status = 401;
    ctx.body = { code: 401, message: '未登录' };
    return;
  }
  try {
    const payload = verifyAccessToken(header.split(' ')[1]);
    ctx.state.admin = payload;
    return next();
  } catch {
    ctx.status = 401;
    ctx.body = { code: 401, message: 'Token 无效或已过期' };
  }
}

export function role(roles) {
  return (ctx, next) => {
    if (!ctx.state.admin || !roles.includes(ctx.state.admin.role)) {
      ctx.status = 403;
      ctx.body = { code: 403, message: '权限不足' };
      return;
    }
    return next();
  };
}
