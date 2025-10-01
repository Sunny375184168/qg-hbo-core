// 核心类型定义
export interface EntropyPacket {
  id: string
  data: Buffer
  shardId?: number
}