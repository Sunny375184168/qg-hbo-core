/**
 * 监控指标路由
 * 提供Prometheus格式的监控指标数据
 */

const express = require('express');
const promClient = require('prom-client');
const router = express.Router();

// 创建自定义指标
const httpRequestDurationMicroseconds = new promClient.Histogram({
    name: 'http_request_duration_ms',
    help: 'HTTP请求持续时间（毫秒）',
    labelNames: ['method', 'route', 'code'],
    buckets: [0.1, 5, 15, 50, 100, 200, 300, 400, 500] // 毫秒
});

const activeConnections = new promClient.Gauge({
    name: 'active_connections',
    help: '当前活跃连接数'
});

const quantumHardwareStatus = new promClient.Gauge({
    name: 'quantum_hardware_status',
    help: '量子硬件状态',
    labelNames: ['hardware_id', 'type']
});

const taskExecutionTime = new promClient.Histogram({
    name: 'task_execution_time_seconds',
    help: '任务执行时间（秒）',
    labelNames: ['task_type', 'status'],
    buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60] // 秒
});

const healthScore = new promClient.Gauge({
    name: 'system_health_score',
    help: '系统健康度评分',
    labelNames: ['component']
});

const alertCount = new promClient.Gauge({
    name: 'active_alerts_count',
    help: '活跃警报数量',
    labelNames: ['severity']
});

// 请求计时中间件
router.use((req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        httpRequestDurationMicroseconds
            .labels(req.method, req.route?.path || req.path, res.statusCode)
            .observe(duration);
    });
    
    next();
});

/**
 * Prometheus指标端点
 */
router.get('/', async (req, res) => {
    try {
        res.set('Content-Type', promClient.register.contentType);
        const metrics = await promClient.register.metrics();
        res.send(metrics);
    } catch (error) {
        console.error('指标收集失败:', error);
        res.status(500).json({
            error: '指标收集失败',
            message: error.message
        });
    }
});

/**
 * 系统概览指标
 */
router.get('/overview', async (req, res) => {
    try {
        const metrics = await promClient.register.getMetricsAsJSON();
        
        // 过滤出关键指标
        const keyMetrics = metrics.filter(metric => 
            metric.name.includes('health_score') ||
            metric.name.includes('active_alerts') ||
            metric.name.includes('quantum_hardware_status')
        );
        
        res.json({
            timestamp: new Date().toISOString(),
            metrics: keyMetrics
        });
    } catch (error) {
        console.error('概览指标获取失败:', error);
        res.status(500).json({
            error: '概览指标获取失败',
            message: error.message
        });
    }
});

/**
 * 健康度指标
 */
router.get('/health', async (req, res) => {
    try {
        const metrics = await promClient.register.getMetricsAsJSON();
        const healthMetrics = metrics.filter(metric => 
            metric.name.includes('health_score')
        );
        
        res.json({
            timestamp: new Date().toISOString(),
            healthMetrics: healthMetrics
        });
    } catch (error) {
        console.error('健康度指标获取失败:', error);
        res.status(500).json({
            error: '健康度指标获取失败',
            message: error.message
        });
    }
});

/**
 * 警报指标
 */
router.get('/alerts', async (req, res) => {
    try {
        const metrics = await promClient.register.getMetricsAsJSON();
        const alertMetrics = metrics.filter(metric => 
            metric.name.includes('active_alerts')
        );
        
        res.json({
            timestamp: new Date().toISOString(),
            alertMetrics: alertMetrics
        });
    } catch (error) {
        console.error('警报指标获取失败:', error);
        res.status(500).json({
            error: '警报指标获取失败',
            message: error.message
        });
    }
});

/**
 * 硬件状态指标
 */
router.get('/hardware', async (req, res) => {
    try {
        const metrics = await promClient.register.getMetricsAsJSON();
        const hardwareMetrics = metrics.filter(metric => 
            metric.name.includes('quantum_hardware_status')
        );
        
        res.json({
            timestamp: new Date().toISOString(),
            hardwareMetrics: hardwareMetrics
        });
    } catch (error) {
        console.error('硬件指标获取失败:', error);
        res.status(500).json({
            error: '硬件指标获取失败',
            message: error.message
        });
    }
});

/**
 * 自定义指标更新端点（供内部服务使用）
 */
router.post('/update', async (req, res) => {
    try {
        const { metric, value, labels = {} } = req.body;
        
        if (!metric || value === undefined) {
            return res.status(400).json({
                error: '缺少必要的参数: metric, value'
            });
        }
        
        // 根据指标名称更新对应的指标
        switch (metric) {
            case 'active_connections':
                activeConnections.set(value);
                break;
                
            case 'quantum_hardware_status':
                if (labels.hardware_id && labels.type !== undefined) {
                    quantumHardwareStatus.labels(labels.hardware_id, labels.type).set(value);
                }
                break;
                
            case 'system_health_score':
                if (labels.component) {
                    healthScore.labels(labels.component).set(value);
                }
                break;
                
            case 'active_alerts_count':
                if (labels.severity) {
                    alertCount.labels(labels.severity).set(value);
                }
                break;
                
            default:
                return res.status(400).json({
                    error: `不支持的指标类型: ${metric}`
                });
        }
        
        res.json({
            success: true,
            message: '指标更新成功'
        });
        
    } catch (error) {
        console.error('指标更新失败:', error);
        res.status(500).json({
            error: '指标更新失败',
            message: error.message
        });
    }
});

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;