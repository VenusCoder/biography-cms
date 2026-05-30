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
