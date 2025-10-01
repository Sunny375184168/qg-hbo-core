import React, { useState, useEffect } from 'react'
import { 
  Card, Row, Col, Typography, Alert, Badge, Tag, Space, 
  List, Button, Progress, Statistic, Modal, message 
} from 'antd'
import { 
  WarningOutlined, BellOutlined, RobotOutlined, 
  ThunderboltOutlined, DatabaseOutlined, WifiOutlined,
  CheckCircleOutlined, ClockCircleOutlined, PlayCircleOutlined
} from '@ant-design/icons'
import './AIAlertSystem.css'

const { Title, Text } = Typography

const AIAlertSystem = () => {
  const [alerts, setAlerts] = useState([])
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  // 模拟获取AI预警数据
  const fetchAIAlerts = async () => {
    setLoading(true)
    try {
      // 调用AI预警API
      const response = await fetch('http://localhost:3002/api/ai-alerts/predictions')
      const data = await response.json()
      
      setAlerts(data.alerts || [])
      setPredictions(data.predictions || [])
    } catch (error) {
      console.error('获取AI预警数据失败:', error)
      message.error('获取预警数据失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理预警
  const handleAlertAction = async (alert, action) => {
    try {
      const response = await fetch('http://localhost:3002/api/ai-alerts/handle-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          alertId: alert.id, 
          action: action 
        })
      })
      
      if (response.ok) {
        message.success(`已${action === 'acknowledge' ? '确认' : '处理'}预警: ${alert.title}`)
        fetchAIAlerts() // 刷新数据
      }
    } catch (error) {
      message.error('处理预警失败')
    }
  }

  useEffect(() => {
    fetchAIAlerts()
    const interval = setInterval(fetchAIAlerts, 10000) // 每10秒刷新
    return () => clearInterval(interval)
  }, [])

  const getAlertLevel = (level) => {
    switch (level) {
      case 'critical': return { color: 'red', text: '危急', icon: <WarningOutlined /> }
      case 'warning': return { color: 'orange', text: '警告', icon: <BellOutlined /> }
      case 'info': return { color: 'blue', text: '信息', icon: <RobotOutlined /> }
      default: return { color: 'default', text: '正常', icon: <CheckCircleOutlined /> }
    }
  }

  const getPredictionAccuracy = (accuracy) => {
    if (accuracy >= 90) return { color: 'success', text: '高精度' }
    if (accuracy >= 70) return { color: 'warning', text: '中等精度' }
    return { color: 'error', text: '低精度' }
  }

  return (
    <div className="ai-alert-system">
      <Card 
        title={
          <Space>
            <RobotOutlined style={{ color: '#0ea5e9' }} />
            <span>AI智能预警系统</span>
            <Badge 
              count={alerts.filter(a => a.level === 'critical').length} 
              style={{ backgroundColor: '#f5222d' }}
            />
            <Badge 
              count={alerts.filter(a => a.level === 'warning').length} 
              style={{ backgroundColor: '#fa8c16' }}
            />
          </Space>
        }
        extra={
          <Button 
            type="link" 
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? '隐藏详情' : '显示详情'}
          </Button>
        }
      >
        {/* 预警概览 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="活跃预警"
                value={alerts.length}
                prefix={<BellOutlined />}
                valueStyle={{ fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="预测准确率"
                value={predictions.reduce((acc, p) => acc + p.accuracy, 0) / predictions.length || 0}
                precision={1}
                suffix="%"
                prefix={<RobotOutlined />}
                valueStyle={{ fontSize: '24px' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="自动处理"
                value={alerts.filter(a => a.autoHandled).length}
                suffix="项"
                prefix={<PlayCircleOutlined />}
                valueStyle={{ fontSize: '24px' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 紧急预警 */}
        {alerts.filter(a => a.level === 'critical').length > 0 && (
          <Alert
            message="紧急预警"
            description="检测到系统健康度危急，需要立即处理"
            type="error"
            showIcon
            action={
              <Button size="small" type="primary" onClick={fetchAIAlerts}>
                立即处理
              </Button>
            }
            style={{ marginBottom: 16 }}
          />
        )}

        {/* 预警列表 */}
        <Card title="实时预警监控" type="inner">
          <List
            loading={loading}
            dataSource={alerts}
            renderItem={(alert) => (
              <List.Item
                actions={[
                  <Button 
                    size="small" 
                    onClick={() => handleAlertAction(alert, 'acknowledge')}
                    disabled={alert.acknowledged}
                  >
                    {alert.acknowledged ? '已确认' : '确认'}
                  </Button>,
                  <Button 
                    size="small" 
                    type="primary"
                    onClick={() => handleAlertAction(alert, 'resolve')}
                    disabled={alert.resolved}
                  >
                    {alert.resolved ? '已处理' : '处理'}
                  </Button>
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Badge 
                      status={alert.level === 'critical' ? 'error' : alert.level === 'warning' ? 'warning' : 'processing'}
                      dot 
                    />
                  }
                  title={
                    <Space>
                      <Text strong>{alert.title}</Text>
                      <Tag color={getAlertLevel(alert.level).color}>
                        {getAlertLevel(alert.level).icon}
                        {getAlertLevel(alert.level).text}
                      </Tag>
                    </Space>
                  }
                  description={
                    <Space direction="vertical" size="small">
                      <Text type="secondary">{alert.description}</Text>
                      {showDetails && (
                        <>
                          <Progress 
                            percent={alert.confidence || 0} 
                            size="small"
                            format={percent => `置信度: ${percent}%`}
                          />
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            检测时间: {alert.timestamp} | 来源: {alert.source}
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

        {/* 预测分析 */}
        {predictions.length > 0 && (
          <Card title="AI预测分析" type="inner" style={{ marginTop: 16 }}>
            <Row gutter={[16, 16]}>
              {predictions.map((prediction, index) => (
                <Col xs={24} sm={12} md={8} key={index}>
                  <Card size="small">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Text strong>{prediction.type}</Text>
                      <Progress 
                        percent={Math.round(prediction.probability)} 
                        strokeColor={prediction.probability >= 70 ? '#f5222d' : '#faad14'}
                        format={percent => `发生概率: ${percent}%`}
                      />
                      <Tag color={getPredictionAccuracy(prediction.accuracy).color}>
                        {getPredictionAccuracy(prediction.accuracy).text}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        预计时间: {prediction.estimatedTime}
                      </Text>
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        )}
      </Card>

      {/* 预警详情模态框 */}
      <Modal
        title="AI预警系统详情"
        open={showDetails}
        onCancel={() => setShowDetails(false)}
        footer={null}
        width={800}
      >
        <Text>详细的AI预警系统配置和预测分析将在这里展示...</Text>
      </Modal>
    </div>
  )
}

export default AIAlertSystem