/**
 * 量子系统性能监控API路由
 */

const express = require('express');
const router = express.Router();
const QuantumPerformanceMonitor = require('../services/QuantumPerformanceMonitor');

const performanceMonitor = new QuantumPerformanceMonitor();

/**
 * 获取性能报告
 */
router.get('/report', (req, res) => {
  try {
    const report = performanceMonitor.getPerformanceReport();
    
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
 * 获取实时监控数据
 */
router.get('/realtime', (req, res) => {
  try {
    const metrics = performanceMonitor.getRealTimeMetrics();
    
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
 * 获取性能历史数据
 */
router.get('/history', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const history = performanceMonitor.performanceHistory.slice(-limit);
    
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
 * 获取当前警报
 */
router.get('/alerts', (req, res) => {
  try {
    const alerts = performanceMonitor.alerts;
    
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
 * 获取优化策略
 */
router.get('/optimization-strategies', (req, res) => {
  try {
    const strategies = performanceMonitor.optimizationStrategies.map(s => ({
      name: s.name,
      description: s.description
    }));
    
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
 * 应用优化策略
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
    
    const result = performanceMonitor.applyOptimization(strategyName);
    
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
 * 获取性能趋势分析
 */
router.get('/trend-analysis', (req, res) => {
  try {
    const analysis = performanceMonitor.analyzePerformance();
    
    res.json({
      success: true,
      data: analysis.trendAnalysis,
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
    const analysis = performanceMonitor.analyzePerformance();
    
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
 * 获取关键问题
 */
router.get('/critical-issues', (req, res) => {
  try {
    const analysis = performanceMonitor.analyzePerformance();
    
    res.json({
      success: true,
      data: analysis.criticalIssues,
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
    const healthScore = performanceMonitor.calculateOverallHealth();
    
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
 * 批量获取监控数据
 */
router.get('/dashboard', (req, res) => {
  try {
    const realtimeMetrics = performanceMonitor.getRealTimeMetrics();
    const analysis = performanceMonitor.analyzePerformance();
    const strategies = performanceMonitor.optimizationStrategies.map(s => ({
      name: s.name,
      description: s.description
    }));
    
    const dashboardData = {
      realtime: realtimeMetrics,
      analysis: analysis,
      strategies: strategies,
      alerts: performanceMonitor.alerts,
      history: performanceMonitor.performanceHistory.slice(-10)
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
 * 重置监控数据
 */
router.post('/reset', (req, res) => {
  try {
    performanceMonitor.performanceHistory = [];
    performanceMonitor.alerts = [];
    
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