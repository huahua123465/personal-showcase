import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/views/HomeView.vue';
import WorkDetailView from '@/views/WorkDetailView.vue';
import NotFoundView from '@/views/NotFoundView.vue';
import { markRestoreOnNextHome } from '@/composables/useListRestore';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...(import.meta.env.DEV ? [{ path: '/admin', name: 'admin', component: () => import('@/views/AdminView.vue') }] : []),
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/works/:slug',
      name: 'work-detail',
      component: WorkDetailView,
      props: true,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (to.name === 'work-detail') {
      return { top: 0 };
    }
    if (savedPosition && to.name === 'home' && from.name === 'work-detail') {
      return savedPosition;
    }
    if (to.name === 'home' && from.name === 'work-detail') {
      // 由 HomeView 的 consumePendingScrollY 在 DOM 渲染后精确恢复
      return false;
    }
    return { top: 0 };
  },
});

router.beforeEach((to, from) => {
  if (from.name === 'work-detail' && to.name === 'home') {
    markRestoreOnNextHome();
  }
});

export default router;
