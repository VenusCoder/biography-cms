import Comment from '../models/Comment.js';

export async function list(ctx) {
  const { targetType, targetId } = ctx.query;
  if (!targetType || !targetId) {
    ctx.status = 400;
    ctx.body = { code: 400, message: 'targetType 和 targetId 不能为空' };
    return;
  }
  const comments = await Comment.find({ targetType, targetId, status: 'approved' })
    .populate('userId', 'username avatar')
    .sort('-createdAt');
  ctx.body = { code: 0, data: comments };
}

export async function create(ctx) {
  const { targetType, targetId, content } = ctx.request.body;
  if (!targetType || !targetId || !content) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '参数不完整' };
    return;
  }
  const comment = await Comment.create({
    userId: ctx.state.user.id,
    targetType,
    targetId,
    content,
  });
  await comment.populate('userId', 'username avatar');
  ctx.body = { code: 0, data: comment };
}

export async function remove(ctx) {
  const comment = await Comment.findById(ctx.params.id);
  if (!comment) {
    ctx.status = 404;
    ctx.body = { code: 404, message: '评论不存在' };
    return;
  }
  if (comment.userId.toString() !== ctx.state.user.id) {
    ctx.status = 403;
    ctx.body = { code: 403, message: '只能删除自己的评论' };
    return;
  }
  await Comment.findByIdAndDelete(ctx.params.id);
  ctx.body = { code: 0, message: '删除成功' };
}
