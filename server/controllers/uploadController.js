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
