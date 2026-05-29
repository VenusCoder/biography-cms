import Router from '@koa/router';
import { login, refresh, me, logout } from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/auth' });

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', auth, logout);
router.get('/me', auth, me);

export default router;
