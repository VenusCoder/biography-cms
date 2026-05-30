# Client Auth & Interactive Features — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add user registration/login, admin login entry, comments, favorites, and authenticated messages to the client frontend and server.

**Architecture:** Independent User auth system (separate JWT secrets, separate middleware) alongside existing Admin auth. New Comment and Favorite models with REST APIs. Client gets Login/Register/Favorites pages, an auth Pinia store, and AppHeader user menu.

**Tech Stack:** Koa.js, MongoDB/Mongoose, JWT (jsonwebtoken), Vue 3 + Pinia + Vue Router + Element Plus, TypeScript (client), JavaScript (server)

---

### Task 1: Server — User Model

**Files:**
- Create: `server/models/User.js`
- Modify: `server/models/index.js`

- [ ] **Step 1: Create User model**

```js
// server/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, default: '' },
  avatar: { type: String, default: '' },
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
```

- [ ] **Step 2: Export User model from index**

Read `server/models/index.js` and add this line after the existing Admin export:
```
export { default as User } from './User.js';
```

- [ ] **Step 3: Commit**

```bash
git add server/models/User.js server/models/index.js
git commit -m "feat: add User model for public user authentication"
```

---

### Task 2: Server — Comment & Favorite Models

**Files:**
- Create: `server/models/Comment.js`
- Create: `server/models/Favorite.js`
- Modify: `server/models/Message.js`
- Modify: `server/models/index.js`

- [ ] **Step 1: Create Comment model**

```js
// server/models/Comment.js
import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['Person', 'Article'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'approved' },
}, { timestamps: true });

export default mongoose.model('Comment', commentSchema);
```

- [ ] **Step 2: Create Favorite model**

```js
// server/models/Favorite.js
import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['Person', 'Article'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
}, { timestamps: true });

// Compound index: one favorite per user per target
favoriteSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

export default mongoose.model('Favorite', favoriteSchema);
```

- [ ] **Step 3: Update Message model — add optional userId field**

Read `server/models/Message.js`. The current schema is:
```js
const messageSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  visitorName: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'pending' },
}, { timestamps: true });
```

Edit to make visitorName optional and add userId:
```js
const messageSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  visitorName: { type: String, default: '' },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'pending' },
}, { timestamps: true });
```

- [ ] **Step 4: Export new models from index**

Read `server/models/index.js`. Add these two lines after the User export added in Task 1:
```
export { default as Comment } from './Comment.js';
export { default as Favorite } from './Favorite.js';
```

- [ ] **Step 5: Commit**

```bash
git add server/models/Comment.js server/models/Favorite.js server/models/Message.js server/models/index.js
git commit -m "feat: add Comment and Favorite models, extend Message with userId"
```

---

### Task 3: Server — Config & JWT Updates

**Files:**
- Modify: `server/config/index.js`
- Modify: `server/utils/jwt.js`

- [ ] **Step 1: Add user JWT secrets to config**

Read `server/config/index.js`. Add `userJwt` section to the exported object:
```js
export default {
  port: process.env.PORT || 3001,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/biography',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production',
    accessExpiresIn: '30m',
    refreshExpiresIn: '7d',
  },
  userJwt: {
    accessSecret: process.env.JWT_USER_ACCESS_SECRET || 'dev-user-access-secret-change-in-production',
    refreshSecret: process.env.JWT_USER_REFRESH_SECRET || 'dev-user-refresh-secret-change-in-production',
    accessExpiresIn: '30m',
    refreshExpiresIn: '7d',
  },
  upload: {
    dir: './uploads',
    maxSize: 10 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
};
```

- [ ] **Step 2: Add user JWT utility functions**

Read `server/utils/jwt.js`. Add these 4 functions at the end of the file:
```js
export function generateUserAccessToken(payload) {
  return jwt.sign(payload, config.userJwt.accessSecret, { expiresIn: config.userJwt.accessExpiresIn });
}

export function generateUserRefreshToken(payload) {
  return jwt.sign(payload, config.userJwt.refreshSecret, { expiresIn: config.userJwt.refreshExpiresIn });
}

export function verifyUserAccessToken(token) {
  return jwt.verify(token, config.userJwt.accessSecret);
}

export function verifyUserRefreshToken(token) {
  return jwt.verify(token, config.userJwt.refreshSecret);
}
```

- [ ] **Step 3: Commit**

```bash
git add server/config/index.js server/utils/jwt.js
git commit -m "feat: add user JWT config and utility functions"
```

---

### Task 4: Server — userAuth Middleware

**Files:**
- Create: `server/middleware/userAuth.js`

- [ ] **Step 1: Create userAuth middleware**

```js
// server/middleware/userAuth.js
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
```

- [ ] **Step 2: Commit**

```bash
git add server/middleware/userAuth.js
git commit -m "feat: add userAuth middleware for User JWT verification"
```

---

### Task 5: Server — User Controller

**Files:**
- Create: `server/controllers/userController.js`

- [ ] **Step 1: Create user controller with register, login, refresh, me, logout**

```js
// server/controllers/userController.js
import User from '../models/User.js';
import { generateUserAccessToken, generateUserRefreshToken, verifyUserRefreshToken } from '../utils/jwt.js';

export async function register(ctx) {
  const { username, password, email } = ctx.request.body;
  if (!username || !password) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名和密码不能为空' };
    return;
  }
  if (username.length < 3 || username.length > 20) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名长度需要 3-20 个字符' };
    return;
  }
  if (password.length < 6) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '密码长度不能少于 6 个字符' };
    return;
  }
  const existing = await User.findOne({ username });
  if (existing) {
    ctx.status = 409;
    ctx.body = { code: 409, message: '用户名已存在' };
    return;
  }
  const user = await User.create({ username, password, email: email || '' });
  ctx.body = {
    code: 0,
    data: { id: user._id, username: user.username, email: user.email, avatar: user.avatar },
  };
}

export async function login(ctx) {
  const { username, password } = ctx.request.body;
  if (!username || !password) {
    ctx.status = 400;
    ctx.body = { code: 400, message: '用户名和密码不能为空' };
    return;
  }
  const user = await User.findOne({ username });
  if (!user || !(await user.comparePassword(password))) {
    ctx.status = 401;
    ctx.body = { code: 401, message: '用户名或密码错误' };
    return;
  }
  const payload = { id: user._id, username: user.username };
  const accessToken = generateUserAccessToken(payload);
  const refreshToken = generateUserRefreshToken(payload);
  ctx.body = {
    code: 0,
    data: {
      accessToken,
      refreshToken,
      user: { id: user._id, username: user.username, email: user.email, avatar: user.avatar },
    },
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
    const payload = verifyUserRefreshToken(refreshToken);
    const newAccessToken = generateUserAccessToken({ id: payload.id, username: payload.username });
    ctx.body = { code: 0, data: { accessToken: newAccessToken } };
  } catch {
    ctx.status = 401;
    ctx.body = { code: 401, message: 'refreshToken 无效' };
  }
}

export async function me(ctx) {
  const user = await User.findById(ctx.state.user.id).select('-password');
  if (!user) {
    ctx.status = 404;
    ctx.body = { code: 404, message: '用户不存在' };
    return;
  }
  ctx.body = { code: 0, data: user };
}

export async function logout(ctx) {
  ctx.body = { code: 0, message: '已退出' };
}
```

- [ ] **Step 2: Commit**

```bash
git add server/controllers/userController.js
git commit -m "feat: add user controller — register, login, refresh, me, logout"
```

---

### Task 6: Server — Comment & Favorite Controllers

**Files:**
- Create: `server/controllers/commentController.js`
- Create: `server/controllers/favoriteController.js`

- [ ] **Step 1: Create comment controller**

```js
// server/controllers/commentController.js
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
```

- [ ] **Step 2: Create favorite controller**

```js
// server/controllers/favoriteController.js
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
```

- [ ] **Step 3: Commit**

```bash
git add server/controllers/commentController.js server/controllers/favoriteController.js
git commit -m "feat: add comment and favorite controllers"
```

---

### Task 7: Server — Routes & Mount

**Files:**
- Create: `server/routes/user.js`
- Create: `server/routes/comment.js`
- Create: `server/routes/favorite.js`
- Modify: `server/routes/index.js`

- [ ] **Step 1: Create user routes**

```js
// server/routes/user.js
import Router from '@koa/router';
import { register, login, refresh, me, logout } from '../controllers/userController.js';
import { userAuth } from '../middleware/userAuth.js';

const router = new Router({ prefix: '/api/users' });

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.get('/me', userAuth, me);
router.post('/logout', userAuth, logout);

export default router;
```

- [ ] **Step 2: Create comment routes**

```js
// server/routes/comment.js
import Router from '@koa/router';
import { list, create, remove } from '../controllers/commentController.js';
import { userAuth } from '../middleware/userAuth.js';

const router = new Router({ prefix: '/api/comments' });

router.get('/', list);
router.post('/', userAuth, create);
router.delete('/:id', userAuth, remove);

export default router;
```

- [ ] **Step 3: Create favorite routes**

```js
// server/routes/favorite.js
import Router from '@koa/router';
import { list, create, remove, check } from '../controllers/favoriteController.js';
import { userAuth } from '../middleware/userAuth.js';

const router = new Router({ prefix: '/api/favorites' });

router.get('/', userAuth, list);
router.post('/', userAuth, create);
router.delete('/:id', userAuth, remove);
router.get('/check', userAuth, check);

export default router;
```

- [ ] **Step 4: Mount new routers in routes/index.js**

Read `server/routes/index.js`. Add these three lines after `import upload from './upload.js'`:
```js
import user from './user.js';
import comment from './comment.js';
import favorite from './favorite.js';
```

And add these three lines before `export default router`:
```js
router.use(user.routes(), user.allowedMethods());
router.use(comment.routes(), comment.allowedMethods());
router.use(favorite.routes(), favorite.allowedMethods());
```

- [ ] **Step 5: Commit**

```bash
git add server/routes/user.js server/routes/comment.js server/routes/favorite.js server/routes/index.js
git commit -m "feat: add user, comment, favorite routes and mount them"
```

---

### Task 8: Client — API Layer

**Files:**
- Create: `client/src/api/auth.ts`
- Create: `client/src/api/comment.ts`
- Create: `client/src/api/favorite.ts`
- Modify: `client/src/api/request.ts`

- [ ] **Step 1: Create auth API**

```ts
// client/src/api/auth.ts
import request from './request';

export function register(data: { username: string; password: string; email?: string }) {
  return request.post('/users/register', data);
}

export function login(data: { username: string; password: string }) {
  return request.post('/users/login', data);
}

export function refreshToken(refreshToken: string) {
  return request.post('/users/refresh', { refreshToken });
}

export function me() {
  return request.get('/users/me');
}
```

- [ ] **Step 2: Create comment API**

```ts
// client/src/api/comment.ts
import request from './request';

export function listComments(targetType: string, targetId: string) {
  return request.get('/comments', { params: { targetType, targetId } });
}

export function createComment(data: { targetType: string; targetId: string; content: string }) {
  return request.post('/comments', data);
}

export function deleteComment(id: string) {
  return request.delete(`/comments/${id}`);
}
```

- [ ] **Step 3: Create favorite API**

```ts
// client/src/api/favorite.ts
import request from './request';

export function listFavorites() {
  return request.get('/favorites');
}

export function addFavorite(data: { targetType: string; targetId: string }) {
  return request.post('/favorites', data);
}

export function removeFavorite(id: string) {
  return request.delete(`/favorites/${id}`);
}

export function checkFavorite(targetType: string, targetId: string) {
  return request.get('/favorites/check', { params: { targetType, targetId } });
}
```

- [ ] **Step 4: Update request.ts — add user token interceptor**

Read `client/src/api/request.ts`. The current code is:
```ts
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

Replace with:
```ts
import axios from 'axios';
import { ElMessage } from 'element-plus';

const request = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 15000,
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('userAccessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

request.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const msg = err.response?.data?.message || '请求失败';
    if (err.response?.status === 401) {
      localStorage.removeItem('userAccessToken');
      localStorage.removeItem('userRefreshToken');
    }
    ElMessage.error(msg);
    return Promise.reject(err);
  }
);

export default request;
```

- [ ] **Step 5: Commit**

```bash
git add client/src/api/auth.ts client/src/api/comment.ts client/src/api/favorite.ts client/src/api/request.ts
git commit -m "feat: add client API layer — auth, comment, favorite, with user token interceptor"
```

---

### Task 9: Client — Auth Store

**Files:**
- Create: `client/src/stores/auth.ts`

- [ ] **Step 1: Create auth Pinia store**

```ts
// client/src/stores/auth.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, me as meApi } from '../api/auth';

interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
}

export const useAuthStore = defineStore('userAuth', () => {
  const user = ref<User | null>(null);
  const token = ref<string>(localStorage.getItem('userAccessToken') || '');
  const isLoggedIn = computed(() => !!token.value);

  async function login(username: string, password: string) {
    const res: any = await loginApi({ username, password });
    token.value = res.data.accessToken;
    user.value = res.data.user;
    localStorage.setItem('userAccessToken', res.data.accessToken);
    localStorage.setItem('userRefreshToken', res.data.refreshToken);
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
    localStorage.removeItem('userAccessToken');
    localStorage.removeItem('userRefreshToken');
  }

  return { user, token, isLoggedIn, login, fetchUser, logout };
});
```

- [ ] **Step 2: Commit**

```bash
git add client/src/stores/auth.ts
git commit -m "feat: add client auth Pinia store"
```

---

### Task 10: Client — Login Page

**Files:**
- Create: `client/src/pages/Login.vue`

- [ ] **Step 1: Create Login page**

```vue
<!-- client/src/pages/Login.vue -->
<template>
  <div class="login-page">
    <div class="login-card">
      <h2>人物传记</h2>
      <p class="subtitle">登录您的账号</p>
      <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" :prefix-icon="Lock" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading" style="width:100%">登 录</el-button>
        </el-form-item>
      </el-form>
      <div class="links">
        <router-link to="/register">还没有账号？立即注册</router-link>
        <a href="http://localhost:5173" class="admin-link">管理员入口</a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { User, Lock } from '@element-plus/icons-vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const loading = ref(false);
const form = reactive({ username: '', password: '' });
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function handleLogin() {
  loading.value = true;
  try {
    await auth.login(form.username, form.password);
    router.push('/');
  } catch {}
  loading.value = false;
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2C2C2C, #1B4F72);
}
.login-card {
  width: 420px;
  padding: 48px 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.3);
}
.login-card h2 {
  text-align: center;
  margin-bottom: 4px;
  color: #C41E1A;
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
}
.subtitle {
  text-align: center;
  color: #999;
  margin-bottom: 32px;
  font-size: 14px;
}
.links {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}
.links a { color: #1B4F72; }
.admin-link { color: #C41E1A !important; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add client/src/pages/Login.vue
git commit -m "feat: add client Login page"
```

---

### Task 11: Client — Register Page

**Files:**
- Create: `client/src/pages/Register.vue`

- [ ] **Step 1: Create Register page**

```vue
<!-- client/src/pages/Register.vue -->
<template>
  <div class="register-page">
    <div class="register-card">
      <h2>创建账号</h2>
      <p class="subtitle">注册人物传记账号</p>
      <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent="handleRegister">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名（3-20个字符）" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="email">
          <el-input v-model="form.email" placeholder="邮箱（选填）" :prefix-icon="Message" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码（至少6位）" :prefix-icon="Lock" show-password />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" placeholder="确认密码" :prefix-icon="Lock" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading" style="width:100%">注 册</el-button>
        </el-form-item>
      </el-form>
      <div class="links">
        <router-link to="/login">已有账号？去登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { User, Lock, Message } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { register as registerApi } from '../api/auth';
import { ElMessage } from 'element-plus';

const router = useRouter();
const loading = ref(false);
const formRef = ref();
const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const validateConfirm = (_rule: any, value: string, callback: any) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度需要 3-20 个字符', trigger: 'blur' },
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' },
  ],
};

async function handleRegister() {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  loading.value = true;
  try {
    await registerApi({
      username: form.username,
      password: form.password,
      email: form.email || undefined,
    });
    ElMessage.success('注册成功，请登录');
    router.push('/login');
  } catch {}
  loading.value = false;
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2C2C2C, #1B4F72);
}
.register-card {
  width: 420px;
  padding: 48px 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.3);
}
.register-card h2 {
  text-align: center;
  margin-bottom: 4px;
  color: #C41E1A;
  font-family: 'Noto Serif SC', serif;
  font-size: 24px;
}
.subtitle {
  text-align: center;
  color: #999;
  margin-bottom: 32px;
  font-size: 14px;
}
.links {
  text-align: center;
  font-size: 14px;
}
.links a { color: #1B4F72; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add client/src/pages/Register.vue
git commit -m "feat: add client Register page"
```

---

### Task 12: Client — Favorites Page

**Files:**
- Create: `client/src/pages/Favorites.vue`

- [ ] **Step 1: Create Favorites page**

```vue
<!-- client/src/pages/Favorites.vue -->
<template>
  <div class="favorites-page">
    <div class="page-container">
      <h1 class="page-title">我的收藏</h1>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="!favorites.length" class="empty">
        <el-empty description="还没有收藏内容" />
        <el-button type="primary" @click="$router.push('/persons')">去发现人物</el-button>
      </div>
      <div v-else class="fav-list">
        <div v-for="fav in favorites" :key="fav._id" class="fav-item">
          <span class="fav-type">{{ fav.targetType === 'Person' ? '人物' : '文章' }}</span>
          <span class="fav-id">ID: {{ fav.targetId }}</span>
          <span class="fav-date">{{ new Date(fav.createdAt).toLocaleDateString('zh-CN') }}</span>
          <el-button type="danger" size="small" @click="handleRemove(fav._id)">取消收藏</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { listFavorites, removeFavorite } from '../api/favorite';
import { ElMessage } from 'element-plus';

const favorites = ref<any[]>([]);
const loading = ref(true);

async function fetchFavorites() {
  loading.value = true;
  try {
    const res: any = await listFavorites();
    favorites.value = res.data;
  } catch {}
  loading.value = false;
}

async function handleRemove(id: string) {
  try {
    await removeFavorite(id);
    ElMessage.success('已取消收藏');
    favorites.value = favorites.value.filter(f => f._id !== id);
  } catch {}
}

onMounted(fetchFavorites);
</script>

<style scoped>
.favorites-page {
  min-height: 100vh;
  padding-top: 80px;
  background: #fafafa;
}
.page-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
}
.page-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 28px;
  color: #2C2C2C;
  margin-bottom: 32px;
  text-align: center;
}
.loading { text-align: center; color: #999; padding: 60px 0; }
.empty { text-align: center; padding: 60px 0; }
.fav-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}
.fav-type {
  font-weight: 600;
  color: #C41E1A;
  min-width: 48px;
}
.fav-id { flex: 1; color: #666; font-size: 14px; }
.fav-date { color: #999; font-size: 13px; }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add client/src/pages/Favorites.vue
git commit -m "feat: add client Favorites page"
```

---

### Task 13: Client — Router Update

**Files:**
- Modify: `client/src/router/index.ts`

- [ ] **Step 1: Add new routes and router guard**

Read `client/src/router/index.ts`. The current code is in `createRouter({ history: createWebHistory(), routes: [...] })`.

Add the three new route entries inside the `routes` array, BEFORE the existing `/` route block:
```ts
{ path: '/login', name: 'Login', component: () => import('../pages/Login.vue'), meta: { guest: true } },
{ path: '/register', name: 'Register', component: () => import('../pages/Register.vue'), meta: { guest: true } },
{ path: '/favorites', name: 'Favorites', component: () => import('../pages/Favorites.vue'), meta: { auth: true } },
```

Then add the `router.beforeEach` guard before `export default router`:
```ts
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('userAccessToken');
  if (to.meta.auth && !token) {
    next('/login');
  } else if (to.meta.guest && token) {
    next('/');
  } else {
    next();
  }
});
```

- [ ] **Step 2: Commit**

```bash
git add client/src/router/index.ts
git commit -m "feat: add login, register, favorites routes with auth guard"
```

---

### Task 14: Client — AppHeader Update

**Files:**
- Modify: `client/src/components/AppHeader.vue`

- [ ] **Step 1: Add user menu to AppHeader**

Read the current `AppHeader.vue`. Add user menu to `<nav class="nav-links">`:

After the existing `<router-link to="/search">` element, add:
```html
<template v-if="auth.isLoggedIn">
  <el-dropdown>
    <span class="user-dropdown-trigger">
      <el-icon><User /></el-icon>
      {{ auth.user?.username }}
    </span>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item @click="$router.push('/favorites')">我的收藏</el-dropdown-item>
        <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>
<router-link v-else to="/login">登录</router-link>
```

Add the import in `<script setup>`:
```ts
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
import { User } from '@element-plus/icons-vue';

const auth = useAuthStore();
const router = useRouter();

function handleLogout() {
  auth.logout();
  router.push('/');
}
```

Add the `.user-dropdown-trigger` style to `<style scoped>`:
```css
.user-dropdown-trigger {
  color: #ccc;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 15px;
}
.user-dropdown-trigger:hover { color: #C41E1A; }
```

- [ ] **Step 2: Commit**

```bash
git add client/src/components/AppHeader.vue
git commit -m "feat: add user menu to AppHeader — login link / user dropdown"
```

---

### Task 15: Integration Verification

**Files:** None (verification only)

- [ ] **Step 1: Restart server and verify API endpoints**

Kill the existing server background process, then restart:
```bash
cd f:/demo/demo6-claude/server && node app.js &
```

Verify user registration:
```bash
curl -X POST http://localhost:3001/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```
Expected: `{"code":0,"data":{"id":"...","username":"testuser",...}}`

Verify user login:
```bash
curl -X POST http://localhost:3001/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```
Expected: `{"code":0,"data":{"accessToken":"...","refreshToken":"...","user":{...}}}`

- [ ] **Step 2: Verify comment API**

```bash
TOKEN=<accessToken from login>
curl -X POST http://localhost:3001/api/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"targetType":"Person","targetId":"000000000000000000000000","content":"test"}'
```
Expected: `{"code":0,"data":{...}}`

- [ ] **Step 3: Verify favorite API**

```bash
curl -X POST http://localhost:3001/api/favorites \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"targetType":"Person","targetId":"000000000000000000000000"}'
```
Expected: `{"code":0,"data":{...}}`

- [ ] **Step 4: Verify client UI**

Navigate to `http://localhost:5174/login` — should show the login form card.
Navigate to `http://localhost:5174/register` — should show the registration form.

- [ ] **Step 5: Commit any final tweaks**

```bash
git add -A
git commit -m "chore: integration verification and final adjustments"
```

---

### Task 16: Push to GitHub

**Files:** None

- [ ] **Step 1: Push all commits**

```bash
git push origin main
```
