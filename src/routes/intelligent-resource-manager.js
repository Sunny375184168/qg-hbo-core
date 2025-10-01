/**
 * 智能资源管理器API路由
 */

const express = require('express');
const router = express.Router();
const IntelligentResourceManager = require('../services/IntelligentResourceManager');

const resourceManager = new IntelligentResourceManager();

/**
 * 获取实时资源监控数据
 */
router.get('/realtime', (req, res) => {
  try {
    const metrics = resourceManager.getRealTimeMetrics();
    
    res.json({
      success: true,
      data: metrics,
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
 * 获取性能报告
 */
router.get('/performance-report', (req, res) => {
  try {
    const report = resourceManager.generatePerformanceReport();
    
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
 * 获取优化策略列表
 */
router.get('/optimization-strategies', (req, res) => {
  try {
    const strategies = resourceManager.getOptimizationStrategies();
    
    res.json({
      success: true,
      data: strategies,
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
 * 应用特定优化策略
 */
router.post('/apply-optimization', (req, res) => {
  try {
    const { strategyName } = req.body;
    
    if (!strategyName) {
      return res.status(400).json({
        success: false,
        error: '策略名称是必需的',
        timestamp: new Date().toISOString()
      });
    }
    
    const result = resourceManager.applySpecificOptimization(strategyName);
    
    res.json({
      success: true,
      data: result,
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
 * 获取资源使用历史
 */
router.get('/usage-history', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const history = resourceManager.performanceMetrics.slice(-limit);
    
    res.json({
      success: true,
      data: history,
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
 * 获取关键问题列表
 */
router.get('/critical-issues', (req, res) => {
  try {
    const analysis = resourceManager.analyzeResourceUsage();
    
    res.json({
      success: true,
      data: analysis.criticalResources,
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
 * 获取性能瓶颈分析
 */
router.get('/bottlenecks', (req, res) => {
  try {
    const analysis = resourceManager.analyzeResourceUsage();
    
    res.json({
      success: true,
      data: analysis.resourceBottlenecks,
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
 * 获取优化机会
 */
router.get('/optimization-opportunities', (req, res) => {
  try {
    const analysis = resourceManager.analyzeResourceUsage();
    
    res.json({
      success: true,
      data: analysis.optimizationOpportunities,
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
 * 获取性能趋势分析
 */
router.get('/trend-analysis', (req, res) => {
  try {
    const trend = resourceManager.analyzePerformanceTrend();
    
    res.json({
      success: true,
      data: trend,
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
 * 获取整体健康度
 */
router.get('/health-score', (req, res) => {
  try {
    const healthScore = resourceManager.calculateOverallHealth();
    
    res.json({
      success: true,
      data: { healthScore },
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
 * 获取警报历史
 */
router.get('/alert-history', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const alerts = resourceManager.alertSystem.slice(-limit);
    
    res.json({
      success: true,
      data: alerts,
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
 * 批量获取监控数据（用于仪表盘）
 */
router.get('/dashboard', (req, res) => {
  try {
    const realtimeMetrics = resourceManager.getRealTimeMetrics();
    const performanceReport = resourceManager.generatePerformanceReport();
    const strategies = resourceManager.getOptimizationStrategies();
    
    const dashboardData = {
      realtime: realtimeMetrics,
      performance: performanceReport,
      strategies: strategies,
      alerts: resourceManager.alertSystem.slice(-5),
      history: resourceManager.performanceMetrics.slice(-10)
    };
    
    res.json({
      success: true,
      data: dashboardData,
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
 * 手动触发资源优化
 */
router.post('/trigger-optimization', (req, res) => {
  try {
    resourceManager.applyOptimizations();
    
    res.json({
      success: true,
      message: '资源优化已触发',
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
 * 重置监控数据
 */
router.post('/reset', (req, res) => {
  try {
    resourceManager.performanceMetrics = [];
    resourceManager.alertSystem = [];
    
    res.json({
      success: true,
      message: '监控数据已重置',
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

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;