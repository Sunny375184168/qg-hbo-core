import React, { useState } from 'react'
import { Layout, Menu, Button } from 'antd'
import { 
  DashboardOutlined,
  HeartOutlined,
  LineChartOutlined,
  ThunderboltOutlined,
  WarningOutlined,
  SettingOutlined,
  CodeOutlined,
  ApiOutlined,
  CloudServerOutlined,
  BarChartOutlined
} from '@ant-design/icons'
import './Sidebar.css'

const { Sider } = Layout

const Sidebar = ({ collapsed, onToggle }) => {
  const [selectedKey, setSelectedKey] = useState('dashboard')

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘总览',
    },
    {
      key: 'health',
      icon: <HeartOutlined />,
      label: '健康监控',
      children: [
        {
          key: 'health-overview',
          label: '健康总览',
        },
        {
          key: 'performance',
          label: '性能指标',
        },
        {
          key: 'reliability',
          label: '可靠性分析',
        },
      ],
    },
    {
      key: 'quantum',
      icon: <ThunderboltOutlined />,
      label: '量子计算',
      children: [
        {
          key: 'quantum-status',
          label: '量子状态',
        },
        {
          key: 'algorithm-performance',
          label: '算法性能',
        },
        {
          key: 'gate-operations',
          label: '门操作监控',
        },
      ],
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: '数据分析',
      children: [
        {
          key: 'trends',
          label: '趋势分析',
        },
        {
          key: 'predictions',
          label: '预测分析',
        },
        {
          key: 'reports',
          label: '报表生成',
        },
      ],
    },
    {
      key: 'alerts',
      icon: <WarningOutlined />,
      label: '警报中心',
    },
    {
      key: 'api',
      icon: <ApiOutlined />,
      label: 'API监控',
    },
    {
      key: 'infrastructure',
      icon: <CloudServerOutlined />,
      label: '基础设施',
      children: [
        {
          key: 'servers',
          label: '服务器状态',
        },
        {
          key: 'network',
          label: '网络监控',
        },
        {
          key: 'storage',
          label: '存储监控',
        },
      ],
    },
    {
      key: 'development',
      icon: <CodeOutlined />,
      label: '开发工具',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
  ]

  const handleMenuClick = ({ key }) => {
    setSelectedKey(key)
    // 在实际应用中，这里可以处理路由跳转
    console.log('导航到:', key)
  }

  return (
    <Sider 
      trigger={null} 
      collapsible 
      collapsed={collapsed}
      className="app-sidebar"
      width={280}
      collapsedWidth={80}
    >
      <div className="sidebar-header">
        {!collapsed && (
          <div className="sidebar-logo">
            <ThunderboltOutlined className="logo-icon" />
            <span className="logo-text">QG-HBO</span>
          </div>
        )}
        {collapsed && (
          <div className="sidebar-logo-collapsed">
            <ThunderboltOutlined className="logo-icon" />
          </div>
        )}
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        defaultOpenKeys={['health', 'quantum', 'analytics', 'infrastructure']}
        items={menuItems}
        onClick={handleMenuClick}
        className="sidebar-menu"
      />

      <div className="sidebar-footer">
        {!collapsed && (
          <div className="system-status">
            <div className="status-indicator online"></div>
            <span className="status-text">系统在线</span>
          </div>
        )}
        {collapsed && (
          <div className="system-status-collapsed">
            <div className="status-indicator online"></div>
          </div>
        )}
      </div>
    </Sider>
  )
}

export default Sidebar