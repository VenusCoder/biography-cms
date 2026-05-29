import Router from '@koa/router';
import {
  getSettings, updateSettings, listAdmins, createAdmin,
  updateAdmin, deleteAdmin, getLogs, getStats, getSitemap, exportData, importData,
  listMessages, approveMessage,
} from '../controllers/systemController.js';
import { auth, role } from '../middleware/auth.js';

const router = new Router();

router.get('/api/site/settings', getSettings);
router.put('/api/site/settings', auth, role(['super']), updateSettings);
router.get('/api/admins', auth, role(['super']), listAdmins);
router.post('/api/admins', auth, role(['super']), createAdmin);
router.put('/api/admins/:id', auth, role(['super']), updateAdmin);
router.delete('/api/admins/:id', auth, role(['super']), deleteAdmin);
router.get('/api/logs', auth, role(['super', 'admin']), getLogs);
router.get('/api/stats', auth, getStats);
router.get('/api/sitemap', getSitemap);
router.get('/api/export', auth, role(['super', 'admin']), exportData);
router.post('/api/import', auth, role(['super', 'admin']), importData);
router.get('/api/messages/admin', auth, role(['super', 'admin']), listMessages);
router.put('/api/messages/:id/approve', auth, role(['super', 'admin']), approveMessage);

export default router;
