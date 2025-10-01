// 增强型历史数据处理系统
import { compress, decompress } from './compression'
import { detectAnomalies } from './analyzer'

export class HistoryBuffer {
  private buffer: any[]
  private pointer = 0
  private compressed = false

  constructor(
    private size: number,
    private config = { compression: true }
  ) {
    this.buffer = Array(size)
  }

  push(data: any) {
    const record = this.config.compression 
      ? { ...data, payload: compress(data.payload) }
      : data
    
    this.buffer[this.pointer] = record
    this.pointer = (this.pointer + 1) % this.size
    
    detectAnomalies(record) // 实时异常检测
  }

  getRange([from, to]: [number, number], decompress = true) {
    return this.buffer
      .filter(Boolean)
      .filter(item => item.timestamp >= from && item.timestamp <= to)
      .map(item => decompress 
        ? { ...item, payload: decompress(item.payload) }
        : item
      )
  }

  predictTrend(duration: number) {
    const history = this.getRange([
      Date.now() - duration, 
      Date.now()
    ])
    return analyzeTrend(history)
  }
}