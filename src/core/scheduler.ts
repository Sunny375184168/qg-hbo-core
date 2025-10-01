// 混合任务调度器
import { HybridTask } from './types'
import { ResourceMonitor } from './monitor'

interface RetryPolicy {
  maxAttempts: number
  backoffMs: number
}

export class HybridScheduler {
  private highPriorityQueue: HybridTask[] = []
  private normalQueue: HybridTask[] = []
  private failedTasks: Map<string, number> = new Map()
  private resourceMonitor = new ResourceMonitor()

  constructor(
    private retryPolicy: RetryPolicy = { maxAttempts: 3, backoffMs: 1000 }
  ) {}

  addTask(task: HybridTask, priority: 'high' | 'normal' = 'normal') {
    if (this.resourceMonitor.canAccept(task)) {
      priority === 'high' 
        ? this.highPriorityQueue.push(task)
        : this.normalQueue.push(task)
      this.resourceMonitor.allocate(task)
    } else {
      this.scheduleRetry(task)
    }
  }

  getNextTask(): HybridTask | null {
    const task = this.highPriorityQueue.shift() || this.normalQueue.shift()
    if (task) {
      this.resourceMonitor.adjustWeights(task)
      return task
    }
    return null
  }

  private scheduleRetry(task: HybridTask) {
    const taskId = task.id || Math.random().toString(36).substring(2)
    const attempts = this.failedTasks.get(taskId) || 0
    
    if (attempts < this.retryPolicy.maxAttempts) {
      setTimeout(() => {
        this.addTask(task)
      }, this.retryPolicy.backoffMs * (attempts + 1))
      this.failedTasks.set(taskId, attempts + 1)
    }
  }

  getLoadStatus() {
    return {
      queues: this.getQueueLengths(),
      resources: this.resourceMonitor.getUtilization(),
      failed: this.failedTasks.size
    }
  }
}