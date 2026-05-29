import Person from '../models/Person.js';
import { generateSlug } from '../utils/slug.js';

export async function list(ctx) {
  const { page = 1, pageSize = 10, keyword = '', status, isRecommended, occupation, gender } = ctx.query;
  const query = {};
  if (keyword) query.name = new RegExp(keyword, 'i');
  if (status) query.status = status;
  if (isRecommended !== undefined) query.isRecommended = isRecommended === 'true';
  if (occupation) query.occupation = occupation;
  if (gender) query.gender = gender;
  const total = await Person.countDocuments(query);
  const list = await Person.find(query)
    .sort({ createdAt: -1 })
    .skip((+page - 1) * +pageSize)
    .limit(+pageSize);
  ctx.body = { code: 0, data: { list, total, page: +page, pageSize: +pageSize } };
}

export async function detail(ctx) {
  const person = await Person.findOne({ slug: ctx.params.slug });
  if (!person) { ctx.status = 404; ctx.body = { code: 404, message: '人物不存在' }; return; }
  ctx.body = { code: 0, data: person };
}

export async function create(ctx) {
  const data = ctx.request.body;
  data.slug = data.slug || generateSlug(data.name);
  const existing = await Person.findOne({ slug: data.slug });
  if (existing) { ctx.status = 409; ctx.body = { code: 409, message: 'Slug 已存在' }; return; }
  const person = await Person.create(data);
  ctx.body = { code: 0, data: person };
}

export async function update(ctx) {
  const person = await Person.findByIdAndUpdate(ctx.params.id, ctx.request.body, { new: true });
  if (!person) { ctx.status = 404; ctx.body = { code: 404, message: '人物不存在' }; return; }
  ctx.body = { code: 0, data: person };
}

export async function remove(ctx) {
  const person = await Person.findByIdAndDelete(ctx.params.id);
  if (!person) { ctx.status = 404; ctx.body = { code: 404, message: '人物不存在' }; return; }
  ctx.body = { code: 0, message: '删除成功' };
}
