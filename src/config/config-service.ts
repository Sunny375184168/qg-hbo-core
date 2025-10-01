// 增强型配置服务
type Config = {
  compression: boolean
  anomalyDetection: boolean
  historySize: number
}

interface ConfigSnapshot extends Config {
  version: number
  timestamp: number
  operator: string
}

export class ConfigService {
  private config: Config = {
    compression: true,
    anomalyDetection: true,
    historySize: 1000
  }
  private snapshots: ConfigSnapshot[] = []
  private version = 0

  update(config: Partial<Config>, operator = 'system') {
    const oldConfig = { ...this.config }
    this.config = { ...this.config, ...config }
    
    this.snapshots.push({
      ...oldConfig,
      version: ++this.version,
      timestamp: Date.now(),
      operator
    })
    
    this.emitChange()
  }

  rollback(version: number) {
    const target = this.snapshots.find(s => s.version === version)
    if (target) {
      this.config = { 
        compression: target.compression,
        anomalyDetection: target.anomalyDetection,
        historySize: target.historySize
      }
      this.emitChange()
    }
  }

  private emitChange() {
    // 通知所有监听器
  }

  get<T extends keyof Config>(key: T): Config[T] {
    return this.config[key]
  }

  getHistory() {
    return [...this.snapshots]
  }
}