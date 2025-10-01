// 实时监控仪表盘
import { WebSocketServer } from 'ws'
import { HistoryBuffer } from './history'

export class EntropyDashboard {
  private metrics = {
    qubitFidelity: 0,
    entropyRate: 0, 
    noiseLevel: 0
  }
  private history = new HistoryBuffer(1000)
  private wss = new WebSocketServer({ port: 8081 })

  constructor() {
    this.wss.on('connection', ws => {
      setInterval(() => {
        ws.send(JSON.stringify(this.metrics))
      }, 1000)
    })
  }

  update(metrics: Partial<typeof this.metrics>) {
    Object.assign(this.metrics, metrics)
    this.history.push({...this.metrics, timestamp: Date.now()})
  }

  getAlerts(): Alert[] {
    return [
      {
        level: this.metrics.qubitFidelity < 0.85 ? 'critical' : 
              this.metrics.qubitFidelity < 0.9 ? 'warning' : 'normal',
        message: '量子比特保真度异常'
      },
      {
        level: this.metrics.noiseLevel > 0.2 ? 'critical' :
              this.metrics.noiseLevel > 0.15 ? 'warning' : 'normal',
        message: '噪声水平超标'
      }
    ].filter(a => a.level !== 'normal')
  }

  getHistory(range: [number, number]) {
    return this.history.getRange(range)
  }
}

interface Alert {
  level: 'warning' | 'critical' | 'emergency'
  message: string
}