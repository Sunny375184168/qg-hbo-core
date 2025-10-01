/**
 * 仪表盘路由
 * 提供前端仪表盘页面的路由服务
 */

const express = require('express');
const path = require('path');
const router = express.Router();

/**
 * 仪表盘主页面
 */
router.get('/', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } catch (error) {
        console.error('仪表盘页面加载失败:', error);
        res.status(500).json({
            error: '仪表盘页面加载失败',
            message: error.message
        });
    }
});

/**
 * 健康评估仪表盘
 */
router.get('/health', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } catch (error) {
        console.error('健康评估仪表盘页面加载失败:', error);
        res.status(500).json({
            error: '健康评估仪表盘页面加载失败',
            message: error.message
        });
    }
});

/**
 * 量子硬件监控仪表盘
 */
router.get('/hardware', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } catch (error) {
        console.error('硬件监控仪表盘页面加载失败:', error);
        res.status(500).json({
            error: '硬件监控仪表盘页面加载失败',
            message: error.message
        });
    }
});

/**
 * 任务追踪仪表盘
 */
router.get('/tasks', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } catch (error) {
        console.error('任务追踪仪表盘页面加载失败:', error);
        res.status(500).json({
            error: '任务追踪仪表盘页面加载失败',
            message: error.message
        });
    }
});

/**
 * 性能分析仪表盘
 */
router.get('/performance', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } catch (error) {
        console.error('性能分析仪表盘页面加载失败:', error);
        res.status(500).json({
            error: '性能分析仪表盘页面加载失败',
            message: error.message
        });
    }
});

/**
 * 警报管理仪表盘
 */
router.get('/alerts', (req, res) => {
    try {
        res.sendFile(path.join(__dirname, '../../frontend/index.html'));
    } catch (error) {
        console.error('警报管理仪表盘页面加载失败:', error);
        res.status(500).json({
            error: '警报管理仪表盘页面加载失败',
            message: error.message
        });
    }
});

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;