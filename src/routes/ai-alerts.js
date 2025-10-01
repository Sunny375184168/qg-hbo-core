const express = require('express')
const router = express.Router()

// AI预警数据存储
let aiAlerts = []
let predictions = []

// 生成模拟预警数据
const generateMockAlerts = () => {
  const currentTime = new Date().toISOString()
  
  return [
    {
      id: 'alert-001',
      title: '系统健康度危急',
      description: '检测到系统整体健康度低于60分，需要立即优化',
      level: 'critical',
      confidence: 92,
      source: 'HealthMonitor',
      timestamp: currentTime,
      acknowledged: false,
      resolved: false,
      autoHandled: false
    },
    {
      id: 'alert-002',
      title: '内存使用率过高',
      description: '内存使用率持续超过85%，可能导致性能下降',
      level: 'warning',
      confidence: 85,
      source: 'ResourceMonitor',
      timestamp: currentTime,
      acknowledged: true,
      resolved: false,
      autoHandled: false
    },
    {
      id: 'alert-003',
      title: 'CPU负载波动',
      description: '检测到CPU使用率异常波动，建议检查任务调度',
      level: 'info',
      confidence: 78,
      source: 'PerformanceAnalyzer',
      timestamp: currentTime,
      acknowledged: false,
      resolved: true,
      autoHandled: true
    }
  ]
}

// 生成模拟预测数据
const generateMockPredictions = () => {
  return [
    {
      id: 'pred-001',
      type: '内存不足预警',
      probability: 65,
      accuracy: 82,
      estimatedTime: '2小时内',
      impact: 'medium',
      recommendations: ['优化内存分配', '清理缓存', '增加虚拟内存']
    },
    {
      id: 'pred-002',
      type: 'CPU过载预警',
      probability: 45,
      accuracy: 76,
      estimatedTime: '4小时内',
      impact: 'low',
      recommendations: ['调整任务优先级', '优化算法效率']
    },
    {
      id: 'pred-003',
      type: '磁盘空间不足',
      probability: 30,
      accuracy: 91,
      estimatedTime: '8小时内',
      impact: 'high',
      recommendations: ['清理临时文件', '压缩日志', '扩展存储']
    }
  ]
}

// 初始化数据
const initializeData = () => {
  aiAlerts = generateMockAlerts()
  predictions = generateMockPredictions()
}

// 获取AI预警数据
router.get('/predictions', (req, res) => {
  try {
    // 模拟数据更新
    initializeData()
    
    res.json({
      success: true,
      alerts: aiAlerts,
      predictions: predictions,
      timestamp: new Date().toISOString(),
      summary: {
        totalAlerts: aiAlerts.length,
        criticalAlerts: aiAlerts.filter(a => a.level === 'critical').length,
        warningAlerts: aiAlerts.filter(a => a.level === 'warning').length,
        autoResolved: aiAlerts.filter(a => a.autoHandled).length
      }
    })
  } catch (error) {
    console.error('获取AI预警数据失败:', error)
    res.status(500).json({
      success: false,
      message: '获取预警数据失败',
      error: error.message
    })
  }
})

// 处理预警
router.post('/handle-alert', (req, res) => {
  try {
    const { alertId, action } = req.body
    
    const alertIndex = aiAlerts.findIndex(a => a.id === alertId)
    if (alertIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '预警不存在'
      })
    }
    
    const alert = aiAlerts[alertIndex]
    
    switch (action) {
      case 'acknowledge':
        alert.acknowledged = true
        break
      case 'resolve':
        alert.resolved = true
        alert.autoHandled = false
        break
      case 'auto-resolve':
        alert.resolved = true
        alert.autoHandled = true
        break
      default:
        return res.status(400).json({
          success: false,
          message: '无效的操作类型'
        })
    }
    
    aiAlerts[alertIndex] = alert
    
    res.json({
      success: true,
      message: `预警${action === 'acknowledge' ? '确认' : '处理'}成功`,
      alert: alert
    })
  } catch (error) {
    console.error('处理预警失败:', error)
    res.status(500).json({
      success: false,
      message: '处理预警失败',
      error: error.message
    })
  }
})

// 获取预警统计
router.get('/stats', (req, res) => {
  try {
    const criticalCount = aiAlerts.filter(a => a.level === 'critical' && !a.resolved).length
    const warningCount = aiAlerts.filter(a => a.level === 'warning' && !a.resolved).length
    const resolvedCount = aiAlerts.filter(a => a.resolved).length
    
    res.json({
      success: true,
      stats: {
        critical: criticalCount,
        warning: warningCount,
        resolved: resolvedCount,
        total: aiAlerts.length,
        autoResolved: aiAlerts.filter(a => a.autoHandled).length
      },
      trends: {
        // 模拟趋势数据
        alertsPerHour: [2, 3, 1, 4, 2, 3, 1],
        resolutionRate: 65.5,
        avgResponseTime: '15分钟'
      }
    })
  } catch (error) {
    console.error('获取预警统计失败:', error)
    res.status(500).json({
      success: false,
      message: '获取统计失败',
      error: error.message
    })
  }
})

// 预测分析接口
router.get('/predictive-analysis', (req, res) => {
  try {
    const analysis = {
      riskAssessment: {
        overallRisk: '中等',
        factors: [
          { factor: '内存使用率', risk: '高', probability: 0.75 },
          { factor: 'CPU负载', risk: '中等', probability: 0.45 },
          { factor: '磁盘空间', risk: '低', probability: 0.25 }
        ]
      },
      recommendations: [
        '立即优化内存分配策略',
        '监控CPU密集型任务',
        '定期清理系统缓存'
      ],
      timeline: [
        { time: '1小时内', event: '内存使用率可能达到90%', confidence: 0.82 },
        { time: '3小时内', event: '系统响应时间可能增加', confidence: 0.68 },
        { time: '6小时内', event: '需要重启服务释放资源', confidence: 0.55 }
      ]
    }
    
    res.json({
      success: true,
      analysis: analysis,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('获取预测分析失败:', error)
    res.status(500).json({
      success: false,
      message: '获取预测分析失败',
      error: error.message
    })
  }
})

// 初始化数据
initializeData()

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router