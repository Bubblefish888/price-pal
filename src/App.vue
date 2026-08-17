<script setup>
// 应用根组件
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TopBar from './components/TopBar.vue'

const route = useRoute()
const showTopBar = computed(() => route.meta?.title !== undefined)
</script>

<template>
  <div class="app-container">
    <TopBar v-if="showTopBar" />
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>
