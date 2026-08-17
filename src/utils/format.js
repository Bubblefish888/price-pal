// 格式化工具：价格、日期等

/**
 * 格式化金额：¥12.34
 */
export function formatPrice(v) {
  if (v === null || v === undefined || v === '') return '¥0.00'
  const n = Number(v)
  if (!Number.isFinite(n)) return '¥0.00'
  return `¥${n.toFixed(2)}`
}

/**
 * 格式化单位价：¥0.0234/抽
 * unitPrice 可能为 null（specValue 为 0 时）
 */
export function formatUnitPrice(unitPrice, specUnit) {
  if (unitPrice === null || unitPrice === undefined) return '-'
  const n = Number(unitPrice)
  if (!Number.isFinite(n)) return '-'
  // 单位价通常较小，保留 4 位小数
  return `¥${n.toFixed(4)}/${specUnit || '单位'}`
}

/**
 * 格式化日期：2026-08-17 14:30
 */
export function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * 格式化相对时间：刚刚 / X分钟前 / X小时前 / X天前
 */
export function formatRelative(ts) {
  if (!ts) return ''
  const diff = Date.now() - ts
  const min = 60 * 1000
  const hour = 60 * min
  const day = 24 * hour
  if (diff < min) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / min)}分钟前`
  if (diff < day) return `${Math.floor(diff / hour)}小时前`
  if (diff < 7 * day) return `${Math.floor(diff / day)}天前`
  return formatDate(ts)
}
