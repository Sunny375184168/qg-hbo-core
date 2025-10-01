import React from 'react'
import { Layout, Button, Space, Dropdown, Avatar, Badge } from 'antd'
import { 
  MenuFoldOutlined, 
  MenuUnfoldOutlined, 
  BellOutlined, 
  UserOutlined,
  BulbOutlined,
  BulbFilled,
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import './Header.css'

const { Header: AntHeader } = Layout

const Header = ({ darkMode, onToggleDarkMode, sidebarCollapsed, onToggleSidebar }) => {
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ]

  const notifications = [
    {
      id: 1,
      type: 'info',
      title: '系统更新',
      message: '量子计算引擎已更新到v2.1.0',
      time: '2分钟前'
    },
    {
      id: 2,
      type: 'warning',
      title: '性能警告',
      message: 'CPU使用率超过80%',
      time: '5分钟前'
    }
  ]

  const handleUserMenuClick = ({ key }) => {
    switch (key) {
      case 'profile':
        console.log('打开个人资料')
        break
      case 'settings':
        console.log('打开系统设置')
        break
      case 'logout':
        console.log('退出登录')
        break
    }
  }

  const notificationMenuItems = notifications.map(notification => ({
    key: notification.id,
    label: (
      <div className="notification-item">
        <div className="notification-title">
          <Badge status={notification.type === 'warning' ? 'warning' : 'processing'} />
          {notification.title}
        </div>
        <div className="notification-message">{notification.message}</div>
        <div className="notification-time">{notification.time}</div>
      </div>
    ),
  }))

  return (
    <AntHeader className="app-header">
      <div className="header-left">
        <Button
          type="text"
          icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggleSidebar}
          className="sidebar-toggle"
          aria-label={sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
        />
        <div className="header-title">
          <span className="title-text">QG-HBO 量子健康监控平台</span>
        </div>
      </div>

      <div className="header-right">
        <Space size="middle">
          {/* 主题切换按钮 */}
          <Button
            type="text"
            icon={darkMode ? <BulbFilled /> : <BulbOutlined />}
            onClick={onToggleDarkMode}
            className="theme-toggle"
            aria-label={darkMode ? '切换到亮色模式' : '切换到暗色模式'}
          />

          {/* 通知铃铛 */}
          <Dropdown
            menu={{ items: notificationMenuItems }}
            trigger={['click']}
            placement="bottomRight"
            overlayClassName="notification-dropdown"
          >
            <Badge count={notifications.length} size="small">
              <Button
                type="text"
                icon={<BellOutlined />}
                className="notification-button"
                aria-label="查看通知"
              />
            </Badge>
          </Dropdown>

          {/* 用户菜单 */}
          <Dropdown
            menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
            trigger={['click']}
            placement="bottomRight"
          >
            <Button type="text" className="user-menu-button">
              <Space>
                <Avatar size="small" icon={<UserOutlined />} />
                <span className="username">管理员</span>
              </Space>
            </Button>
          </Dropdown>
        </Space>
      </div>
    </AntHeader>
  )
}

export default Header