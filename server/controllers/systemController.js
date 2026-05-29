import Admin from '../models/Admin.js';
import SiteSetting from '../models/SiteSetting.js';
import OperationLog from '../models/OperationLog.js';
import Person from '../models/Person.js';
import Article from '../models/Article.js';
import Message from '../models/Message.js';

export async function getSettings(ctx) {
  let settings = await SiteSetting.findOne();
  if (!settings) { settings = await SiteSetting.create({}); }
  ctx.body = { code: 0, data: settings };
}

export async function updateSettings(ctx) {
  const settings = await SiteSetting.findOneAndUpdate({}, ctx.request.body, { new: true, upsert: true });
  ctx.body = { code: 0, data: settings };
}

export async function listAdmins(ctx) {
  const list = await Admin.find().select('-password');
  ctx.body = { code: 0, data: list };
}

export async function createAdmin(ctx) {
  const { username, password, role } = ctx.request.body;
  const existing = await Admin.findOne({ username });
  if (existing) { ctx.status = 409; ctx.body = { code: 409, message: '用户名已存在' }; return; }
  const admin = await Admin.create({ username, password, role });
  const { password: _, ...rest } = admin.toObject();
  ctx.body = { code: 0, data: rest };
}

export async function updateAdmin(ctx) {
  const updates = { ...ctx.request.body };
  if (updates.password) {
    const admin = await Admin.findById(ctx.params.id);
    if (!admin) { ctx.status = 404; ctx.body = { code: 404, message: '管理员不存在' }; return; }
    admin.password = updates.password;
    delete updates.password;
    Object.assign(admin, updates);
    await admin.save();
    const { password: _, ...rest } = admin.toObject();
    ctx.body = { code: 0, data: rest };
    return;
  }
  const admin = await Admin.findByIdAndUpdate(ctx.params.id, updates, { new: true }).select('-password');
  if (!admin) { ctx.status = 404; ctx.body = { code: 404, message: '管理员不存在' }; return; }
  ctx.body = { code: 0, data: admin };
}

export async function deleteAdmin(ctx) {
  await Admin.findByIdAndDelete(ctx.params.id);
  ctx.body = { code: 0, message: '删除成功' };
}

export async function getLogs(ctx) {
  const { page = 1, pageSize = 20 } = ctx.query;
  const total = await OperationLog.countDocuments();
  const list = await OperationLog.find().populate('adminId', 'username').sort({ createdAt: -1 })
    .skip((+page - 1) * +pageSize).limit(+pageSize);
  ctx.body = { code: 0, data: { list, total, page: +page, pageSize: +pageSize } };
}

export async function getStats(ctx) {
  const [personCount, articleCount, messageCount] = await Promise.all([
    Person.countDocuments(), Article.countDocuments(), Message.countDocuments(),
  ]);
  ctx.body = { code: 0, data: { personCount, articleCount, messageCount } };
}

export async function getSitemap(ctx) {
  const [persons, articles] = await Promise.all([
    Person.find({ status: 'published' }).select('slug updatedAt'),
    Article.find({ status: 'published' }).select('slug updatedAt'),
  ]);
  ctx.type = 'application/xml';
  ctx.body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${persons.map(p => `  <url><loc>/persons/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod></url>`).join('\n')}
${articles.map(a => `  <url><loc>/articles/${a.slug}</loc><lastmod>${a.updatedAt.toISOString()}</lastmod></url>`).join('\n')}
</urlset>`;
}

export async function exportData(ctx) {
  const data = { persons: await Person.find(), articles: await Article.find() };
  ctx.set('Content-Type', 'application/json');
  ctx.set('Content-Disposition', 'attachment; filename=export.json');
  ctx.body = JSON.stringify(data, null, 2);
}

export async function importData(ctx) {
  const { persons, articles } = ctx.request.body;
  if (persons?.length) await Person.insertMany(persons, { ordered: false });
  if (articles?.length) await Article.insertMany(articles, { ordered: false });
  ctx.body = { code: 0, message: `导入完成: ${persons?.length || 0} 人物, ${articles?.length || 0} 文章` };
}

export async function listMessages(ctx) {
  const { page = 1, pageSize = 20, status } = ctx.query;
  const query = {};
  if (status) query.status = status;
  const total = await Message.countDocuments(query);
  const list = await Message.find(query).populate('personId', 'name').sort({ createdAt: -1 })
    .skip((+page - 1) * +pageSize).limit(+pageSize);
  ctx.body = { code: 0, data: { list, total, page: +page, pageSize: +pageSize } };
}

export async function approveMessage(ctx) {
  const msg = await Message.findByIdAndUpdate(ctx.params.id, { status: 'approved' }, { new: true });
  ctx.body = { code: 0, data: msg };
}
