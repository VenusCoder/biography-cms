import Router from '@koa/router';
import { list, adminList, detail, create, update, remove } from '../controllers/articleController.js';
import { auth, role } from '../middleware/auth.js';

const router = new Router({ prefix: '/api/articles' });

router.get('/', list);
router.get('/admin', auth, adminList);
router.get('/:slug', detail);
router.post('/', auth, role(['super', 'admin']), create);
router.put('/:id', auth, role(['super', 'admin', 'editor']), update);
router.delete('/:id', auth, role(['super', 'admin']), remove);

export default router;
