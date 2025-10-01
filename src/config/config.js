// QG-HBO可视化大屏配置文件
const config = {
    // 服务器配置
    server: {
        port: process.env.PORT || 3002,
        host: process.env.HOST || 'localhost'
    },
    
    // 环境配置
    env: process.env.NODE_ENV || 'development',
    
    // 版本信息
    version: '1.0.0',
    
    // CORS配置
    cors: {
        origins: process.env.CORS_ORIGINS || [
            'http://localhost:3000',
            'http://localhost:8080',
            'http://127.0.0.1:3000',
            'http://127.0.0.1:8080'
        ]
    },
    
    // 安全配置
    security: {
        jwtSecret: process.env.JWT_SECRET || 'qg-hbo-visualization-secret-key',
        rateLimit: {
            windowMs: 15 * 60 * 1000, // 15分钟
            max: 100 // 每个IP最多100个请求
        }
    },
    
    // 数据库配置
    database: {
        mongodb: {
            url: process.env.MONGODB_URL || 'mongodb://localhost:27017/qg-hbo-dashboard',
            options: {
                useNewUrlParser: true,
                useUnifiedTopology: true
            }
        },
        redis: {
            url: process.env.REDIS_URL || 'redis://localhost:6379',
            options: {
                // Redis连接选项
            }
        }
    },
    
    // Kafka配置
    kafka: {
        brokers: process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(',') : ['localhost:9092'],
        clientId: 'qg-hbo-dashboard'
    },
    
    // 量子硬件监控配置
    quantum: {
        // 量子硬件API端点
        apiEndpoints: {
            hardwareStatus: process.env.QUANTUM_HARDWARE_API || 'http://localhost:3001/api/hardware',
            taskStatus: process.env.QUANTUM_TASK_API || 'http://localhost:3001/api/tasks'
        },
        
        // 监控间隔（毫秒）
        monitoringIntervals: {
            hardware: 1000, // 1秒
            tasks: 2000,    // 2秒
            health: 5000   // 5秒
        }
    },
    
    // 日志配置
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        file: process.env.LOG_FILE || './logs/qg-hbo-dashboard.log',
        console: process.env.LOG_CONSOLE !== 'false'
    },
    
    // 性能配置
    performance: {
        // 健康评估阈值
        thresholds: {
            cpu: {
                warning: 80,
                critical: 95
            },
            memory: {
                warning: 85,
                critical: 95
            },
            disk: {
                warning: 90,
                critical: 98
            },
            network: {
                timeout: 5000 // 5秒超时
            }
        },
        
        // 缓存配置
        cache: {
            metrics: 5000, // 5秒缓存
            assessments: 30000 // 30秒缓存
        }
    },
    
    // 警报配置
    alerts: {
        // 警报级别配置
        levels: {
            critical: {
                notify: true,
                sound: true,
                email: true
            },
            warning: {
                notify: true,
                sound: false,
                email: false
            },
            info: {
                notify: false,
                sound: false,
                email: false
            }
        },
        
        // 通知配置
        notifications: {
            email: {
                enabled: process.env.EMAIL_NOTIFICATIONS === 'true',
                smtp: {
                    host: process.env.SMTP_HOST,
                    port: process.env.SMTP_PORT,
                    secure: process.env.SMTP_SECURE === 'true',
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS
                    }
                },
                from: process.env.EMAIL_FROM || 'qg-hbo-alerts@example.com',
                to: process.env.EMAIL_TO ? process.env.EMAIL_TO.split(',') : ['admin@example.com']
            },
            
            webhook: {
                enabled: process.env.WEBHOOK_NOTIFICATIONS === 'true',
                url: process.env.WEBHOOK_URL,
                secret: process.env.WEBHOOK_SECRET
            }
        }
    },
    
    // 仪表盘配置
    dashboard: {
        // 主题配置
        theme: {
            primary: '#2196F3',
            secondary: '#FF9800',
            success: '#4CAF50',
            warning: '#FFC107',
            error: '#F44336',
            info: '#00BCD4'
        },
        
        // 布局配置
        layout: {
            grid: {
                columns: 12,
                gutter: 16
            },
            breakpoints: {
                xs: 0,
                sm: 600,
                md: 960,
                lg: 1280,
                xl: 1920
            }
        },
        
        // 刷新间隔（毫秒）
        refreshIntervals: {
            hardware: 1000,
            tasks: 2000,
            health: 5000,
            alerts: 3000
        }
    }
};

module.exports = config;