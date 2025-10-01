// 分布式熵聚合服务
import { EntropyPacket } from './types'

export class EntropyAggregator {
  private nodes = new Map<string, number>()

  addNode(id: string, capacity: number) {
    this.nodes.set(id, capacity)
  }

  async aggregate(packets: EntropyPacket[]): Promise<number> {
    const total = packets.reduce((sum, p) => sum + p.data.length, 0)
    const weights = Array.from(this.nodes.values())
    const mean = weights.reduce((s, w) => s + w, 0) / weights.length
    
    return total / mean  // 标准化聚合结果
  }
}