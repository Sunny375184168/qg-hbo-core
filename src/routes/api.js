// 主API路由文件
const express = require('express');
const router = express.Router();

// 导入子路由
const healthModule = require('./health');
const healthRouterInstance = healthModule.router;

// 确保子路由已正确初始化
if (!healthRouterInstance || typeof healthRouterInstance !== 'function') {
    console.error('❌ 健康路由初始化失败');
    process.exit(1);
}

// API路由版本控制
router.use('/v1/health', healthRouterInstance);

// API根路径
router.get('/', (req, res) => {
    res.json({
        message: 'QG-HBO可视化大屏API服务',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        endpoints: {
            health: '/api/v1/health',
            assessment: '/api/v1/health/assessment',
            alerts: '/api/v1/health/alerts',
            metrics: '/api/v1/health/metrics'
        }
    });
});

// 健康检查端点
router.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        service: 'api-router',
        timestamp: new Date().toISOString()
    });
});

// 验证Router实例
const isValidRouter = typeof router.use === 'function' && 
                     typeof router.handle === 'function' &&
                     typeof router.get === 'function' &&
                     typeof router.post === 'function';

if (!isValidRouter) {
    console.error('❌ 无效的路由实例', {
        hasUse: typeof router.use === 'function',
        hasHandle: typeof router.handle === 'function',
        hasGet: typeof router.get === 'function',
        hasPost: typeof router.post === 'function'
    });
    process.exit(1);
}

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;

// 开发环境调试信息
if (process.env.NODE_ENV !== 'production') {
    console.log('🔍 API路由模块验证:', {
        type: typeof router,
        isRouter: router instanceof require('express').Router,
        methods: Object.keys(router),
        routes: router.stack.map(layer => ({
            path: layer.route?.path,
            methods: layer.route?.methods,
            handler: layer.route?.stack?.[0]?.handle?.name || 'anonymous'
        }))
    });
}


