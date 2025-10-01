// 增强型通知系统
interface Notification {
  id: string
  payload: any
  priority: 'low' | 'normal' | 'high'
  retries?: number
}

export class ConfigNotifier {
  private wsListeners = new Set<Function>()
  private httpListeners = new Set<Function>()
  private queue: Notification[] = []
  private failedMessages: Notification[] = []

  // 多协议订阅
  subscribe(protocol: 'ws' | 'http', callback: Function) {
    const set = protocol === 'ws' ? this.wsListeners : this.httpListeners
    set.add(callback)
    return () => set.delete(callback)
  }

  // 可靠通知
  async notify(msg: Notification) {
    this.queue.push(msg)
    await this.processQueue()
  }

  private async processQueue() {
    while (this.queue.length > 0) {
      const msg = this.queue.shift()!
      try {
        await this.deliver(msg)
      } catch (e) {
        this.handleFailure(msg)
      }
    }
  }

  private async deliver(msg: Notification) {
    const promises = [
      ...Array.from(this.wsListeners).map(cb => cb(msg)),
      ...Array.from(this.httpListeners).map(cb => cb(msg))
    ]
    await Promise.all(promises)
  }

  private handleFailure(msg: Notification) {
    const retries = msg.retries || 0
    if (retries < 3) {
      setTimeout(() => {
        this.queue.push({ ...msg, retries: retries + 1 })
        this.processQueue()
      }, 1000 * (retries + 1))
    } else {
      this.failedMessages.push(msg)
    }
  }

  // 模板支持
  notifyWithTemplate(template: string, data: object) {
    const msg = this.renderTemplate(template, data)
    this.notify({
      id: crypto.randomUUID(),
      payload: msg,
      priority: 'normal'
    })
  }

  private renderTemplate(template: string, data: object) {
    return template.replace(/\${(.*?)}/g, (_, key) => data[key] || '')
  }
}