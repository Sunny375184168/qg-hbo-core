/**
 * 内存监控API路由
 */

const express = require('express');
const router = express.Router();
const MemoryOptimizer = require('../services/MemoryOptimizer');

const memoryOptimizer = new MemoryOptimizer();

// 获取内存统计信息
router.get('/stats', (req, res) => {
    const stats = memoryOptimizer.getStats();
    res.json({
        success: true,
        data: {
            memoryUsage: process.memoryUsage(),
            optimizationStats: stats,
            timestamp: new Date().toISOString()
        }
    });
});

// 手动触发内存清理
router.post('/cleanup', (req, res) => {
    const result = memoryOptimizer.forceCleanupExternal();
    res.json({
        success: result.success,
        freedMemory: result.freedMemory,
        message: result.success ? '内存清理成功' : '内存清理失败',
        timestamp: new Date().toISOString()
    });
});

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;