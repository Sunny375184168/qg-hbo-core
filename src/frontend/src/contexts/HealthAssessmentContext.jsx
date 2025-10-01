import React, { createContext, useContext, useState, useEffect } from 'react'

const HealthAssessmentContext = createContext()

export const useHealthAssessment = () => {
  const context = useContext(HealthAssessmentContext)
  if (!context) {
    throw new Error('useHealthAssessment must be used within a HealthAssessmentProvider')
  }
  return context
}

export const HealthAssessmentProvider = ({ children }) => {
  const [healthData, setHealthData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [wsConnection, setWsConnection] = useState(null)

  // 获取健康评估数据
  const fetchHealthData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/health/assessment')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setHealthData(data)
      setError(null)
    } catch (err) {
      console.error('Failed to fetch health data:', err)
      setError(err.message)
      // 设置默认数据用于演示
      setHealthData({
        healthScore: {
          overall: 85.5,
          performance: 90,
          reliability: 80,
          security: 85,
          efficiency: 82
        },
        systemStatus: {
          status: 'healthy',
          uptime: '12h 34m',
          lastCheck: new Date().toISOString()
        },
        performanceMetrics: {
          cpuUsage: 45.2,
          memoryUsage: 67.8,
          diskUsage: 23.4,
          networkLatency: 12.3
        },
        quantumMetrics: {
          qubitCount: 50,
          gateFidelity: 99.8,
          coherenceTime: 150,
          errorRate: 0.02
        },
        alerts: [
          {
            id: 1,
            type: 'warning',
            title: '内存使用率较高',
            message: '当前内存使用率达到67.8%，建议优化',
            timestamp: new Date().toISOString()
          }
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  // 建立WebSocket连接
  const connectWebSocket = () => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      const wsUrl = `${protocol}//${window.location.host}/websocket`
      
      const ws = new WebSocket(wsUrl)
      
      ws.onopen = () => {
        console.log('WebSocket连接已建立')
        setWsConnection(ws)
      }
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'health_update') {
            setHealthData(prev => ({
              ...prev,
              ...data.payload
            }))
          }
        } catch (err) {
          console.error('WebSocket消息解析错误:', err)
        }
      }
      
      ws.onclose = () => {
        console.log('WebSocket连接已关闭')
        setWsConnection(null)
        // 5秒后重连
        setTimeout(connectWebSocket, 5000)
      }
      
      ws.onerror = (error) => {
        console.error('WebSocket错误:', error)
      }
      
    } catch (err) {
      console.error('WebSocket连接失败:', err)
    }
  }

  useEffect(() => {
    // 初始加载数据
    fetchHealthData()
    
    // 建立WebSocket连接
    connectWebSocket()
    
    // 设置定时刷新（每30秒）
    const interval = setInterval(fetchHealthData, 30000)
    
    return () => {
      clearInterval(interval)
      if (wsConnection) {
        wsConnection.close()
      }
    }
  }, [])

  const refreshData = () => {
    fetchHealthData()
  }

  const value = {
    healthData,
    loading,
    error,
    refreshData,
    wsConnection
  }

  return (
    <HealthAssessmentContext.Provider value={value}>
      {children}
    </HealthAssessmentContext.Provider>
  )
}

export default HealthAssessmentContext