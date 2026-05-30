import Router from '@koa/router';
import auth from './auth.js';
import person from './person.js';
import article from './article.js';
import system from './system.js';
import upload from './upload.js';
import createSubResourceRoutes from './subResource.js';
import * as models from '../models/index.js';
import user from './user.js';
import comment from './comment.js';
import favorite from './favorite.js';

const router = new Router();

router.use(auth.routes(), auth.allowedMethods());
router.use(person.routes(), person.allowedMethods());
router.use(article.routes(), article.allowedMethods());
router.use(system.routes(), system.allowedMethods());
router.use(upload.routes(), upload.allowedMethods());

const subResourceRouter = createSubResourceRoutes(models);
router.use(subResourceRouter.routes(), subResourceRouter.allowedMethods());

router.use(user.routes(), user.allowedMethods());
router.use(comment.routes(), comment.allowedMethods());
router.use(favorite.routes(), favorite.allowedMethods());

export default router;
