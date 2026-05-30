import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: () => import('../pages/Login.vue'), meta: { guest: true } },
    { path: '/register', name: 'Register', component: () => import('../pages/Register.vue'), meta: { guest: true } },
    { path: '/favorites', name: 'Favorites', component: () => import('../pages/Favorites.vue'), meta: { auth: true } },
    {
      path: '/',
      component: () => import('../layouts/ClientLayout.vue'),
      children: [
        { path: '', name: 'Home', component: () => import('../pages/Home.vue') },
        { path: 'persons', name: 'Persons', component: () => import('../pages/Persons.vue') },
        { path: 'persons/:slug', name: 'PersonDetail', component: () => import('../pages/PersonDetail.vue') },
        { path: 'articles', name: 'Articles', component: () => import('../pages/Articles.vue') },
        { path: 'articles/:slug', name: 'ArticleDetail', component: () => import('../pages/ArticleDetail.vue') },
        { path: 'search', name: 'Search', component: () => import('../pages/Search.vue') },
      ],
    },
  ],
  scrollBehavior() { return { top: 0 }; },
});

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('userAccessToken');
  if (to.meta.auth && !token) {
    next('/login');
  } else if (to.meta.guest && token) {
    next('/');
  } else {
    next();
  }
});

export default router;
