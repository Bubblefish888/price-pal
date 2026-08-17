// 品类快填模板：预设 6 个常见品类

export const templates = [
  {
    key: 'tissue',
    name: '纸巾',
    icon: '🧻',
    need: {
      category: '纸巾',
      spec: '3层 120抽',
      purpose: '日常家用',
      budget: 50,
    },
    candidateHint: {
      specUnit: '抽',
      specValue: 120,
      platform: '淘宝',
      quantity: 1,
    },
  },
  {
    key: 'detergent',
    name: '洗衣液',
    icon: '🧴',
    need: {
      category: '洗衣液',
      spec: '2kg 装',
      purpose: '日常洗衣',
      budget: 60,
    },
    candidateHint: {
      specUnit: '克',
      specValue: 2000,
      platform: '京东',
      quantity: 1,
    },
  },
  {
    key: 'snack',
    name: '零食',
    icon: '🍪',
    need: {
      category: '零食',
      spec: '分享装',
      purpose: '追剧解馋',
      budget: 30,
    },
    candidateHint: {
      specUnit: '克',
      specValue: 500,
      platform: '淘宝',
      quantity: 1,
    },
  },
  {
    key: 'earphone',
    name: '耳机',
    icon: '🎧',
    need: {
      category: '耳机',
      spec: '蓝牙/有线',
      purpose: '通勤听歌',
      budget: 200,
    },
    candidateHint: {
      specUnit: '件',
      specValue: 1,
      platform: '京东',
      quantity: 1,
    },
  },
  {
    key: 'cable',
    name: '数据线',
    icon: '🔌',
    need: {
      category: '数据线',
      spec: 'Type-C/Lightning 1米',
      purpose: '充电传输',
      budget: 30,
    },
    candidateHint: {
      specUnit: '件',
      specValue: 1,
      platform: '拼多多',
      quantity: 1,
    },
  },
  {
    key: 'tshirt',
    name: 'T恤',
    icon: '👕',
    need: {
      category: 'T恤',
      spec: '尺码+材质',
      purpose: '日常穿搭',
      budget: 100,
    },
    candidateHint: {
      specUnit: '件',
      specValue: 1,
      platform: '天猫',
      quantity: 1,
    },
  },
]

export const platformOptions = ['淘宝', '天猫', '京东', '拼多多', '抖音', '其他']

export const shopTypeOptions = [
  { value: 'official', label: '官方旗舰店' },
  { value: 'third', label: '第三方' },
]

// 权重维度配置
export const weightConfig = [
  { key: 'fit', label: '适配度', desc: '与刚需匹配程度' },
  { key: 'review', label: '评价', desc: '评分与评价数' },
  { key: 'price', label: '到手价', desc: '价格竞争力' },
  { key: 'official', label: '官方', desc: '店铺类型' },
  { key: 'shipping', label: '发货', desc: '时效与运费' },
  { key: 'returnFee', label: '退运', desc: '退货运费保障' },
]

export const defaultWeights = {
  fit: 25,
  review: 20,
  price: 20,
  official: 15,
  shipping: 10,
  returnFee: 10,
}
