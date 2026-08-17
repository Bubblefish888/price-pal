<script setup>
// 结果页单个候选卡片：排名徽章 + 到手价 + 单位价 + 综合分 + 6维评分条
import { computed } from 'vue'
import ScoreBar from './ScoreBar.vue'
import { weightConfig } from '../data/templates'
import { formatPrice, formatUnitPrice } from '../utils/format'

const props = defineProps({
  candidate: { type: Object, required: true },
  item: { type: Object, required: true }, // RankedItem
  weights: { type: Object, required: true },
  rank: { type: Number, default: 0 }, // 当前排序下的排名
  isBest: { type: Boolean, default: false },
})

const rankClass = computed(() => {
  if (props.rank === 1) return 'rank-1'
  if (props.rank === 2) return 'rank-2'
  if (props.rank === 3) return 'rank-3'
  return 'rank-other'
})

const shopTypeText = computed(() =>
  props.candidate.shopType === 'official' ? '官方旗舰店' : '第三方',
)
</script>

<template>
  <div class="result-card card" :class="{ 'is-best': isBest }">
    <div class="rc-top">
      <div class="rc-rank-area">
        <span class="rank-badge" :class="rankClass">{{ rank }}</span>
        <div class="rc-name-area">
          <div class="rc-name">{{ candidate.name }}</div>
          <div class="rc-tags">
            <span class="tag">{{ candidate.platform }}</span>
            <span class="tag" :class="candidate.shopType === 'official' ? 'tag-official' : 'tag-third'">
              {{ shopTypeText }}
            </span>
            <span v-if="candidate.returnFree" class="tag tag-success">包退运</span>
            <span v-else class="tag tag-warn">不包退运</span>
          </div>
        </div>
      </div>
      <div v-if="isBest" class="best-flag">推荐</div>
    </div>

    <div class="rc-price-area">
      <div class="rc-price-main">
        <div class="rc-price-label">单件到手价</div>
        <div class="rc-price-value">{{ formatPrice(item.finalPrice) }}</div>
      </div>
      <div class="rc-price-sub">
        <div class="rc-sub-item">
          <span class="rc-sub-label">单位价</span>
          <span class="rc-sub-value">{{ formatUnitPrice(item.unitPrice, candidate.specUnit) }}</span>
        </div>
        <div class="rc-sub-item">
          <span class="rc-sub-label">总到手价</span>
          <span class="rc-sub-value">{{ formatPrice(item.totalFinalPrice) }}</span>
        </div>
      </div>
    </div>

    <div class="rc-total">
      <div class="rc-total-left">
        <span class="rc-total-label">综合分</span>
        <span class="rc-total-value">{{ item.totalScore.toFixed(1) }}</span>
      </div>
      <div class="rc-total-ranks">
        <span class="rc-rank-tag">价格第{{ item.priceRank }}</span>
        <span class="rc-rank-tag">综合第{{ item.scoreRank }}</span>
      </div>
    </div>

    <div class="rc-scores">
      <ScoreBar
        v-for="w in weightConfig"
        :key="w.key"
        :label="w.label"
        :score="item.scores[w.key]"
        :weight="weights[w.key]"
      />
    </div>

    <div v-if="candidate.note" class="rc-note">备注：{{ candidate.note }}</div>
  </div>
</template>

<style scoped>
.result-card {
  margin-bottom: 14px;
  position: relative;
  overflow: hidden;
}
.result-card.is-best {
  border: 2px solid var(--color-primary);
}
.rc-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}
.rc-rank-area {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.rc-name-area {
  min-width: 0;
}
.rc-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 240px;
}
.rc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
}
.tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--color-bg);
  color: var(--color-text-muted);
}
.tag-official {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.tag-third {
  background: var(--color-secondary-soft);
  color: var(--color-secondary);
}
.tag-success {
  background: rgba(127, 176, 105, 0.15);
  color: var(--color-success);
}
.tag-warn {
  background: rgba(229, 115, 115, 0.15);
  color: var(--color-danger);
}
.best-flag {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
  flex-shrink: 0;
}
.rc-price-area {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 12px;
  border-radius: var(--radius-input);
  background: var(--color-bg);
  margin-bottom: 12px;
}
.rc-price-label {
  font-size: 12px;
  color: var(--color-text-muted);
  margin-bottom: 2px;
}
.rc-price-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1.1;
}
.rc-price-sub {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: right;
}
.rc-sub-item {
  display: flex;
  gap: 6px;
  align-items: baseline;
  justify-content: flex-end;
}
.rc-sub-label {
  font-size: 11px;
  color: var(--color-text-muted);
}
.rc-sub-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text);
}
.rc-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: var(--radius-input);
  background: var(--color-primary-soft);
  margin-bottom: 12px;
}
.rc-total-left {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.rc-total-label {
  font-size: 13px;
  color: var(--color-text-muted);
}
.rc-total-value {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-primary);
}
.rc-total-ranks {
  display: flex;
  gap: 6px;
}
.rc-rank-tag {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--color-card);
  color: var(--color-text-muted);
}
.rc-scores {
  border-top: 1px solid var(--color-border);
  padding-top: 12px;
}
.rc-note {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--color-border);
  font-size: 12px;
  color: var(--color-text-muted);
  line-height: 1.5;
}
</style>
