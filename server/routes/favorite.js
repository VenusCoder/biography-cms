import Router from '@koa/router';
import { list, create, remove, check } from '../controllers/favoriteController.js';
import { userAuth } from '../middleware/userAuth.js';

const router = new Router({ prefix: '/api/favorites' });

router.get('/', userAuth, list);
router.post('/', userAuth, create);
router.delete('/:id', userAuth, remove);
router.get('/check', userAuth, check);

export default router;
