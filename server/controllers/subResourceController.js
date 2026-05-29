export async function list(ctx) {
  const Model = ctx.state.resourceModel;
  const { page = 1, pageSize = 100 } = ctx.query;
  const query = {};
  if (ctx.params.personId) query.personId = ctx.params.personId;
  if (Model.modelName === 'Message') {
    query.status = ctx.query.status || 'approved';
  }
  const total = await Model.countDocuments(query);
  const list = await Model.find(query).sort({ sort: 1, createdAt: -1 })
    .skip((+page - 1) * +pageSize).limit(+pageSize);
  ctx.body = { code: 0, data: { list, total, page: +page, pageSize: +pageSize } };
}

export async function create(ctx) {
  const Model = ctx.state.resourceModel;
  const data = ctx.request.body;
  if (ctx.params.personId) data.personId = ctx.params.personId;
  const doc = await Model.create(data);
  ctx.body = { code: 0, data: doc };
}

export async function update(ctx) {
  const Model = ctx.state.resourceModel;
  const doc = await Model.findByIdAndUpdate(ctx.params.id, ctx.request.body, { new: true });
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '记录不存在' }; return; }
  ctx.body = { code: 0, data: doc };
}

export async function remove(ctx) {
  const Model = ctx.state.resourceModel;
  const doc = await Model.findByIdAndDelete(ctx.params.id);
  if (!doc) { ctx.status = 404; ctx.body = { code: 404, message: '记录不存在' }; return; }
  ctx.body = { code: 0, message: '删除成功' };
}
