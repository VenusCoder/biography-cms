import Router from '@koa/router';
import auth from './auth.js';
import person from './person.js';
import article from './article.js';
import system from './system.js';
import upload from './upload.js';
import createSubResourceRoutes from './subResource.js';
import * as models from '../models/index.js';

const router = new Router();

router.use(auth.routes(), auth.allowedMethods());
router.use(person.routes(), person.allowedMethods());
router.use(article.routes(), article.allowedMethods());
router.use(system.routes(), system.allowedMethods());
router.use(upload.routes(), upload.allowedMethods());

const subResourceRouter = createSubResourceRoutes(models);
router.use(subResourceRouter.routes(), subResourceRouter.allowedMethods());

export default router;
