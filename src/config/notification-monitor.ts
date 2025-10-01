// 增强型监控服务
import { HistoryBuffer } from '../monitor/history'

interface NotificationStat {
  timestamp: number
  type: string
  priority: string
  status: 'success' | 'failed' | 'delayed'
}

export class NotificationMonitor {
  private stats = {
    success: 0,
    failed: 0,
    delayed: 0
  }
  private history = new HistoryBuffer<NotificationStat>(7 * 24 * 60) // 7天数据
  private thresholds = {
    failureRate: 0.1,
    delayRate: 0.05
  }

  record(status: 'success' | 'failed' | 'delayed', type = 'default', priority = 'normal') {
    this.stats[status]++
    this.history.push({
      timestamp: Date.now(),
      type,
      priority,
      status
    })
    this.checkAnomalies()
  }

  private checkAnomalies() {
    const hourStats = this.getHistory(60)
    const failureRate = hourStats.filter(s => s.status === 'failed').length / hourStats.length
    
    if (failureRate > this.thresholds.failureRate) {
      this.triggerAlert('high_failure_rate', { rate: failureRate })
    }
  }

  getHistory(minutes = 60): NotificationStat[] {
    const cutoff = Date.now() - minutes * 60 * 1000
    return this.history.getRange([cutoff, Date.now()])
  }

  predictFailureRate(): number {
    const history = this.getHistory(120)
    if (history.length < 10) return 0
    
    const recentFailures = history.filter(s => s.status === 'failed').length
    return recentFailures / history.length * 1.2 // 20%缓冲
  }

  triggerAlert(type: string, data: any) {
    // 对接告警系统
  }

  // 保持原有方法
  getStats() { return { ...this.stats } }
  checkHealth() { 
    return this.predictFailureRate() > this.thresholds.failureRate ? 'degraded' : 'healthy' 
  }
}