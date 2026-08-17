<script setup>
// 评分小条：横向进度条 + 标签 + 分值
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, default: '' },
  score: { type: Number, default: 0 },
  weight: { type: Number, default: null },
  showValue: { type: Boolean, default: true },
})

const width = computed(() => {
  const s = Math.max(0, Math.min(100, Number(props.score) || 0))
  return `${s}%`
})

const scoreColor = computed(() => {
  const s = Number(props.score) || 0
  if (s >= 80) return 'var(--color-success)'
  if (s >= 60) return 'var(--color-primary)'
  if (s >= 40) return 'var(--color-secondary)'
  return 'var(--color-danger)'
})
</script>

<template>
  <div class="score-item">
    <div class="score-head">
      <span class="score-label">
        {{ label }}
        <span v-if="weight !== null" class="score-weight">权重{{ weight }}</span>
      </span>
      <span v-if="showValue" class="score-value" :style="{ color: scoreColor }">
        {{ Math.round(score) }}
      </span>
    </div>
    <div class="score-bar">
      <div class="score-bar-fill" :style="{ width, background: scoreColor }"></div>
    </div>
  </div>
</template>

<style scoped>
.score-item {
  margin-bottom: 10px;
}
.score-item:last-child {
  margin-bottom: 0;
}
.score-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}
.score-label {
  font-size: 13px;
  color: var(--color-text-muted);
}
.score-weight {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-left: 6px;
  opacity: 0.7;
}
.score-value {
  font-size: 13px;
  font-weight: 600;
}
.score-bar {
  height: 6px;
  border-radius: 3px;
  background: var(--color-border);
  overflow: hidden;
}
.score-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.4s ease, background 0.3s ease;
}
</style>
