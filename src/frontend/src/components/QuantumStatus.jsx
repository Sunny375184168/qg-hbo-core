import React from 'react'
import { Card, Row, Col, Typography, Progress, Tag, Space, Alert } from 'antd'
import { 
  ThunderboltOutlined, 
  CheckCircleOutlined, 
  ExclamationCircleOutlined,
  ClockCircleOutlined,
  ExperimentOutlined
} from '@ant-design/icons'
import { useHealthAssessment } from '../contexts/HealthAssessmentContext'
import './QuantumStatus.css'

const { Title, Text } = Typography

const QuantumStatus = () => {
  const { healthData } = useHealthAssessment()
  
  const quantumMetrics = healthData?.quantumMetrics || {}
  const systemStatus = healthData?.systemStatus || {}

  const quantumStats = [
    {
      key: 'qubitCount',
      title: '量子比特数',
      value: quantumMetrics.qubitCount || 0,
      max: 100,
      unit: '个',
      status: quantumMetrics.qubitCount >= 50 ? 'excellent' : 'good',
      description: '当前活跃量子比特数量'
    },
    {
      key: 'gateFidelity',
      title: '门操作保真度',
      value: quantumMetrics.gateFidelity || 0,
      max: 100,
      unit: '%',
      status: quantumMetrics.gateFidelity >= 99.5 ? 'excellent' : 'good',
      description: '量子门操作精度'
    },
    {
      key: 'coherenceTime',
      title: '相干时间',
      value: quantumMetrics.coherenceTime || 0,
      max: 200,
      unit: 'μs',
      status: quantumMetrics.coherenceTime >= 100 ? 'excellent' : 'good',
      description: '量子态保持时间'
    },
    {
      key: 'errorRate',
      title: '错误率',
      value: quantumMetrics.errorRate || 0,
      max: 0.1,
      unit: '%',
      status: quantumMetrics.errorRate <= 0.05 ? 'excellent' : 'warning',
      description: '量子操作错误概率',
      inverse: true // 值越小越好
    }
  ]

  const quantumOperations = [
    {
      name: 'Hadamard门',
      status: 'running',
      progress: 75,
      time: '2.3ms'
    },
    {
      name: 'CNOT门',
      status: 'completed',
      progress: 100,
      time: '1.8ms'
    },
    {
      name: '相位门',
      status: 'queued',
      progress: 0,
      time: '-'
    },
    {
      name: 'Toffoli门',
      status: 'error',
      progress: 45,
      time: '4.1ms'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'excellent': return '#10b981'
      case 'good': return '#22c55e'
      case 'warning': return '#f59e0b'
      case 'error': return '#ef4444'
      default: return '#94a3b8'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'excellent':
      case 'good':
        return <CheckCircleOutlined style={{ color: getStatusColor(status) }} />
      case 'warning':
        return <ExclamationCircleOutlined style={{ color: getStatusColor(status) }} />
      case 'error':
        return <ExclamationCircleOutlined style={{ color: getStatusColor(status) }} />
      default:
        return <ClockCircleOutlined style={{ color: getStatusColor(status) }} />
    }
  }

  const getOperationStatus = (operation) => {
    switch (operation.status) {
      case 'running':
        return <Tag color="blue">运行中</Tag>
      case 'completed':
        return <Tag color="green">已完成</Tag>
      case 'queued':
        return <Tag color="orange">排队中</Tag>
      case 'error':
        return <Tag color="red">错误</Tag>
      default:
        return <Tag color="default">未知</Tag>
    }
  }

  return (
    <Card 
      title={
        <div className="quantum-status-header">
          <ThunderboltOutlined />
          <span>量子计算状态</span>
        </div>
      }
      className="quantum-status-card"
      extra={
        <Tag 
          color={systemStatus.status === 'healthy' ? 'green' : 'red'}
          icon={systemStatus.status === 'healthy' ? <CheckCircleOutlined /> : <ExclamationCircleOutlined />}
        >
          {systemStatus.status === 'healthy' ? '量子系统正常' : '量子系统异常'}
        </Tag>
      }
    >
      {/* 量子指标概览 */}
      <Row gutter={[16, 16]} className="quantum-metrics">
        {quantumStats.map(stat => (
          <Col xs={12} lg={6} key={stat.key}>
            <div className="quantum-metric">
              <div className="metric-info">
                <Text strong className="metric-title">{stat.title}</Text>
                <Space>
                  <Text strong className="metric-value" style={{ color: getStatusColor(stat.status) }}>
                    {stat.value}{stat.unit}
                  </Text>
                  {getStatusIcon(stat.status)}
                </Space>
              </div>
              <Progress
                percent={stat.inverse ? 
                  ((stat.max - stat.value) / stat.max * 100) : 
                  (stat.value / stat.max * 100)
                }
                strokeColor={getStatusColor(stat.status)}
                trailColor="rgba(148, 163, 184, 0.2)"
                size="small"
                showInfo={false}
              />
              <Text type="secondary" className="metric-description">
                {stat.description}
              </Text>
            </div>
          </Col>
        ))}
      </Row>

      {/* 量子操作状态 */}
      <div className="quantum-operations">
        <Title level={5}>量子操作状态</Title>
        <div className="operations-list">
          {quantumOperations.map((operation, index) => (
            <div key={index} className="operation-item">
              <div className="operation-info">
                <Space>
                  <ExperimentOutlined />
                  <Text strong>{operation.name}</Text>
                </Space>
                {getOperationStatus(operation)}
              </div>
              <div className="operation-details">
                <Progress 
                  percent={operation.progress} 
                  size="small" 
                  status={
                    operation.status === 'completed' ? 'success' :
                    operation.status === 'error' ? 'exception' : 'active'
                  }
                />
                <Text type="secondary">时间: {operation.time}</Text>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 系统状态警告 */}
      {quantumMetrics.errorRate > 0.05 && (
        <Alert
          message="量子错误率较高"
          description="当前量子错误率超过阈值，建议检查量子硬件状态和校准参数。"
          type="warning"
          showIcon
          className="quantum-alert"
        />
      )}

      {quantumMetrics.coherenceTime < 50 && (
        <Alert
          message="量子相干时间较短"
          description="量子相干时间低于正常水平，可能影响计算精度。"
          type="warning"
          showIcon
          className="quantum-alert"
        />
      )}
    </Card>
  )
}

export default QuantumStatus