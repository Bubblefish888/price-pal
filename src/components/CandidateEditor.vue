<script setup>
// 单个候选商品编辑卡片
import { computed, ref } from 'vue'
import { platformOptions, shopTypeOptions } from '../data/templates'
import { calcPrice } from '../utils/engine'
import { formatPrice, formatUnitPrice } from '../utils/format'
import { parseProductLink } from '../utils/parser'

const props = defineProps({
  modelValue: { type: Object, required: true },
  index: { type: Number, default: 0 },
  expanded: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'remove', 'toggle-expand'])

const c = computed(() => props.modelValue)

const priceInfo = computed(() => calcPrice(c.value))

const parseInput = ref('')
const parseResult = ref(null)

function doParse() {
  const raw = parseInput.value.trim()
  if (!raw) {
    alert('请先粘贴链接或分享文案')
    return
  }
  const res = parseProductLink(raw)
  parseResult.value = res
  console.log('[parseProductLink] result:', res)

  const hasHardFail = !res.ok || res.warnings.includes('未识别到有效链接')
  if (hasHardFail) {
    alert('解析失败：未识别到有效链接，请检查输入内容')
    return
  }

  const merged = { ...c.value }

  if (res.platform) {
    console.log('[merge] platform:', merged.platform, '->', res.platform)
    merged.platform = res.platform
  }

  if (res.title && !merged.name) {
    console.log('[merge] name (was empty):', merged.name, '->', res.title)
    merged.name = res.title
  } else if (res.title && merged.name) {
    console.log('[merge] name skipped (user already set): keep', merged.name, '(parsed was:', res.title, ')')
  }

  if (res.shopTypeHint && merged.shopType === 'third') {
    console.log('[merge] shopType (was third):', merged.shopType, '->', res.shopTypeHint)
    merged.shopType = res.shopTypeHint
  } else if (res.shopTypeHint) {
    console.log('[merge] shopType skipped (current not third default): keep', merged.shopType, '(hint was:', res.shopTypeHint, ')')
  }

  if (res.sourceUrl) {
    const appendText = `原始链接：${res.sourceUrl}`
    if (merged.note && merged.note.trim()) {
      if (!merged.note.includes(res.sourceUrl)) {
        merged.note = `${merged.note.trim()}\n${appendText}`
      }
    } else {
      merged.note = appendText
    }
    console.log('[merge] note updated:', merged.note)
  }

  emit('update:modelValue', merged)
}

function update(field, val) {
  // 数字字段校验：非负数
  const numericFields = [
    'price',
    'quantity',
    'specValue',
    'platformCoupon',
    'shopCoupon',
    'fullReduction',
    'redPacket',
    'shipping',
    'rating',
    'reviewCount',
    'sales',
    'shipDays',
    'arriveDays',
    'fitScore',
  ]
  if (numericFields.includes(field)) {
    let n = Number(val)
    if (val === '' || val === '-') {
      n = ''
    } else if (!Number.isFinite(n) || n < 0) {
      n = 0
    }
    emit('update:modelValue', { ...c.value, [field]: n })
  } else {
    emit('update:modelValue', { ...c.value, [field]: val })
  }
}
</script>

<template>
  <div class="candidate-editor card">
    <div class="ce-header" @click="emit('toggle-expand')">
      <div class="ce-title">
        <span class="ce-index">{{ index + 1 }}</span>
        <span class="ce-name">{{ c.name || '未命名商品' }}</span>
      </div>
      <div class="ce-header-right">
        <span class="ce-final">{{ formatPrice(priceInfo.finalPrice) }}</span>
        <button class="ce-remove" type="button" @click.stop="emit('remove')">✕</button>
      </div>
    </div>

    <div v-if="expanded" class="ce-body">
      <!-- 粘贴链接快速填充 -->
      <div class="ce-group">
        <div class="ce-group-title">📋 粘贴链接快速填充</div>
        <div class="parse-row">
          <input
            class="input parse-input"
            type="text"
            v-model="parseInput"
            placeholder="粘贴分享链接/文案/淘口令，支持淘宝/天猫/京东/拼多多/抖音"
          />
          <button class="parse-btn" type="button" @click="doParse">解析</button>
        </div>
        <div v-if="parseResult" class="parse-result">
          <div v-if="parseResult.ok" class="parse-success">
            ✅ 已识别平台：{{ parseResult.platform }}，剩余字段请手动补充
          </div>
          <div v-else class="parse-error">
            ❌ 解析未完全成功，请检查链接或手动补充
          </div>
          <div v-if="parseResult.warnings && parseResult.warnings.length" class="parse-warnings">
            <div v-for="(w, idx) in parseResult.warnings" :key="idx" class="parse-warning-item">
              ⚠️ {{ w }}
            </div>
          </div>
        </div>
      </div>

      <!-- 基本信息 -->
      <div class="ce-group">
        <div class="ce-group-title">基本信息</div>
        <div class="field">
          <label class="field-label">商品名称<span class="required">*</span></label>
          <input
            class="input"
            type="text"
            placeholder="如：清风原木抽纸 3层120抽"
            :value="c.name"
            @input="update('name', $event.target.value)"
          />
        </div>
        <div class="field">
          <label class="field-label">平台</label>
          <select class="select" :value="c.platform" @change="update('platform', $event.target.value)">
            <option v-for="p in platformOptions" :key="p" :value="p">{{ p }}</option>
          </select>
        </div>
        <div class="field">
          <label class="field-label">店铺类型</label>
          <div class="seg-control">
            <button
              v-for="opt in shopTypeOptions"
              :key="opt.value"
              type="button"
              class="seg-btn"
              :class="{ active: c.shopType === opt.value }"
              @click="update('shopType', opt.value)"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- 价格与规格 -->
      <div class="ce-group">
        <div class="ce-group-title">价格与规格</div>
        <div class="input-row">
          <div class="field">
            <label class="field-label">原价(单价)</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              placeholder="0.00"
              :value="c.price"
              @input="update('price', $event.target.value)"
            />
          </div>
          <div class="field">
            <label class="field-label">数量</label>
            <input
              class="input"
              type="number"
              inputmode="numeric"
              min="1"
              placeholder="1"
              :value="c.quantity"
              @input="update('quantity', $event.target.value)"
            />
          </div>
        </div>
        <div class="input-row">
          <div class="field">
            <label class="field-label">规格数值</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              placeholder="如 120"
              :value="c.specValue"
              @input="update('specValue', $event.target.value)"
            />
          </div>
          <div class="field">
            <label class="field-label">规格单位</label>
            <input
              class="input"
              type="text"
              placeholder="抽/克/件"
              :value="c.specUnit"
              @input="update('specUnit', $event.target.value)"
            />
          </div>
        </div>
      </div>

      <!-- 优惠 -->
      <div class="ce-group">
        <div class="ce-group-title">优惠（按订单计）</div>
        <div class="input-row">
          <div class="field">
            <label class="field-label">平台券</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              :value="c.platformCoupon"
              @input="update('platformCoupon', $event.target.value)"
            />
          </div>
          <div class="field">
            <label class="field-label">店铺券</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              :value="c.shopCoupon"
              @input="update('shopCoupon', $event.target.value)"
            />
          </div>
        </div>
        <div class="input-row">
          <div class="field">
            <label class="field-label">满减</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              :value="c.fullReduction"
              @input="update('fullReduction', $event.target.value)"
            />
          </div>
          <div class="field">
            <label class="field-label">红包</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              :value="c.redPacket"
              @input="update('redPacket', $event.target.value)"
            />
          </div>
        </div>
        <div class="field">
          <label class="field-label">运费</label>
          <input
            class="input"
            type="number"
            inputmode="decimal"
            min="0"
            placeholder="0 表示包邮"
            :value="c.shipping"
            @input="update('shipping', $event.target.value)"
          />
        </div>
      </div>

      <!-- 评价与销量 -->
      <div class="ce-group">
        <div class="ce-group-title">评价与销量</div>
        <div class="input-row">
          <div class="field">
            <label class="field-label">评分(0-5)</label>
            <input
              class="input"
              type="number"
              inputmode="decimal"
              min="0"
              max="5"
              step="0.1"
              :value="c.rating"
              @input="update('rating', $event.target.value)"
            />
          </div>
          <div class="field">
            <label class="field-label">评价数</label>
            <input
              class="input"
              type="number"
              inputmode="numeric"
              min="0"
              :value="c.reviewCount"
              @input="update('reviewCount', $event.target.value)"
            />
          </div>
        </div>
        <div class="field">
          <label class="field-label">月销量</label>
          <input
            class="input"
            type="number"
            inputmode="numeric"
            min="0"
            :value="c.sales"
            @input="update('sales', $event.target.value)"
          />
        </div>
      </div>

      <!-- 发货与服务 -->
      <div class="ce-group">
        <div class="ce-group-title">发货与服务</div>
        <div class="input-row">
          <div class="field">
            <label class="field-label">发货时效(小时)</label>
            <input
              class="input"
              type="number"
              inputmode="numeric"
              min="0"
              placeholder="如 24"
              :value="c.shipDays"
              @input="update('shipDays', $event.target.value)"
            />
          </div>
          <div class="field">
            <label class="field-label">到货天数</label>
            <input
              class="input"
              type="number"
              inputmode="numeric"
              min="0"
              :value="c.arriveDays"
              @input="update('arriveDays', $event.target.value)"
            />
          </div>
        </div>
        <div class="field">
          <label class="field-label">发货地</label>
          <input
            class="input"
            type="text"
            placeholder="如 浙江"
            :value="c.shipFrom"
            @input="update('shipFrom', $event.target.value)"
          />
        </div>
        <div class="field">
          <label class="field-label">退货运费</label>
          <div class="seg-control">
            <button
              type="button"
              class="seg-btn"
              :class="{ active: c.returnFree }"
              @click="update('returnFree', true)"
            >
              包退运
            </button>
            <button
              type="button"
              class="seg-btn"
              :class="{ active: !c.returnFree }"
              @click="update('returnFree', false)"
            >
              不包
            </button>
          </div>
        </div>
      </div>

      <!-- 适配 -->
      <div class="ce-group">
        <div class="ce-group-title">适配度与备注</div>
        <div class="field">
          <label class="field-label">适配度(0-100)：{{ c.fitScore }}</label>
          <input
            type="range"
            min="0"
            max="100"
            :value="c.fitScore"
            @input="update('fitScore', $event.target.value)"
          />
        </div>
        <div class="field">
          <label class="field-label">备注</label>
          <textarea
            class="textarea"
            placeholder="其他需要记录的信息"
            :value="c.note"
            @input="update('note', $event.target.value)"
          ></textarea>
        </div>
      </div>

      <!-- 实时算价预览 -->
      <div class="ce-preview">
        <div class="ce-preview-row">
          <span>单件到手价</span>
          <strong>{{ formatPrice(priceInfo.finalPrice) }}</strong>
        </div>
        <div class="ce-preview-row">
          <span>总到手价</span>
          <strong>{{ formatPrice(priceInfo.totalFinalPrice) }}</strong>
        </div>
        <div class="ce-preview-row">
          <span>单位价</span>
          <strong>{{ formatUnitPrice(priceInfo.unitPrice, c.specUnit) }}</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.candidate-editor {
  margin-bottom: 12px;
}
.ce-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.ce-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.ce-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
.ce-name {
  font-size: 15px;
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ce-header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.ce-final {
  font-size: 15px;
  font-weight: 700;
  color: var(--color-primary);
}
.ce-remove {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--color-border);
  color: var(--color-text-muted);
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ce-remove:active {
  background: var(--color-danger);
  color: #fff;
}
.ce-body {
  margin-top: 14px;
  border-top: 1px solid var(--color-border);
  padding-top: 14px;
}
.ce-group {
  margin-bottom: 16px;
}
.ce-group:last-child {
  margin-bottom: 0;
}
.ce-group-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-secondary);
  margin-bottom: 10px;
}
.seg-control {
  display: flex;
  gap: 8px;
}
.seg-btn {
  flex: 1;
  padding: 9px 12px;
  border-radius: var(--radius-input);
  border: 1px solid var(--color-border);
  background: var(--color-bg);
  color: var(--color-text-muted);
  font-size: 14px;
  transition: all 0.2s ease;
}
.seg-btn.active {
  background: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary);
  font-weight: 600;
}
.ce-preview {
  margin-top: 14px;
  padding: 12px;
  border-radius: var(--radius-input);
  background: var(--color-primary-soft);
}
.ce-preview-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: var(--color-text-muted);
  padding: 3px 0;
}
.ce-preview-row strong {
  color: var(--color-text);
  font-size: 14px;
}
.ce-preview-row:first-child strong {
  font-size: 17px;
  color: var(--color-primary);
}
.parse-row {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.parse-input {
  flex: 1;
  min-width: 0;
}
.parse-btn {
  padding: 0 16px;
  border-radius: var(--radius-input);
  background: var(--color-primary);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  border: none;
  transition: all 0.2s ease;
}
.parse-btn:active {
  background: var(--color-secondary);
}
.parse-result {
  margin-top: 10px;
}
.parse-success {
  font-size: 13px;
  color: #2e7d32;
  background: #e8f5e9;
  padding: 8px 10px;
  border-radius: var(--radius-input);
  font-weight: 500;
}
.parse-error {
  font-size: 13px;
  color: #c62828;
  background: #ffebee;
  padding: 8px 10px;
  border-radius: var(--radius-input);
  font-weight: 500;
}
.parse-warnings {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.parse-warning-item {
  font-size: 12px;
  color: var(--color-text-muted);
  background: #fff8e1;
  padding: 6px 10px;
  border-radius: 6px;
  line-height: 1.4;
}
</style>
