// 比价引擎：算价 + 评分 + 推荐逻辑

/**
 * 计算单个候选商品的到手价等价格字段
 * - 单件到手价 = price - (platformCoupon + shopCoupon + fullReduction + redPacket) / quantity
 * - 总到手价 = 单件到手价 * quantity + shipping
 * - 单位价 = 单件到手价 / specValue（specValue 为 0 时返回 null）
 */
export function calcPrice(candidate) {
  const price = numOrZero(candidate.price)
  const quantity = Math.max(1, numOrZero(candidate.quantity) || 1)
  const platformCoupon = numOrZero(candidate.platformCoupon)
  const shopCoupon = numOrZero(candidate.shopCoupon)
  const fullReduction = numOrZero(candidate.fullReduction)
  const redPacket = numOrZero(candidate.redPacket)
  const shipping = numOrZero(candidate.shipping)
  const specValue = numOrZero(candidate.specValue)

  // 优惠总额按订单计，需摊到单件
  const couponTotal = platformCoupon + shopCoupon + fullReduction + redPacket
  let finalPrice = price - couponTotal / quantity
  // 到手价不应为负，最低 0
  if (finalPrice < 0) finalPrice = 0

  const totalFinalPrice = finalPrice * quantity + shipping
  const unitPrice = specValue > 0 ? finalPrice / specValue : null

  return {
    finalPrice: round(finalPrice, 4),
    totalFinalPrice: round(totalFinalPrice, 4),
    unitPrice: unitPrice === null ? null : round(unitPrice, 4),
  }
}

/**
 * 计算单个候选的 6 维评分（每维 0-100）
 */
export function calcScores(candidate, minPrice) {
  return {
    fit: scoreFit(candidate),
    review: scoreReview(candidate),
    price: scorePrice(candidate, minPrice),
    official: scoreOfficial(candidate),
    shipping: scoreShipping(candidate),
    returnFee: scoreReturnFee(candidate),
  }
}

// 适配度：直接取 fitScore，clamp 0-100
function scoreFit(c) {
  return clamp(numOrZero(c.fitScore), 0, 100)
}

// 评价：rating/5*70 + min(log10(reviewCount+1)*10, 30)
function scoreReview(c) {
  const rating = clamp(numOrZero(c.rating), 0, 5)
  const reviewCount = Math.max(0, numOrZero(c.reviewCount))
  const score = (rating / 5) * 70 + Math.min(Math.log10(reviewCount + 1) * 10, 30)
  return clamp(round(score, 2), 0, 100)
}

// 价格：minPrice / currentPrice * 100，最低价得 100
function scorePrice(c, minPrice) {
  const { finalPrice } = calcPrice(c)
  if (!minPrice || minPrice <= 0 || finalPrice <= 0) return 100
  const score = (minPrice / finalPrice) * 100
  return clamp(round(score, 2), 0, 100)
}

// 官方：旗舰店 100，第三方 50
function scoreOfficial(c) {
  return c.shopType === 'official' ? 100 : 50
}

// 发货：base = 100 - shipDays/24*10 - arriveDays*5；包邮(shipping===0)加 10；clamp 0-100
function scoreShipping(c) {
  const shipDays = Math.max(0, numOrZero(c.shipDays))
  const arriveDays = Math.max(0, numOrZero(c.arriveDays))
  const shipping = numOrZero(c.shipping)
  let base = 100 - (shipDays / 24) * 10 - arriveDays * 5
  if (shipping === 0) base += 10
  return clamp(round(base, 2), 0, 100)
}

// 退运：包退运 100，否则 30
function scoreReturnFee(c) {
  return c.returnFree ? 100 : 30
}

/**
 * 综合分 = sum(score[维] * weights[维] / 100)，结果 0-100
 */
export function calcTotalScore(scores, weights) {
  const keys = ['fit', 'review', 'price', 'official', 'shipping', 'returnFee']
  let total = 0
  for (const k of keys) {
    const s = numOrZero(scores[k])
    const w = numOrZero(weights[k])
    total += (s * w) / 100
  }
  return clamp(round(total, 2), 0, 100)
}

/**
 * 收集候选的风险点
 */
export function collectRisks(candidate, budget) {
  const risks = []
  if (candidate.shopType !== 'official') {
    risks.push('第三方店铺，注意查验')
  }
  if (!candidate.returnFree) {
    risks.push('不包退货运费，退货有成本')
  }
  const shipDays = numOrZero(candidate.shipDays)
  if (shipDays > 48) {
    risks.push(`发货较慢（${Math.round(shipDays)}小时）`)
  }
  const reviewCount = numOrZero(candidate.reviewCount)
  if (reviewCount < 50) {
    risks.push(`评价数较少（${Math.round(reviewCount)}条）`)
  }
  const { totalFinalPrice } = calcPrice(candidate)
  if (budget > 0 && totalFinalPrice > budget) {
    risks.push(`超出预算 ¥${round(totalFinalPrice - budget, 2).toFixed(2)}`)
  }
  const rating = numOrZero(candidate.rating)
  if (rating > 0 && rating < 4.5) {
    risks.push(`评价分偏低（${round(rating, 1)}星）`)
  }
  return risks
}

/**
 * 生成推荐理由
 */
export function buildReason(candidate, totalScore) {
  const { finalPrice } = calcPrice(candidate)
  const isOfficial = candidate.shopType === 'official'
  const fitScore = numOrZero(candidate.fitScore)
  const fitText = fitScore >= 70 ? '刚需适配度好' : '适配度一般'
  const shopText = isOfficial ? '官方旗舰店更可靠' : '第三方需注意'
  return `综合分最高（${round(totalScore, 1)}分），到手价 ¥${finalPrice.toFixed(2)}，${shopText}，${fitText}`
}

/**
 * 主入口：对一组候选商品执行完整比价计算
 * @param {Object} task - CompareTask，包含 need / candidates / weights
 * @returns {CompareResult}
 */
export function runCompare(task) {
  const candidates = task.candidates || []
  const weights = task.weights || { fit: 25, review: 20, price: 20, official: 15, shipping: 10, returnFee: 10 }
  const budget = numOrZero(task.need?.budget)

  // 先算每个候选的到手价，找出最小单件到手价
  const priced = candidates.map((c) => ({ candidate: c, priceInfo: calcPrice(c) }))
  const validPrices = priced
    .filter((p) => p.priceInfo.finalPrice > 0)
    .map((p) => p.priceInfo.finalPrice)
  const minPrice = validPrices.length > 0 ? Math.min(...validPrices) : 0

  // 计算每个候选的评分与综合分
  const ranked = priced.map(({ candidate, priceInfo }) => {
    const scores = calcScores(candidate, minPrice)
    const totalScore = calcTotalScore(scores, weights)
    return {
      candidateId: candidate.id,
      finalPrice: priceInfo.finalPrice,
      totalFinalPrice: priceInfo.totalFinalPrice,
      unitPrice: priceInfo.unitPrice,
      scores,
      totalScore,
      priceRank: 0,
      scoreRank: 0,
    }
  })

  // 按到手价排名（升序，越低越好）
  const byPrice = [...ranked].sort((a, b) => a.finalPrice - b.finalPrice)
  byPrice.forEach((item, idx) => {
    const target = ranked.find((r) => r.candidateId === item.candidateId)
    target.priceRank = idx + 1
  })

  // 按综合分排名（降序，越高越好）
  const byScore = [...ranked].sort((a, b) => b.totalScore - a.totalScore)
  byScore.forEach((item, idx) => {
    const target = ranked.find((r) => r.candidateId === item.candidateId)
    target.scoreRank = idx + 1
  })

  // ranking 默认按综合分排序输出
  const ranking = byScore

  // 推荐：综合分最高
  const best = ranking[0]
  const bestCandidate = candidates.find((c) => c.id === best.candidateId)
  const reason = buildReason(bestCandidate, best.totalScore)
  const risks = collectRisks(bestCandidate, budget)

  return {
    ranking,
    recommendation: {
      bestId: best.candidateId,
      reason,
      risks,
    },
  }
}

// ===== 工具函数 =====
function numOrZero(v) {
  if (v === null || v === undefined || v === '') return 0
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function round(v, digits = 2) {
  const f = Math.pow(10, digits)
  return Math.round(v * f) / f
}
