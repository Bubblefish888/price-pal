<script setup>
// 新建比价：分三步 - 刚需卡 / 候选商品 / 权重调节
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useHistoryStore } from '../stores/history'
import { templates, defaultWeights } from '../data/templates'
import CandidateEditor from '../components/CandidateEditor.vue'
import WeightSlider from '../components/WeightSlider.vue'

const router = useRouter()
const store = useHistoryStore()

// 刚需
const need = reactive({
  category: '',
  spec: '',
  purpose: '',
  budget: 0,
})

// 候选商品
const candidates = ref([])
// 当前展开的候选索引
const expandedIdx = ref(0)

// 权重
const weights = reactive({ ...defaultWeights })

// 选中的模板
const selectedTemplate = ref('')

// 创建默认候选
function createCandidate(hint = {}) {
  return {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    platform: hint.platform || '淘宝',
    shopType: 'third',
    price: 0,
    quantity: hint.quantity || 1,
    specValue: hint.specValue || 0,
    specUnit: hint.specUnit || '件',
    platformCoupon: 0,
    shopCoupon: 0,
    fullReduction: 0,
    redPacket: 0,
    shipping: 0,
    rating: 4.8,
    reviewCount: 100,
    sales: 0,
    shipFrom: '',
    shipDays: 24,
    arriveDays: 3,
    returnFree: false,
    fitScore: 70,
    note: '',
  }
}

// 应用模板
function applyTemplate(key) {
  if (!key) {
    selectedTemplate.value = ''
    return
  }
  const tpl = templates.find((t) => t.key === key)
  if (!tpl) return
  selectedTemplate.value = key
  need.category = tpl.need.category
  need.spec = tpl.need.spec
  need.purpose = tpl.need.purpose
  need.budget = tpl.need.budget
  // 给已有候选更新默认 specUnit
  for (const c of candidates.value) {
    if (tpl.candidateHint.specUnit) c.specUnit = tpl.candidateHint.specUnit
  }
  // 如果还没有候选，自动加一条
  if (candidates.value.length === 0) {
    addCandidate()
  }
}

function addCandidate() {
  const tpl = templates.find((t) => t.key === selectedTemplate.value)
  const hint = tpl?.candidateHint || {}
  candidates.value.push(createCandidate(hint))
  expandedIdx.value = candidates.value.length - 1
}

function removeCandidate(idx) {
  candidates.value.splice(idx, 1)
  if (expandedIdx.value >= candidates.value.length) {
    expandedIdx.value = Math.max(0, candidates.value.length - 1)
  }
}

function updateCandidate(idx, val) {
  candidates.value[idx] = val
}

function toggleExpand(idx) {
  expandedIdx.value = expandedIdx.value === idx ? -1 : idx
}

// 校验
const errors = computed(() => {
  const errs = []
  if (!need.category.trim()) errs.push('请填写品类')
  if (candidates.value.length === 0) {
    errs.push('至少添加 1 个候选商品')
  } else {
    const unnamed = candidates.value.filter((c) => !c.name?.trim())
    if (unnamed.length > 0) errs.push('有候选商品未填写名称')
    const noPrice = candidates.value.filter((c) => !Number(c.price) || Number(c.price) <= 0)
    if (noPrice.length > 0) errs.push('有候选商品未填写原价')
  }
  return errs
})

const canSubmit = computed(() => errors.value.length === 0)

// 开始比价
function startCompare() {
  if (!canSubmit.value) {
    alert(errors.value.join('\n'))
    return
  }
  const task = {
    need: { ...need, budget: Number(need.budget) || 0 },
    candidates: candidates.value.map((c) => ({ ...c })),
    weights: { ...weights },
  }
  const saved = store.saveTask(task)
  router.replace(`/result/${saved.id}`)
}
</script>

<template>
  <div class="view-wrap">
  <div class="page">
    <!-- 品类快填模板 -->
    <div class="section-title">
      <span class="step-num">★</span>
      品类快填模板
    </div>
    <div class="card">
      <div class="tpl-list">
        <button
          v-for="t in templates"
          :key="t.key"
          class="tpl-chip"
          :class="{ active: selectedTemplate === t.key }"
          type="button"
          @click="applyTemplate(t.key)"
        >
          <span class="tpl-icon">{{ t.icon }}</span>
          <span class="tpl-name">{{ t.name }}</span>
        </button>
      </div>
      <div v-if="selectedTemplate" class="tpl-tip">
        已应用「{{ templates.find((t) => t.key === selectedTemplate)?.name }}」模板，刚需字段已预填
      </div>
    </div>

    <!-- Step 1: 刚需卡 -->
    <div class="section-title">
      <span class="step-num">1</span>
      刚需信息
    </div>
    <div class="card">
      <div class="field">
        <label class="field-label">品类<span class="required">*</span></label>
        <input
          class="input"
          type="text"
          v-model="need.category"
          placeholder="如：纸巾、洗衣液"
        />
      </div>
      <div class="field">
        <label class="field-label">尺寸 / 规格</label>
        <input
          class="input"
          type="text"
          v-model="need.spec"
          placeholder="如：3层 120抽 / 2kg 装"
        />
      </div>
      <div class="field">
        <label class="field-label">用途</label>
        <input
          class="input"
          type="text"
          v-model="need.purpose"
          placeholder="如：日常家用"
        />
      </div>
      <div class="field">
        <label class="field-label">预算上限（元，0 表示不限）</label>
        <input
          class="input"
          type="number"
          inputmode="decimal"
          min="0"
          v-model.number="need.budget"
          placeholder="0"
        />
      </div>
    </div>

    <!-- Step 2: 候选商品 -->
    <div class="section-title flex-between">
      <span style="display: flex; align-items: center; gap: 6px">
        <span class="step-num">2</span>
        候选商品（{{ candidates.length }}）
      </span>
      <button class="btn btn-soft add-candidate-btn" type="button" @click="addCandidate">
        ＋ 添加
      </button>
    </div>

    <div v-if="candidates.length === 0" class="card empty-candidates">
      <div class="text-muted text-center" style="padding: 20px 0">
        <div style="font-size: 32px; margin-bottom: 8px">📦</div>
        <div>还没有候选商品，点击「添加」开始录入</div>
      </div>
    </div>

    <CandidateEditor
      v-for="(c, idx) in candidates"
      :key="c.id"
      :model-value="c"
      :index="idx"
      :expanded="expandedIdx === idx"
      @update:model-value="updateCandidate(idx, $event)"
      @remove="removeCandidate(idx)"
      @toggle-expand="toggleExpand(idx)"
    />

    <!-- Step 3: 权重调节 -->
    <div class="section-title">
      <span class="step-num">3</span>
      权重调节
    </div>
    <div class="card">
      <WeightSlider v-model="weights" />
    </div>

    <!-- 校验提示 -->
    <div v-if="errors.length > 0" class="error-tips card">
      <div v-for="(e, i) in errors" :key="i" class="error-tip">· {{ e }}</div>
    </div>
  </div>

  <!-- 底部操作栏 -->
  <div class="bottom-bar">
    <button class="btn btn-primary btn-block" :disabled="!canSubmit" @click="startCompare">
      开始比价
    </button>
  </div>
  </div>
</template>

<style scoped>
.tpl-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tpl-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-radius: 20px;
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  color: var(--color-text);
  font-size: 13px;
  transition: all 0.2s ease;
}
.tpl-chip.active {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary);
  font-weight: 600;
}
.tpl-icon {
  font-size: 16px;
}
.tpl-tip {
  margin-top: 10px;
  font-size: 12px;
  color: var(--color-success);
}
.add-candidate-btn {
  padding: 6px 12px;
  font-size: 13px;
}
.empty-candidates {
  margin-bottom: 12px;
}
.error-tips {
  background: rgba(229, 115, 115, 0.08);
  border: 1px solid var(--color-danger);
}
.error-tip {
  font-size: 13px;
  color: var(--color-danger);
  padding: 2px 0;
}
</style>
