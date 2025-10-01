import React, { useState } from 'react'
import { Card, List, Tag, Button, Space, Typography, Modal, Select, Input, Form, message } from 'antd'
import { 
  WarningOutlined, 
  BellOutlined, 
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  FilterOutlined,
  ClearOutlined,
  PlusOutlined
} from '@ant-design/icons'
import { useHealthAssessment } from '../contexts/HealthAssessmentContext'
import './AlertPanel.css'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input

const AlertPanel = () => {
  const { healthData } = useHealthAssessment()
  const [filterStatus, setFilterStatus] = useState('all')
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [form] = Form.useForm()

  const alerts = healthData?.alerts || [
    {
      id: 1,
      type: 'warning',
      title: '内存使用率较高',
      message: '当前内存使用率达到67.8%，建议优化内存分配策略',
      timestamp: new Date().toISOString(),
      severity: 'medium',
      resolved: false
    },
    {
      id: 2,
      type: 'info',
      title: '系统更新可用',
      message: '新版本v2.1.0已发布，包含性能优化和安全修复',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      severity: 'low',
      resolved: false
    },
    {
      id: 3,
      type: 'error',
      title: '量子门操作错误',
      message: 'CNOT门操作失败，错误率超过阈值',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      severity: 'high',
      resolved: false
    },
    {
      id: 4,
      type: 'success',
      title: '备份完成',
      message: '系统备份已成功完成，数据安全得到保障',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      severity: 'low',
      resolved: true
    }
  ]

  const getAlertIcon = (type) => {
    switch (type) {
      case 'error':
        return <ExclamationCircleOutlined style={{ color: '#ef4444' }} />
      case 'warning':
        return <ExclamationCircleOutlined style={{ color: '#f59e0b' }} />
      case 'info':
        return <InfoCircleOutlined style={{ color: '#3b82f6' }} />
      case 'success':
        return <CheckCircleOutlined style={{ color: '#10b981' }} />
      default:
        return <BellOutlined style={{ color: '#94a3b8' }} />
    }
  }

  const getSeverityTag = (severity) => {
    const severityConfig = {
      high: { color: 'red', text: '高优先级' },
      medium: { color: 'orange', text: '中优先级' },
      low: { color: 'blue', text: '低优先级' }
    }
    const config = severityConfig[severity] || severityConfig.low
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const getStatusTag = (resolved) => {
    return resolved ? 
      <Tag color="green" icon={<CheckCircleOutlined />}>已解决</Tag> :
      <Tag color="red" icon={<ExclamationCircleOutlined />}>未解决</Tag>
  }

  const filteredAlerts = alerts.filter(alert => {
    if (filterStatus === 'all') return true
    if (filterStatus === 'resolved') return alert.resolved
    if (filterStatus === 'unresolved') return !alert.resolved
    return alert.type === filterStatus
  })

  const handleResolveAlert = (alertId) => {
    message.success(`警报 ${alertId} 已标记为已解决`)
    // 在实际应用中，这里会调用API更新警报状态
  }

  const handleCreateAlert = async (values) => {
    try {
      console.log('创建新警报:', values)
      message.success('警报创建成功')
      setIsModalVisible(false)
      form.resetFields()
    } catch (error) {
      message.error('创建警报失败')
    }
  }

  const alertActions = [
    {
      key: 'filter',
      label: '筛选',
      icon: <FilterOutlined />,
      onClick: () => console.log('打开筛选面板')
    },
    {
      key: 'clear',
      label: '清空已解决',
      icon: <ClearOutlined />,
      onClick: () => console.log('清空已解决警报')
    },
    {
      key: 'create',
      label: '新建警报',
      icon: <PlusOutlined />,
      onClick: () => setIsModalVisible(true)
    }
  ]

  return (
    <>
      <Card 
        title={
          <div className="alert-panel-header">
            <WarningOutlined />
            <span>警报中心</span>
          </div>
        }
        className="alert-panel-card"
        extra={
          <Space>
            <Select 
              value={filterStatus}
              onChange={setFilterStatus}
              size="small"
              style={{ width: 120 }}
            >
              <Option value="all">全部警报</Option>
              <Option value="unresolved">未解决</Option>
              <Option value="resolved">已解决</Option>
              <Option value="error">错误</Option>
              <Option value="warning">警告</Option>
              <Option value="info">信息</Option>
            </Select>
            {alertActions.map(action => (
              <Button
                key={action.key}
                type="text"
                icon={action.icon}
                size="small"
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            ))}
          </Space>
        }
      >
        <List
          dataSource={filteredAlerts}
          renderItem={alert => (
            <List.Item className="alert-item">
              <div className="alert-content">
                <div className="alert-header">
                  <Space>
                    {getAlertIcon(alert.type)}
                    <Text strong>{alert.title}</Text>
                    {getSeverityTag(alert.severity)}
                    {getStatusTag(alert.resolved)}
                  </Space>
                  <Text type="secondary" className="alert-time">
                    {new Date(alert.timestamp).toLocaleString('zh-CN')}
                  </Text>
                </div>
                <Text className="alert-message">{alert.message}</Text>
                {!alert.resolved && (
                  <div className="alert-actions">
                    <Button 
                      type="link" 
                      size="small"
                      onClick={() => handleResolveAlert(alert.id)}
                    >
                      标记为已解决
                    </Button>
                  </div>
                )}
              </div>
            </List.Item>
          )}
          locale={{ emptyText: '暂无警报' }}
        />

        {/* 警报统计 */}
        <div className="alert-stats">
          <Space size="large">
            <div className="stat-item">
              <Text strong>总计: </Text>
              <Tag color="default">{alerts.length}</Tag>
            </div>
            <div className="stat-item">
              <Text strong>未解决: </Text>
              <Tag color="red">{alerts.filter(a => !a.resolved).length}</Tag>
            </div>
            <div className="stat-item">
              <Text strong>已解决: </Text>
              <Tag color="green">{alerts.filter(a => a.resolved).length}</Tag>
            </div>
          </Space>
        </div>
      </Card>

      {/* 创建警报模态框 */}
      <Modal
        title="创建新警报"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateAlert}
        >
          <Form.Item
            name="type"
            label="警报类型"
            rules={[{ required: true, message: '请选择警报类型' }]}
          >
            <Select placeholder="选择警报类型">
              <Option value="error">错误</Option>
              <Option value="warning">警告</Option>
              <Option value="info">信息</Option>
              <Option value="success">成功</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="severity"
            label="优先级"
            rules={[{ required: true, message: '请选择优先级' }]}
          >
            <Select placeholder="选择优先级">
              <Option value="high">高优先级</Option>
              <Option value="medium">中优先级</Option>
              <Option value="low">低优先级</Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: '请输入警报标题' }]}
          >
            <Input placeholder="输入警报标题" />
          </Form.Item>
          
          <Form.Item
            name="message"
            label="详细描述"
            rules={[{ required: true, message: '请输入警报描述' }]}
          >
            <TextArea rows={4} placeholder="输入警报的详细描述" />
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                创建警报
              </Button>
              <Button onClick={() => setIsModalVisible(false)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default AlertPanel