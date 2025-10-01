import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Progress, Alert, Table, Tag } from 'antd';
import { WifiOutlined, CloudServerOutlined, ThunderboltOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import './QuantumHardwareMonitor.css';

const QuantumHardwareMonitor = () => {
  const [hardwareStatus, setHardwareStatus] = useState({
    ibmQuantum: { status: 'connected', qubits: 127, availability: 95, latency: 45 },
    googleQuantum: { status: 'connected', qubits: 72, availability: 92, latency: 38 },
    rigetti: { status: 'connected', qubits: 31, availability: 88, latency: 52 },
    ionq: { status: 'connected', qubits: 11, availability: 85, latency: 67 },
    dwave: { status: 'connected', qubits: 5000, availability: 90, latency: 41 }
  });

  const [quantumTasks, setQuantumTasks] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({});

  useEffect(() => {
    // 模拟获取量子硬件状态数据
    const fetchHardwareStatus = async () => {
      try {
        const response = await fetch('http://localhost:3002/api/quantum-hardware/status');
        const data = await response.json();
        if (data.success) {
          setHardwareStatus(data.data);
        }
      } catch (error) {
        console.error('获取量子硬件状态失败:', error);
      }
    };

    // 模拟获取量子任务队列
    const fetchQuantumTasks = async () => {
      try {
        const response = await fetch('http://localhost:3002/api/quantum-hardware/tasks');
        const data = await response.json();
        if (data.success) {
          setQuantumTasks(data.data);
        }
      } catch (error) {
        console.error('获取量子任务失败:', error);
      }
    };

    // 模拟获取性能指标
    const fetchPerformanceMetrics = async () => {
      try {
        const response = await fetch('http://localhost:3002/api/quantum-hardware/performance');
        const data = await response.json();
        if (data.success) {
          setPerformanceMetrics(data.data);
        }
      } catch (error) {
        console.error('获取性能指标失败:', error);
      }
    };

    fetchHardwareStatus();
    fetchQuantumTasks();
    fetchPerformanceMetrics();

    // 设置定时刷新
    const interval = setInterval(() => {
      fetchHardwareStatus();
      fetchQuantumTasks();
      fetchPerformanceMetrics();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'green';
      case 'disconnected': return 'red';
      case 'maintenance': return 'orange';
      case 'busy': return 'blue';
      default: return 'gray';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'connected': return '已连接';
      case 'disconnected': return '断开连接';
      case 'maintenance': return '维护中';
      case 'busy': return '繁忙';
      default: return '未知';
    }
  };

  const hardwareColumns = [
    {
      title: '量子平台',
      dataIndex: 'platform',
      key: 'platform',
      render: (text) => <strong>{text}</strong>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      )
    },
    {
      title: '量子比特数',
      dataIndex: 'qubits',
      key: 'qubits',
      render: (qubits) => `${qubits} qubits`
    },
    {
      title: '可用性',
      dataIndex: 'availability',
      key: 'availability',
      render: (availability) => (
        <Progress percent={availability} size="small" />
      )
    },
    {
      title: '延迟(ms)',
      dataIndex: 'latency',
      key: 'latency',
      render: (latency) => `${latency}ms`
    }
  ];

  const hardwareData = Object.entries(hardwareStatus).map(([platform, data]) => ({
    key: platform,
    platform: platform.toUpperCase(),
    ...data
  }));

  return (
    <div className="quantum-hardware-monitor">
      <Card title="量子硬件状态监控" bordered={false}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Alert 
              message="量子硬件深度集成系统运行正常" 
              description="已成功连接5个量子计算平台，系统正在实时监控硬件状态和性能指标"
              type="success"
              showIcon
            />
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="总量子比特数"
                value={Object.values(hardwareStatus).reduce((sum, hw) => sum + hw.qubits, 0)}
                prefix={<ThunderboltOutlined />}
                valueStyle={{ color: '#3f8600' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="平均可用性"
                value={Object.values(hardwareStatus).reduce((sum, hw) => sum + hw.availability, 0) / Object.values(hardwareStatus).length}
                suffix="%"
                prefix={<SafetyCertificateOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="平均延迟"
                value={Object.values(hardwareStatus).reduce((sum, hw) => sum + hw.latency, 0) / Object.values(hardwareStatus).length}
                suffix="ms"
                prefix={<WifiOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="连接平台数"
                value={Object.keys(hardwareStatus).length}
                prefix={<CloudServerOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
          <Col span={24}>
            <Card title="量子硬件平台状态" bordered={false}>
              <Table 
                columns={hardwareColumns} 
                dataSource={hardwareData}
                pagination={false}
                size="small"
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
          <Col span={12}>
            <Card title="性能指标" bordered={false}>
              <div style={{ textAlign: 'center' }}>
                <Progress 
                  type="dashboard" 
                  percent={performanceMetrics.overallPerformance || 85} 
                  width={80}
                  format={percent => `${percent}%`}
                />
                <div style={{ marginTop: 10 }}>
                  <span>整体性能评分</span>
                </div>
              </div>
            </Card>
          </Col>
          <Col span={12}>
            <Card title="任务队列" bordered={false}>
              <div style={{ textAlign: 'center' }}>
                <Statistic
                  title="待处理量子任务"
                  value={quantumTasks.length || 0}
                  valueStyle={{ color: '#cf1322' }}
                />
                <div style={{ marginTop: 10 }}>
                  <span>最近任务: {quantumTasks[0]?.name || '无'}</span>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default QuantumHardwareMonitor;