import { createRouter, createWebHashHistory } from 'vue-router';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', name: 'Login', component: () => import('../pages/Login.vue'), meta: { noAuth: true } },
    {
      path: '/',
      component: () => import('../layouts/AdminLayout.vue'),
      children: [
        { path: '', redirect: '/dashboard' },
        { path: '/dashboard', name: 'Dashboard', component: () => import('../pages/Dashboard.vue') },
        { path: '/persons', name: 'Persons', component: () => import('../pages/Persons.vue') },
        { path: '/persons/new', name: 'PersonNew', component: () => import('../pages/PersonEdit.vue') },
        { path: '/persons/edit/:id', name: 'PersonEdit', component: () => import('../pages/PersonEdit.vue') },
        { path: '/persons/:personId/content', name: 'PersonContent', component: () => import('../pages/PersonContent.vue') },
        { path: '/articles', name: 'Articles', component: () => import('../pages/Articles.vue') },
        { path: '/articles/new', name: 'ArticleNew', component: () => import('../pages/ArticleEdit.vue') },
        { path: '/articles/edit/:id', name: 'ArticleEdit', component: () => import('../pages/ArticleEdit.vue') },
        { path: '/pages', name: 'Pages', component: () => import('../pages/Settings.vue') },
        { path: '/settings', name: 'Settings', component: () => import('../pages/Settings.vue') },
        { path: '/admins', name: 'Admins', component: () => import('../pages/Admins.vue') },
        { path: '/logs', name: 'Logs', component: () => import('../pages/Logs.vue') },
        { path: '/messages', name: 'Messages', component: () => import('../pages/Messages.vue') },
        { path: '/tools', name: 'Tools', component: () => import('../pages/Tools.vue') },
      ],
    },
  ],
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('accessToken');
  if (!to.meta.noAuth && !token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
