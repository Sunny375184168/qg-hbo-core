// 资源监控与负载均衡器
import { HybridTask } from './types'

export class ResourceMonitor {
  private quantumUsage = 0
  private classicalUsage = 0
  private weights = {
    quantum: 0.5,
    classical: 0.5
  }

  canAccept(task: HybridTask): boolean {
    const qAvailable = task.qCircuit ? this.quantumUsage < 0.8 : true
    const cAvailable = task.cAlgorithm ? this.classicalUsage < 0.8 : true
    return qAvailable && cAvailable
  }

  allocate(task: HybridTask) {
    if (task.qCircuit) this.quantumUsage += 0.1
    if (task.cAlgorithm) this.classicalUsage += 0.1
  }

  adjustWeights(task: HybridTask) {
    if (task.qCircuit) {
      this.quantumUsage -= 0.1
      this.weights.quantum = Math.min(0.8, this.weights.quantum + 0.05)
    }
    if (task.cAlgorithm) {
      this.classicalUsage -= 0.1
      this.weights.classical = Math.min(0.8, this.weights.classical + 0.05)
    }
  }

  getUtilization() {
    return {
      quantum: this.quantumUsage,
      classical: this.classicalUsage,
      weights: this.weights
    }
  }
}