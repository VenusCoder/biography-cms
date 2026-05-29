import Article from '../models/Article.js';
import { generateSlug } from '../utils/slug.js';

export async function list(ctx) {
  const { page = 1, pageSize = 10, category, status = 'published', keyword = '' } = ctx.query;
  const query = { status };
  if (category) query.category = category;
  if (keyword) query.title = new RegExp(keyword, 'i');
  const total = await Article.countDocuments(query);
  const list = await Article.find(query).sort({ createdAt: -1 })
    .skip((+page - 1) * +pageSize).limit(+pageSize);
  ctx.body = { code: 0, data: { list, total, page: +page, pageSize: +pageSize } };
}

export async function adminList(ctx) {
  const { page = 1, pageSize = 10, category, status, keyword = '' } = ctx.query;
  const query = {};
  if (category) query.category = category;
  if (status) query.status = status;
  if (keyword) query.title = new RegExp(keyword, 'i');
  const total = await Article.countDocuments(query);
  const list = await Article.find(query).sort({ createdAt: -1 })
    .skip((+page - 1) * +pageSize).limit(+pageSize);
  ctx.body = { code: 0, data: { list, total, page: +page, pageSize: +pageSize } };
}

export async function detail(ctx) {
  const article = await Article.findOne({ slug: ctx.params.slug });
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return; }
  ctx.body = { code: 0, data: article };
}

export async function create(ctx) {
  const data = ctx.request.body;
  data.slug = data.slug || generateSlug(data.title);
  const existing = await Article.findOne({ slug: data.slug });
  if (existing) { ctx.status = 409; ctx.body = { code: 409, message: 'Slug 已存在' }; return; }
  const article = await Article.create(data);
  ctx.body = { code: 0, data: article };
}

export async function update(ctx) {
  const article = await Article.findByIdAndUpdate(ctx.params.id, ctx.request.body, { new: true });
  if (!article) { ctx.status = 404; ctx.body = { code: 404, message: '文章不存在' }; return; }
  ctx.body = { code: 0, data: article };
}

export async function remove(ctx) {
  await Article.findByIdAndDelete(ctx.params.id);
  ctx.body = { code: 0, message: '删除成功' };
}
