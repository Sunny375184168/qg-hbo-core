// 监控数据API
import { NotificationMonitor } from './notification-monitor'
import express from 'express'

export function createNotificationAPI(monitor: NotificationMonitor) {
  const app = express()
  
  app.get('/metrics', (req, res) => {
    res.json({
      stats: monitor.getStats(),
      health: monitor.checkHealth(),
      prediction: monitor.predictFailureRate()
    })
  })

  app.get('/history', (req, res) => {
    const hours = parseInt(req.query.hours as string) || 1
    res.json(monitor.getHistory(hours * 60))
  })

  return app
}