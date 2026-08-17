<script setup>
// 结果页：推荐结论 + 候选对比列表 + 排序切换
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHistoryStore } from '../stores/history'
import ResultCard from '../components/ResultCard.vue'
import { formatPrice } from '../utils/format'

const route = useRoute()
const router = useRouter()
const store = useHistoryStore()

const id = computed(() => route.params.id)
const task = computed(() => store.getById(id.value))

const sortMode = ref('score') // 'score' | 'price'

const ranking = computed(() => task.value?.result?.ranking || [])
const recommendation = computed(() => task.value?.result?.recommendation || null)

const sortedRanking = computed(() => {
  if (!ranking.value.length) return []
  const arr = [...ranking.value]
  if (sortMode.value === 'price') {
    arr.sort((a, b) => a.finalPrice - b.finalPrice)
  } else {
    arr.sort((a, b) => b.totalScore - a.totalScore)
  }
  return arr
})

function getCandidate(cid) {
  return task.value?.candidates?.find((c) => c.id === cid)
}

function bestCandidate() {
  if (!recommendation.value) return null
  return getCandidate(recommendation.value.bestId)
}

function bestItem() {
  if (!recommendation.value) return null
  return ranking.value.find((r) => r.candidateId === recommendation.value.bestId)
}

function reSave() {
  store.updateTask(id.value)
  alert('已重新保存')
}

function goHome() {
  router.push('/')
}

function goNew() {
  router.push('/new')
}
</script>

<template>
  <div class="view-wrap">
  <div v-if="!task" class="page">
    <div class="empty-state">
      <div class="emoji">🤔</div>
      <div class="title">未找到该比价记录</div>
      <div class="desc">可能已被删除或链接失效</div>
      <button class="btn btn-primary mt-16" @click="goHome">返回首页</button>
    </div>
  </div>

  <div v-else class="page">
    <!-- 刚需回顾 -->
    <div class="card need-card">
      <div class="need-cat">{{ task.need.category || '未分类' }}</div>
      <div class="need-meta">
        <span v-if="task.need.spec">{{ task.need.spec }}</span>
        <span v-if="task.need.purpose">· {{ task.need.purpose }}</span>
        <span v-if="task.need.budget > 0">· 预算 ¥{{ task.need.budget }}</span>
      </div>
    </div>

    <!-- 推荐结论 -->
    <div v-if="recommendation && bestCandidate() && bestItem()" class="card recommend-card">
      <div class="rec-head">
        <span class="rec-badge">推荐</span>
        <span class="rec-name">{{ bestCandidate().name }}</span>
      </div>
      <div class="rec-price-row">
        <div class="rec-price">
          <span class="rec-price-label">推荐方案到手价</span>
          <span class="rec-price-value">{{ formatPrice(bestItem().finalPrice) }}</span>
        </div>
        <div class="rec-score">
          <span class="rec-score-label">综合分</span>
          <span class="rec-score-value">{{ bestItem().totalScore.toFixed(1) }}</span>
        </div>
      </div>
      <div class="rec-reason">{{ recommendation.reason }}</div>
      <div v-if="recommendation.risks.length > 0" class="rec-risks">
        <div class="rec-risks-title">⚠️ 风险点</div>
        <div v-for="(r, i) in recommendation.risks" :key="i" class="rec-risk">· {{ r }}</div>
      </div>
    </div>

    <!-- 排序切换 -->
    <div class="sort-bar">
      <span class="sort-label">候选对比（{{ ranking.length }}）</span>
      <div class="sort-tabs">
        <button
          class="sort-tab"
          :class="{ active: sortMode === 'score' }"
          type="button"
          @click="sortMode = 'score'"
        >
          按综合分
        </button>
        <button
          class="sort-tab"
          :class="{ active: sortMode === 'price' }"
          type="button"
          @click="sortMode = 'price'"
        >
          按到手价
        </button>
      </div>
    </div>

    <!-- 候选列表 -->
    <ResultCard
      v-for="(item, idx) in sortedRanking"
      :key="item.candidateId"
      :candidate="getCandidate(item.candidateId)"
      :item="item"
      :weights="task.weights"
      :rank="idx + 1"
      :is-best="item.candidateId === recommendation?.bestId"
    />
  </div>

  <!-- 底部操作栏 -->
  <div v-if="task" class="bottom-bar">
    <button class="btn btn-ghost" style="flex: 1" @click="goNew">再建一组</button>
    <button class="btn btn-primary" style="flex: 1.4" @click="reSave">保存到历史</button>
  </div>
  </div>
</template>

<style scoped>
.need-card {
  padding: 12px 16px;
}
.need-cat {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-text);
}
.need-meta {
  font-size: 13px;
  color: var(--color-text-muted);
  margin-top: 4px;
}
.recommend-card {
  background: linear-gradient(135deg, var(--color-primary-soft), var(--color-card));
  border: 1px solid var(--color-primary);
}
.rec-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.rec-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
}
.rec-name {
  font-size: 17px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rec-price-row {
  display: flex;
  align-items: stretch;
  gap: 12px;
  margin-bottom: 12px;
}
.rec-price,
.rec-score {
  flex: 1;
  padding: 10px 12px;
  border-radius: var(--radius-input);
  background: var(--color-card);
}
.rec-price-label,
.rec-score-label {
  display: block;
  font-size: 12px;
  color: var(--color-text-muted);
  margin-bottom: 4px;
}
.rec-price-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-primary);
}
.rec-score-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-secondary);
}
.rec-reason {
  font-size: 14px;
  color: var(--color-text);
  line-height: 1.6;
  padding: 10px 12px;
  background: var(--color-card);
  border-radius: var(--radius-input);
  margin-bottom: 10px;
}
.rec-risks {
  padding: 10px 12px;
  background: rgba(229, 115, 115, 0.08);
  border-radius: var(--radius-input);
}
.rec-risks-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-danger);
  margin-bottom: 6px;
}
.rec-risk {
  font-size: 13px;
  color: var(--color-text);
  line-height: 1.7;
}
.sort-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 16px 0 10px;
  padding: 0 2px;
}
.sort-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
}
.sort-tabs {
  display: flex;
  gap: 4px;
  background: var(--color-card);
  border-radius: 8px;
  padding: 3px;
}
.sort-tab {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  color: var(--color-text-muted);
  transition: all 0.2s ease;
}
.sort-tab.active {
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
}
.bottom-bar {
  display: flex;
  gap: 10px;
}
</style>
