import React from 'react'
import { Row, Col, Card, Statistic, Alert, Spin, Progress, Tag, Badge, Typography, Space } from 'antd'
import { 
  DashboardOutlined, 
  HeartOutlined, 
  ThunderboltOutlined, 
  WarningOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  AlertOutlined
} from '@ant-design/icons'
import HealthMetrics from './HealthMetrics'
import PerformanceCharts from './PerformanceCharts'
import QuantumStatus from './QuantumStatus'
import AlertPanel from './AlertPanel'
import PerformanceOptimizationPanel from './PerformanceOptimizationPanel'
import AIAlertSystem from './AIAlertSystem'
import QuantumHardwareMonitor from './QuantumHardwareMonitor'
import { useHealthAssessment } from '../contexts/HealthAssessmentContext'
import './Dashboard.css'

const { Title, Text } = Typography

const Dashboard = () => {
  const { healthData, loading, error } = useHealthAssessment()

  const getStatusColor = (score) => {
    if (score >= 80) return '#52c41a'; // 优秀 - 绿色
    if (score >= 60) return '#faad14'; // 良好 - 橙色
    if (score >= 40) return '#fa8c16'; // 一般 - 黄色
    return '#f5222d'; // 危急 - 红色
  };

  const getStatusText = (score) => {
    if (score >= 80) return '优秀';
    if (score >= 60) return '良好';
    if (score >= 40) return '一般';
    return '危急';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'warning': return <ExclamationCircleOutlined style={{ color: '#faad14' }} />;
      case 'critical': return <WarningOutlined style={{ color: '#f5222d' }} />;
      default: return <ClockCircleOutlined />;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Spin size="large" tip="加载健康评估数据..." />
      </div>
    )
  }

  if (error) {
    return (
      <Alert
        message="数据加载失败"
        description={error}
        type="error"
        showIcon
      />
    )
  }

  const { healthScore, systemStatus, performanceMetrics } = healthData || {}
  const overallScore = healthScore?.overall || 0
  const isCritical = overallScore < 60

  return (
    <div className="dashboard">
      {/* 顶部标题栏 */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '24px',
        color: 'white'
      }}>
        <Row align="middle" gutter={16}>
          <Col>
            <DashboardOutlined style={{ fontSize: '32px' }} />
          </Col>
          <Col flex="auto">
            <Title level={2} style={{ color: 'white', margin: 0 }}>
              QG-HBO 量子熵序健康监控大屏
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
              实时监控系统健康状态，保障量子计算平台稳定运行
            </Text>
          </Col>
          <Col>
            <Tag color={isCritical ? 'red' : 'green'} style={{ fontSize: '14px', padding: '4px 8px' }}>
              {isCritical ? <AlertOutlined /> : <CheckCircleOutlined />}
              状态: {getStatusText(overallScore)}
            </Tag>
          </Col>
        </Row>
      </div>

      {/* 关键指标卡片 */}
      <Row gutter={[16, 16]} className="metrics-row">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <Progress 
                type="dashboard" 
                percent={Math.round(overallScore)} 
                strokeColor={getStatusColor(overallScore)}
                format={percent => `${percent}%`}
                size={120}
              />
              <div style={{ marginTop: 16 }}>
                <Badge 
                  status={overallScore >= 60 ? 'success' : 'error'} 
                  text={
                    <Text strong style={{ fontSize: '14px' }}>
                      整体健康度
                    </Text>
                  } 
                />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="系统状态"
              value={systemStatus?.status === 'healthy' ? '健康' : '异常'}
              valueStyle={{
                color: systemStatus?.status === 'healthy' ? '#3f8600' : '#cf1322'
              }}
              prefix={<ThunderboltOutlined />}
            />
            {healthData?.healthScore?.level === 'critical' && (
              <Alert 
                message="系统健康度危急" 
                type="error" 
                showIcon 
                size="small"
                style={{ marginTop: 8 }}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="CPU使用率"
              value={performanceMetrics?.cpuUsage || 0}
              precision={1}
              suffix="%"
              prefix={<DashboardOutlined />}
              valueStyle={{
                color: performanceMetrics?.cpuUsage < 80 ? '#3f8600' : '#cf1322'
              }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="内存使用率"
              value={performanceMetrics?.memoryUsage || 0}
              precision={1}
              suffix="%"
              prefix={<WarningOutlined />}
              valueStyle={{
                color: performanceMetrics?.memoryUsage < 85 ? '#3f8600' : '#cf1322'
              }}
            />
          </Card>
        </Col>
      </Row>

      {/* 组件健康度详情 */}
      {healthData?.healthScore?.components && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col span={24}>
            <Card title="组件健康度详情">
              <Row gutter={16}>
                {Object.entries(healthData.healthScore.components).map(([key, component]) => (
                  <Col xs={12} sm={8} md={4} key={key}>
                    <Card 
                      size="small" 
                      style={{ 
                        borderLeft: `4px solid ${getStatusColor(component.value)}`,
                        background: component.status === 'critical' ? '#fff2f0' : 'transparent'
                      }}
                    >
                      <Statistic
                        title={
                          <Space size="small">
                            {getStatusIcon(component.status)}
                            {key.toUpperCase()}
                          </Space>
                        }
                        value={Math.round(component.value)}
                        suffix="分"
                        valueStyle={{ 
                          color: getStatusColor(component.value),
                          fontSize: '18px'
                        }}
                      />
                      <Progress 
                        percent={Math.round(component.value)} 
                        strokeColor={getStatusColor(component.value)}
                        size="small"
                        showInfo={false}
                      />
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>
        </Row>
      )}

      {/* 健康指标详情 */}
      <Row gutter={[16, 16]} className="charts-row">
        <Col xs={24} lg={12}>
          <HealthMetrics />
        </Col>
        <Col xs={24} lg={12}>
          <PerformanceCharts />
        </Col>
      </Row>

      {/* AI预警系统 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <AIAlertSystem />
        </Col>
      </Row>

      {/* 性能优化面板 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <PerformanceOptimizationPanel />
        </Col>
      </Row>

      {/* 量子硬件监控面板 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col span={24}>
          <QuantumHardwareMonitor />
        </Col>
      </Row>

      {/* 量子状态和警报面板 */}
      <Row gutter={[16, 16]} className="status-row">
        <Col xs={24} lg={12}>
          <QuantumStatus />
        </Col>
        <Col xs={24} lg={12}>
          <AlertPanel />
        </Col>
      </Row>

      {/* 系统推荐和建议 */}
      {healthData?.recommendations && healthData.recommendations.length > 0 && (
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Card title="优化建议" type="inner">
              <Space direction="vertical" style={{ width: '100%' }}>
                {healthData.recommendations.map((item, index) => (
                  <Alert
                    key={index}
                    message={`建议 ${index + 1}`}
                    description={item}
                    type="warning"
                    showIcon
                  />
                ))}
              </Space>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  )
}

export default Dashboard