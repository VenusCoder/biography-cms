import OperationLog from '../models/OperationLog.js';

export function operationLogger(action, target) {
  return async (ctx, next) => {
    await next();
    if (ctx.method !== 'GET' && ctx.state.admin) {
      await OperationLog.create({
        adminId: ctx.state.admin.id,
        action,
        target: target || ctx.path,
        detail: JSON.stringify({ method: ctx.method, status: ctx.status }),
      });
    }
  };
}
