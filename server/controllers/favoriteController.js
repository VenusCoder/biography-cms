import Favorite from '../models/Favorite.js';

export async function list(ctx) {
  const favorites = await Favorite.find({ userId: ctx.state.user.id })
    .sort('-createdAt');
  ctx.body = { code: 0, data: favorites };
}

export async function create(ctx) {
  const { targetType, targetId } = ctx.request.body;
  if (!targetType || !targetId) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '参数不完整' };
    return;
  }
  try {
    const fav = await Favorite.create({
      userId: ctx.state.user.id,
      targetType,
      targetId,
    });
    ctx.body = { code: 0, data: fav };
  } catch (err) {
    if (err.code === 11000) {
      ctx.status = 409;
      ctx.body = { code: 409, message: '已收藏' };
      return;
    }
    throw err;
  }
}

export async function remove(ctx) {
  const favorite = await Favorite.findById(ctx.params.id);
  if (!favorite) {
    ctx.status = 404;
    ctx.body = { code: 404, message: '收藏不存在' };
    return;
  }
  if (favorite.userId.toString() !== ctx.state.user.id) {
    ctx.status = 403;
    ctx.body = { code: 403, message: '只能删除自己的收藏' };
    return;
  }
  await Favorite.findByIdAndDelete(ctx.params.id);
  ctx.body = { code: 0, message: '已取消收藏' };
}

export async function check(ctx) {
  const { targetType, targetId } = ctx.query;
  if (!targetType || !targetId) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '参数不完整' };
    return;
  }
  const fav = await Favorite.findOne({
    userId: ctx.state.user.id,
    targetType,
    targetId,
  });
  ctx.body = { code: 0, data: { favorited: !!fav, id: fav?._id } };
}
