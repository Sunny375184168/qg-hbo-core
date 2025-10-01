// 分布式熵分片算法
import { EntropyPacket } from '../types'

export class EntropySharder {
  private nodes: string[] = []

  addNode(node: string) {
    this.nodes.push(node)
  }

  shard(packet: EntropyPacket) {
    const nodeIndex = this.hash(packet.id) % this.nodes.length
    return {
      target: this.nodes[nodeIndex],
      shard: { ...packet, shardId: nodeIndex }
    }
  }

  private hash(str: string): number {
    let hash = 5381
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 33) ^ str.charCodeAt(i)
    }
    return hash >>> 0
  }
}