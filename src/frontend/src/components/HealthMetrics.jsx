import React from 'react'
import { Card, Progress, Row, Col, Tooltip, Typography, Alert, Tag, Space, Badge } from 'antd'
import { 
  HeartOutlined, 
  ThunderboltOutlined, 
  SafetyOutlined, 
  RocketOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  ClockCircleOutlined,
  DashboardOutlined
} from '@ant-design/icons'
import { useHealthAssessment } from '../contexts/HealthAssessmentContext'
import './HealthMetrics.css'

const { Title, Text } = Typography

const HealthMetrics = () => {
  const { healthData } = useHealthAssessment()
  
  const healthScore = healthData?.healthScore || {}
  const performanceAnalysis = healthData?.performanceAnalysis || {}
  const systemStatus = healthData?.systemStatus || {}

  // 基于实际API数据结构创建指标
  const metrics = healthScore?.components ? [
    {
      key: 'cpu',
      title: 'CPU健康度',
      value: healthScore.components.cpu?.value || 0,
      icon: <ThunderboltOutlined />,
      color: '#0ea5e9',
      description: healthScore.components.cpu?.description || 'CPU性能状态评估',
      status: healthScore.components.cpu?.status || 'unknown'
    },
    {
      key: 'memory',
      title: '内存健康度',
      value: healthScore.components.memory?.value || 0,
      icon: <DashboardOutlined />,
      color: '#10b981',
      description: healthScore.components.memory?.description || '内存使用状态评估',
      status: healthScore.components.memory?.status || 'unknown'
    },
    {
      key: 'disk',
      title: '磁盘健康度',
      value: healthScore.components.disk?.value || 0,
      icon: <SafetyOutlined />,
      color: '#f59e0b',
      description: healthScore.components.disk?.description || '磁盘使用状态评估',
      status: healthScore.components.disk?.status || 'unknown'
    },
    {
      key: 'network',
      title: '网络健康度',
      value: healthScore.components.network?.value || 0,
      icon: <RocketOutlined />,
      color: '#8b5cf6',
      description: healthScore.components.network?.description || '网络连接状态评估',
      status: healthScore.components.network?.status || 'unknown'
    },
    {
      key: 'process',
      title: '进程健康度',
      value: healthScore.components.process?.value || 0,
      icon: <HeartOutlined />,
      color: '#ef4444',
      description: healthScore.components.process?.description || '进程运行状态评估',
      status: healthScore.components.process?.status || 'unknown'
    }
  ] : [];

  const getStatusColor = (score) => {
    if (score >= 80) return '#52c41a'; // 优秀 - 绿色
    if (score >= 60) return '#faad14'; // 良好 - 橙色
    if (score >= 40) return '#fa8c16'; // 一般 - 黄色
    return '#f5222d'; // 危急 - 红色
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'warning': return <ExclamationCircleOutlined style={{ color: '#faad14' }} />;
      case 'critical': return <WarningOutlined style={{ color: '#f5222d' }} />;
      default: return <ClockCircleOutlined />;
    }
  }

  const getStatusText = (score) => {
    if (score >= 80) return '优秀';
    if (score >= 60) return '良好';
    if (score >= 40) return '一般';
    return '危急';
  }

  const overallScore = healthScore?.overall || 0
  const isCritical = overallScore < 60

  return (
    <Card 
      title={
        <div className="health-metrics-header">
          <HeartOutlined />
          <span>系统健康指标详情</span>
        </div>
      }
      className="health-metrics-card"
      extra={
        <Space>
          <Badge 
            status={isCritical ? 'error' : 'success'} 
            text={
              <Text strong style={{ color: getStatusColor(overallScore) }}>
                整体健康度: {getStatusText(overallScore)}
              </Text>
            } 
          />
          <Tag color={isCritical ? 'red' : 'green'}>
            {healthScore?.level === 'critical' ? '危急状态' : '运行正常'}
          </Tag>
        </Space>
      }
    >
      {isCritical && (
        <Alert 
          message="系统健康度危急" 
          description="当前系统健康度较低，建议立即进行性能优化和资源调整"
          type="error" 
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* 组件健康度指标 */}
      <Row gutter={[16, 16]}>
        {metrics.map(metric => (
          <Col xs={24} sm={12} lg={8} key={metric.key}>
            <Card 
              size="small" 
              style={{ 
                borderLeft: `4px solid ${getStatusColor(metric.value)}`,
                background: metric.status === 'critical' ? '#fff2f0' : 'transparent'
              }}
            >
              <div className="metric-item">
                <div className="metric-header">
                  <div className="metric-info">
                    <div className="metric-icon" style={{ color: metric.color }}>
                      {metric.icon}
                    </div>
                    <div>
                      <Text strong className="metric-title">{metric.title}</Text>
                      <div>
                        <Space size="small">
                          {getStatusIcon(metric.status)}
                          <Text type="secondary" className="metric-value">
                            {metric.value.toFixed(1)}分
                          </Text>
                        </Space>
                      </div>
                    </div>
                  </div>
                  <div className="metric-score">
                    <Text strong style={{ 
                      color: getStatusColor(metric.value),
                      fontSize: '18px'
                    }}>
                      {metric.value.toFixed(0)}
                    </Text>
                  </div>
                </div>
                
                <Progress
                  percent={metric.value}
                  strokeColor={getStatusColor(metric.value)}
                  trailColor="rgba(148, 163, 184, 0.2)"
                  strokeWidth={6}
                  showInfo={false}
                  className="metric-progress"
                />
                
                <div className="metric-footer">
                  <Text type="secondary" className="metric-description">
                    {metric.description}
                  </Text>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 性能分析详情 */}
      {performanceAnalysis && (
        <div style={{ marginTop: 24 }}>
          <Title level={5}>实时性能分析</Title>
          <Row gutter={[16, 16]}>
            <Col span={8}>
              <Card size="small" title="CPU使用率">
                <Statistic
                  value={performanceAnalysis.cpuUsage?.value || 0}
                  precision={1}
                  suffix="%"
                  valueStyle={{ 
                    color: performanceAnalysis.cpuUsage?.status === 'healthy' ? '#52c41a' : '#f5222d'
                  }}
                />
                <Text type="secondary">{performanceAnalysis.cpuUsage?.description}</Text>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" title="内存使用率">
                <Statistic
                  value={performanceAnalysis.memoryUsage?.value || 0}
                  precision={1}
                  suffix="%"
                  valueStyle={{ 
                    color: performanceAnalysis.memoryUsage?.status === 'healthy' ? '#52c41a' : '#f5222d'
                  }}
                />
                <Text type="secondary">{performanceAnalysis.memoryUsage?.description}</Text>
              </Card>
            </Col>
            <Col span={8}>
              <Card size="small" title="磁盘使用率">
                <Statistic
                  value={performanceAnalysis.diskUsage?.value || 0}
                  precision={1}
                  suffix="%"
                  valueStyle={{ 
                    color: performanceAnalysis.diskUsage?.status === 'healthy' ? '#52c41a' : '#f5222d'
                  }}
                />
                <Text type="secondary">{performanceAnalysis.diskUsage?.description}</Text>
              </Card>
            </Col>
          </Row>
        </div>
      )}

      {/* 健康状态总结 */}
      <div className="health-summary" style={{ marginTop: 24 }}>
        <Title level={5}>系统状态总结</Title>
        <div className="summary-grid">
          <div className="summary-item">
            <Text strong>最后更新时间</Text>
            <Text>
              {healthData?.timestamp ? 
                new Date(healthData.timestamp).toLocaleString('zh-CN') : 
                '未知'
              }
            </Text>
          </div>
          <div className="summary-item">
            <Text strong>整体状态</Text>
            <Text style={{ color: getStatusColor(overallScore) }}>
              {getStatusText(overallScore)}
            </Text>
          </div>
          <div className="summary-item">
            <Text strong>建议操作</Text>
            <Text style={{ color: overallScore >= 60 ? '#52c41a' : '#f5222d' }}>
              {overallScore >= 60 ? '系统运行正常' : '需要立即优化'}
            </Text>
          </div>
        </div>
      </div>

      {/* 优化建议 */}
      {healthData?.recommendations && healthData.recommendations.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Alert
            message="优化建议"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {healthData.recommendations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            }
            type="warning"
            showIcon
          />
        </div>
      )}
    </Card>
  )
}

export default HealthMetrics