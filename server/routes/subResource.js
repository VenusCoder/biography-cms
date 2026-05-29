import Router from '@koa/router';
import { list, create, update, remove } from '../controllers/subResourceController.js';
import { auth, role } from '../middleware/auth.js';

const subResources = [
  { path: 'timeline', model: 'Timeline' },
  { path: 'works', model: 'Work' },
  { path: 'albums', model: 'Album' },
  { path: 'photos', model: 'Photo' },
  { path: 'family', model: 'FamilyMember' },
  { path: 'footprints', model: 'Footprint' },
  { path: 'history-events', model: 'HistoryEvent' },
  { path: 'reflections', model: 'Reflection' },
  { path: 'life-stages', model: 'LifeStage' },
  { path: 'quotes', model: 'Quote' },
  { path: 'messages', model: 'Message' },
];

export default function createSubResourceRoutes(models) {
  const router = new Router();
  const authEdit = [auth, role(['super', 'admin', 'editor'])];
  const authManage = [auth, role(['super', 'admin'])];

  subResources.forEach(({ path, model }) => {
    const Model = models[model];
    const setModel = (ctx, next) => { ctx.state.resourceModel = Model; return next(); };

    router.get(`/api/persons/:personId/${path}`, setModel, list);
    router.post(`/api/persons/:personId/${path}`, auth, role(['super', 'admin']), setModel, create);
    router.put(`/api/${path}/:id`, ...authEdit, setModel, update);
    router.delete(`/api/${path}/:id`, ...authManage, setModel, remove);
  });

  router.put('/api/messages/:id/approve', auth, role(['super', 'admin']), async (ctx) => {
    const msg = await models.Message.findByIdAndUpdate(ctx.params.id, { status: 'approved' }, { new: true });
    ctx.body = { code: 0, data: msg };
  });

  return router;
}
