# 人物传记 CMS 系统设计文档

**日期：** 2026-05-30
**状态：** 待审批

---

## 1. 项目概述

通用人物传记内容管理系统，支持为普通人和历史人物创建/管理/展示传记页面。前台中国风设计，后台完整管理功能，中文为主并预留多语言扩展。

## 2. 技术栈

| 层级 | 技术 |
|------|------|
| 前台客户端 | Vue 3.5 + Element Plus + TypeScript + Axios + Pinia |
| 后台管理 | Vue 3.5 + Element Plus + TypeScript + Axios + Pinia |
| 服务端 | Node.js + Koa + JavaScript + Mongoose |
| 数据库 | MongoDB |
| 认证 | JWT (accessToken 30min + refreshToken 7d) |

## 3. 项目结构（Monorepo）

```
project/
├── client/                    # 前台 Vue3 应用
│   ├── src/
│   │   ├── api/              # Axios 请求封装
│   │   ├── components/       # 公共组件
│   │   ├── layouts/          # 前台布局（头部/底部/中国风导航）
│   │   ├── pages/            # 页面组件
│   │   ├── router/           # 路由
│   │   ├── stores/           # Pinia 状态
│   │   ├── styles/           # 全局样式 + 中国风主题
│   │   ├── utils/            # 工具函数
│   │   └── i18n/             # 多语言预留
│   └── vite.config.ts
├── admin/                     # 后台 Vue3 应用
│   ├── src/
│   │   ├── api/
│   │   ├── components/       # 公共组件（富文本/图片上传等）
│   │   ├── layouts/          # 后台布局（侧边栏/顶栏）
│   │   ├── pages/            # 各管理页面
│   │   ├── router/
│   │   ├── stores/
│   │   └── styles/
│   └── vite.config.ts
├── server/                    # Koa 后端
│   ├── config/               # 数据库/JWT 配置
│   ├── models/               # Mongoose 数据模型
│   ├── routes/               # 路由
│   ├── controllers/          # 控制器
│   ├── middleware/            # 认证/权限/日志/上传
│   ├── utils/                # 工具函数
│   └── app.js                # 入口
└── shared/                    # 共享类型定义
```

## 4. 数据模型

### 核心实体

- **Person** — 人物（name, slug, avatar, banner, summary, birthDate, deathDate, gender, occupation, birthplace, isRecommended, status[draft/published], seo{title,keywords,desc}）
- **LifeStage** — 生平经历（personId, stage[childhood/youth/middle/elder], title, content, cover, sort）
- **Timeline** — 时间线（personId, year, title, content, icon, sort）
- **HistoryEvent** — 历史事迹（personId, title, date, content, category）
- **Reflection** — 人生感悟（personId, title, content, tags）
- **Work** — 作品（personId, title, cover, desc, year, category）
- **Album** — 相册（personId, title, cover, desc, sort）
  - **Photo** — 照片（albumId, url, caption, sort）
- **FamilyMember** — 家族关系（personId, name, relation, avatar, desc）
- **Footprint** — 足迹（personId, location, coordinates, year, desc）
- **Quote** — 社会评价（personId, author, content, source）
- **Message** — 留言（personId, visitorName, content, status[approved/pending], createdAt）。访客无需注册，填写昵称即可留言，需后台审核后展示
- **Article** — 新闻资讯（title, slug, cover, summary, content, category, status, seo）
- **Admin** — 管理员（username, password, role[super/admin/editor], avatar）
- **SiteSetting** — 站点设置（siteName, logo, banner, aboutUs, editorNote, contact, socialLinks）
- **OperationLog** — 操作日志（adminId, action, target, detail, createdAt）

### SEO Meta 结构（复用）

```
{ title, keywords, description }
```

Person 和 Article 各自独立持有 SEO 字段，在 API 响应中注入对应页面。

## 5. 前台路由

| 路由 | 页面 | 内容 |
|------|------|------|
| `/` | 首页 | Banner + 人物推荐 + 新闻资讯 + 编者按 + 关于我们 + 联系方式 |
| `/persons` | 人物列表 | 搜索 + 分类筛选 + 推荐排序 |
| `/persons/:slug` | 人物详情 | 简介/时间线/相册/作品/家族/足迹/评价/留言/历史事迹/人生感悟/生平经历 |
| `/search` | 搜索页 | 人物 + 新闻综合搜索 |
| `/articles` | 新闻列表 | 分类/分页 |
| `/articles/:slug` | 新闻详情 | 富文本正文 |

## 6. 后台页面

**独立页面：**
- 登录（账号密码 + 验证码）
- 注册（仅超级管理员可在后台创建）
- 忘记密码/重置密码

**管理布局（左侧菜单 + 顶栏）：**
- 仪表盘 — 统计面板（人物数/访问量/留言数/新闻数）
- 内容管理 → 人物管理（列表/新建/编辑/删除/推荐）
- 内容管理 → 新闻管理
- 内容管理 → 页面管理（关于我们/编者按）
- 人物内容 → 时间线/相册/作品/家族/足迹/事迹/感悟/生平/评价
- 互动管理 → 留言审核/评论管理
- 系统设置 → 站点设置/SEO管理/管理员角色/操作日志
- 数据工具 → 导入导出

## 7. API 路由

### 认证
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/login | 登录 |
| POST | /api/auth/logout | 退出 |
| GET | /api/auth/me | 当前用户信息 |

### 人物
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/persons | 列表（分页/搜索/筛选） |
| POST | /api/persons | 新建（admin） |
| GET | /api/persons/:slug | 详情 |
| PUT | /api/persons/:id | 编辑（admin） |
| DELETE | /api/persons/:id | 删除（admin） |

### 人物子资源（时间线/作品/相册/家族/足迹/事迹/感悟/生平/评价/留言）
每类子资源统一 RESTful 风格：
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/persons/:id/<resource> | 列表 |
| POST | /api/persons/:id/<resource> | 新增 |
| PUT | /api/<resource>/:id | 编辑 |
| DELETE | /api/<resource>/:id | 删除 |

### 新闻
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/articles | 列表 |
| POST | /api/articles | 新建 |
| GET | /api/articles/:slug | 详情 |
| PUT | /api/articles/:id | 编辑 |
| DELETE | /api/articles/:id | 删除 |

### 系统
| 方法 | 路径 | 说明 |
|------|------|------|
| GET/PUT | /api/site/settings | 站点设置 |
| GET/POST | /api/admins | 管理员列表/创建 |
| PUT/DELETE | /api/admins/:id | 编辑/删除管理员 |
| GET | /api/logs | 操作日志 |
| POST | /api/upload | 文件上传 |
| GET | /api/stats | 统计数据 |
| GET | /api/sitemap | SEO 站点地图 |

## 8. 认证与权限

- JWT 双 token：accessToken 30min / refreshToken 7d
- 管理员角色：super（全部权限）/ admin（内容管理）/ editor（仅编辑内容，无删除）
- 中间件：`auth`（登录校验）→ `role([roles])`（角色校验）
- 操作日志中间件自动记录 CUD 操作

## 9. 中国风设计

- **配色：** 朱砂红 #C41E1A、墨色 #2C2C2C、宣纸黄 #F5F0E8、靛青 #1B4F72
- **字体：** 标题思源宋体/华文楷体，正文思源黑体
- **元素：** 印章、卷轴、水墨渲染背景、云纹装饰、竖排文字点缀、毛笔笔触分割线
- **布局：** 留白为主，对称式排版，横向水墨渐变分割

## 10. 非功能需求

- SEO：每个公开人物/文章页面注入 meta title/keywords/description
- 多语言：i18n 目录预留，中文硬编码，后续可抽取为 locale 文件
- 响应式：前台适配移动端，后台适配桌面端即可
- 安全：密码 bcrypt 加密、文件上传校验、XSS 过滤、CORS 配置
