// 量子查询缓存层
import { QuantumResult } from './types'

export class QuantumCache {
  private cache = new Map<string, QuantumResult>()
  private ttl = 30000 // 30秒

  get(key: string): QuantumResult | null {
    const entry = this.cache.get(key)
    return entry?.timestamp + this.ttl > Date.now() ? entry.data : null
  }

  set(key: string, data: QuantumResult) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  clearExpired() {
    Array.from(this.cache.entries()).forEach(([key, entry]) => {
      if (entry.timestamp + this.ttl < Date.now()) {
        this.cache.delete(key)
      }
    })
  }
}