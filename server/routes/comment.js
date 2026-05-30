import Router from '@koa/router';
import { list, create, remove } from '../controllers/commentController.js';
import { userAuth } from '../middleware/userAuth.js';

const router = new Router({ prefix: '/api/comments' });

router.get('/', list);
router.post('/', userAuth, create);
router.delete('/:id', userAuth, remove);

export default router;
