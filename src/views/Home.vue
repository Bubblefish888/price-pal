<script setup>
// 首页：历史比价记录列表 + 新建按钮
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useHistoryStore } from '../stores/history'
import { formatPrice, formatRelative } from '../utils/format'

const router = useRouter()
const store = useHistoryStore()

const list = computed(() => store.list)

function goNew() {
  router.push('/new')
}

function goResult(id) {
  router.push(`/result/${id}`)
}

function bestItem(task) {
  if (!task.result?.ranking?.length) return null
  return task.result.ranking[0]
}

function bestCandidate(task) {
  const item = bestItem(task)
  if (!item) return null
  return task.candidates.find((c) => c.id === item.candidateId)
}

function removeTask(e, id) {
  e.stopPropagation()
  if (confirm('确定删除这条比价记录吗？')) {
    store.removeTask(id)
  }
}
</script>

<template>
  <div class="page">
    <!-- 顶部新建按钮 -->
    <div class="home-hero">
      <div class="home-hero-text">
        <div class="home-hero-title">比价小助手</div>
        <div class="home-hero-sub">算清到手价，多维度评分，买得不纠结</div>
      </div>
      <button class="btn btn-primary btn-block home-new-btn" @click="goNew">
        <span style="font-size: 18px">＋</span> 新建比价
      </button>
    </div>

    <!-- 历史记录 -->
    <div class="home-list">
      <div v-if="list.length === 0" class="empty-state">
        <div class="emoji">🛒</div>
        <div class="title">还没有比价记录</div>
        <div class="desc">
          点击上方「新建比价」<br />
          录入候选商品，让小助手帮你算清到手价、给出推荐
        </div>
      </div>

      <template v-else>
        <div class="home-list-title">历史记录（{{ list.length }}）</div>
        <div
          v-for="task in list"
          :key="task.id"
          class="history-card card"
          @click="goResult(task.id)"
        >
          <div class="hc-top">
            <div class="hc-cat">
              <span class="hc-cat-name">{{ task.need.category || '未分类' }}</span>
              <span v-if="task.need.spec" class="hc-spec">{{ task.need.spec }}</span>
            </div>
            <span class="hc-time">{{ formatRelative(task.createdAt) }}</span>
          </div>

          <div class="hc-need" v-if="task.need.purpose || task.need.budget">
            <span v-if="task.need.purpose" class="hc-purpose">用途：{{ task.need.purpose }}</span>
            <span v-if="task.need.budget > 0" class="hc-budget">预算 ¥{{ task.need.budget }}</span>
          </div>

          <div class="hc-best" v-if="bestItem(task) && bestCandidate(task)">
            <div class="hc-best-left">
              <span class="rank-badge rank-1">1</span>
              <div class="hc-best-info">
                <div class="hc-best-name">{{ bestCandidate(task).name }}</div>
                <div class="hc-best-score">综合分 {{ bestItem(task).totalScore.toFixed(1) }}</div>
              </div>
            </div>
            <div class="hc-best-price">
              <div class="hc-best-price-label">到手价</div>
              <div class="hc-best-price-value">{{ formatPrice(bestItem(task).finalPrice) }}</div>
            </div>
          </div>

          <div class="hc-meta">
            <span>{{ task.candidates.length }} 个候选</span>
            <button class="hc-del" @click="removeTask($event, task.id)">删除</button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.home-hero {
  margin-bottom: 20px;
}
.home-hero-text {
  margin-bottom: 14px;
}
.home-hero-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text);
}
.home-hero-sub {
  font-size: 13px;
  color: var(--color-text-muted);
  margin-top: 4px;
}
.home-new-btn {
  padding: 14px;
  font-size: 16px;
}
.home-list-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-bottom: 10px;
  padding-left: 2px;
}
.history-card {
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.2s ease;
}
.history-card:active {
  transform: scale(0.98);
}
.hc-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.hc-cat {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.hc-cat-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}
.hc-spec {
  font-size: 12px;
  color: var(--color-text-muted);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: 4px;
}
.hc-time {
  font-size: 12px;
  color: var(--color-text-muted);
  flex-shrink: 0;
}
.hc-need {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--color-text-muted);
  margin-bottom: 10px;
}
.hc-best {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--radius-input);
  background: var(--color-primary-soft);
  margin-bottom: 10px;
}
.hc-best-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.hc-best-info {
  min-width: 0;
}
.hc-best-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}
.hc-best-score {
  font-size: 12px;
  color: var(--color-primary);
  margin-top: 2px;
}
.hc-best-price {
  text-align: right;
}
.hc-best-price-label {
  font-size: 11px;
  color: var(--color-text-muted);
}
.hc-best-price-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-primary);
}
.hc-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--color-text-muted);
}
.hc-del {
  font-size: 12px;
  color: var(--color-danger);
  padding: 4px 8px;
}
</style>
