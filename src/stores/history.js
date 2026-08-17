// 历史记录 store：管理比价历史 + localStorage 持久化
import { defineStore } from 'pinia'
import { runCompare } from '../utils/engine'

const STORAGE_KEY = 'price-pal-history'
const MAX_RECORDS = 20

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch (e) {
    console.warn('读取历史记录失败', e)
    return []
  }
}

function saveToStorage(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch (e) {
    console.warn('保存历史记录失败', e)
  }
}

export const useHistoryStore = defineStore('history', {
  state: () => ({
    list: loadFromStorage(),
  }),
  getters: {
    count: (state) => state.list.length,
    getById: (state) => (id) => state.list.find((item) => item.id === id),
  },
  actions: {
    /**
     * 保存一条比价任务（执行计算并写入历史）
     * @param {Object} task - 需包含 need / candidates / weights
     * @returns {Object} 保存后的完整 task（含 id / createdAt / result）
     */
    saveTask(task) {
      const result = runCompare(task)
      const record = {
        id: task.id || String(Date.now()),
        createdAt: task.createdAt || Date.now(),
        need: task.need,
        candidates: task.candidates,
        weights: task.weights,
        result,
      }
      // 新记录插入头部
      this.list.unshift(record)
      // 超出上限淘汰最旧
      if (this.list.length > MAX_RECORDS) {
        this.list = this.list.slice(0, MAX_RECORDS)
      }
      saveToStorage(this.list)
      return record
    },

    /**
     * 仅更新已有记录的结果（重新保存）
     */
    updateTask(id) {
      const idx = this.list.findIndex((item) => item.id === id)
      if (idx === -1) return null
      const task = this.list[idx]
      task.result = runCompare(task)
      saveToStorage(this.list)
      return task
    },

    /**
     * 删除一条记录
     */
    removeTask(id) {
      this.list = this.list.filter((item) => item.id !== id)
      saveToStorage(this.list)
    },

    /**
     * 清空所有记录
     */
    clearAll() {
      this.list = []
      saveToStorage(this.list)
    },
  },
})
