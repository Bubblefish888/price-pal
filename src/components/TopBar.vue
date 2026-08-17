<script setup>
// 顶部导航：标题 + 返回 + 主题切换
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const title = computed(() => route.meta?.title || '比价小助手')
const canBack = computed(() => route.name !== 'home')

const theme = ref('light')

function initTheme() {
  const saved = localStorage.getItem('price-pal-theme') || 'light'
  theme.value = saved
  document.documentElement.setAttribute('data-theme', saved)
}

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', theme.value)
  localStorage.setItem('price-pal-theme', theme.value)
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

onMounted(initTheme)
</script>

<template>
  <header class="topbar">
    <div class="topbar-left">
      <button v-if="canBack" class="icon-btn" aria-label="返回" @click="goBack">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
    <h1 class="topbar-title">{{ title }}</h1>
    <div class="topbar-right">
      <button class="icon-btn" aria-label="切换主题" @click="toggleTheme">
        <span v-if="theme === 'light'">🌙</span>
        <span v-else>☀️</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: var(--topbar-h);
  max-width: var(--max-width);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  padding-top: env(safe-area-inset-top);
  background: var(--color-card);
  border-bottom: 1px solid var(--color-border);
}

.topbar-left,
.topbar-right {
  width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.topbar-right {
  justify-content: flex-end;
}

.topbar-title {
  flex: 1;
  text-align: center;
  font-size: 17px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text);
  font-size: 18px;
  transition: background 0.2s ease;
}

.icon-btn:active {
  background: var(--color-border);
}
</style>
