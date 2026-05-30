# Client Frontend — User Authentication & Interactive Features

**Date:** 2026-05-30
**Status:** Approved
**Branch:** master

## Overview

Add user registration + login (separate from admin auth), admin login entry point, and interactive features (comments, favorites, messages) to the client public-facing site.

Reference: admin Login.vue, admin auth store, server Admin model & auth routes.

---

## 1. Server — Data Models

### User (`server/models/User.js`)

| Field | Type | Notes |
|---|---|---|
| `username` | String, required, unique | |
| `password` | String, required | bcrypt hashed |
| `email` | String, optional | |
| `avatar` | String, default '' | |
| `createdAt` / `updatedAt` | timestamps | |

Password hashing via `pre('save')` hook (bcrypt, saltRounds=10). `comparePassword` method.

### Comment (`server/models/Comment.js`)

| Field | Type | Notes |
|---|---|---|
| `userId` | ObjectId → User | |
| `targetType` | String, enum: `Person` / `Article` | |
| `targetId` | ObjectId | |
| `content` | String, required | |
| `status` | String, enum: `pending` / `approved`, default `approved` | |
| `createdAt` | timestamp | |

### Favorite (`server/models/Favorite.js`)

| Field | Type | Notes |
|---|---|---|
| `userId` | ObjectId → User | |
| `targetType` | String, enum: `Person` / `Article` | |
| `targetId` | ObjectId | |
| `createdAt` | timestamp | |

### Message (extend existing)

Add optional `userId` field (ObjectId → User). Make `visitorName` optional. Backward compatible with anonymous messages.

---

## 2. Server — API Routes

### User Auth (`/api/users`, `server/routes/user.js`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | none | Register (username + password + email optional) |
| POST | `/login` | none | Login, returns accessToken + refreshToken + user |
| POST | `/refresh` | none | Refresh accessToken |
| GET | `/me` | user | Get current user info |
| POST | `/logout` | user | Logout |

### Comments (`/api/comments`, `server/routes/comment.js`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/?targetType=X&targetId=Y` | none | List approved comments for target |
| POST | `/` | user | Create comment |
| DELETE | `/:id` | user | Delete own comment |

### Favorites (`/api/favorites`, `server/routes/favorite.js`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | user | My favorites list |
| POST | `/` | user | Add favorite (body: targetType + targetId) |
| DELETE | `/:id` | user | Remove favorite |
| GET | `/check?targetType=X&targetId=Y` | user | Check if favorited |

### JWT for Users

Separate secrets from admin JWT: `JWT_USER_ACCESS_SECRET`, `JWT_USER_REFRESH_SECRET`. Same token structure as admin auth.

### Middleware

New `server/middleware/userAuth.js` — verifies User JWT, attaches `ctx.state.user`.

---

## 3. Client — Routes

Add to `client/src/router/index.ts`:

| Path | Component | Meta |
|---|---|---|
| `/login` | `Login.vue` | `{ guest: true }` |
| `/register` | `Register.vue` | `{ guest: true }` |
| `/favorites` | `Favorites.vue` | `{ auth: true }` |

Existing routes unchanged. Router guard: guest-only routes redirect to `/` if already logged in; auth-required routes redirect to `/login` if not logged in (soft — public pages still browsable).

---

## 4. Client — Pages

### Login Page (`client/src/pages/Login.vue`)

- Card layout, matching admin Login style but user-facing
- Form: username + password
- Call `POST /api/users/login`
- On success: store token, redirect to `/` (home page)
- Links: "没有账号？立即注册" → `/register`
- Link: "管理员入口" → admin app (`http://localhost:5173`)

### Register Page (`client/src/pages/Register.vue`)

- Card layout, paired with Login
- Fields: username, email (optional), password, confirm password
- Validation: username 3-20 chars, password 6+ chars, passwords match
- Call `POST /api/users/register`
- On success: show success message, redirect to `/login` (NOT auto-login)
- Link: "已有账号？去登录" → `/login`

### Favorites Page (`client/src/pages/Favorites.vue`)

- List of favorited items (Person + Article cards)
- Auth required

---

## 5. Client — Store & API

### `client/src/api/auth.ts`

```
register(data) → POST /api/users/register
login(data)    → POST /api/users/login
refresh(token) → POST /api/users/refresh
me()          → GET  /api/users/me
```

### `client/src/stores/auth.ts` (Pinia)

```ts
state: { user, token }
getters: { isLoggedIn }
actions: { login(), register(), fetchUser(), logout() }
```

Token persisted to localStorage (`userAccessToken`, `userRefreshToken`).

### `client/src/api/request.ts` — Update

- Request interceptor: attach `Authorization: Bearer <token>` from user token
- Response interceptor: on 401, clear token but do NOT force redirect (public pages still work). Only redirect if on auth-required page.

---

## 6. Client — AppHeader Update

- **Logged out:** Show "登录" button (link to `/login`) in nav area
- **Logged in:** Show username dropdown with "我的收藏" and "退出登录"

No admin link in header — admin entry is on the Login page.

---

## 7. Error Handling

- API errors displayed via ElMessage (consistent with existing admin)
- Network errors: generic failure message
- 401 handling: clear token, show login prompt
- Form validation errors shown inline before submission

---

## 8. Files Changed / Added

### Server (new)
- `server/models/User.js`
- `server/models/Comment.js`
- `server/models/Favorite.js`
- `server/controllers/userController.js`
- `server/controllers/commentController.js`
- `server/controllers/favoriteController.js`
- `server/routes/user.js`
- `server/routes/comment.js`
- `server/routes/favorite.js`
- `server/middleware/userAuth.js`

### Server (modified)
- `server/models/Message.js` — add optional `userId` field
- `server/models/index.js` — export new models
- `server/routes/index.js` — mount new routers
- `server/config/index.js` — add user JWT secrets

### Client (new)
- `client/src/pages/Login.vue`
- `client/src/pages/Register.vue`
- `client/src/pages/Favorites.vue`
- `client/src/api/auth.ts`
- `client/src/api/comment.ts`
- `client/src/api/favorite.ts`
- `client/src/stores/auth.ts`

### Client (modified)
- `client/src/router/index.ts` — add routes
- `client/src/api/request.ts` — add token interceptor
- `client/src/components/AppHeader.vue` — user menu
