// 路由配置
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/Home.vue'),
    meta: { title: '比价小助手' },
  },
  {
    path: '/new',
    name: 'new',
    component: () => import('../views/NewCompare.vue'),
    meta: { title: '新建比价' },
  },
  {
    path: '/result/:id',
    name: 'result',
    component: () => import('../views/Result.vue'),
    meta: { title: '比价结果' },
    props: true,
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = `${to.meta.title} · 比价小助手`
  }
})

export default router
