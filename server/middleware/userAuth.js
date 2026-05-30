import { verifyUserAccessToken } from '../utils/jwt.js';

export function userAuth(ctx, next) {
  const header = ctx.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    ctx.status = 401;
    ctx.body = { code: 401, message: '请先登录' };
    return;
  }
  try {
    const payload = verifyUserAccessToken(header.split(' ')[1]);
    ctx.state.user = payload;
    return next();
  } catch {
    ctx.status = 401;
    ctx.body = { code: 401, message: 'Token 无效或已过期' };
  }
}
