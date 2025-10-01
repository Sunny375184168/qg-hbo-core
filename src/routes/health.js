// 健康评估API路由
const express = require('express');
const router = express.Router();

// 健康评估服务实例（通过依赖注入）
let healthService;
let alertService;

/**
 * 设置健康评估服务
 */
function setHealthServices(healthAssessmentService, alertServiceInstance) {
    healthService = healthAssessmentService;
    alertService = alertServiceInstance;
}

/**
 * 获取系统健康评估报告
 */
router.get('/assessment', async (req, res) => {
    try {
        if (!healthService) {
            return res.status(503).json({
                error: '健康评估服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const assessmentReport = await healthService.performHealthAssessment();
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: assessmentReport
        });
        
    } catch (error) {
        console.error('健康评估API错误:', error);
        res.status(500).json({
            success: false,
            error: '健康评估失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取健康评估历史
 */
router.get('/assessment/history', async (req, res) => {
    try {
        if (!healthService) {
            return res.status(503).json({
                error: '健康评估服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const limit = parseInt(req.query.limit) || 50;
        const history = healthService.getAssessmentHistory().slice(-limit);
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: {
                history: history,
                count: history.length
            }
        });
        
    } catch (error) {
        console.error('获取健康评估历史错误:', error);
        res.status(500).json({
            success: false,
            error: '获取历史失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取最新健康评估
 */
router.get('/assessment/latest', async (req, res) => {
    try {
        if (!healthService) {
            return res.status(503).json({
                error: '健康评估服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const latestAssessment = healthService.getLatestAssessment();
        
        if (!latestAssessment) {
            return res.status(404).json({
                success: false,
                error: '暂无健康评估数据',
                timestamp: new Date().toISOString()
            });
        }
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: latestAssessment
        });
        
    } catch (error) {
        console.error('获取最新健康评估错误:', error);
        res.status(500).json({
            success: false,
            error: '获取最新评估失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取活跃警报
 */
router.get('/alerts/active', async (req, res) => {
    try {
        if (!alertService) {
            return res.status(503).json({
                error: '警报服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const activeAlerts = alertService.getActiveAlerts();
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: {
                alerts: activeAlerts,
                count: activeAlerts.length,
                statistics: alertService.getAlertStatistics()
            }
        });
        
    } catch (error) {
        console.error('获取活跃警报错误:', error);
        res.status(500).json({
            success: false,
            error: '获取警报失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取警报历史
 */
router.get('/alerts/history', async (req, res) => {
    try {
        if (!alertService) {
            return res.status(503).json({
                error: '警报服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const limit = parseInt(req.query.limit) || 100;
        const history = alertService.getAlertHistory(limit);
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: {
                alerts: history,
                count: history.length
            }
        });
        
    } catch (error) {
        console.error('获取警报历史错误:', error);
        res.status(500).json({
            success: false,
            error: '获取警报历史失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 确认警报
 */
router.post('/alerts/:alertId/acknowledge', async (req, res) => {
    try {
        if (!alertService) {
            return res.status(503).json({
                error: '警报服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const { alertId } = req.params;
        const success = alertService.acknowledgeAlert(alertId);
        
        if (success) {
            res.json({
                success: true,
                message: '警报已确认',
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(404).json({
                success: false,
                error: '警报不存在或已被确认',
                timestamp: new Date().toISOString()
            });
        }
        
    } catch (error) {
        console.error('确认警报错误:', error);
        res.status(500).json({
            success: false,
            error: '确认警报失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 解决警报
 */
router.post('/alerts/:alertId/resolve', async (req, res) => {
    try {
        if (!alertService) {
            return res.status(503).json({
                error: '警报服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const { alertId } = req.params;
        const success = alertService.resolveAlert(alertId);
        
        if (success) {
            res.json({
                success: true,
                message: '警报已解决',
                timestamp: new Date().toISOString()
            });
        } else {
            res.status(404).json({
                success: false,
                error: '警报不存在或已被解决',
                timestamp: new Date().toISOString()
            });
        }
        
    } catch (error) {
        console.error('解决警报错误:', error);
        res.status(500).json({
            success: false,
            error: '解决警报失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 清理已解决的警报
 */
router.delete('/alerts/cleanup', async (req, res) => {
    try {
        if (!alertService) {
            return res.status(503).json({
                error: '警报服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const cleanedCount = alertService.clearResolvedAlerts();
        
        res.json({
            success: true,
            message: `已清理 ${cleanedCount} 个已解决的警报`,
            timestamp: new Date().toISOString(),
            data: {
                cleanedCount: cleanedCount
            }
        });
        
    } catch (error) {
        console.error('清理警报错误:', error);
        res.status(500).json({
            success: false,
            error: '清理警报失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * 获取系统指标
 */
router.get('/metrics/system', async (req, res) => {
    try {
        if (!healthService || !healthService.metricsCollector) {
            return res.status(503).json({
                error: '指标收集服务未初始化',
                timestamp: new Date().toISOString()
            });
        }

        const metrics = await healthService.metricsCollector.collectMetrics();
        
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            data: metrics
        });
        
    } catch (error) {
        console.error('获取系统指标错误:', error);
        res.status(500).json({
            success: false,
            error: '获取系统指标失败',
            message: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = {
    router,
    setHealthServices
};