<script setup>
// 权重滑块组：6 个维度滑块 + 总和提示
import { computed } from 'vue'
import { weightConfig } from '../data/templates'

const props = defineProps({
  modelValue: { type: Object, required: true },
})

const emit = defineEmits(['update:modelValue'])

const total = computed(() => {
  return weightConfig.reduce((sum, item) => sum + (Number(props.modelValue[item.key]) || 0), 0)
})

function updateWeight(key, val) {
  const next = { ...props.modelValue, [key]: Number(val) }
  emit('update:modelValue', next)
}

// 一键归一化到 100
function normalize() {
  const t = total.value
  if (t <= 0) return
  const next = {}
  for (const item of weightConfig) {
    next[item.key] = Math.round(((Number(props.modelValue[item.key]) || 0) / t) * 100)
  }
  // 修正取整误差
  const fixedTotal = weightConfig.reduce((s, item) => s + next[item.key], 0)
  if (fixedTotal !== 100) {
    next.fit += 100 - fixedTotal
  }
  emit('update:modelValue', next)
}
</script>

<template>
  <div class="weight-group">
    <div class="weight-header">
      <span class="weight-total" :class="{ 'is-over': total > 100, 'is-under': total < 100 }">
        权重总和：{{ total }} <span v-if="total !== 100">/ 100</span>
      </span>
      <button class="normalize-btn" type="button" @click="normalize">归一化</button>
    </div>

    <div v-for="item in weightConfig" :key="item.key" class="weight-item">
      <div class="weight-info">
        <span class="weight-label">{{ item.label }}</span>
        <span class="weight-desc">{{ item.desc }}</span>
      </div>
      <div class="weight-control">
        <input
          type="range"
          min="0"
          max="100"
          :value="modelValue[item.key]"
          @input="updateWeight(item.key, $event.target.value)"
        />
        <span class="weight-num">{{ modelValue[item.key] }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.weight-group {
  width: 100%;
}
.weight-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.weight-total {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-success);
}
.weight-total.is-over {
  color: var(--color-danger);
}
.weight-total.is-under {
  color: var(--color-secondary);
}
.normalize-btn {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 500;
}
.normalize-btn:active {
  opacity: 0.7;
}
.weight-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--color-border);
}
.weight-item:last-child {
  border-bottom: none;
}
.weight-info {
  flex-shrink: 0;
  width: 96px;
}
.weight-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text);
}
.weight-desc {
  display: block;
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: 2px;
}
.weight-control {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
}
.weight-control input[type='range'] {
  flex: 1;
}
.weight-num {
  width: 28px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-primary);
}
</style>
