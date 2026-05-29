import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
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

export default router;
