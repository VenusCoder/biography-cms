import Router from '@koa/router';
import { list, detail, create, update, remove } from '../controllers/personController.js';
import { auth, role } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/persons' });

router.get('/', list);
router.get('/:slug', detail);
router.post('/', auth, role(['super', 'admin']), create);
router.put('/:id', auth, role(['super', 'admin', 'editor']), update);
router.delete('/:id', auth, role(['super', 'admin']), remove);

export default router;
