const URL_REGEX = /https?:\/\/[^\s<>"]+/g

const TAOBAO_ITEM_PATTERN = /item\.taobao\.com\/item\.htm\?.*?id=(\d+)/i
const TMALL_ITEM_PATTERN = /detail\.tmall\.com\/item\.htm\?.*?id=(\d+)/i
const TMALL_CHAOSHI_PATTERN = /chaoshi\.detail\.tmall\.com/i
const TAOBAO_MOBILE_PATTERN = /a\.m\.taobao\.com\/i(\d+)/i
const TB_SHORT_PATTERN = /m\.tb\.cn/i
const TMALL_STORE_PATTERN = /tmall\.com\/store\/view/i

const JD_ITEM_PATTERN = /item\.jd\.com\/(\d+)\.html/i
const JD_SHORT_PATTERN = /u\.jd\.com/i

const PDD_GOODS_PATTERN = /goods_id=(\d+)/i
const PDD_DOMAIN_PATTERN = /(mobile\.yangkeduo\.com|yangkeduo\.com|p\.pinduoduo\.com)/i

const DY_DOMAIN_PATTERN = /(haohuo\.jinritemai\.com|shop\.douyin\.com|jinritemai\.com)/i
const DY_PRODUCT_ID_PATTERN = /product_id=(\d+)/i
const DY_ID_PATTERN = /[?&]id=(\d+)/i

const TPWD_PATTERN = /\$[a-zA-Z0-9]+\$:\/\/\s*\w+/
const TAOBAO_SYMBOL_PATTERN = /[¥￥]/

const BRACKET_TITLE_PATTERN = /[【「]([^】」]+)[】」]/

function extractFirstUrl(raw) {
  const matches = String(raw).match(URL_REGEX)
  if (!matches || matches.length === 0) return ''
  let url = matches[0]
  if (url.endsWith(')') || url.endsWith('。') || url.endsWith('，') || url.endsWith(',')) {
    url = url.slice(0, -1)
  }
  return url
}

function extractTitleFromText(raw) {
  const m = String(raw).match(BRACKET_TITLE_PATTERN)
  if (m && m[1]) {
    const t = m[1].trim()
    if (t.length > 0 && t.length <= 80) return t
  }
  return ''
}

export function parseProductLink(raw) {
  const text = String(raw || '').trim()
  const warnings = []

  const result = {
    ok: false,
    platform: '',
    itemId: '',
    title: '',
    sourceUrl: '',
    shopTypeHint: '',
    warnings,
  }

  if (!text) {
    warnings.push('未识别到有效链接')
    return result
  }

  const url = extractFirstUrl(text)
  result.sourceUrl = url

  const hasUrl = !!url
  const isTpwd = TPWD_PATTERN.test(text) || TAOBAO_SYMBOL_PATTERN.test(text)
  const hasTitleMatch = extractTitleFromText(text)
  if (hasTitleMatch) result.title = hasTitleMatch

  if (hasUrl) {
    let matched = false

    if (TAOBAO_ITEM_PATTERN.test(url) || TAOBAO_MOBILE_PATTERN.test(url) || TB_SHORT_PATTERN.test(url)) {
      result.platform = '淘宝'
      const m1 = url.match(TAOBAO_ITEM_PATTERN)
      const m2 = url.match(TAOBAO_MOBILE_PATTERN)
      if (m1 && m1[1]) result.itemId = m1[1]
      else if (m2 && m2[1]) result.itemId = m2[1]
      matched = true
    } else if (TMALL_ITEM_PATTERN.test(url) || TMALL_CHAOSHI_PATTERN.test(url) || /tmall\.com/i.test(url)) {
      result.platform = '天猫'
      const m1 = url.match(TMALL_ITEM_PATTERN)
      if (m1 && m1[1]) result.itemId = m1[1]
      if (TMALL_CHAOSHI_PATTERN.test(url) || TMALL_STORE_PATTERN.test(url)) {
        result.shopTypeHint = 'official'
      }
      matched = true
    } else if (JD_ITEM_PATTERN.test(url) || JD_SHORT_PATTERN.test(url) || /jd\.com/i.test(url)) {
      result.platform = '京东'
      const m1 = url.match(JD_ITEM_PATTERN)
      if (m1 && m1[1]) {
        result.itemId = m1[1]
        if (/^1000/.test(m1[1])) {
          result.shopTypeHint = 'official'
        }
      }
      matched = true
    } else if (PDD_DOMAIN_PATTERN.test(url)) {
      result.platform = '拼多多'
      const m1 = url.match(PDD_GOODS_PATTERN)
      if (m1 && m1[1]) result.itemId = m1[1]
      matched = true
    } else if (DY_DOMAIN_PATTERN.test(url)) {
      result.platform = '抖音'
      const m1 = url.match(DY_PRODUCT_ID_PATTERN)
      const m2 = url.match(DY_ID_PATTERN)
      if (m1 && m1[1]) result.itemId = m1[1]
      else if (m2 && m2[1]) result.itemId = m2[1]
      matched = true
    }

    if (!matched) {
      result.platform = '其他'
    }
  } else if (isTpwd) {
    result.platform = '淘宝'
    const m = text.match(/\$([a-zA-Z0-9]+)\$/)
    if (m && m[1]) result.itemId = m[1]
  }

  if (!result.itemId) {
    warnings.push('无法识别商品 ID，请手动填写价格/规格')
  }
  if (!result.title) {
    warnings.push('未提取到商品标题，请手动填写')
  }
  if (!result.shopTypeHint) {
    warnings.push('请手动确认店铺类型（官方/第三方）')
  }
  if (!hasUrl && !isTpwd) {
    warnings.push('未识别到有效链接')
  }

  const okWarnings = new Set(['未提取到商品标题，请手动填写', '请手动确认店铺类型（官方/第三方）'])
  const hasHardError = warnings.some((w) => !okWarnings.has(w))
  result.ok = !hasHardError

  return result
}
