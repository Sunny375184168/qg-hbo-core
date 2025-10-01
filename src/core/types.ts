// 混合任务类型定义
export interface HybridTask {
  id?: string
  qCircuit?: {
    qubits: number
    gates: string[]
  }
  cAlgorithm?: {
    type: string
    data: any
  }
  priority?: number
}

export interface ResourceStats {
  quantum: number
  classical: number
  weights: {
    quantum: number
    classical: number
  }
}