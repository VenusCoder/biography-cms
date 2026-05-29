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

app.use(cors({ credentials: true }));

app.use(koaBody({
  multipart: true,
  formidable: {
    uploadDir: path.join(__dirname, config.upload.dir),
    keepExtensions: true,
    maxFileSize: config.upload.maxSize,
  },
}));

app.use(serve(path.join(__dirname, config.upload.dir)));

app.use(router.routes());
app.use(router.allowedMethods());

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
