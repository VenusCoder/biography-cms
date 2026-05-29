# 人物传记 CMS 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建通用人物传记 CMS 系统，含前台中国风展示、后台管理系统、Koa RESTful API。

**Architecture:** Monorepo 结构，client/admin/server 三应用分离。server 提供 RESTful API（Koa+Mongoose），client 和 admin 为独立 Vue3 SPA，通过 Axios 访问 API。JWT 双 token 认证。

**Tech Stack:** Vue 3.5 + Element Plus + TypeScript + Axios + Pinia | Koa + Mongoose + JWT + bcrypt + multer

---

## Phase 1: Server Foundation

### Task 1: Scaffold server project

**Files:**
- Create: `server/package.json`
- Create: `server/app.js`
- Create: `server/config/index.js`

- [ ] **Step 1: Initialize server package.json**

```bash
mkdir -p server/config server/models server/routes server/controllers server/middleware server/utils server/uploads
cd server && npm init -y
```

- [ ] **Step 2: Install server dependencies**

```bash
cd server && npm install koa @koa/router koa-body koa-cors koa-static jsonwebtoken bcryptjs mongoose multer dayjs uuid
```

- [ ] **Step 3: Write server/package.json scripts**

`server/package.json` — update scripts section:
```json
{
  "name": "biography-server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "node --watch app.js",
    "start": "node app.js"
  },
  "dependencies": {
    "@koa/router": "^12.0.1",
    "bcryptjs": "^2.4.3",
    "dayjs": "^1.11.10",
    "jsonwebtoken": "^9.0.2",
    "koa": "^2.15.0",
    "koa-body": "^6.0.1",
    "koa-cors": "^0.0.16",
    "koa-static": "^5.0.0",
    "mongoose": "^8.1.0",
    "multer": "^1.4.5-lts.1",
    "uuid": "^9.0.0"
  }
}
```

- [ ] **Step 4: Write server/config/index.js**

```javascript
export default {
  port: process.env.PORT || 3001,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/biography',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production',
    accessExpiresIn: '30m',
    refreshExpiresIn: '7d',
  },
  upload: {
    dir: './uploads',
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
};
```

- [ ] **Step 5: Write server/app.js entry point**

```javascript
import Koa from 'koa';
import cors from '@koa/cors';
import { koaBody } from 'koa-body';
import serve from 'koa-static';
import path from 'path';
import { fileURLToPath } from 'url';
import config from './config/index.js';
import mongoose from 'mongoose';
import router from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = new Koa();

// CORS
app.use(cors({ credentials: true }));

// Body parser (includes file uploads)
app.use(koaBody({
  multipart: true,
  formidable: {
    uploadDir: path.join(__dirname, config.upload.dir),
    keepExtensions: true,
    maxFileSize: config.upload.maxSize,
  },
}));

// Static files
app.use(serve(path.join(__dirname, config.upload.dir)));

// Routes
app.use(router.routes());
app.use(router.allowedMethods());

// Connect DB & start
mongoose.connect(config.mongoUri)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
```

- [ ] **Step 6: Commit**

```bash
git add server/ && git commit -m "feat: scaffold server with Koa, MongoDB config, and dependencies"
```

---

### Task 2: Create Mongoose models

**Files:**
- Create: `server/models/Person.js`
- Create: `server/models/LifeStage.js`
- Create: `server/models/Timeline.js`
- Create: `server/models/HistoryEvent.js`
- Create: `server/models/Reflection.js`
- Create: `server/models/Work.js`
- Create: `server/models/Album.js`
- Create: `server/models/Photo.js`
- Create: `server/models/FamilyMember.js`
- Create: `server/models/Footprint.js`
- Create: `server/models/Quote.js`
- Create: `server/models/Message.js`
- Create: `server/models/Article.js`
- Create: `server/models/Admin.js`
- Create: `server/models/SiteSetting.js`
- Create: `server/models/OperationLog.js`
- Create: `server/models/index.js`

- [ ] **Step 1: Write server/models/Person.js**

```javascript
import mongoose from 'mongoose';

const personSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  avatar: { type: String, default: '' },
  banner: { type: String, default: '' },
  summary: { type: String, default: '' },
  birthDate: { type: Date },
  deathDate: { type: Date },
  gender: { type: String, enum: ['male', 'female', ''], default: '' },
  occupation: { type: String, default: '' },
  birthplace: { type: String, default: '' },
  isRecommended: { type: Boolean, default: false },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  seo: {
    title: { type: String, default: '' },
    keywords: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('Person', personSchema);
```

- [ ] **Step 2: Write server/models/LifeStage.js**

```javascript
import mongoose from 'mongoose';

const lifeStageSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  stage: { type: String, enum: ['childhood', 'youth', 'middle', 'elder'], required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  cover: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('LifeStage', lifeStageSchema);
```

- [ ] **Step 3: Write server/models/Timeline.js**

```javascript
import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  year: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  icon: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Timeline', timelineSchema);
```

- [ ] **Step 4: Write server/models/HistoryEvent.js**

```javascript
import mongoose from 'mongoose';

const historyEventSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  date: { type: String, default: '' },
  content: { type: String, default: '' },
  category: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('HistoryEvent', historyEventSchema);
```

- [ ] **Step 5: Write server/models/Reflection.js**

```javascript
import mongoose from 'mongoose';

const reflectionSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  tags: [{ type: String }],
}, { timestamps: true });

export default mongoose.model('Reflection', reflectionSchema);
```

- [ ] **Step 6: Write server/models/Work.js**

```javascript
import mongoose from 'mongoose';

const workSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  cover: { type: String, default: '' },
  desc: { type: String, default: '' },
  year: { type: String, default: '' },
  category: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Work', workSchema);
```

- [ ] **Step 7: Write server/models/Album.js**

```javascript
import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  cover: { type: String, default: '' },
  desc: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Album', albumSchema);
```

- [ ] **Step 8: Write server/models/Photo.js**

```javascript
import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema({
  albumId: { type: mongoose.Schema.Types.ObjectId, ref: 'Album', required: true },
  url: { type: String, required: true },
  caption: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Photo', photoSchema);
```

- [ ] **Step 9: Write server/models/FamilyMember.js**

```javascript
import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  name: { type: String, required: true },
  relation: { type: String, required: true },
  avatar: { type: String, default: '' },
  desc: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('FamilyMember', familyMemberSchema);
```

- [ ] **Step 10: Write server/models/Footprint.js**

```javascript
import mongoose from 'mongoose';

const footprintSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  location: { type: String, required: true },
  coordinates: { type: String, default: '' },
  year: { type: String, default: '' },
  desc: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Footprint', footprintSchema);
```

- [ ] **Step 11: Write server/models/Quote.js**

```javascript
import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  author: { type: String, default: '' },
  content: { type: String, required: true },
  source: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Quote', quoteSchema);
```

- [ ] **Step 12: Write server/models/Message.js**

```javascript
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  visitorName: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'pending' },
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);
```

- [ ] **Step 13: Write server/models/Article.js**

```javascript
import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  cover: { type: String, default: '' },
  summary: { type: String, default: '' },
  content: { type: String, default: '' },
  category: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  seo: {
    title: { type: String, default: '' },
    keywords: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('Article', articleSchema);
```

- [ ] **Step 14: Write server/models/Admin.js**

```javascript
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['super', 'admin', 'editor'], default: 'admin' },
  avatar: { type: String, default: '' },
}, { timestamps: true });

adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

adminSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('Admin', adminSchema);
```

- [ ] **Step 15: Write server/models/SiteSetting.js**

```javascript
import mongoose from 'mongoose';

const siteSettingSchema = new mongoose.Schema({
  siteName: { type: String, default: '人物传记' },
  logo: { type: String, default: '' },
  banner: { type: String, default: '' },
  aboutUs: { type: String, default: '' },
  editorNote: { type: String, default: '' },
  contact: { type: String, default: '' },
  socialLinks: [{
    platform: String,
    url: String,
  }],
  seo: {
    title: { type: String, default: '' },
    keywords: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('SiteSetting', siteSettingSchema);
```

- [ ] **Step 16: Write server/models/OperationLog.js**

```javascript
import mongoose from 'mongoose';

const operationLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  action: { type: String, required: true },
  target: { type: String, default: '' },
  detail: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('OperationLog', operationLogSchema);
```

- [ ] **Step 17: Write server/models/index.js**

```javascript
export { default as Person } from './Person.js';
export { default as LifeStage } from './LifeStage.js';
export { default as Timeline } from './Timeline.js';
export { default as HistoryEvent } from './HistoryEvent.js';
export { default as Reflection } from './Reflection.js';
export { default as Work } from './Work.js';
export { default as Album } from './Album.js';
export { default as Photo } from './Photo.js';
export { default as FamilyMember } from './FamilyMember.js';
export { default as Footprint } from './Footprint.js';
export { default as Quote } from './Quote.js';
export { default as Message } from './Message.js';
export { default as Article } from './Article.js';
export { default as Admin } from './Admin.js';
export { default as SiteSetting } from './SiteSetting.js';
export { default as OperationLog } from './OperationLog.js';
```

- [ ] **Step 18: Commit**

```bash
git add server/models/ && git commit -m "feat: add all Mongoose models"
```

---

### Task 3: Auth middleware & utilities

**Files:**
- Create: `server/middleware/auth.js`
- Create: `server/middleware/logger.js`
- Create: `server/utils/jwt.js`
- Create: `server/utils/slug.js`

- [ ] **Step 1: Write server/utils/jwt.js**

```javascript
import jwt from 'jsonwebtoken';
import config from '../config/index.js';

export function generateAccessToken(payload) {
  return jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpiresIn });
}

export function generateRefreshToken(payload) {
  return jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}
```

- [ ] **Step 2: Write server/utils/slug.js**

```javascript
export function generateSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^\w一-龥]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
```

- [ ] **Step 3: Write server/middleware/auth.js**

```javascript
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
  } catch (err) {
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
```

- [ ] **Step 4: Write server/middleware/logger.js**

```javascript
import OperationLog from '../models/OperationLog.js';

export async function operationLogger(action, target) {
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
```

- [ ] **Step 5: Commit**

```bash
git add server/middleware/ server/utils/ && git commit -m "feat: add auth middleware, JWT utils, slug generator"
```

---

## Phase 2: Server API

### Task 4: Auth routes & controller

**Files:**
- Create: `server/controllers/authController.js`
- Create: `server/routes/auth.js`
- Create: `server/routes/index.js` (initial with auth only)

- [ ] **Step 1: Write server/controllers/authController.js**

```javascript
import Admin from '../models/Admin.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

export async function login(ctx) {
  const { username, password } = ctx.request.body;
  if (!username || !password) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名和密码不能为空' };
    return;
  }
  const admin = await Admin.findOne({ username });
  if (!admin || !(await admin.comparePassword(password))) {
    ctx.status = 401;
    ctx.body = { code: 401, message: '用户名或密码错误' };
    return;
  }
  const payload = { id: admin._id, username: admin.username, role: admin.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  ctx.body = {
    code: 0,
    data: { accessToken, refreshToken, user: { id: admin._id, username: admin.username, role: admin.role, avatar: admin.avatar } },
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
    const payload = verifyRefreshToken(refreshToken);
    const newAccessToken = generateAccessToken({ id: payload.id, username: payload.username, role: payload.role });
    ctx.body = { code: 0, data: { accessToken: newAccessToken } };
  } catch {
    ctx.status = 401;
    ctx.body = { code: 401, message: 'refreshToken 无效' };
  }
}

export async function me(ctx) {
  const admin = await Admin.findById(ctx.state.admin.id).select('-password');
  ctx.body = { code: 0, data: admin };
}

export async function logout(ctx) {
  ctx.body = { code: 0, message: '已退出' };
}
```

- [ ] **Step 2: Write server/routes/auth.js**

```javascript
import Router from '@koa/router';
import { login, refresh, me, logout } from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/auth' });

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', auth, logout);
router.get('/me', auth, me);

export default router;
```

- [ ] **Step 3: Write server/routes/index.js**

```javascript
import Router from '@koa/router';
import auth from './auth.js';

const router = new Router();

router.use(auth.routes(), auth.allowedMethods());

export default router;
```

- [ ] **Step 4: Commit**

```bash
git add server/controllers/ server/routes/ && git commit -m "feat: add auth API (login, refresh, me, logout)"
```

---

### Task 5: Person CRUD controller & routes

**Files:**
- Create: `server/controllers/personController.js`
- Create: `server/routes/person.js`
- Modify: `server/routes/index.js`

- [ ] **Step 1: Write server/controllers/personController.js**

```javascript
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
```

- [ ] **Step 2: Write server/routes/person.js**

```javascript
import Router from '@koa/router';
import { list, detail, create, update, remove } from '../controllers/personController.js';
import { auth, role } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/persons' });

router.get('/', list);
router.get('/:slug', detail);
router.post('/', auth, role(['super', 'admin']), create);
router.put('/:id', auth, role(['super', 'admin', 'editor']), update);
router.delete('/:id', auth, role(['super', 'admin']), remove);

export default router;
```

- [ ] **Step 3: Modify server/routes/index.js** — add person routes after auth:

```javascript
import Router from '@koa/router';
import auth from './auth.js';
import person from './person.js';

const router = new Router();

router.use(auth.routes(), auth.allowedMethods());
router.use(person.routes(), person.allowedMethods());

export default router;
```

- [ ] **Step 4: Commit**

```bash
git add server/ && git commit -m "feat: add Person CRUD API"
```

---

### Task 6: Generic sub-resource controller & routes

**Files:**
- Create: `server/controllers/subResourceController.js`
- Create: `server/routes/subResource.js`
- Modify: `server/routes/index.js`

- [ ] **Step 1: Write server/controllers/subResourceController.js**

```javascript
// Generic CRUD for sub-resources: Timeline, Work, Album, FamilyMember, Footprint,
// HistoryEvent, Reflection, LifeStage, Quote, Message
// Model name passed via ctx.state.resourceModel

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
```

- [ ] **Step 2: Write server/routes/subResource.js**

```javascript
import Router from '@koa/router';
import { list, create, update, remove } from '../controllers/subResourceController.js';
import { auth, role } from '../middleware/auth.js';

const subResources = [
  { path: 'timeline', model: 'Timeline' },
  { path: 'works', model: 'Work' },
  { path: 'albums', model: 'Album' },
  { path: 'photos', model: 'Photo' },
  { path: 'family', model: 'FamilyMember' },
  { path: 'footprints', model: 'Footprint' },
  { path: 'history-events', model: 'HistoryEvent' },
  { path: 'reflections', model: 'Reflection' },
  { path: 'life-stages', model: 'LifeStage' },
  { path: 'quotes', model: 'Quote' },
  { path: 'messages', model: 'Message' },
];

export default function createSubResourceRoutes(models) {
  const router = new Router();
  const authEdit = [auth, role(['super', 'admin', 'editor'])];
  const authManage = [auth, role(['super', 'admin'])];

  subResources.forEach(({ path, model }) => {
    const Model = models[model];
    const setModel = (ctx, next) => { ctx.state.resourceModel = Model; return next(); };

    // Nested under person
    router.get(`/api/persons/:personId/${path}`, setModel, list);
    router.post(`/api/persons/:personId/${path}`, auth, role(['super', 'admin']), setModel, create);

    // Direct access (for edit/delete)
    router.put(`/api/${path}/:id`, ...authEdit, setModel, update);
    router.delete(`/api/${path}/:id`, ...authManage, setModel, remove);
  });

  // Messages can also be approved
  router.put('/api/messages/:id/approve', auth, role(['super', 'admin']), async (ctx) => {
    const msg = await models.Message.findByIdAndUpdate(ctx.params.id, { status: 'approved' }, { new: true });
    ctx.body = { code: 0, data: msg };
  });

  return router;
};
```

- [ ] **Step 3: Update server/routes/index.js** — add sub-resource routes:

```javascript
import Router from '@koa/router';
import auth from './auth.js';
import person from './person.js';
import createSubResourceRoutes from './subResource.js';
import * as models from '../models/index.js';

const router = new Router();

router.use(auth.routes(), auth.allowedMethods());
router.use(person.routes(), person.allowedMethods());

const subResourceRouter = createSubResourceRoutes(models);
router.use(subResourceRouter.routes(), subResourceRouter.allowedMethods());

export default router;
```

- [ ] **Step 4: Commit**

```bash
git add server/ && git commit -m "feat: add generic sub-resource CRUD API for all person content"
```

---

### Task 7: Article, System & Upload routes

**Files:**
- Create: `server/controllers/articleController.js`
- Create: `server/controllers/systemController.js`
- Create: `server/controllers/uploadController.js`
- Create: `server/routes/article.js`
- Create: `server/routes/system.js`
- Modify: `server/routes/index.js`

- [ ] **Step 1: Write server/controllers/articleController.js**

```javascript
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
```

- [ ] **Step 2: Write server/routes/article.js**

```javascript
import Router from '@koa/router';
import { list, adminList, detail, create, update, remove } from '../controllers/articleController.js';
import { auth, role } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/articles' });

router.get('/', list);
router.get('/admin', auth, adminList);
router.get('/:slug', detail);
router.post('/', auth, role(['super', 'admin']), create);
router.put('/:id', auth, role(['super', 'admin', 'editor']), update);
router.delete('/:id', auth, role(['super', 'admin']), remove);

export default router;
```

- [ ] **Step 3: Write server/controllers/systemController.js**

```javascript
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
    admin.password = updates.password;
    delete updates.password;
    Object.assign(admin, updates);
    await admin.save();
    const { password: _, ...rest } = admin.toObject();
    ctx.body = { code: 0, data: rest };
    return;
  }
  const admin = await Admin.findByIdAndUpdate(ctx.params.id, updates, { new: true }).select('-password');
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
  const query: any = {};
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
```

- [ ] **Step 4: Write server/routes/system.js**

```javascript
import Router from '@koa/router';
import {
  getSettings, updateSettings, listAdmins, createAdmin,
  updateAdmin, deleteAdmin, getLogs, getStats, getSitemap, exportData, importData,
  listMessages, approveMessage,
} from '../controllers/systemController.js';
import { auth, role } from '../middleware/auth.js';

const router = new Router();

router.get('/api/site/settings', getSettings);
router.put('/api/site/settings', auth, role(['super']), updateSettings);
router.get('/api/admins', auth, role(['super']), listAdmins);
router.post('/api/admins', auth, role(['super']), createAdmin);
router.put('/api/admins/:id', auth, role(['super']), updateAdmin);
router.delete('/api/admins/:id', auth, role(['super']), deleteAdmin);
router.get('/api/logs', auth, role(['super', 'admin']), getLogs);
router.get('/api/stats', auth, getStats);
router.get('/api/sitemap', getSitemap);
router.get('/api/export', auth, role(['super', 'admin']), exportData);
router.post('/api/import', auth, role(['super', 'admin']), importData);
router.get('/api/messages/admin', auth, role(['super', 'admin']), listMessages);
router.put('/api/messages/:id/approve', auth, role(['super', 'admin']), approveMessage);

export default router;
```

- [ ] **Step 5: Write server/controllers/uploadController.js**

```javascript
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';

export async function upload(ctx) {
  const file = ctx.request.files?.file;
  if (!file) { ctx.status = 400; ctx.body = { code: 400, message: '请选择文件' }; return; }
  const ext = path.extname(file.originalFilename || file.newFilename);
  const filename = `${uuidv4()}${ext}`;
  const targetPath = path.join(path.dirname(file.filepath), filename);
  await fs.rename(file.filepath, targetPath);
  ctx.body = {
    code: 0,
    data: { url: `/uploads/${filename}`, filename },
  };
}
```

- [ ] **Step 6: Create server/routes/upload.js**

```javascript
import Router from '@koa/router';
import { auth } from '../middleware/auth.js';
import { upload } from '../controllers/uploadController.js';

const router = new Router();

router.post('/api/upload', auth, upload);

export default router;
```

- [ ] **Step 7: Update server/routes/index.js** — final version:

```javascript
import Router from '@koa/router';
import auth from './auth.js';
import person from './person.js';
import article from './article.js';
import system from './system.js';
import upload from './upload.js';
import createSubResourceRoutes from './subResource.js';
import * as models from '../models/index.js';

const router = new Router();

router.use(auth.routes(), auth.allowedMethods());
router.use(person.routes(), person.allowedMethods());
router.use(article.routes(), article.allowedMethods());
router.use(system.routes(), system.allowedMethods());
router.use(upload.routes(), upload.allowedMethods());

const subResourceRouter = createSubResourceRoutes(models);
router.use(subResourceRouter.routes(), subResourceRouter.allowedMethods());

export default router;
```

- [ ] **Step 8: Commit**

```bash
git add server/ && git commit -m "feat: add Article, System, Upload API routes"
```

---

### Task 8: Seed script

**Files:**
- Create: `server/seeds/init.js`

- [ ] **Step 1: Write server/seeds/init.js**

```javascript
import mongoose from 'mongoose';
import config from '../config/index.js';
import Admin from '../models/Admin.js';
import SiteSetting from '../models/SiteSetting.js';

async function seed() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  // Create super admin if not exists
  const existing = await Admin.findOne({ username: 'admin' });
  if (!existing) {
    await Admin.create({ username: 'admin', password: 'admin123', role: 'super' });
    console.log('Super admin created: admin / admin123');
  } else {
    console.log('Super admin already exists');
  }

  // Create default site settings
  const settings = await SiteSetting.findOne();
  if (!settings) {
    await SiteSetting.create({ siteName: '人物传记' });
    console.log('Default site settings created');
  }

  await mongoose.disconnect();
  console.log('Seed complete');
}

seed().catch(err => { console.error(err); process.exit(1); });
```

- [ ] **Step 2: Add seed script to server/package.json**

```json
"seed": "node seeds/init.js"
```

- [ ] **Step 3: Run seed**

```bash
cd server && node seeds/init.js
```

- [ ] **Step 4: Commit**

```bash
git add server/seeds/ server/package.json && git commit -m "feat: add seed script with default super admin"
```

---

## Phase 3: Admin App

### Task 9: Scaffold admin Vue3 + TS project

**Files:**
- Create: `admin/` (via Vite scaffold + manual setup)
- Create: `admin/src/main.ts`
- Create: `admin/src/App.vue`
- Create: `admin/src/router/index.ts`
- Create: `admin/src/stores/auth.ts`
- Create: `admin/src/api/request.ts`
- Create: `admin/src/api/auth.ts`

- [ ] **Step 1: Scaffold with Vite**

```bash
cd f:/demo/demo6-claude
npm create vite@latest admin -- --template vue-ts
cd admin && npm install
```

- [ ] **Step 2: Install admin dependencies**

```bash
cd admin
npm install element-plus @element-plus/icons-vue axios pinia vue-router
npm install -D @types/node sass
```

- [ ] **Step 3: Write admin/src/main.ts**

```typescript
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import zhCn from 'element-plus/dist/locale/zh-cn.mjs';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import App from './App.vue';
import router from './router';
import './styles/global.scss';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(ElementPlus, { locale: zhCn });

for (const [key, comp] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, comp);
}

app.mount('#app');
```

- [ ] **Step 4: Write admin/src/api/request.ts**

```typescript
import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 15000,
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

request.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.message || '请求失败';
    if (err.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.href = '/login';
    }
    ElMessage.error(msg);
    return Promise.reject(err);
  }
);

export default request;
```

- [ ] **Step 5: Write admin/src/api/auth.ts**

```typescript
import request from './request';

export function login(data: { username: string; password: string }) {
  return request.post('/auth/login', data);
}

export function me() {
  return request.get('/auth/me');
}
```

- [ ] **Step 6: Write admin/src/stores/auth.ts**

```typescript
import { defineStore } from 'pinia';
import { ref } from 'vue';
import { login as loginApi, me as meApi } from '../api/auth';
import router from '../router';

interface AdminUser {
  id: string;
  username: string;
  role: string;
  avatar: string;
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AdminUser | null>(null);
  const token = ref<string>(localStorage.getItem('accessToken') || '');

  async function login(username: string, password: string) {
    const res: any = await loginApi({ username, password });
    token.value = res.data.accessToken;
    user.value = res.data.user;
    localStorage.setItem('accessToken', res.data.accessToken);
    localStorage.setItem('refreshToken', res.data.refreshToken);
    return res;
  }

  async function fetchUser() {
    try {
      const res: any = await meApi();
      user.value = res.data;
    } catch {
      logout();
    }
  }

  function logout() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/login');
  }

  return { user, token, login, fetchUser, logout };
});
```

- [ ] **Step 7: Write admin/src/router/index.ts**

```typescript
import { createRouter, createWebHashHistory } from 'vue-router';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', name: 'Login', component: () => import('../pages/Login.vue'), meta: { noAuth: true } },
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', name: 'Dashboard', component: () => import('../pages/Dashboard.vue') },
    // Additional routes added incrementally
  ],
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('accessToken');
  if (!to.meta.noAuth && !token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
```

- [ ] **Step 8: Write admin/src/App.vue**

```vue
<template>
  <router-view />
</template>
```

- [ ] **Step 9: Commit**

```bash
git add admin/ && git commit -m "feat: scaffold admin app with Vue3, Element Plus, Pinia, router"
```

---

### Task 10: Admin auth pages & layout

**Files:**
- Create: `admin/src/pages/Login.vue`
- Create: `admin/src/layouts/AdminLayout.vue`

- [ ] **Step 1: Write admin/src/pages/Login.vue**

```vue
<template>
  <div class="login-page">
    <div class="login-card">
      <h2>人物传记管理系统</h2>
      <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" prefix-icon="Lock" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading" style="width:100%">登 录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

const auth = useAuthStore();
const router = useRouter();
const loading = ref(false);
const form = reactive({ username: 'admin', password: 'admin123' });
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function handleLogin() {
  loading.value = true;
  try {
    await auth.login(form.username, form.password);
    ElMessage.success('登录成功');
    router.push('/dashboard');
  } catch {}
  loading.value = false;
}
</script>

<style scoped>
.login-page {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2C2C2C, #1B4F72);
}
.login-card {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.3);
}
.login-card h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #C41E1A;
}
</style>
```

- [ ] **Step 2: Write admin/src/layouts/AdminLayout.vue**

```vue
<template>
  <el-container class="admin-layout">
    <el-aside :width="collapsed ? '64px' : '220px'">
      <div class="logo">
        <span v-if="!collapsed">人物传记管理</span>
        <span v-else>传记</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="collapsed"
        router
        background-color="#2C2C2C"
        text-color="#ccc"
        active-text-color="#C41E1A"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon><span>仪表盘</span>
        </el-menu-item>
        <el-sub-menu index="content">
          <template #title><el-icon><Document /></el-icon><span>内容管理</span></template>
          <el-menu-item index="/persons">人物管理</el-menu-item>
          <el-menu-item index="/articles">新闻管理</el-menu-item>
          <el-menu-item index="/pages">页面管理</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="system">
          <template #title><el-icon><Setting /></el-icon><span>系统设置</span></template>
          <el-menu-item index="/settings">站点设置</el-menu-item>
          <el-menu-item index="/admins">管理员</el-menu-item>
          <el-menu-item index="/logs">操作日志</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/messages">
          <el-icon><ChatDotRound /></el-icon><span>留言审核</span>
        </el-menu-item>
        <el-menu-item index="/tools">
          <el-icon><Upload /></el-icon><span>数据工具</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <div class="header-left">
          <el-button @click="collapsed = !collapsed" text>
            <el-icon><Fold v-if="!collapsed"/><Expand v-else/></el-icon>
          </el-button>
        </div>
        <div class="header-right">
          <span>{{ auth.user?.username }}</span>
          <el-button text @click="auth.logout()">退出</el-button>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const auth = useAuthStore();
const collapsed = ref(false);
</script>

<style scoped>
.admin-layout { height: 100vh; }
.el-aside { background-color: #2C2C2C; transition: width 0.3s; overflow: hidden; }
.logo { height: 60px; display: flex; align-items: center; justify-content: center; color: #C41E1A; font-size: 18px; font-weight: bold; }
.el-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee; }
.header-right { display: flex; align-items: center; gap: 12px; }
.el-main { background: #f5f5f5; }
</style>
```

- [ ] **Step 3: Update router to use layout**

```typescript
// Add before the routes array:
// AdminLayout wrapper for authenticated pages
{
  path: '/',
  component: () => import('../layouts/AdminLayout.vue'),
  children: [
    { path: '/dashboard', name: 'Dashboard', component: () => import('../pages/Dashboard.vue') },
    // Will add more here
  ],
},
```

- [ ] **Step 4: Commit**

```bash
git add admin/ && git commit -m "feat: add admin login page and layout"
```

---

### Task 11: Admin person management pages

**Files:**
- Create: `admin/src/api/person.ts`
- Create: `admin/src/pages/Persons.vue`
- Create: `admin/src/pages/PersonEdit.vue`

- [ ] **Step 1: Write admin/src/api/person.ts**

```typescript
import request from './request';

export function getPersons(params: any) { return request.get('/persons', { params }); }
export function getPerson(slug: string) { return request.get(`/persons/${slug}`); }
export function createPerson(data: any) { return request.post('/persons', data); }
export function updatePerson(id: string, data: any) { return request.put(`/persons/${id}`, data); }
export function deletePerson(id: string) { return request.delete(`/persons/${id}`); }
```

- [ ] **Step 2: Write admin/src/pages/Persons.vue**

```vue
<template>
  <div class="persons-page">
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索人物..." style="width:240px" clearable @input="fetchList" />
      <el-select v-model="filterStatus" placeholder="状态" clearable style="width:120px" @change="fetchList">
        <el-option label="已发布" value="published" />
        <el-option label="草稿" value="draft" />
      </el-select>
      <el-button type="primary" @click="openEdit()">新建人物</el-button>
    </div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column prop="name" label="姓名" width="140" />
      <el-table-column prop="slug" label="Slug" width="160" />
      <el-table-column prop="occupation" label="职业" width="120" />
      <el-table-column label="推荐" width="80">
        <template #default="{ row }"><el-tag :type="row.isRecommended ? 'danger' : 'info'" size="small">{{ row.isRecommended ? '推荐' : '否' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="状态" width="80">
        <template #default="{ row }"><el-tag :type="row.status === 'published' ? 'success' : 'warning'" size="small">{{ row.status === 'published' ? '已发布' : '草稿' }}</el-tag></template>
      </el-table-column>
      <el-table-column label="操作" min-width="280">
        <template #default="{ row }">
          <el-button size="small" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" type="success" @click="$router.push(`/persons/${row._id}/content`)">内容</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination :total="total" :page-size="pageSize" :current-page="page" @current-change="(p:number) => { page=p; fetchList(); }" layout="total,prev,pager,next" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getPersons, deletePerson } from '../api/person';

const router = useRouter();
const list = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const keyword = ref('');
const filterStatus = ref('');
const loading = ref(false);

async function fetchList() {
  loading.value = true;
  try {
    const res: any = await getPersons({ page: page.value, pageSize: pageSize.value, keyword: keyword.value, status: filterStatus.value });
    list.value = res.data.list;
    total.value = res.data.total;
  } catch {}
  loading.value = false;
}

function openEdit(row?: any) {
  if (row) router.push(`/persons/edit/${row._id}`);
  else router.push('/persons/new');
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.name}？`, '确认', { type: 'warning' });
    await deletePerson(row._id);
    ElMessage.success('删除成功');
    fetchList();
  } catch {}
}

onMounted(fetchList);
</script>

<style scoped>
.toolbar { display: flex; gap: 12px; margin-bottom: 16px; align-items: center; }
</style>
```

- [ ] **Step 3: Write admin/src/pages/PersonEdit.vue**

```vue
<template>
  <div class="person-edit">
    <el-page-header @back="$router.back()" :content="isNew ? '新建人物' : '编辑人物'" />
    <el-card style="margin-top:16px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Slug" prop="slug">
              <el-input v-model="form.slug" placeholder="自动生成或手动输入" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="性别">
              <el-select v-model="form.gender">
                <el-option label="男" value="male" /><el-option label="女" value="female" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="职业">
              <el-input v-model="form.occupation" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出生地">
              <el-input v-model="form.birthplace" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="出生日期">
              <el-date-picker v-model="form.birthDate" type="date" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="逝世日期">
              <el-date-picker v-model="form.deathDate" type="date" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="简介">
          <el-input v-model="form.summary" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="头像">
          <el-input v-model="form.avatar" placeholder="图片URL" />
        </el-form-item>
        <el-form-item label="Banner">
          <el-input v-model="form.banner" placeholder="图片URL" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="draft">草稿</el-radio>
            <el-radio value="published">发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="推荐">
          <el-switch v-model="form.isRecommended" />
        </el-form-item>
        <el-divider>SEO 设置</el-divider>
        <el-form-item label="SEO标题"><el-input v-model="form.seo.title" /></el-form-item>
        <el-form-item label="关键词"><el-input v-model="form.seo.keywords" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.seo.description" type="textarea" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { createPerson, updatePerson, getPerson } from '../api/person';

const route = useRoute();
const router = useRouter();
const isNew = ref(!route.params.id || route.params.id === 'new');
const saving = ref(false);
const form = reactive<any>({
  name: '', slug: '', gender: '', occupation: '', birthplace: '',
  birthDate: null, deathDate: null, summary: '', avatar: '', banner: '',
  status: 'draft', isRecommended: false,
  seo: { title: '', keywords: '', description: '' },
});
const rules = { name: [{ required: true, message: '请输入姓名', trigger: 'blur' }] };

onMounted(async () => {
  if (!isNew.value) {
    const res: any = await getPerson(route.params.id as string);
    Object.assign(form, res.data);
  }
});

async function handleSave() {
  saving.value = true;
  try {
    if (isNew.value) {
      await createPerson(form);
    } else {
      await updatePerson(route.params.id as string, form);
    }
    ElMessage.success('保存成功');
    router.back();
  } catch {}
  saving.value = false;
}
</script>
```

- [ ] **Step 4: Update router** — add Person routes inside AdminLayout children

```typescript
{ path: '/persons', name: 'Persons', component: () => import('../pages/Persons.vue') },
{ path: '/persons/new', name: 'PersonNew', component: () => import('../pages/PersonEdit.vue') },
{ path: '/persons/edit/:id', name: 'PersonEdit', component: () => import('../pages/PersonEdit.vue') },
{ path: '/persons/:personId/content', name: 'PersonContent', component: () => import('../pages/PersonContent.vue') },
```

- [ ] **Step 5: Commit**

```bash
git add admin/ && git commit -m "feat: add admin person management pages"
```

---

### Task 12: Admin person content management (sub-resources)

**Files:**
- Create: `admin/src/api/subResource.ts`
- Create: `admin/src/pages/PersonContent.vue`

- [ ] **Step 1: Write admin/src/api/subResource.ts**

```typescript
import request from './request';

const endpoints: Record<string, string> = {
  timeline: 'timeline', works: 'works', albums: 'albums', family: 'family',
  footprints: 'footprints', 'history-events': 'history-events',
  reflections: 'reflections', 'life-stages': 'life-stages', quotes: 'quotes', messages: 'messages',
};

export function getSubResources(personId: string, type: string, params?: any) {
  return request.get(`/persons/${personId}/${endpoints[type]}`, { params });
}
export function createSubResource(personId: string, type: string, data: any) {
  return request.post(`/persons/${personId}/${endpoints[type]}`, data);
}
export function updateSubResource(type: string, id: string, data: any) {
  return request.put(`/${endpoints[type]}/${id}`, data);
}
export function deleteSubResource(type: string, id: string) {
  return request.delete(`/${endpoints[type]}/${id}`);
}
```

- [ ] **Step 2: Write admin/src/pages/PersonContent.vue**

```vue
<template>
  <div class="person-content">
    <el-page-header @back="$router.back()" :content="`人物内容管理`" />
    <el-tabs v-model="activeTab" style="margin-top:16px">
      <el-tab-pane v-for="tab in tabs" :key="tab.key" :label="tab.label" :name="tab.key">
        <div class="toolbar">
          <el-button type="primary" size="small" @click="openDialog()">新增</el-button>
        </div>
        <el-table :data="items" border stripe>
          <el-table-column v-for="col in tab.columns" :key="col.prop" :prop="col.prop" :label="col.label" :width="col.width" />
          <el-table-column label="操作" width="160">
            <template #default="{ row }">
              <el-button size="small" @click="openDialog(row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <!-- Dialog -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="dialogForm" label-width="80px">
        <template v-for="field in currentTab?.fields" :key="field.prop">
          <el-form-item :label="field.label" v-if="field.type === 'input'">
            <el-input v-model="dialogForm[field.prop]" />
          </el-form-item>
          <el-form-item :label="field.label" v-if="field.type === 'textarea'">
            <el-input v-model="dialogForm[field.prop]" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item :label="field.label" v-if="field.type === 'select'">
            <el-select v-model="dialogForm[field.prop]">
              <el-option v-for="o in field.options" :key="o.value" :label="o.label" :value="o.value" />
            </el-select>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDialogSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getSubResources, createSubResource, updateSubResource, deleteSubResource } from '../api/subResource';

const route = useRoute();
const personId = route.params.personId as string;
const activeTab = ref('timeline');
const items = ref<any[]>([]);
const dialogVisible = ref(false);
const dialogForm = ref<any>({});
const editingId = ref<string | null>(null);

const tabs = [
  { key: 'timeline', label: '时间线', columns: [{prop:'year',label:'年份',width:'100'},{prop:'title',label:'标题'},{prop:'icon',label:'图标',width:'80'}], fields: [{prop:'year',label:'年份',type:'input'},{prop:'title',label:'标题',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'icon',label:'图标',type:'input'},{prop:'sort',label:'排序',type:'input'}] },
  { key: 'life-stages', label: '生平经历', columns: [{prop:'stage',label:'阶段',width:'100'},{prop:'title',label:'标题'}], fields: [{prop:'stage',label:'阶段',type:'select',options:[{label:'童年',value:'childhood'},{label:'青年',value:'youth'},{label:'中年',value:'middle'},{label:'老年',value:'elder'}]},{prop:'title',label:'标题',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'cover',label:'封面图',type:'input'},{prop:'sort',label:'排序',type:'input'}] },
  { key: 'history-events', label: '历史事迹', columns: [{prop:'title',label:'标题'},{prop:'date',label:'日期',width:'120'},{prop:'category',label:'分类',width:'100'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'date',label:'日期',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'category',label:'分类',type:'input'}] },
  { key: 'reflections', label: '人生感悟', columns: [{prop:'title',label:'标题'},{prop:'tags',label:'标签'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'tags',label:'标签(逗号分隔)',type:'input'}] },
  { key: 'works', label: '作品', columns: [{prop:'title',label:'标题'},{prop:'year',label:'年份',width:'100'},{prop:'category',label:'分类',width:'100'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'cover',label:'封面图',type:'input'},{prop:'desc',label:'描述',type:'textarea'},{prop:'year',label:'年份',type:'input'},{prop:'category',label:'分类',type:'input'}] },
  { key: 'albums', label: '相册', columns: [{prop:'title',label:'标题'},{prop:'desc',label:'描述'},{prop:'sort',label:'排序',width:'80'}], fields: [{prop:'title',label:'标题',type:'input'},{prop:'cover',label:'封面图',type:'input'},{prop:'desc',label:'描述',type:'textarea'},{prop:'sort',label:'排序',type:'input'}] },
  { key: 'family', label: '家族关系', columns: [{prop:'name',label:'姓名',width:'100'},{prop:'relation',label:'关系',width:'100'},{prop:'desc',label:'描述'}], fields: [{prop:'name',label:'姓名',type:'input'},{prop:'relation',label:'关系',type:'input'},{prop:'avatar',label:'头像',type:'input'},{prop:'desc',label:'描述',type:'textarea'}] },
  { key: 'footprints', label: '足迹', columns: [{prop:'location',label:'地点',width:'120'},{prop:'year',label:'年份',width:'80'},{prop:'desc',label:'描述'}], fields: [{prop:'location',label:'地点',type:'input'},{prop:'coordinates',label:'坐标',type:'input'},{prop:'year',label:'年份',type:'input'},{prop:'desc',label:'描述',type:'textarea'}] },
  { key: 'quotes', label: '社会评价', columns: [{prop:'author',label:'作者',width:'120'},{prop:'content',label:'内容'},{prop:'source',label:'来源',width:'120'}], fields: [{prop:'author',label:'作者',type:'input'},{prop:'content',label:'内容',type:'textarea'},{prop:'source',label:'来源',type:'input'}] },
];

const currentTab = computed(() => tabs.find(t => t.key === activeTab.value));

async function fetchItems() {
  if (!currentTab.value) return;
  const res: any = await getSubResources(personId, activeTab.value);
  items.value = res.data.list;
}

function openDialog(row?: any) {
  dialogForm.value = row ? { ...row, tags: row.tags?.join?.(',') || '' } : {};
  editingId.value = row?._id || null;
  dialogVisible.value = true;
}

async function handleDialogSave() {
  const data = { ...dialogForm.value };
  if (data.tags && typeof data.tags === 'string') data.tags = data.tags.split(',').map((s:string) => s.trim());
  if (editingId.value) {
    await updateSubResource(activeTab.value, editingId.value, data);
  } else {
    await createSubResource(personId, activeTab.value, data);
  }
  ElMessage.success('保存成功');
  dialogVisible.value = false;
  fetchItems();
}

async function handleDelete(row: any) {
  try {
    await ElMessageBox.confirm('确定删除？', '确认', { type: 'warning' });
    await deleteSubResource(activeTab.value, row._id);
    ElMessage.success('删除成功');
    fetchItems();
  } catch {}
}

const dialogTitle = computed(() => editingId.value ? '编辑' : '新建');

onMounted(fetchItems);
</script>

<style scoped>
.toolbar { margin-bottom: 12px; }
</style>
```

- [ ] **Step 6: Commit**

```bash
git add admin/ && git commit -m "feat: add admin person content management page (all sub-resources)"
```

---

### Task 13: Admin remaining pages (Dashboard, Articles, Messages, Settings, Admins, Logs, Tools)

**Files:**
- Create: `admin/src/pages/Dashboard.vue`
- Create: `admin/src/pages/Articles.vue`
- Create: `admin/src/pages/ArticleEdit.vue`
- Create: `admin/src/pages/Messages.vue`
- Create: `admin/src/pages/Settings.vue`
- Create: `admin/src/pages/Admins.vue`
- Create: `admin/src/pages/Logs.vue`
- Create: `admin/src/pages/Tools.vue`
- Create: `admin/src/api/article.ts`
- Create: `admin/src/api/system.ts`

- [ ] **Step 1: Write admin/src/api/article.ts**

```typescript
import request from './request';

export function getArticles(params: any) { return request.get('/articles/admin', { params }); }
export function getArticle(slug: string) { return request.get(`/articles/${slug}`); }
export function createArticle(data: any) { return request.post('/articles', data); }
export function updateArticle(id: string, data: any) { return request.put(`/articles/${id}`, data); }
export function deleteArticle(id: string) { return request.delete(`/articles/${id}`); }
```

- [ ] **Step 2: Write admin/src/api/system.ts**

```typescript
import request from './request';

export function getSettings() { return request.get('/site/settings'); }
export function updateSettings(data: any) { return request.put('/site/settings', data); }
export function getAdmins() { return request.get('/admins'); }
export function createAdmin(data: any) { return request.post('/admins', data); }
export function updateAdmin(id: string, data: any) { return request.put(`/admins/${id}`, data); }
export function deleteAdmin(id: string) { return request.delete(`/admins/${id}`); }
export function getLogs(params: any) { return request.get('/logs', { params }); }
export function getStats() { return request.get('/stats'); }
export function exportData() { return request.get('/export', { responseType: 'blob' }); }
export function importData(data: any) { return request.post('/import', data); }
export function getMessages(params: any) { return request.get('/messages/admin', { params }); }
export function approveMessage(id: string) { return request.put(`/messages/${id}/approve`); }
```

- [ ] **Step 3: Write admin/src/pages/Dashboard.vue**

```vue
<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6"><el-card><el-statistic title="人物总数" :value="stats.personCount" /></el-card></el-col>
      <el-col :span="6"><el-card><el-statistic title="文章总数" :value="stats.articleCount" /></el-card></el-col>
      <el-col :span="6"><el-card><el-statistic title="留言总数" :value="stats.messageCount" /></el-card></el-col>
      <el-col :span="6"><el-card><el-statistic title="今日访问" :value="0" /></el-card></el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getStats } from '../api/system';
const stats = ref({ personCount: 0, articleCount: 0, messageCount: 0 });
onMounted(async () => { const res: any = await getStats(); stats.value = res.data; });
</script>
```

- [ ] **Step 4: Write admin/src/pages/Articles.vue**

```vue
<template>
  <div>
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索..." style="width:200px" clearable @input="fetchList" />
      <el-select v-model="filterStatus" placeholder="状态" clearable @change="fetchList">
        <el-option label="已发布" value="published" /><el-option label="草稿" value="draft" />
      </el-select>
      <el-button type="primary" @click="$router.push('/articles/new')">新建文章</el-button>
    </div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="category" label="分类" width="100" />
      <el-table-column label="状态" width="80"><template #default="{row}"><el-tag :type="row.status==='published'?'success':'warning'" size="small">{{ row.status === 'published' ? '已发布' : '草稿' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="200"><template #default="{row}"><el-button size="small" @click="$router.push(`/articles/edit/${row._id}`)">编辑</el-button><el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button></template></el-table-column>
    </el-table>
    <el-pagination :total="total" :page-size="10" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getArticles, deleteArticle } from '../api/article';
const list = ref([]); const total = ref(0); const page = ref(1); const keyword = ref('');
const filterStatus = ref(''); const loading = ref(false);

async function fetchList() {
  loading.value = true;
  const res: any = await getArticles({ page: page.value, keyword: keyword.value, status: filterStatus.value });
  list.value = res.data.list; total.value = res.data.total;
  loading.value = false;
}
async function handleDelete(row: any) {
  try { await ElMessageBox.confirm('确定删除？','确认',{type:'warning'}); await deleteArticle(row._id); ElMessage.success('已删除'); fetchList(); } catch {}
}
onMounted(fetchList);
</script>
<style scoped>.toolbar{display:flex;gap:12px;margin-bottom:16px;align-items:center}</style>
```

- [ ] **Step 5: Write admin/src/pages/ArticleEdit.vue**

```vue
<template>
  <div class="article-edit">
    <el-page-header @back="$router.back()" :content="isNew ? '新建文章' : '编辑文章'" />
    <el-card style="margin-top:16px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Slug"><el-input v-model="form.slug" placeholder="自动生成或手动输入" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类"><el-input v-model="form.category" /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="封面图"><el-input v-model="form.cover" placeholder="图片URL" /></el-form-item>
        <el-form-item label="摘要"><el-input v-model="form.summary" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="正文"><el-input v-model="form.content" type="textarea" :rows="12" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="draft">草稿</el-radio>
            <el-radio value="published">发布</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-divider>SEO 设置</el-divider>
        <el-form-item label="SEO标题"><el-input v-model="form.seo.title" /></el-form-item>
        <el-form-item label="关键词"><el-input v-model="form.seo.keywords" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.seo.description" type="textarea" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { createArticle, updateArticle, getArticle } from '../api/article';

const route = useRoute();
const router = useRouter();
const isNew = ref(!route.params.id || route.params.id === 'new');
const saving = ref(false);
const form = reactive<any>({
  title: '', slug: '', cover: '', summary: '', content: '', category: '',
  status: 'draft', seo: { title: '', keywords: '', description: '' },
});
const rules = { title: [{ required: true, message: '请输入标题', trigger: 'blur' }] };

onMounted(async () => {
  if (!isNew.value) {
    const res: any = await getArticle(route.params.id as string);
    Object.assign(form, res.data);
  }
});

async function handleSave() {
  saving.value = true;
  try {
    if (isNew.value) { await createArticle(form); }
    else { await updateArticle(route.params.id as string, form); }
    ElMessage.success('保存成功');
    router.back();
  } catch {}
  saving.value = false;
}
</script>
```

- [ ] **Step 6: Write admin/src/pages/Messages.vue**

```vue
<template>
  <div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column prop="visitorName" label="访客" width="120" />
      <el-table-column prop="content" label="内容" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }"><el-tag :type="row.status === 'approved' ? 'success' : 'warning'" size="small">{{ row.status === 'approved' ? '已通过' : '待审核' }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="createdAt" label="时间" width="180" />
      <el-table-column label="操作" width="180">
        <template #default="{ row }">
          <el-button v-if="row.status==='pending'" size="small" type="success" @click="handleApprove(row)">通过</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination :total="total" :page-size="20" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin-top:16px" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getMessages, approveMessage } from '../api/system';
import { deleteSubResource } from '../api/subResource';
const list = ref<any[]>([]); const total = ref(0); const page = ref(1); const loading = ref(false);

async function fetchList() {
  loading.value = true;
  try { const res: any = await getMessages({ page: page.value }); list.value = res.data.list; total.value = res.data.total; } catch {}
  loading.value = false;
}
async function handleApprove(row: any) { await approveMessage(row._id); ElMessage.success('已通过'); fetchList(); }
async function handleDelete(row: any) {
  try { await ElMessageBox.confirm('确定删除？','确认',{type:'warning'}); await deleteSubResource('messages', row._id); ElMessage.success('已删除'); fetchList(); } catch {}
}
onMounted(fetchList);
</script>
```

- [ ] **Step 7: Write admin/src/pages/Settings.vue**

```vue
<template>
  <div>
    <el-card>
      <el-form :model="form" label-width="100px" v-loading="loading">
        <el-form-item label="站点名称"><el-input v-model="form.siteName" /></el-form-item>
        <el-form-item label="Logo URL"><el-input v-model="form.logo" /></el-form-item>
        <el-form-item label="Banner URL"><el-input v-model="form.banner" /></el-form-item>
        <el-form-item label="关于我们"><el-input v-model="form.aboutUs" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="编者按"><el-input v-model="form.editorNote" type="textarea" :rows="4" /></el-form-item>
        <el-form-item label="联系方式"><el-input v-model="form.contact" type="textarea" :rows="3" /></el-form-item>
        <el-divider>全局 SEO</el-divider>
        <el-form-item label="SEO标题"><el-input v-model="form.seo.title" /></el-form-item>
        <el-form-item label="关键词"><el-input v-model="form.seo.keywords" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.seo.description" type="textarea" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { getSettings, updateSettings } from '../api/system';
const loading = ref(false);
const form = reactive<any>({ siteName: '', logo: '', banner: '', aboutUs: '', editorNote: '', contact: '', seo: { title: '', keywords: '', description: '' } });

onMounted(async () => { loading.value = true; try { const res: any = await getSettings(); Object.assign(form, res.data); } catch {} loading.value = false; });
async function handleSave() { loading.value = true; try { await updateSettings(form); ElMessage.success('保存成功'); } catch {} loading.value = false; }
</script>
```

- [ ] **Step 8: Write admin/src/pages/Admins.vue**

```vue
<template>
  <div>
    <el-button type="primary" @click="openDialog()" style="margin-bottom:16px">新建管理员</el-button>
    <el-table :data="list" border stripe>
      <el-table-column prop="username" label="用户名" width="160" />
      <el-table-column prop="role" label="角色" width="120" />
      <el-table-column prop="createdAt" label="创建时间" width="200" />
      <el-table-column label="操作" min-width="200">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑管理员' : '新建管理员'" width="450px">
      <el-form :model="dialogForm" label-width="80px">
        <el-form-item label="用户名"><el-input v-model="dialogForm.username" /></el-form-item>
        <el-form-item label="密码"><el-input v-model="dialogForm.password" type="password" :placeholder="editingId ? '留空不修改' : '请输入密码'" /></el-form-item>
        <el-form-item label="角色">
          <el-select v-model="dialogForm.role">
            <el-option label="超级管理员" value="super" /><el-option label="管理员" value="admin" /><el-option label="编辑" value="editor" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="handleDialogSave">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getAdmins, createAdmin, updateAdmin, deleteAdmin } from '../api/system';
const list = ref<any[]>([]); const dialogVisible = ref(false); const editingId = ref<string | null>(null);
const dialogForm = reactive({ username: '', password: '', role: 'admin' });

async function fetchList() { const res: any = await getAdmins(); list.value = res.data; }

function openDialog(row?: any) {
  dialogForm.username = ''; dialogForm.password = ''; dialogForm.role = 'admin'; editingId.value = null;
  if (row) { dialogForm.username = row.username; dialogForm.role = row.role; editingId.value = row._id; }
  dialogVisible.value = true;
}

async function handleDialogSave() {
  if (editingId.value) {
    const data: any = { role: dialogForm.role }; if (dialogForm.password) (data as any).password = dialogForm.password;
    await updateAdmin(editingId.value, data);
  } else { await createAdmin(dialogForm); }
  ElMessage.success('保存成功'); dialogVisible.value = false; fetchList();
}

async function handleDelete(row: any) {
  try { await ElMessageBox.confirm(`确定删除管理员 ${row.username}？`, '确认', { type: 'warning' }); await deleteAdmin(row._id); ElMessage.success('已删除'); fetchList(); } catch {}
}
onMounted(fetchList);
</script>
```

- [ ] **Step 9: Write admin/src/pages/Logs.vue**

```vue
<template>
  <div>
    <el-table :data="list" border stripe v-loading="loading">
      <el-table-column label="操作人" width="140">
        <template #default="{ row }">{{ row.adminId?.username || '-' }}</template>
      </el-table-column>
      <el-table-column prop="action" label="操作" width="120" />
      <el-table-column prop="target" label="目标" width="200" />
      <el-table-column prop="detail" label="详情" />
      <el-table-column prop="createdAt" label="时间" width="200" />
    </el-table>
    <el-pagination :total="total" :page-size="20" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin-top:16px" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getLogs } from '../api/system';
const list = ref([]); const total = ref(0); const page = ref(1); const loading = ref(false);

async function fetchList() {
  loading.value = true;
  const res: any = await getLogs({ page: page.value }); list.value = res.data.list; total.value = res.data.total;
  loading.value = false;
}
onMounted(fetchList);
</script>
```

- [ ] **Step 10: Write admin/src/pages/Tools.vue**

```vue
<template>
  <div class="tools-page">
    <el-card header="数据导出">
      <el-button type="primary" @click="handleExport">导出 JSON</el-button>
    </el-card>
    <el-card header="数据导入" style="margin-top:16px">
      <el-upload :before-upload="handleImport" accept=".json" :show-file-list="false">
        <el-button type="warning">选择 JSON 文件导入</el-button>
      </el-upload>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus';
import { exportData, importData } from '../api/system';

async function handleExport() {
  const res: any = await exportData();
  const blob = new Blob([JSON.stringify(res)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'biography-export.json'; a.click();
  URL.revokeObjectURL(url);
}

async function handleImport(file: File) {
  const text = await file.text();
  try {
    const data = JSON.parse(text);
    await importData(data);
    ElMessage.success('导入成功');
  } catch { ElMessage.error('JSON 格式错误'); }
  return false;
}
</script>
```

- [ ] **Step 11: Update router** — add all remaining routes:

```typescript
{ path: '/articles', name: 'Articles', component: () => import('../pages/Articles.vue') },
{ path: '/articles/new', name: 'ArticleNew', component: () => import('../pages/ArticleEdit.vue') },
{ path: '/articles/edit/:id', name: 'ArticleEdit', component: () => import('../pages/ArticleEdit.vue') },
{ path: '/pages', name: 'Pages', component: () => import('../pages/Settings.vue') },
{ path: '/settings', name: 'Settings', component: () => import('../pages/Settings.vue') },
{ path: '/admins', name: 'Admins', component: () => import('../pages/Admins.vue') },
{ path: '/logs', name: 'Logs', component: () => import('../pages/Logs.vue') },
{ path: '/messages', name: 'Messages', component: () => import('../pages/Messages.vue') },
{ path: '/tools', name: 'Tools', component: () => import('../pages/Tools.vue') },
```

- [ ] **Step 12: Commit**

```bash
git add admin/ && git commit -m "feat: add admin dashboard, articles, messages, settings, admins, logs, tools pages"
```

---

## Phase 4: Client App

### Task 14: Scaffold client Vue3 + TS + Chinese style

**Files:**
- Create: `client/` (via Vite scaffold)
- Create: `client/src/styles/theme.scss`
- Create: `client/src/styles/global.scss`
- Create: `client/src/api/request.ts`

- [ ] **Step 1: Scaffold with Vite**

```bash
cd f:/demo/demo6-claude
npm create vite@latest client -- --template vue-ts
cd client && npm install vue-router@4 pinia axios element-plus @element-plus/icons-vue
npm install -D sass @types/node
```

- [ ] **Step 2: Write client/src/styles/theme.scss**

```scss
// Chinese-style color tokens
$color-vermilion: #C41E1A;
$color-ink: #2C2C2C;
$color-paper: #F5F0E8;
$color-indigo: #1B4F72;
$color-gold: #B8860B;

// Fonts
$font-display: 'Noto Serif SC', 'STSong', 'SimSun', serif;
$font-body: 'Noto Sans SC', 'Microsoft YaHei', sans-serif;

// Mixins
@mixin ink-divider {
  height: 2px;
  background: linear-gradient(to right, transparent, $color-ink, transparent);
  margin: 40px 0;
}

@mixin paper-texture {
  background-color: $color-paper;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
}
```

- [ ] **Step 3: Write client/src/styles/global.scss**

```scss
@use 'theme' as *;

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: $font-body;
  color: $color-ink;
  background: #fafafa;
}

h1, h2, h3 { font-family: $font-display; }

a { color: $color-vermilion; text-decoration: none; }

.ink-divider { @include ink-divider; }

.paper-section { @include paper-texture; padding: 60px 0; }

.chinese-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px; height: 48px;
  border: 3px solid $color-vermilion;
  border-radius: 4px;
  color: $color-vermilion;
  font-family: $font-display;
  font-size: 14px;
  transform: rotate(-5deg);
}
```

- [ ] **Step 4: Write client/src/api/request.ts**

```typescript
import axios from 'axios';

const request = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 15000,
});

request.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err)
);

export default request;
```

- [ ] **Step 5: Commit**

```bash
git add client/ && git commit -m "feat: scaffold client app with Chinese-style theme"
```

---

### Task 15: Client layout & homepage

**Files:**
- Create: `client/src/layouts/ClientLayout.vue`
- Create: `client/src/components/AppHeader.vue`
- Create: `client/src/components/AppFooter.vue`
- Create: `client/src/pages/Home.vue`
- Create: `client/src/api/person.ts`
- Create: `client/src/api/article.ts`
- Create: `client/src/router/index.ts`
- Create: `client/src/App.vue`
- Create: `client/src/main.ts`

- [ ] **Step 1: Write client/src/main.ts**

```typescript
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import App from './App.vue';
import router from './router';
import './styles/global.scss';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(ElementPlus);
for (const [key, comp] of Object.entries(ElementPlusIconsVue)) { app.component(key, comp); }
app.mount('#app');
```

- [ ] **Step 2: Write client/src/App.vue**

```vue
<template>
  <router-view />
</template>
```

- [ ] **Step 3: Write client/src/layouts/ClientLayout.vue**

```vue
<template>
  <div class="client-layout">
    <AppHeader />
    <main><router-view /></main>
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
</script>
```

- [ ] **Step 4: Write client/src/components/AppHeader.vue**

```vue
<template>
  <header class="app-header" :class="{ scrolled }">
    <div class="header-inner">
      <router-link to="/" class="logo">
        <span class="logo-text">{{ siteName }}</span>
        <span class="chinese-seal">传</span>
      </router-link>
      <nav class="nav-links">
        <router-link to="/">首页</router-link>
        <router-link to="/persons">人物</router-link>
        <router-link to="/articles">资讯</router-link>
        <router-link to="/search">
          <el-icon><Search /></el-icon>
        </router-link>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
const siteName = '人物传记';
const scrolled = ref(false);
function onScroll() { scrolled.value = window.scrollY > 60; }
onMounted(() => window.addEventListener('scroll', onScroll));
onUnmounted(() => window.removeEventListener('scroll', onScroll));
</script>

<style scoped>
.app-header {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  background: rgba(44,44,44,0.95);
  transition: all 0.3s;
  &.scrolled { background: rgba(44,44,44,0.98); box-shadow: 0 2px 12px rgba(0,0,0,0.3); }
}
.header-inner {
  max-width: 1200px; margin: 0 auto; padding: 0 20px;
  display: flex; align-items: center; justify-content: space-between; height: 64px;
}
.logo { display: flex; align-items: center; gap: 12px; }
.logo-text { color: #F5F0E8; font-family: 'Noto Serif SC', serif; font-size: 22px; }
.nav-links { display: flex; gap: 32px; }
.nav-links a { color: #ccc; font-size: 15px; &:hover { color: #C41E1A; } }
</style>
```

- [ ] **Step 5: Write client/src/components/AppFooter.vue**

```vue
<template>
  <footer class="app-footer">
    <div class="footer-inner">
      <div class="footer-info">
        <span class="chinese-seal">传</span>
        <p>人物传记 - 记录人生，传承精神</p>
      </div>
      <p class="copyright">© {{ year }} 人物传记. All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<style scoped>
.app-footer {
  background: #2C2C2C; color: #999; padding: 40px 20px 20px; text-align: center;
}
.footer-info { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 16px; }
</style>
```

- [ ] **Step 6: Write client/src/api/person.ts**

```typescript
import request from './request';
export function getPersons(params?: any) { return request.get('/persons', { params }); }
export function getPerson(slug: string) { return request.get(`/persons/${slug}`); }
```

- [ ] **Step 7: Write client/src/api/article.ts**

```typescript
import request from './request';
export function getArticles(params?: any) { return request.get('/articles', { params }); }
export function getArticle(slug: string) { return request.get(`/articles/${slug}`); }
```

- [ ] **Step 8: Write client/src/pages/Home.vue**

```vue
<template>
  <div class="home">
    <!-- Banner -->
    <section class="hero">
      <div class="hero-overlay">
        <h1>人物传记</h1>
        <p class="hero-subtitle">记录不凡人生，传承永恒精神</p>
      </div>
    </section>

    <!-- Recommended Persons -->
    <section class="paper-section">
      <div class="container">
        <h2 class="section-title"><span class="chinese-seal">荐</span> 推荐人物</h2>
        <el-row :gutter="24">
          <el-col v-for="p in recommendedPersons" :key="p._id" :xs="12" :sm="8" :md="6">
            <el-card :body-style="{padding:0}" shadow="hover" class="person-card" @click="$router.push(`/persons/${p.slug}`)">
              <img :src="p.avatar || '/placeholder.svg'" class="person-avatar" />
              <div class="person-info"><h4>{{ p.name }}</h4><p>{{ p.occupation }}</p></div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </section>

    <!-- News -->
    <section class="container news-section">
      <h2 class="section-title">新闻资讯</h2>
      <el-row :gutter="24">
        <el-col v-for="a in articles" :key="a._id" :xs="24" :sm="12" :md="8">
          <el-card shadow="hover" class="news-card" @click="$router.push(`/articles/${a.slug}`)">
            <img :src="a.cover" class="news-cover" />
            <h4>{{ a.title }}</h4>
            <p class="news-summary">{{ a.summary }}</p>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <!-- Editor Note -->
    <section class="paper-section">
      <div class="container">
        <h2 class="section-title">编者按</h2>
        <div class="editor-note" v-html="siteInfo.editorNote"></div>
      </div>
    </section>

    <!-- About & Contact -->
    <section class="container about-section">
      <el-row :gutter="40">
        <el-col :xs="24" :md="14">
          <h2 class="section-title">关于我们</h2>
          <div v-html="siteInfo.aboutUs"></div>
        </el-col>
        <el-col :xs="24" :md="10">
          <h2 class="section-title">联系方式</h2>
          <div v-html="siteInfo.contact"></div>
        </el-col>
      </el-row>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getPersons } from '../api/person';
import { getArticles } from '../api/article';
import request from '../api/request';

const recommendedPersons = ref<any[]>([]);
const articles = ref<any[]>([]);
const siteInfo = ref<any>({});

onMounted(async () => {
  try {
    const [pRes, aRes, sRes]: any[] = await Promise.all([
      getPersons({ isRecommended: true, status: 'published' }),
      getArticles({ status: 'published', pageSize: 6 }),
      request.get('/site/settings'),
    ]);
    recommendedPersons.value = pRes.data.list;
    articles.value = aRes.data.list;
    siteInfo.value = sRes.data;
  } catch {}
});
</script>

<style scoped>
.hero { height: 60vh; background: linear-gradient(135deg, #2C2C2C, #1B4F72); display: flex; align-items: center; justify-content: center; text-align: center; }
.hero h1 { font-family: 'Noto Serif SC', serif; font-size: 48px; color: #F5F0E8; margin-bottom: 12px; }
.hero-subtitle { color: #ccc; font-size: 18px; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
.section-title { font-size: 28px; margin-bottom: 32px; display: flex; align-items: center; gap: 12px; }
.person-card { cursor: pointer; }
.person-card img { width: 100%; height: 200px; object-fit: cover; }
.person-info { padding: 16px; text-align: center; }
.news-section { padding: 60px 0; }
.news-card { cursor: pointer; }
.news-card img { width: 100%; height: 180px; object-fit: cover; }
.news-summary { color: #666; font-size: 14px; margin-top: 8px; }
.editor-note { font-size: 16px; line-height: 1.8; }
.about-section { padding: 60px 0; }
</style>
```

- [ ] **Step 9: Write client/src/router/index.ts**

```typescript
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('../layouts/ClientLayout.vue'), children: [
      { path: '', name: 'Home', component: () => import('../pages/Home.vue') },
      { path: 'persons', name: 'Persons', component: () => import('../pages/Persons.vue') },
      { path: 'persons/:slug', name: 'PersonDetail', component: () => import('../pages/PersonDetail.vue') },
      { path: 'articles', name: 'Articles', component: () => import('../pages/Articles.vue') },
      { path: 'articles/:slug', name: 'ArticleDetail', component: () => import('../pages/ArticleDetail.vue') },
      { path: 'search', name: 'Search', component: () => import('../pages/Search.vue') },
    ]},
  ],
  scrollBehavior() { return { top: 0 }; },
});

export default router;
```

- [ ] **Step 10: Commit**

```bash
git add client/ && git commit -m "feat: add client layout, homepage with Chinese style"
```

---

### Task 16: Client remaining pages (PersonList, PersonDetail, Articles, Search)

**Files:**
- Create: `client/src/pages/Persons.vue`
- Create: `client/src/pages/PersonDetail.vue`
- Create: `client/src/pages/Articles.vue`
- Create: `client/src/pages/ArticleDetail.vue`
- Create: `client/src/pages/Search.vue`

- [ ] **Step 1: Write client/src/pages/Persons.vue**

```vue
<template>
  <div class="container persons-page">
    <h2 class="section-title" style="padding-top:100px">人物名录</h2>
    <div class="filters">
      <el-input v-model="keyword" placeholder="搜索人物..." style="width:260px" clearable @input="fetchList" />
      <el-select v-model="occupation" placeholder="职业筛选" clearable @change="fetchList">
        <el-option label="政治家" value="政治家" /><el-option label="文学家" value="文学家" />
        <el-option label="艺术家" value="艺术家" /><el-option label="科学家" value="科学家" />
        <el-option label="军事家" value="军事家" /><el-option label="其他" value="其他" />
      </el-select>
    </div>
    <el-row :gutter="24">
      <el-col v-for="p in list" :key="p._id" :xs="12" :sm="8" :md="6">
        <el-card shadow="hover" class="person-card" @click="$router.push(`/persons/${p.slug}`)">
          <img :src="p.avatar || '/placeholder.svg'" />
          <div class="info"><h4>{{ p.name }}</h4><p>{{ p.occupation }} · {{ p.birthplace }}</p></div>
        </el-card>
      </el-col>
    </el-row>
    <el-pagination :total="total" :page-size="12" :current-page="page" @current-change="(p:number)=>{page=p;fetchList();}" layout="total,prev,pager,next" style="margin:24px 0;justify-content:center" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { getPersons } from '../api/person';
const list = ref([]); const total = ref(0); const page = ref(1);
const keyword = ref(''); const occupation = ref('');

async function fetchList() {
  const res: any = await getPersons({ page: page.value, pageSize: 12, keyword: keyword.value, occupation: occupation.value, status: 'published' });
  list.value = res.data.list; total.value = res.data.total;
}
onMounted(fetchList);
</script>

<style scoped>
.persons-page { padding-bottom: 60px; }
.filters { display: flex; gap: 16px; margin-bottom: 24px; }
.person-card { cursor: pointer; }
.person-card img { width: 100%; height: 220px; object-fit: cover; border-radius: 4px; }
.info { padding: 12px; text-align: center; }
.info p { color: #888; font-size: 13px; margin-top: 4px; }
</style>
```

- [ ] **Step 2: Write client/src/pages/PersonDetail.vue**

```vue
<template>
  <div class="person-detail" v-if="person._id">
    <!-- Hero -->
    <section class="detail-hero" :style="{ backgroundImage: `linear-gradient(rgba(44,44,44,0.85), rgba(44,44,44,0.85)), url(${person.banner || ''})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
      <div class="hero-content">
        <img :src="person.avatar || '/placeholder.svg'" class="hero-avatar" />
        <h1>{{ person.name }}</h1>
        <p class="hero-subtitle">{{ person.occupation }} · {{ person.birthplace }}</p>
        <p class="hero-dates" v-if="person.birthDate">{{ person.birthDate?.slice(0,4) }} — {{ person.deathDate?.slice(0,4) || '至今' }}</p>
      </div>
    </section>

    <div class="container">
      <!-- Summary -->
      <section class="paper-section"><h2 class="section-title"><span class="chinese-seal">传</span> 人物简介</h2><div class="content-text">{{ person.summary }}</div></section>

      <!-- Life Stages -->
      <section class="section"><h2 class="section-title">生平经历</h2>
        <el-timeline><el-timeline-item v-for="s in lifeStages" :key="s._id" :timestamp="stageLabel(s.stage)" placement="top"><el-card><h4>{{ s.title }}</h4><p>{{ s.content }}</p></el-card></el-timeline-item></el-timeline>
      </section>

      <!-- Timeline -->
      <section class="section"><h2 class="section-title">时间线</h2>
        <el-timeline><el-timeline-item v-for="t in timelines" :key="t._id" :timestamp="t.year" placement="top"><el-card><h4>{{ t.title }}</h4><p>{{ t.content }}</p></el-card></el-timeline-item></el-timeline>
      </section>

      <!-- History Events -->
      <section class="paper-section"><h2 class="section-title">历史事迹</h2>
        <el-row :gutter="20"><el-col v-for="e in historyEvents" :key="e._id" :md="6" :sm="12" style="margin-bottom:16px"><el-card><h4>{{ e.title }}</h4><p class="text-muted">{{ e.date }}</p><p>{{ e.content }}</p></el-card></el-col></el-row>
      </section>

      <!-- Reflections -->
      <section class="section"><h2 class="section-title">人生感悟</h2>
        <div v-for="r in reflections" :key="r._id" class="reflection-card"><blockquote>{{ r.content }}</blockquote><cite>— {{ r.title }}</cite><div class="tags"><el-tag v-for="t in r.tags" :key="t" size="small" style="margin-right:8px">{{ t }}</el-tag></div></div>
      </section>

      <!-- Works -->
      <section class="paper-section"><h2 class="section-title">作品</h2>
        <el-row :gutter="20"><el-col v-for="w in works" :key="w._id" :md="4" :sm="8" :xs="12"><el-card :body-style="{padding:0}" shadow="hover"><img :src="w.cover" style="width:100%;height:200px;object-fit:cover" /><div style="padding:12px"><h4>{{ w.title }}</h4><p class="text-muted">{{ w.year }}</p></div></el-card></el-col></el-row>
      </section>

      <!-- Albums -->
      <section class="section"><h2 class="section-title">相册</h2>
        <el-row :gutter="20"><el-col v-for="a in albums" :key="a._id" :md="6" :sm="12"><el-card shadow="hover"><img :src="a.cover" style="width:100%;height:180px;object-fit:cover" /><h4 style="margin-top:8px">{{ a.title }}</h4><p class="text-muted">{{ a.desc }}</p></el-card></el-col></el-row>
      </section>

      <!-- Family -->
      <section class="paper-section"><h2 class="section-title">家族关系</h2>
        <el-row :gutter="16"><el-col v-for="f in family" :key="f._id" :md="4" :sm="8" :xs="12"><div class="family-card"><img :src="f.avatar || '/placeholder.svg'" class="family-avatar" /><h4>{{ f.name }}</h4><el-tag size="small">{{ f.relation }}</el-tag><p>{{ f.desc }}</p></div></el-col></el-row>
      </section>

      <!-- Footprints -->
      <section class="section"><h2 class="section-title">足迹</h2>
        <el-row :gutter="16"><el-col v-for="fp in footprints" :key="fp._id" :md="6" :sm="12"><el-card><h4>{{ fp.location }}</h4><p class="text-muted">{{ fp.year }}</p><p>{{ fp.desc }}</p></el-card></el-col></el-row>
      </section>

      <!-- Quotes -->
      <section class="paper-section"><h2 class="section-title">社会评价</h2>
        <div v-for="q in quotes" :key="q._id" class="quote-card"><blockquote>"{{ q.content }}"</blockquote><cite>— {{ q.author }} · {{ q.source }}</cite></div>
      </section>

      <!-- Messages -->
      <section class="section"><h2 class="section-title">留言</h2>
        <div v-for="m in messages" :key="m._id" class="message-item"><strong>{{ m.visitorName }}</strong><span class="text-muted" style="margin-left:12px">{{ m.createdAt?.slice(0,10) }}</span><p>{{ m.content }}</p></div>
        <el-card style="margin-top:24px"><h4>写留言</h4>
          <el-form :model="msgForm" @submit.prevent="submitMessage">
            <el-form-item><el-input v-model="msgForm.visitorName" placeholder="你的昵称" /></el-form-item>
            <el-form-item><el-input v-model="msgForm.content" type="textarea" :rows="3" placeholder="写下你想说的话..." /></el-form-item>
            <el-form-item><el-button type="primary" native-type="submit" :loading="sending">提交留言</el-button></el-form-item>
          </el-form>
        </el-card>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getPerson } from '../api/person';
import request from '../api/request';

const route = useRoute();
const person = ref<any>({});
const timelines = ref([]); const lifeStages = ref([]); const historyEvents = ref([]);
const reflections = ref([]); const works = ref([]); const albums = ref([]);
const family = ref([]); const footprints = ref([]); const quotes = ref([]);
const messages = ref([]); const sending = ref(false);
const msgForm = reactive({ visitorName: '', content: '' });

const stageLabel = (s: string) => ({ childhood:'童年', youth:'青年', middle:'中年', elder:'老年' }[s] || s);

async function loadSection(url: string) {
  try { const res: any = await request.get(url); return res.data.list; } catch { return []; }
}

onMounted(async () => {
  try {
    const pRes: any = await getPerson(route.params.slug as string);
    person.value = pRes.data;
    const id = person.value._id;
    const results = await Promise.all([
      loadSection(`/persons/${id}/timeline`), loadSection(`/persons/${id}/life-stages`),
      loadSection(`/persons/${id}/history-events`), loadSection(`/persons/${id}/reflections`),
      loadSection(`/persons/${id}/works`), loadSection(`/persons/${id}/albums`),
      loadSection(`/persons/${id}/family`), loadSection(`/persons/${id}/footprints`),
      loadSection(`/persons/${id}/quotes`), loadSection(`/persons/${id}/messages`),
    ]);
    [timelines.value, lifeStages.value, historyEvents.value, reflections.value,
     works.value, albums.value, family.value, footprints.value, quotes.value, messages.value] = results;
    // SEO
    if (person.value.seo?.title) { document.title = person.value.seo.title; }
  } catch {}
});

async function submitMessage() {
  if (!msgForm.visitorName || !msgForm.content) { ElMessage.warning('请填写昵称和内容'); return; }
  sending.value = true;
  try {
    await request.post(`/persons/${person.value._id}/messages`, msgForm);
    ElMessage.success('留言已提交，审核后显示');
    msgForm.visitorName = ''; msgForm.content = '';
  } catch {}
  sending.value = false;
}
</script>

<style scoped>
.detail-hero { min-height: 350px; display: flex; align-items: center; justify-content: center; text-align: center; color: #F5F0E8; }
.hero-avatar { width: 120px; height: 120px; border-radius: 50%; border: 4px solid #C41E1A; object-fit: cover; }
.hero-content h1 { font-family: 'Noto Serif SC', serif; font-size: 36px; margin: 16px 0; }
.container { max-width: 900px; margin: 0 auto; padding: 0 20px; }
.section { padding: 40px 0; }
.section-title { font-size: 24px; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
.text-muted { color: #999; font-size: 13px; }
.reflection-card { margin-bottom: 24px; padding: 20px; background: #F5F0E8; border-left: 4px solid #C41E1A; }
.reflection-card blockquote { font-size: 16px; font-style: italic; margin-bottom: 8px; }
.quote-card { margin-bottom: 16px; padding: 16px 20px; border-left: 3px solid #1B4F72; }
.family-card { text-align: center; padding: 16px; }
.family-avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; }
.message-item { padding: 12px 0; border-bottom: 1px solid #eee; }
</style>
```

- [ ] **Step 3: Write client/src/pages/Articles.vue** — article list with cards, category filter, pagination.

- [ ] **Step 4: Write client/src/pages/ArticleDetail.vue** — article title, cover, content (v-html), published date.

- [ ] **Step 5: Write client/src/pages/Search.vue**

```vue
<template>
  <div class="container search-page">
    <h2 style="padding-top:100px">搜索结果</h2>
    <el-input v-model="keyword" placeholder="搜索人物或文章..." size="large" @keyup.enter="search" style="margin:20px 0" />
    <el-tabs v-model="activeTab">
      <el-tab-pane label="人物" name="persons">
        <el-row :gutter="24">
          <el-col v-for="p in personResults" :key="p._id" :xs="12" :sm="8" :md="6">
            <el-card shadow="hover" @click="$router.push(`/persons/${p.slug}`)" style="cursor:pointer">
              <img :src="p.avatar" style="width:100%;height:180px;object-fit:cover" /><h4>{{ p.name }}</h4>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane label="文章" name="articles">
        <el-card v-for="a in articleResults" :key="a._id" shadow="hover" @click="$router.push(`/articles/${a.slug}`)" style="cursor:pointer;margin-bottom:12px">
          <h4>{{ a.title }}</h4><p>{{ a.summary }}</p>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { getPersons } from '../api/person';
import { getArticles } from '../api/article';

const keyword = ref(''); const activeTab = ref('persons');
const personResults = ref([]); const articleResults = ref([]);

async function search() {
  const [pRes, aRes]: any[] = await Promise.all([
    getPersons({ keyword: keyword.value }),
    getArticles({ keyword: keyword.value }),
  ]);
  personResults.value = pRes.data.list;
  articleResults.value = aRes.data.list;
}
</script>
```

- [ ] **Step 6: Commit**

```bash
git add client/ && git commit -m "feat: add client persons, detail, articles, search pages"
```

---

### Task 17: Shared types & root package scripts

**Files:**
- Create: `shared/types.ts`
- Create: `package.json` (root workspace config)

- [ ] **Step 1: Write shared/types.ts**

```typescript
export interface Person {
  _id: string; name: string; slug: string; avatar: string; banner: string;
  summary: string; birthDate?: string; deathDate?: string;
  gender: 'male' | 'female' | ''; occupation: string; birthplace: string;
  isRecommended: boolean; status: 'draft' | 'published';
  seo: SeoMeta; createdAt: string; updatedAt: string;
}

export interface SeoMeta { title: string; keywords: string; description: string; }

export interface Article {
  _id: string; title: string; slug: string; cover: string;
  summary: string; content: string; category: string;
  status: 'draft' | 'published'; seo: SeoMeta; createdAt: string; updatedAt: string;
}

export interface Admin { _id: string; username: string; role: 'super' | 'admin' | 'editor'; avatar: string; }
```

- [ ] **Step 2: Write root package.json**

```json
{
  "name": "biography-cms",
  "private": true,
  "scripts": {
    "dev:server": "cd server && npm run dev",
    "dev:admin": "cd admin && npm run dev",
    "dev:client": "cd client && npm run dev",
    "build:admin": "cd admin && npm run build",
    "build:client": "cd client && npm run build",
    "seed": "cd server && npm run seed"
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add shared/ package.json && git commit -m "feat: add shared types and root workspace scripts"
```

---

## Phase 5: Final Integration & Polish

### Task 18: Final integration, CORS, security, README

- [ ] **Step 1: Verify server CORS allows client/admin origins** — update server CORS config if needed to allow `http://localhost:5173` (admin) and `http://localhost:5174` (client).

- [ ] **Step 2: Add input sanitization middleware** — basic XSS prevention on text inputs.

- [ ] **Step 3: Test full flow** — start server, admin, client, verify: login → create person → add timeline → view on client.

- [ ] **Step 4: Write README.md** with setup instructions.

- [ ] **Step 5: Final commit**

```bash
git add . && git commit -m "feat: final integration, polish, and documentation"
```

---

## Summary

- **17 tasks** across 5 phases
- **Server**: 15 models, ~40 API endpoints, JWT auth, file upload, seed
- **Admin**: 10+ pages, auth, CRUD for all entities, dashboard
- **Client**: 6 pages, Chinese-style design, responsive layout
- **Estimated total files**: ~60 files created
