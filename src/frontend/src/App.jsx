import React, { useState, useEffect } from 'react'
import { ConfigProvider, theme } from 'antd'
import Dashboard from './components/Dashboard'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import { HealthAssessmentProvider } from './contexts/HealthAssessmentContext'
import './App.css'

const { darkAlgorithm } = theme

function App() {
  const [darkMode, setDarkMode] = useState(true)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    // 检测系统主题偏好
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setDarkMode(mediaQuery.matches)
    
    const handleChange = (e) => setDarkMode(e.matches)
    mediaQuery.addEventListener('change', handleChange)
    
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? darkAlgorithm : undefined,
        token: {
          colorPrimary: '#0ea5e9',
          borderRadius: 8,
        },
      }}
    >
      <HealthAssessmentProvider>
        <div className={`app ${darkMode ? 'dark' : 'light'}`}>
          <Header 
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
          <div className="app-content">
            <Sidebar 
              collapsed={sidebarCollapsed}
              onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
            />
            <main className="main-content">
              <Dashboard />
            </main>
          </div>
        </div>
      </HealthAssessmentProvider>
    </ConfigProvider>
  )
}

export default App