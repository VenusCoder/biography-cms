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
