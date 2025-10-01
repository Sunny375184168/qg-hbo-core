/**
 * QG-HBO可视化大屏服务器主入口
 * 支持量子硬件监控、任务追踪、系统健康度评估等功能
 */

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const promClient = require('prom-client');
const { Kafka } = require('kafkajs');
const redis = require('redis');
const mongoose = require('mongoose');
const setupSwagger = require('./swagger');
const setupTracing = require('./tracing');

// 配置加载与验证
const config = require('./config/config');
const { validateConfig } = require('./utils/configValidator');

// 验证配置
try {
  validateConfig(config);
  console.log('✅ 配置验证通过');
} catch (error) {
  console.error('❌ 配置验证失败:', error.message);
  process.exit(1);
}
const QuantumHardwareMonitor = require('./services/QuantumHardwareMonitor');
const QuantumHardwareIntegration = require('./services/QuantumHardwareIntegration');
const TaskTrackerService = require('./services/TaskTrackerService');
const HealthAssessmentService = require('./services/HealthAssessmentService');
const AlertService = require('./services/AlertService');
const SecurityManager = require('./security/SecurityManager');

class QGHBODashboardServer {
    constructor() {
        // 初始化分布式追踪
        this.tracer = setupTracing('qg-hbo-dashboard');
        
        this.app = express();
        this.server = http.createServer(this.app);
        this.io = socketIo(this.server, {
            cors: {
                origin: config.cors.origins,
                methods: ['GET', 'POST']
            }
        });
        
        this.port = config.server.port || 3003;  // 改为3003端口避免冲突
        this.isProduction = config.env === 'production';
        
        // 服务实例
        this.hardwareMonitor = null;
        this.taskTracker = null;
        this.healthService = null;
        this.alertService = null;
        this.securityManager = null;
        
        // 数据库连接
        this.mongoConnection = null;
        this.redisClient = null;
        this.kafkaClient = null;
        
        this.initializeServer();
    }
    
    /**
     * 初始化服务器
     */
    async initializeServer() {
        try {
            console.log('🚀 初始化QG-HBO可视化大屏服务器...');
            
            // 初始化日志记录器
            const { createLogger, transports, format } = require('winston');
            const { v4: uuidv4 } = require('uuid');
            const { context } = require('@opentelemetry/api');
            
            this.logger = createLogger({
                level: 'info',
                format: format.combine(
                    format.timestamp(),
                    format((info) => {
                        const activeContext = context.active();
                        const spanContext = activeContext.getValue(Symbol.for('OpenTelemetry Context Key SPAN'));
                        
                        return {
                            ...info,
                            requestId: info.requestId || uuidv4(),
                            traceId: spanContext?.traceId,
                            spanId: spanContext?.spanId
                        };
                    })(),
                    format.json()
                ),
                transports: [
                    new transports.Console(),
                    new transports.File({ 
                        filename: '../logs/qghbo-server.log',
                        maxsize: 10485760, // 10MB
                        maxFiles: 5
                    })
                ]
            });
            
            // 全局错误处理
            process.on('unhandledRejection', (err) => {
                this.logger.error({
                    message: '未处理的Promise拒绝',
                    error: err.message,
                    stack: err.stack,
                    type: 'unhandledRejection'
                });
            });
            
            process.on('uncaughtException', (err) => {
                this.logger.error({
                    message: '未捕获的异常', 
                    error: err.message,
                    stack: err.stack,
                    type: 'uncaughtException'
                });
                process.exit(1);
            });

            // 确保所有服务初始化完成
            await this.initializeServices();
            this.logger.info('✅ 所有服务初始化完成');
            
            // 设置中间件
            this.setupMiddleware();
            this.logger.info('✅ 中间件设置完成');
            
            // 设置路由
            this.setupRoutes();
            this.logger.info('✅ 路由设置完成');
            
            // 设置Socket.IO事件
            this.setupSocketEvents();
            this.logger.info('✅ Socket.IO事件设置完成');
            
            // 启动监控
            await this.startMonitoring();
            console.log('✅ 监控启动完成');
            
            return true;
            
            // 1. 连接数据库
            await this.connectDatabases();
            
            // 2. 初始化服务 (已在initializeServer中调用)
            
            // 3. 设置中间件 (已在initializeServer中调用)
            
            // 4. 设置路由 (已在initializeServer中调用)
            
            // 5. 设置Socket.IO事件 (已在initializeServer中调用)
            
            // 6. 启动监控 (已在initializeServer中调用)
            
            console.log(`✅ QG-HBO可视化大屏服务器初始化完成，端口: ${this.port}`);
            
        } catch (error) {
            console.error('❌ 服务器初始化失败:', error);
            console.error('错误堆栈:', error.stack);
            process.exit(1);
        }
    }
    
    /**
     * 连接数据库
     */
    async connectDatabases() {
        console.log('📊 连接数据库...');
        
        // MongoDB连接
        try {
            this.mongoConnection = await mongoose.connect(config.database.mongodb.url, {
                useNewUrlParser: true,
                useUnifiedTopology: true
            });
            
            // 创建常用查询的索引
            await this.mongoConnection.connection.db.collection('tasks').createIndex({ 
                status: 1, 
                createdAt: -1 
            });
            await this.mongoConnection.connection.db.collection('hardware').createIndex({ 
                type: 1, 
                status: 1 
            });
            console.log('✅ MongoDB连接成功，索引已创建');
        } catch (error) {
            console.warn('⚠️ MongoDB连接失败，使用模拟数据模式:', error.message);
            this.mongoConnection = null;
        }
        
        // Redis连接
        try {
            this.redisClient = redis.createClient({
                url: config.database.redis.url
            });
            await this.redisClient.connect();
            console.log('✅ Redis连接成功');
        } catch (error) {
            console.warn('⚠️ Redis连接失败，使用模拟数据模式:', error.message);
            this.redisClient = null;
        }
        
        // Kafka连接（开发模式下禁用，使用模拟数据）
        if (config.env === 'production') {
            try {
                this.kafkaClient = new Kafka({
                    clientId: 'qg-hbo-dashboard',
                    brokers: config.kafka.brokers
                });
                console.log('✅ Kafka客户端初始化成功');
            } catch (error) {
                console.warn('⚠️ Kafka连接失败，使用模拟数据模式:', error.message);
                this.kafkaClient = null;
            }
        } else {
            console.log('ℹ️ 开发模式：禁用Kafka连接，使用模拟数据');
            this.kafkaClient = null;
        }
    }
    
    /**
     * 设置中间件
     */
    setupMiddleware() {
        console.log('🛠️ 设置中间件...');
        
        // 基础中间件
        this.app.use((req, res, next) => {
            const requestId = req.headers['x-request-id'] || uuidv4();
            req.logger = this.logger.child({ requestId });
            next();
        });
        
        this.app.use(express.json({ limit: '10mb' }));
        this.app.use(express.urlencoded({ extended: true }));
        
        // CORS配置
        this.app.use((req, res, next) => {
            res.header('Access-Control-Allow-Origin', config.cors.origins);
            res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
            res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
            next();
        });
        
        // 安全中间件（在服务初始化后设置）
        if (this.securityManager) {
            this.app.use(this.securityManager.authenticateToken);
            this.app.use(this.securityManager.rateLimiter);
        }
        
        // 静态文件服务
        this.app.use(express.static('../public'));
        this.app.use('/dashboard', express.static('../dashboard'));
        
        console.log('✅ 中间件设置完成');
    }
    
    /**
     * 初始化服务
     */
    async initializeServices() {
        console.log('🔧 初始化服务...');
        
        // 安全管理器
        this.securityManager = new SecurityManager({
            redis: this.redisClient,
            jwtSecret: config.security.jwtSecret,
            apiSecret: config.security.apiSecret
        });

        // 请求签名验证中间件
        this.app.use((req, res, next) => {
            if (req.path.startsWith('/api') && !req.path.startsWith('/api-docs')) {
                const signature = req.headers['x-api-signature'];
                const timestamp = req.headers['x-api-timestamp'];
                
                if (!signature || !timestamp) {
                    return res.status(401).json({ error: 'Missing authentication headers' });
                }

                const isValid = this.securityManager.verifyRequestSignature(
                    req.method,
                    req.path,
                    timestamp,
                    req.headers,
                    req.body,
                    signature
                );

                if (!isValid) {
                    return res.status(403).json({ error: 'Invalid request signature' });
                }
            }
            next();
        });
        
        // 设置默认加密算法
        if (config.crypto) {
            console.log(`🔐 加密配置 - 默认算法: ${config.crypto.defaultAlgorithm}`);
            console.log(`🔐 加密配置 - 高安全算法: ${config.crypto.highSecurityAlgorithm}`);
        }
        
        // 增强缓存中间件
        const cacheMiddleware = async (req, res, next) => {
            if (!this.redisClient) return next();
            
            const cacheKey = `api:${req.originalUrl}`;
            const cacheTTL = req.query.cacheTTL || 300; // 默认5分钟
            
            try {
                // 检查缓存
                const cachedData = await this.redisClient.get(cacheKey);
                if (cachedData) {
                    res.set('X-Cache', 'HIT');
                    return res.json(JSON.parse(cachedData));
                }
                
                // 缓存未命中
                res.set('X-Cache', 'MISS');
                const originalJson = res.json;
                
                res.json = (data) => {
                    // 只缓存GET请求和成功响应
                    if (req.method === 'GET' && res.statusCode === 200) {
                        // 根据数据类型设置不同TTL
                        let ttl = cacheTTL;
                        if (Array.isArray(data) && data.length > 100) {
                            ttl = 60; // 大数据集缓存1分钟
                        } else if (typeof data === 'object' && data !== null) {
                            ttl = 600; // 对象数据缓存10分钟
                        }
                        
                        this.redisClient.setEx(cacheKey, ttl, JSON.stringify(data))
                            .catch(err => console.error('缓存设置错误:', err));
                    }
                    originalJson.call(res, data);
                };
                
                next();
            } catch (error) {
                console.error('缓存中间件错误:', error);
                next();
            }
        };
        
        // 查询优化中间件
        const queryOptimizer = (req, res, next) => {
            // 限制分页大小
            if (req.query.limit > 100) {
                req.query.limit = 100;
            }
            
            // 添加默认排序
            if (!req.query.sort) {
                req.query.sort = '-createdAt';
            }
            
            next();
        };

        // 立即设置安全中间件和优化中间件
        this.app.use(this.securityManager.verifySignature());
        this.app.use(this.securityManager.authenticateToken);
        this.app.use(this.securityManager.rateLimiter);
        this.app.use(cacheMiddleware);
        this.app.use(queryOptimizer);
        console.log('✅ 查询优化中间件已注册');
        
        // 健康评估服务
        this.healthService = new HealthAssessmentService();
        
        // 警报服务
        this.alertService = new AlertService();
        
        // 量子硬件监控服务（可选，依赖Kafka）
        if (this.kafkaClient) {
            try {
                this.hardwareMonitor = new QuantumHardwareMonitor({
                    kafka: this.kafkaClient,
                    redis: this.redisClient,
                    prometheus: promClient
                });
                await this.hardwareMonitor.start();
                console.log('✅ 量子硬件监控服务初始化完成');
            } catch (error) {
                console.warn('⚠️ 量子硬件监控服务初始化失败，使用模拟数据:', error.message);
                this.hardwareMonitor = null;
            }
        } else {
            console.log('ℹ️ 跳过量子硬件监控服务（Kafka不可用）');
            this.hardwareMonitor = null;
        }

        // 量子扩展服务
        this.quantumML = new (require('./services/QuantumMLService'))();
        this.distributedQ = new (require('./services/DistributedQuantumService'))();
        this.cloudAdapter = new (require('./cloud/QuantumCloudAdapter'))(config.cloud);
        
        // 初始化分布式节点发现
        this.distributedQ.discoverNodes()
          .then(() => console.log('✅ 量子节点发现完成'))
          .catch(err => console.error('节点发现失败:', err));
        
        // 量子硬件深度集成服务（总是可用）
        try {
            this.quantumIntegration = new QuantumHardwareIntegration();
            await this.quantumIntegration.initialize();
            console.log('✅ 量子硬件深度集成服务初始化完成');
        } catch (error) {
            console.warn('⚠️ 量子硬件深度集成服务初始化失败:', error.message);
            this.quantumIntegration = null;
        }
        
        // 任务追踪服务（可选，依赖Kafka）
        if (this.kafkaClient) {
            try {
                this.taskTracker = new TaskTrackerService({
                    kafka: this.kafkaClient,
                    mongo: mongoose.connection,
                    redis: this.redisClient
                });
                await this.taskTracker.start();
                console.log('✅ 任务追踪服务初始化完成');
            } catch (error) {
                console.warn('⚠️ 任务追踪服务初始化失败，使用模拟数据:', error.message);
                this.taskTracker = null;
            }
        } else {
            console.log('ℹ️ 跳过错任务追踪服务（Kafka不可用）');
            this.taskTracker = null;
        }
        
        console.log('✅ 服务初始化完成');
    }
    
    /**
     * 设置路由
     */
    setupRoutes() {
        console.log('🛣️ 设置路由...');
        
        // 最终版路由验证函数
        const validateRouter = (modulePath) => {
            try {
                // 清除模块缓存确保重新加载
                delete require.cache[require.resolve(modulePath)];
                const routerModule = require(modulePath);
                
                // 检查是否是Express Router实例
                const isRouter = routerModule && 
                    routerModule instanceof require('express').Router;
                
                if (!isRouter) {
                    console.error('❌ 无效的路由模块 - 不是Router实例:', {
                        type: typeof routerModule,
                        isRouterInstance: routerModule instanceof require('express').Router,
                        constructorName: routerModule?.constructor?.name
                    });
                    return null;
                }
                
                console.log('✅ 验证通过 - 是有效的Express Router实例');
                return routerModule;
                
                if (!routerModule) {
                    console.error(`❌ ${modulePath} 路由模块未定义`);
                    return null;
                }
                
                // 处理不同导出格式
                if (typeof routerModule === 'function') {
                    console.log(`✅ ${modulePath} 是有效的Express路由函数`);
                    return routerModule;
                }
                
                if (typeof routerModule.getRouter === 'function') {
                    console.log(`✅ ${modulePath} 是有效的路由类，使用getRouter()`);
                    return routerModule.getRouter();
                }
                
                if (typeof routerModule.router === 'function') {
                    console.log(`✅ ${modulePath} 是有效的路由对象，使用router属性`);
                    return routerModule.router;
                }
                
                console.error(`❌ ${modulePath} 无效的路由模块格式:`, typeof routerModule);
                return null;
                
            } catch (err) {
                console.error(`❌ 加载路由模块 ${modulePath} 失败:`, err.message);
                return null;
            }
        };

        // API路由 (强制认证)
        delete require.cache[require.resolve('./routes/api')];
        let apiRouter = require('./routes/api');
        
        // 验证Router实例
        const isValidRouter = apiRouter && 
                            typeof apiRouter.use === 'function' &&
                            typeof apiRouter.handle === 'function' &&
                            typeof apiRouter.get === 'function' &&
                            typeof apiRouter.post === 'function';
        
        if (!isValidRouter) {
            console.error('❌ API路由模块无效', {
                isRouter: !!apiRouter,
                hasUseMethod: typeof apiRouter?.use === 'function',
                hasHandleMethod: typeof apiRouter?.handle === 'function',
                hasGetMethod: typeof apiRouter?.get === 'function',
                hasPostMethod: typeof apiRouter?.post === 'function'
            });
            process.exit(1);
        }

        // 重新加载API路由以确保健康路由已正确初始化
        const apiRouterPath = require.resolve('./routes/api');
        delete require.cache[apiRouterPath];
        apiRouter = require(apiRouterPath);
        
        // 直接验证路由实例的基本功能
        if (!apiRouter || typeof apiRouter.use !== 'function') {
            console.error('❌ API路由初始化失败', {
                isRouterDefined: !!apiRouter,
                hasUseMethod: typeof apiRouter?.use === 'function'
            });
            process.exit(1);
        }
        
        // 确保路由实例有基本方法
        if (typeof apiRouter.get !== 'function' || typeof apiRouter.post !== 'function') {
            console.error('❌ API路由缺少必要方法', {
                hasGet: typeof apiRouter.get === 'function',
                hasPost: typeof apiRouter.post === 'function'
            });
            process.exit(1);
        }
        
        // 更宽松的路由验证 - 检查关键方法而非实例类型
        if (!apiRouter || typeof apiRouter.use !== 'function' || 
            typeof apiRouter.get !== 'function' || typeof apiRouter.post !== 'function') {
            console.error('❌ API路由验证失败', {
                hasUse: typeof apiRouter?.use === 'function',
                hasGet: typeof apiRouter?.get === 'function',
                hasPost: typeof apiRouter?.post === 'function'
            });
            process.exit(1);
        }

        if (this.securityManager) {
            try {
                this.app.use('/api', 
                    this.securityManager.authenticateToken,
                    this.securityManager.apiRateLimiter,
                    apiRouter
                );
                console.log('✅ API路由注册成功');
            } catch (err) {
                console.error('❌ API路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof apiRouter,
                    routerMethods: Object.keys(apiRouter)
                });
            }
        } else {
            console.error('❌ API路由初始化失败 - 安全管理器未初始化');
        }
        
        // 健康评估路由 (对象导出方式)
        const healthRoutes = require('./routes/health');
        if (!healthRoutes.router || typeof healthRoutes.router !== 'function') {
            console.error('❌ 健康路由模块导出无效');
            process.exit(1);
        }
        
        // 设置健康服务
        healthRoutes.setHealthServices(this.healthService, this.alertService);
        
        // 注册健康路由
        this.app.use('/api/health', healthRoutes.router);
        console.log('✅ 健康评估路由注册成功');
        
        // 确保API路由能访问健康服务
        delete require.cache[require.resolve('./routes/api')];
        apiRouter = require('./routes/api');
        
        // 仪表盘路由
        delete require.cache[require.resolve('./routes/dashboard')];
        const dashboardRouter = require('./routes/dashboard');
        
        if (!dashboardRouter || !dashboardRouter.__isExpressRouter) {
            console.error('❌ 仪表盘路由模块无效');
            if (!dashboardRouter) console.error('原因: 模块未定义');
            if (!dashboardRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/dashboard', 
                    this.securityManager.authenticateToken,
                    dashboardRouter
                );
                console.log('✅ 仪表盘路由注册成功');
            } catch (err) {
                console.error('❌ 仪表盘路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof dashboardRouter,
                    routerMethods: Object.keys(dashboardRouter)
                });
            }
        }
        
        // 监控数据路由
        delete require.cache[require.resolve('./routes/metrics')];
        const metricsRouter = require('./routes/metrics');
        
        if (!metricsRouter || !metricsRouter.__isExpressRouter) {
            console.error('❌ 监控数据路由模块无效');
            if (!metricsRouter) console.error('原因: 模块未定义');
            if (!metricsRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/metrics', 
                    this.securityManager.authenticateToken,
                    metricsRouter
                );
                console.log('✅ 监控数据路由注册成功');
            } catch (err) {
                console.error('❌ 监控数据路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof metricsRouter,
                    routerMethods: Object.keys(metricsRouter)
                });
            }
        }
        
        // 量子硬件API路由 (类导出方式)
        const QuantumRoutes = require('./routes/quantum');
        const quantumRoutes = new QuantumRoutes(this.quantumIntegration);
        this.app.use('/api/quantum', quantumRoutes.getRouter());
        
        // 量子算法研究API路由 (类导出方式)
        const QuantumResearchRoutes = require('./routes/quantum-research');
        const quantumResearchRoutes = new QuantumResearchRoutes();
        this.app.use('/api/research', quantumResearchRoutes.getRouter());
        
        // 量子机器学习API路由 (类导出方式)
        const QuantumMLRoutes = require('./routes/quantum-ml');
        const quantumMLRoutes = new QuantumMLRoutes();
        this.app.use('/api/ml', quantumMLRoutes.getRouter());

        // 量子算法性能优化API路由 (直接导出router)
        const quantumOptimizationRouter = require('./routes/quantum-optimization');
        this.app.use('/api/optimization', 
            this.securityManager.authenticateToken,
            quantumOptimizationRouter
        );
        
        // 量子纠错和容错计算API路由
        delete require.cache[require.resolve('./routes/quantum-error-correction')];
        const quantumErrorCorrectionRouter = require('./routes/quantum-error-correction');
        
        if (!quantumErrorCorrectionRouter || !quantumErrorCorrectionRouter.__isExpressRouter) {
            console.error('❌ 量子纠错路由模块无效');
            if (!quantumErrorCorrectionRouter) console.error('原因: 模块未定义');
            if (!quantumErrorCorrectionRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/error-correction', 
                    this.securityManager.authenticateToken,
                    quantumErrorCorrectionRouter
                );
                console.log('✅ 量子纠错路由注册成功');
            } catch (err) {
                console.error('❌ 量子纠错路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof quantumErrorCorrectionRouter,
                    routerMethods: Object.keys(quantumErrorCorrectionRouter)
                });
            }
        }
        
        // 量子通信和量子密钥分发API路由
        delete require.cache[require.resolve('./routes/quantum-communication')];
        const quantumCommunicationRouter = require('./routes/quantum-communication');
        
        if (!quantumCommunicationRouter || !quantumCommunicationRouter.__isExpressRouter) {
            console.error('❌ 量子通信路由模块无效');
            if (!quantumCommunicationRouter) console.error('原因: 模块未定义');
            if (!quantumCommunicationRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/communication', 
                    this.securityManager.authenticateToken,
                    this.securityManager.apiRateLimiter,
                    quantumCommunicationRouter
                );
                console.log('✅ 量子通信路由注册成功');
            } catch (err) {
                console.error('❌ 量子通信路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof quantumCommunicationRouter,
                    routerMethods: Object.keys(quantumCommunicationRouter)
                });
            }
        }
        
        // 量子算法基准测试API路由 (强制认证)
        delete require.cache[require.resolve('./routes/quantum-benchmark')];
        const quantumBenchmarkRouter = require('./routes/quantum-benchmark');
        
        if (!quantumBenchmarkRouter || !quantumBenchmarkRouter.__isExpressRouter) {
            console.error('❌ 量子基准测试路由模块无效');
            if (!quantumBenchmarkRouter) console.error('原因: 模块未定义');
            if (!quantumBenchmarkRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/benchmark', 
                    this.securityManager.authenticateToken,
                    this.securityManager.apiRateLimiter,
                    quantumBenchmarkRouter
                );
                console.log('✅ 量子基准测试路由注册成功');
            } catch (err) {
                console.error('❌ 量子基准测试路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof quantumBenchmarkRouter,
                    routerMethods: Object.keys(quantumBenchmarkRouter)
                });
            }
        }
        
        // 高级量子计算研究API路由 (直接导出router)
        delete require.cache[require.resolve('./routes/advanced-quantum-research')];
        const advancedQuantumResearchRouter = require('./routes/advanced-quantum-research');
        
        if (!advancedQuantumResearchRouter || !advancedQuantumResearchRouter.__isExpressRouter) {
            console.error('❌ 高级量子计算研究路由模块无效');
            if (!advancedQuantumResearchRouter) console.error('原因: 模块未定义');
            if (!advancedQuantumResearchRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/advanced-research', 
                    this.securityManager.authenticateToken,
                    this.securityManager.apiRateLimiter,
                    advancedQuantumResearchRouter
                );
                console.log('✅ 高级量子计算研究路由注册成功');
            } catch (err) {
                console.error('❌ 高级量子计算研究路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof advancedQuantumResearchRouter,
                    routerMethods: Object.keys(advancedQuantumResearchRouter)
                });
            }
        }
        
        // 量子系统性能监控API路由 (直接导出router)
        delete require.cache[require.resolve('./routes/quantum-performance-monitor')];
        const quantumPerformanceMonitorRouter = require('./routes/quantum-performance-monitor');
        
        if (!quantumPerformanceMonitorRouter || !quantumPerformanceMonitorRouter.__isExpressRouter) {
            console.error('❌ 量子性能监控路由模块无效');
            if (!quantumPerformanceMonitorRouter) console.error('原因: 模块未定义');
            if (!quantumPerformanceMonitorRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/performance-monitor', 
                    this.securityManager.authenticateToken,
                    quantumPerformanceMonitorRouter
                );
                console.log('✅ 量子性能监控路由注册成功');
            } catch (err) {
                console.error('❌ 量子性能监控路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof quantumPerformanceMonitorRouter,
                    routerMethods: Object.keys(quantumPerformanceMonitorRouter)
                });
            }
        }
        
        // 智能资源管理器API路由 (直接导出router)
        delete require.cache[require.resolve('./routes/intelligent-resource-manager')];
        const intelligentResourceManagerRouter = require('./routes/intelligent-resource-manager');
        
        if (!intelligentResourceManagerRouter || !intelligentResourceManagerRouter.__isExpressRouter) {
            console.error('❌ 智能资源管理器路由模块无效');
            if (!intelligentResourceManagerRouter) console.error('原因: 模块未定义');
            if (!intelligentResourceManagerRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/resource-manager', 
                    this.securityManager.authenticateToken,
                    intelligentResourceManagerRouter
                );
                console.log('✅ 智能资源管理器路由注册成功');
            } catch (err) {
                console.error('❌ 智能资源管理器路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof intelligentResourceManagerRouter,
                    routerMethods: Object.keys(intelligentResourceManagerRouter)
                });
            }
        }
        
        // AI预警系统API路由 (直接导出router)
        delete require.cache[require.resolve('./routes/ai-alerts')];
        const aiAlertsRouter = require('./routes/ai-alerts');
        
        if (!aiAlertsRouter || !aiAlertsRouter.__isExpressRouter) {
            console.error('❌ AI预警路由模块无效');
            if (!aiAlertsRouter) console.error('原因: 模块未定义');
            if (!aiAlertsRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/ai-alerts', 
                    this.securityManager.authenticateToken,
                    aiAlertsRouter
                );
                console.log('✅ AI预警路由注册成功');
            } catch (err) {
                console.error('❌ AI预警路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof aiAlertsRouter,
                    routerMethods: Object.keys(aiAlertsRouter)
                });
            }
        }
        
        // 量子算法API路由
        delete require.cache[require.resolve('./routes/quantum-algorithms')];
        const quantumAlgorithmsRouter = require('./routes/quantum-algorithms');
        
        // 量子硬件API路由 (直接导出router)
        delete require.cache[require.resolve('./routes/quantum-hardware')];
        const quantumHardwareRouter = require('./routes/quantum-hardware');
        
        if (!quantumHardwareRouter || !quantumHardwareRouter.__isExpressRouter) {
            console.error('❌ 量子硬件路由模块无效');
            if (!quantumHardwareRouter) console.error('原因: 模块未定义');
            if (!quantumHardwareRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/quantum-hardware', 
                    this.securityManager.authenticateToken,
                    this.securityManager.apiRateLimiter,
                    quantumHardwareRouter
                );
                console.log('✅ 量子硬件路由注册成功');
                
                // 注册量子算法路由
                this.app.use('/api/algorithms', 
                    this.securityManager.authenticateToken,
                    quantumAlgorithmsRouter
                );
                console.log('✅ 量子算法路由注册成功');
            } catch (err) {
                console.error('❌ 量子硬件路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof quantumHardwareRouter,
                    routerMethods: Object.keys(quantumHardwareRouter)
                });
            }
        }
        
        // AI优化建议API路由 (直接导出router)
        delete require.cache[require.resolve('./routes/ai-optimization')];
        const aiOptimizationRouter = require('./routes/ai-optimization');
        
        if (!aiOptimizationRouter || !aiOptimizationRouter.__isExpressRouter) {
            console.error('❌ AI优化建议路由模块无效');
            if (!aiOptimizationRouter) console.error('原因: 模块未定义');
            if (!aiOptimizationRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/ai-optimization', 
                    this.securityManager.authenticateToken,
                    aiOptimizationRouter
                );
                console.log('✅ AI优化建议路由注册成功');
            } catch (err) {
                console.error('❌ AI优化建议路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof aiOptimizationRouter,
                    routerMethods: Object.keys(aiOptimizationRouter)
                });
            }
        }
        
        // 网络优化API路由
        delete require.cache[require.resolve('./routes/network-optimization')];
        const networkOptimizationRouter = require('./routes/network-optimization');
        
        if (!networkOptimizationRouter || !networkOptimizationRouter.__isExpressRouter) {
            console.error('❌ 网络优化路由模块无效');
            if (!networkOptimizationRouter) console.error('原因: 模块未定义');
            if (!networkOptimizationRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/network-optimization', 
                    this.securityManager.authenticateToken,
                    networkOptimizationRouter
                );
                console.log('✅ 网络优化路由注册成功');
            } catch (err) {
                console.error('❌ 网络优化路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof networkOptimizationRouter,
                    routerMethods: Object.keys(networkOptimizationRouter)
                });
            }
        } else {
            console.error('❌ 网络优化路由初始化失败');
            if (!networkOptimizationRouter) console.error('原因: 路由模块未定义');
            if (!(networkOptimizationRouter instanceof require('express').Router)) console.error('原因: 不是有效的Router实例');
            if (!this.securityManager) console.error('原因: 安全管理器未初始化');
        }

        // 内存监控API路由
        delete require.cache[require.resolve('./routes/memory')];
        const memoryRouter = require('./routes/memory');
        
        if (!memoryRouter || !memoryRouter.__isExpressRouter) {
            console.error('❌ 内存监控路由模块无效');
            if (!memoryRouter) console.error('原因: 模块未定义');
            if (!memoryRouter.__isExpressRouter) console.error('原因: 不是有效的Express Router');
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/memory', 
                    this.securityManager.authenticateToken,
                    memoryRouter
                );
                console.log('✅ 内存监控路由注册成功');
            } catch (err) {
                console.error('❌ 内存监控路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof memoryRouter,
                    routerMethods: Object.keys(memoryRouter)
                });
            }
        }

        // 系统资源监控API路由
        const systemResourcesPath = require.resolve('./routes/system-resources');
        delete require.cache[systemResourcesPath];
        const SystemResourcesController = require(systemResourcesPath);
        const systemResourcesRouter = new SystemResourcesController().getRouter();
        
        // 验证路由实例
        if (!systemResourcesRouter || typeof systemResourcesRouter.use !== 'function') {
            this.logger.error('❌ 系统资源路由初始化失败', {
                isRouterDefined: !!systemResourcesRouter,
                hasUseMethod: typeof systemResourcesRouter?.use === 'function'
            });
            process.exit(1);
        }
        
        this.app.use('/api/system-resources', 
            this.securityManager.authenticateToken,
            this.securityManager.apiRateLimiter,
            systemResourcesRouter
        );
        console.log('✅ 系统资源监控路由注册成功');

        // 系统监控API路由
        const systemRouterPath = require.resolve('./routes/system');
        delete require.cache[systemRouterPath];
        const systemRouter = require(systemRouterPath);
        
        // 验证路由实例
        if (!systemRouter || typeof systemRouter.use !== 'function') {
            this.logger.error('❌ 系统监控路由初始化失败', {
                isRouterDefined: !!systemRouter,
                hasUseMethod: typeof systemRouter?.use === 'function'
            });
            process.exit(1);
        }
        
        // 确保路由实例有基本方法
        if (typeof systemRouter.get !== 'function' || typeof systemRouter.post !== 'function') {
            this.logger.error('❌ 系统监控路由缺少必要方法', {
                hasGet: typeof systemRouter.get === 'function',
                hasPost: typeof systemRouter.post === 'function'
            });
            process.exit(1);
        }
        
        if (this.securityManager) {
            try {
                this.app.use('/api/system', 
                    this.securityManager.authenticateToken,
                    this.securityManager.apiRateLimiter,
                    systemRouter
                );
                console.log('✅ 系统监控路由注册成功');
            } catch (err) {
                console.error('❌ 系统监控路由注册失败:', err.message);
                console.error('路由详情:', {
                    stack: err.stack,
                    routerType: typeof systemRouter,
                    routerMethods: Object.keys(systemRouter)
                });
                process.exit(1);
            }
        }
            }
        }
        
        // 批处理API端点
        this.app.post('/api/batch', 
            this.securityManager.authenticateToken,
            async (req, res) => {
                try {
                    const { requests } = req.body;
                    if (!Array.isArray(requests)) {
                        return res.status(400).json({ error: 'Invalid batch format' });
                    }

                    const results = await Promise.all(requests.map(async (r) => {
                        try {
                            const url = new URL(r.url, `http://localhost:${this.port}`);
                            const route = this.app._router.stack.find(layer => 
                                layer.route && 
                                layer.route.path === url.pathname &&
                                layer.route.methods[r.method.toLowerCase()]
                            );

                            if (!route) {
                                return { status: 404, error: 'Route not found' };
                            }

                            const mockReq = {
                                method: r.method,
                                originalUrl: r.url,
                                headers: { ...req.headers, ...r.headers },
                                body: r.body,
                                query: url.searchParams
                            };
                            const mockRes = {
                                statusCode: 200,
                                _headers: {},
                                _data: null,
                                status(code) { this.statusCode = code; return this; },
                                json(data) { this._data = data; return this; },
                                getHeaders() { return this._headers; }
                            };

                            await route.route.stack[0].handle(mockReq, mockRes);
                            return {
                                status: mockRes.statusCode,
                                data: mockRes._data
                            };
                        } catch (error) {
                            return { status: 500, error: error.message };
                        }
                    }));

                    res.json({ results });
                } catch (error) {
                    res.status(500).json({ error: 'Batch processing failed' });
                }
            }
        );

        // 性能监控端点
        this.app.get('/performance', this.securityManager.authenticateToken, (req, res) => {
            const metrics = {
                cpu: process.cpuUsage(),
                memory: process.memoryUsage(),
                uptime: process.uptime(),
                algorithms: this.quantumAlgorithmService 
                    ? this.quantumAlgorithmService.getMetrics() 
                    : null
            };
            res.json(metrics);
        });

        // 健康检查 (公开路由)
        this.app.get('/health', this.securityManager.healthCheckLimiter, (req, res) => {
            res.json({
                status: 'healthy',
                timestamp: new Date().toISOString(),
                version: config.version,
                services: {
                    hardware: this.hardwareMonitor ? this.hardwareMonitor.isRunning() : false,
                    tasks: this.taskTracker ? this.taskTracker.isRunning() : false,
                    health: true, // 健康评估服务不需要运行状态检查
                    alerts: true  // 警报服务不需要运行状态检查
                }
            });
        });
        
        // 根路径重定向
        this.app.get('/', (req, res) => {
            res.redirect('/dashboard');
        });
        
        console.log('✅ 路由设置完成');
    }
    
    /**
     * 设置Socket.IO事件
     */
    setupSocketEvents() {
        console.log('🔌 设置Socket.IO事件...');
        
        this.io.on('connection', (socket) => {
            console.log(`🔗 客户端连接: ${socket.id}`);
            
            // 客户端认证
            socket.on('authenticate', async (token) => {
                try {
                    const user = await this.securityManager.verifyToken(token);
                    if (user) {
                        socket.user = user;
                        socket.join(`user:${user.id}`);
                        socket.emit('authenticated', { success: true, user: user.username });
                    } else {
                        socket.emit('authenticated', { success: false, error: '认证失败' });
                    }
                } catch (error) {
                    socket.emit('authenticated', { success: false, error: error.message });
                }
            });

            // 断开连接处理
            socket.on('disconnect', () => {
                console.log(`🔌 客户端断开连接: ${socket.id}`);
            });
        });
    }
        });
    }
            
            // 压缩中间件
            const compressData = (data) => {
                try {
                    const strData = JSON.stringify(data);
                    if (strData.length > 1024) { // 只压缩大于1KB的数据
                        return {
                            __compressed: true,
                            data: Buffer.from(strData).toString('base64')
                        };
                    }
                    return data;
                } catch (error) {
                    return data;
                }
            };

            // 订阅硬件数据
            socket.on('subscribe:hardware', (hardwareId) => {
                if (socket.user) {
                    socket.join(`hardware:${hardwareId}`);
                    console.log(`📡 用户 ${socket.user.username} 订阅硬件 ${hardwareId}`);
                }
            });
            
            // 订阅任务数据
            socket.on('subscribe:task', (taskId) => {
                if (socket.user) {
                    socket.join(`task:${taskId}`);
                    console.log(`📡 用户 ${socket.user.username} 订阅任务 ${taskId}`);
                }
            });
            
            // 订阅警报数据
            socket.on('subscribe:alerts', () => {
                if (socket.user) {
                    socket.join('alerts:all');
                    console.log(`📡 用户 ${socket.user.username} 订阅警报数据`);
                }
            });
            
            // 确认警报
            socket.on('acknowledge:alert', async (alertId) => {
                if (socket.user) {
                    const success = this.alertService.acknowledgeAlert(alertId);
                    socket.emit('alert:acknowledged', { alertId, success });
                }
            });
            
            // 解决警报
            socket.on('resolve:alert', async (alertId) => {
                if (socket.user) {
                    const success = this.alertService.resolveAlert(alertId);
                    socket.emit('alert:resolved', { alertId, success });
                }
            });
            
            // 断开连接
            socket.on('disconnect', () => {
                console.log(`🔌 客户端断开: ${socket.id}`);
            });
        });
        
        console.log('✅ Socket.IO事件设置完成');
    }
    
    /**
     * 启动监控
     */
    async startMonitoring() {
        console.log('📊 启动监控...');
        
        // Prometheus指标收集
        const collectDefaultMetrics = promClient.collectDefaultMetrics;
        collectDefaultMetrics({ 
            timeout: 5000,
            prefix: 'qghbo_'
        });

        // 自定义性能指标
        const cpuUsageGauge = new promClient.Gauge({
            name: 'qghbo_cpu_usage_percent',
            help: 'CPU使用率百分比',
            labelNames: ['core']
        });

        const memoryUsageGauge = new promClient.Gauge({
            name: 'qghbo_memory_usage_bytes',
            help: '内存使用量(字节)',
            labelNames: ['type']
        });

        const diskUsageGauge = new promClient.Gauge({
            name: 'qghbo_disk_usage_percent',
            help: '磁盘使用率百分比',
            labelNames: ['mount']
        });

        // API性能指标
        const apiResponseTime = new promClient.Histogram({
            name: 'qghbo_api_response_time_seconds',
            help: 'API响应时间(秒)',
            labelNames: ['method', 'path', 'status'],
            buckets: [0.1, 0.5, 1, 2, 5]
        });

        const apiRequestCount = new promClient.Counter({
            name: 'qghbo_api_request_count',
            help: 'API请求计数',
            labelNames: ['method', 'path', 'status']
        });

        const apiErrorCount = new promClient.Counter({
            name: 'qghbo_api_error_count',
            help: 'API错误计数',
            labelNames: ['method', 'path', 'status', 'error_type']
        });

        // 数据库指标
        const dbQueryDuration = new promClient.Histogram({
            name: 'qghbo_db_query_duration_seconds',
            help: '数据库查询耗时(秒)',
            labelNames: ['operation', 'success'],
            buckets: [0.01, 0.05, 0.1, 0.5, 1, 2]
        });

        // 添加API监控中间件
        this.app.use((req, res, next) => {
            const start = Date.now();
            const originalEnd = res.end;
            
            res.end = (...args) => {
                const duration = (Date.now() - start) / 1000;
                const labels = {
                    method: req.method,
                    path: req.route?.path || req.path,
                    status: res.statusCode
                };
                
                apiResponseTime.observe(labels, duration);
                apiRequestCount.inc(labels);
                
                if (res.statusCode >= 400) {
                    apiErrorCount.inc({
                        ...labels,
                        error_type: res.statusCode >= 500 ? 'server' : 'client'
                    });
                }
                
                originalEnd.apply(res, args);
            };
            
            next();
        });
        
        // 硬件数据监控（如果硬件监控服务可用）
        if (this.hardwareMonitor) {
            setInterval(async () => {
                try {
                    const hardwareData = await this.hardwareMonitor.getLatestData();
                    this.io.to('hardware:all').emit('hardware:update', compressData(hardwareData));
                } catch (error) {
                    console.error('硬件数据监控错误:', error);
                }
            }, 1000); // 每秒更新
        } else {
            console.log('ℹ️ 跳过硬件数据监控（硬件监控服务不可用）');
        }
        
        // 任务数据监控（如果任务追踪服务可用）
        if (this.taskTracker) {
            setInterval(async () => {
                try {
                    const taskData = await this.taskTracker.getLatestData();
                    this.io.to('tasks:all').emit('tasks:update', compressData(taskData));
                } catch (error) {
                    console.error('任务数据监控错误:', error);
                }
            }, 2000); // 每2秒更新
        } else {
            console.log('ℹ️ 跳过任务数据监控（任务追踪服务不可用）');
        }
        
        // 健康度评估和警报检查（总是可用）
        setInterval(async () => {
            try {
                // 收集系统指标
                const systemInfo = await require('systeminformation').get({
                    cpu: 'currentload',
                    mem: 'used,free',
                    fsSize: true
                });

                // 更新CPU指标
                systemInfo.cpu.forEach((core, i) => {
                    cpuUsageGauge.set({core: `cpu${i}`}, core.load);
                });

                // 更新内存指标
                memoryUsageGauge.set({type: 'used'}, systemInfo.mem.used);
                memoryUsageGauge.set({type: 'free'}, systemInfo.mem.free);

                // 更新磁盘指标
                systemInfo.fsSize.forEach(fs => {
                    diskUsageGauge.set({mount: fs.mount}, fs.use);
                });

                // 执行健康评估
                const assessmentReport = await this.healthService.performHealthAssessment({
                    cpu: systemInfo.cpu[0].load,
                    memory: systemInfo.mem.used / systemInfo.mem.total,
                    disks: systemInfo.fsSize.map(fs => ({
                        mount: fs.mount,
                        usage: fs.use
                    }))
                });
                
                // 检查警报
                const alerts = this.alertService.checkForAlerts(assessmentReport);
                
                // 发送健康数据更新
                this.io.to('health:all').emit('health:update', {
                    assessment: assessmentReport,
                    alerts: alerts,
                    system: {
                        cpu: systemInfo.cpu,
                        memory: systemInfo.mem,
                        disks: systemInfo.fsSize
                    }
                });
                
                // 如果有新警报，发送警报通知
                if (alerts.length > 0) {
                    this.io.to('alerts:all').emit('alerts:new', alerts);
                }
                
            } catch (error) {
                console.error('健康度评估错误:', error);
            }
        }, 5000); // 每5秒更新
        
        console.log('✅ 监控启动完成');
    }
    
    /**
     * 启动服务器
     */
    start() {
        // 设置API文档（仅开发模式）
        if (!this.isProduction) {
            const swaggerJsdoc = require('swagger-jsdoc');
            const swaggerUi = require('swagger-ui-express');
            
            const options = {
                definition: {
                    openapi: '3.0.0',
                    info: {
                        title: 'QG-HBO API文档',
                        version: '1.0.0',
                        description: '量子硬件监控与优化系统API文档',
                    tags: [
                        { name: 'Quantum', description: '量子算法相关API' },
                        { name: 'Hardware', description: '量子硬件监控API' },
                        { name: 'System', description: '系统管理API' }
                    ]
                    },
                    servers: [{ url: `http://localhost:${this.port}` }]
                },
                apis: ['./src/routes/*.js']
            };
            
            const specs = swaggerJsdoc(options);
            this.app.use('/api-docs', 
                swaggerUi.serve, 
                swaggerUi.setup(specs)
            );
        }

        this.server.listen(this.port, () => {
            console.log(`🎯 QG-HBO可视化大屏服务器运行在端口 ${this.port}`);
            console.log(`📊 监控地址: http://localhost:${this.port}/metrics`);
            console.log(`📈 仪表盘地址: http://localhost:${this.port}/dashboard`);
            console.log(`📚 API文档: http://localhost:${this.port}/api-docs`);
            console.log(`❤️  健康检查: http://localhost:${this.port}/health`);
            
            if (!this.isProduction) {
                console.log('🚧 开发模式 - 启用热重载和调试功能');
            }
        });
    }
    
    /**
     * 优雅关闭
     */
    async shutdown() {
        console.log('🛑 关闭QG-HBO可视化大屏服务器...');
        
        try {
            // 停止服务
            if (this.hardwareMonitor) await this.hardwareMonitor.stop();
            if (this.taskTracker) await this.taskTracker.stop();
            if (this.healthService) await this.healthService.stop();
            
            // 关闭数据库连接
            if (this.mongoConnection) await this.mongoConnection.close();
            if (this.redisClient) await this.redisClient.quit();
            
            // 关闭追踪
            if (this.tracer) await this.tracer.shutdown();
            
            // 关闭服务器
            this.server.close(() => {
                console.log('✅ QG-HBO可视化大屏服务器已关闭');
                process.exit(0);
            });
            
        } catch (error) {
            console.error('❌ 服务器关闭错误:', error);
            process.exit(1);
        }
    }
}

// 创建服务器实例
const dashboardServer = new QGHBODashboardServer();

// 启动服务器
dashboardServer.start();

// 优雅关闭处理
process.on('SIGINT', () => dashboardServer.shutdown());
process.on('SIGTERM', () => dashboardServer.shutdown());

module.exports = dashboardServer;