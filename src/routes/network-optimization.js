/**
 * 网络优化API路由
 * 解决网络使用率危急问题，提供网络性能优化和监控
 */

const express = require('express');
const router = express.Router();
const NetworkOptimizationService = require('../services/NetworkOptimizationService');

// 创建网络优化服务实例
const networkOptimizationService = new NetworkOptimizationService();

/**
 * 获取网络优化服务状态
 */
router.get('/status', async (req, res) => {
    try {
        const status = networkOptimizationService.getStatus();
        
        res.json({
            success: true,
            data: status,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取网络性能报告
 */
router.get('/performance-report', async (req, res) => {
    try {
        const report = networkOptimizationService.getNetworkPerformanceReport();
        
        res.json({
            success: true,
            data: report,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 优化网络请求配置
 */
router.post('/optimize-request', async (req, res) => {
    try {
        const { requestConfig } = req.body;
        
        if (!requestConfig) {
            return res.status(400).json({
                success: false,
                error: '请求配置数据是必需的',
                timestamp: new Date().toISOString()
            });
        }
        
        const optimizedConfig = await networkOptimizationService.optimizeRequest(requestConfig);
        
        res.json({
            success: true,
            data: {
                original: requestConfig,
                optimized: optimizedConfig,
                improvements: this.calculateImprovements(requestConfig, optimizedConfig)
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 应用紧急网络优化
 */
router.post('/emergency-optimize', async (req, res) => {
    try {
        console.log('🚨 执行紧急网络优化...');
        
        // 应用紧急优化措施
        networkOptimizationService.applyEmergencyOptimizations();
        
        const report = networkOptimizationService.getNetworkPerformanceReport();
        
        res.json({
            success: true,
            data: {
                action: 'emergency_optimization_applied',
                report: report,
                recommendations: report.recommendations
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 调整优化策略
 */
router.post('/adjust-strategies', async (req, res) => {
    try {
        const { strategies } = req.body;
        
        if (!strategies) {
            return res.status(400).json({
                success: false,
                error: '优化策略配置是必需的',
                timestamp: new Date().toISOString()
            });
        }
        
        // 更新优化策略
        Object.assign(networkOptimizationService.optimizationStrategies, strategies);
        
        // 重新应用策略
        networkOptimizationService.applyOptimizationStrategies();
        
        res.json({
            success: true,
            data: {
                updatedStrategies: networkOptimizationService.optimizationStrategies,
                message: '优化策略已更新并应用'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取网络诊断信息
 */
router.get('/diagnostics', async (req, res) => {
    try {
        const diagnostics = {
            networkStats: networkOptimizationService.networkStats,
            optimizationStrategies: networkOptimizationService.optimizationStrategies,
            performanceScore: networkOptimizationService.calculateNetworkPerformanceScore(
                networkOptimizationService.networkStats
            ),
            connectionPoolStatus: this.getConnectionPoolStatus(),
            recommendations: this.generateDiagnosticRecommendations()
        };
        
        res.json({
            success: true,
            data: diagnostics,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 健康检查
 */
router.get('/health', (req, res) => {
    const status = networkOptimizationService.getStatus();
    
    res.json({
        success: true,
        data: {
            service: '网络优化服务',
            status: status.isInitialized ? 'healthy' : 'initializing',
            performanceScore: status.performanceScore,
            optimizationStrategies: status.optimizationStrategies,
            connectionPoolSize: status.connectionPoolSize,
            uptime: process.uptime(),
            timestamp: new Date().toISOString()
        }
    });
});

/**
 * 计算改进效果
 */
function calculateImprovements(original, optimized) {
    const improvements = [];
    
    if (optimized.headers && optimized.headers['Accept-Encoding']) {
        improvements.push('数据压缩已启用');
    }
    
    if (optimized.cache) {
        improvements.push('缓存策略已应用');
    }
    
    if (optimized.keepalive) {
        improvements.push('连接复用已启用');
    }
    
    return improvements.length > 0 ? improvements : ['配置已优化'];
}

/**
 * 获取连接池状态
 */
function getConnectionPoolStatus() {
    const pool = networkOptimizationService.networkStats.connectionPool;
    let idleCount = 0;
    let activeCount = 0;
    
    pool.forEach(connection => {
        if (connection.status === 'idle') {
            idleCount++;
        } else {
            activeCount++;
        }
    });
    
    return {
        total: pool.size,
        idle: idleCount,
        active: activeCount,
        utilizationRate: (activeCount / pool.size) * 100
    };
}

/**
 * 生成诊断建议
 */
function generateDiagnosticRecommendations() {
    const score = networkOptimizationService.calculateNetworkPerformanceScore(
        networkOptimizationService.networkStats
    );
    
    const recommendations = [];
    
    if (score < 60) {
        recommendations.push('网络性能危急，建议立即优化');
        recommendations.push('检查网络基础设施和带宽配置');
        recommendations.push('考虑实施CDN加速');
    }
    
    if (score < 40) {
        recommendations.push('紧急网络优化需求');
        recommendations.push('实施负载均衡和流量控制');
        recommendations.push('启用请求限流保护');
    }
    
    if (score >= 80) {
        recommendations.push('网络性能良好，继续保持');
    }
    
    return recommendations;
}

// 确保导出的是Express Router实例
module.exports = Object.assign(router, {
    __isExpressRouter: true
});