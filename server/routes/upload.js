import Router from '@koa/router';
import { auth } from '../middleware/auth.js';
import { upload } from '../controllers/uploadController.js';

const router = new Router();

router.post('/api/upload', auth, upload);

export default router;
