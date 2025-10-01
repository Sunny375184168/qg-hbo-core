import React, { useState, useEffect } from 'react'
import { 
  Card, Row, Col, Typography, Button, Space, Statistic, Progress, 
  Alert, Tag, Badge, List, Switch, Tooltip, Modal, message 
} from 'antd'
import { 
  ThunderboltOutlined, RocketOutlined, SettingOutlined, 
  CheckCircleOutlined, WarningOutlined, ClockCircleOutlined,
  PlayCircleOutlined, PauseCircleOutlined, ReloadOutlined,
  DashboardOutlined, LineChartOutlined, BarChartOutlined
} from '@ant-design/icons'
import './PerformanceOptimizationPanel.css'

const { Title, Text } = Typography

const PerformanceOptimizationPanel = () => {
  const [optimizationData, setOptimizationData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [autoOptimize, setAutoOptimize] = useState(false)
  const [activeOptimizations, setActiveOptimizations] = useState([])
  const [showDetails, setShowDetails] = useState(false)

  // 模拟获取优化数据
  const fetchOptimizationData = async () => {
    setLoading(true)
    try {
      // 调用智能资源管理器API
      const response = await fetch('http://localhost:3002/api/resource-manager/optimization-strategies')
      const data = await response.json()
      setOptimizationData(data)
      
      // 初始化激活的优化策略
      setActiveOptimizations(data.strategies?.filter(s => s.active) || [])
    } catch (error) {
      console.error('获取优化数据失败:', error)
      message.error('获取优化数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 应用优化策略
  const applyOptimization = async (strategy) => {
    try {
      const response = await fetch('http://localhost:3002/api/resource-manager/apply-optimization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ strategy: strategy.name })
      })
      
      if (response.ok) {
        message.success(`已应用优化策略: ${strategy.name}`)
        fetchOptimizationData() // 刷新数据
      }
    } catch (error) {
      message.error('应用优化策略失败')
    }
  }

  // 自动优化处理
  useEffect(() => {
    if (autoOptimize) {
      const interval = setInterval(() => {
        // 自动应用最高优先级的优化策略
        const highPriority = optimizationData?.strategies
          ?.filter(s => s.priority === 'high' && !s.active)
          ?.sort((a, b) => b.expectedImprovement - a.expectedImprovement)
        
        if (highPriority && highPriority.length > 0) {
          applyOptimization(highPriority[0])
        }
      }, 30000) // 每30秒检查一次

      return () => clearInterval(interval)
    }
  }, [autoOptimize, optimizationData])

  useEffect(() => {
    fetchOptimizationData()
    const interval = setInterval(fetchOptimizationData, 15000) // 每15秒刷新
    return () => clearInterval(interval)
  }, [])

  const getOptimizationStatus = (strategy) => {
    if (strategy.active) {
      return { color: 'success', text: '已激活', icon: <CheckCircleOutlined /> }
    }
    if (strategy.recommended) {
      return { color: 'warning', text: '推荐应用', icon: <RocketOutlined /> }
    }
    return { color: 'default', text: '可用', icon: <ClockCircleOutlined /> }
  }

  const getImprovementColor = (improvement) => {
    if (improvement >= 20) return '#52c41a'
    if (improvement >= 10) return '#faad14'
    return '#f5222d'
  }

  return (
    <div className="performance-optimization-panel">
      {/* 面板标题和状态 */}
      <Card 
        title={
          <Space>
            <RocketOutlined style={{ color: '#0ea5e9' }} />
            <span>性能优化控制面板</span>
            <Badge 
              status={optimizationData?.overallHealth >= 60 ? 'success' : 'error'} 
              text={`优化后健康度: ${optimizationData?.overallHealth?.toFixed(1) || 0}分`} 
            />
          </Space>
        }
        extra={
          <Space>
            <Switch
              checked={autoOptimize}
              onChange={setAutoOptimize}
              checkedChildren="自动优化"
              unCheckedChildren="手动优化"
            />
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchOptimizationData}
              loading={loading}
            >
              刷新
            </Button>
          </Space>
        }
      >
        {/* 优化概览 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="当前健康度"
                value={optimizationData?.currentHealth || 0}
                precision={1}
                suffix="分"
                valueStyle={{ 
                  color: optimizationData?.currentHealth >= 60 ? '#52c41a' : '#f5222d',
                  fontSize: '24px'
                }}
                prefix={<DashboardOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="预期提升"
                value={optimizationData?.expectedImprovement || 0}
                precision={1}
                suffix="分"
                valueStyle={{ 
                  color: getImprovementColor(optimizationData?.expectedImprovement || 0),
                  fontSize: '24px'
                }}
                prefix={<LineChartOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="活跃优化"
                value={activeOptimizations.length}
                suffix="项"
                valueStyle={{ fontSize: '24px' }}
                prefix={<BarChartOutlined />}
              />
            </Card>
          </Col>
        </Row>

        {/* 优化建议和策略 */}
        {optimizationData?.recommendations && (
          <Alert
            message="优化建议"
            description={
              <Space direction="vertical" style={{ width: '100%' }}>
                {optimizationData.recommendations.map((rec, index) => (
                  <Text key={index}>• {rec}</Text>
                ))}
              </Space>
            }
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {/* 优化策略列表 */}
        <Card 
          title="可用优化策略" 
          type="inner"
          extra={
            <Button 
              type="link" 
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? '隐藏详情' : '显示详情'}
            </Button>
          }
        >
          <List
            loading={loading}
            dataSource={optimizationData?.strategies || []}
            renderItem={(strategy) => (
              <List.Item
                actions={[
                  <Tooltip title={strategy.active ? '已激活' : '应用此策略'}>
                    <Button
                      type={strategy.active ? 'default' : 'primary'}
                      icon={strategy.active ? <CheckCircleOutlined /> : <PlayCircleOutlined />}
                      onClick={() => !strategy.active && applyOptimization(strategy)}
                      disabled={strategy.active}
                    >
                      {strategy.active ? '已激活' : '应用'}
                    </Button>
                  </Tooltip>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Badge 
                      status={strategy.active ? 'success' : strategy.recommended ? 'warning' : 'default'}
                      dot 
                    />
                  }
                  title={
                    <Space>
                      <Text strong>{strategy.name}</Text>
                      <Tag color={getOptimizationStatus(strategy).color}>
                        {getOptimizationStatus(strategy).icon}
                        {getOptimizationStatus(strategy).text}
                      </Tag>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small">
                      <Text type="secondary">{strategy.description}</Text>
                      {showDetails && (
                        <>
                          <Progress 
                            percent={Math.round(strategy.expectedImprovement)} 
                            strokeColor={getImprovementColor(strategy.expectedImprovement)}
                            size="small"
                            format={percent => `预期提升: ${percent}%`}
                          />
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            影响范围: {strategy.impactScope} | 优先级: {strategy.priority}
                          </Text>
                        </>
                      )}
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        </Card>

        {/* 优化效果监控 */}
        {activeOptimizations.length > 0 && (
          <Card title="优化效果监控" type="inner" style={{ marginTop: 16 }}>
            <Row gutter={[16, 16]}>
              {activeOptimizations.map((strategy, index) => (
                <Col xs={24} sm={12} md={8} key={index}>
                  <Card size="small">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text strong>{strategy.name}</Text>
                      <Progress 
                        percent={Math.round(strategy.actualImprovement || 0)} 
                        strokeColor="#52c41a"
                        format={percent => `实际提升: ${percent}%`}
                      />
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        应用时间: {new Date().toLocaleTimeString()}
                      </Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        )}
      </Card>

      {/* 优化详情模态框 */}
      <Modal
        title="优化策略详情"
        open={showDetails}
        onCancel={() => setShowDetails(false)}
        footer={null}
        width={800}
      >
        {/* 详细的优化策略信息可以在这里展示 */}
        <Text>详细的优化策略配置和效果分析将在这里展示...</Text>
      </Modal>
    </div>
  )
}

export default PerformanceOptimizationPanel