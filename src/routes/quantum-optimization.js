/**
 * 量子算法性能优化API路由
 * 高级量子计算研究 - 性能优化接口
 */

const express = require('express');
const router = express.Router();
const QuantumAlgorithmOptimizer = require('../services/QuantumAlgorithmOptimizer');

// 初始化优化器
const optimizer = new QuantumAlgorithmOptimizer();

/**
 * 获取优化策略列表
 */
router.get('/strategies', (req, res) => {
    try {
        const strategies = Array.from(optimizer.optimizationStrategies.values());
        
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
 * 优化量子电路
 */
router.post('/optimize/circuit', async (req, res) => {
    try {
        const { circuit, strategy = 'gate_optimization', hardware } = req.body;

        if (!circuit) {
            return res.status(400).json({
                success: false,
                error: '电路数据不能为空',
                timestamp: new Date().toISOString()
            });
        }

        let result;
        switch (strategy) {
            case 'gate_optimization':
                result = optimizer.optimizeGateSequence(circuit);
                break;
            case 'qubit_mapping':
                if (!hardware) {
                    return res.status(400).json({
                        success: false,
                        error: '硬件配置不能为空',
                        timestamp: new Date().toISOString()
                    });
                }
                result = optimizer.optimizeQubitMapping(circuit, hardware);
                break;
            case 'error_mitigation':
                result = optimizer.applyErrorMitigation(circuit);
                break;
            default:
                return res.status(400).json({
                    success: false,
                    error: `不支持的优化策略: ${strategy}`,
                    timestamp: new Date().toISOString()
                });
        }

        res.json({
            success: true,
            data: result,
            strategy: strategy,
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
 * 优化量子算法
 */
router.post('/optimize/algorithm', async (req, res) => {
    try {
        const { algorithm, hardware } = req.body;

        if (!algorithm || !hardware) {
            return res.status(400).json({
                success: false,
                error: '算法和硬件配置不能为空',
                timestamp: new Date().toISOString()
            });
        }

        // 运行并行计算优化
        const parallelResult = optimizer.optimizeParallelComputation(algorithm);

        // 运行基准测试
        const benchmarkResult = await optimizer.runBenchmark(algorithm, hardware);

        res.json({
            success: true,
            data: {
                parallelOptimization: parallelResult,
                benchmark: benchmarkResult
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
 * 运行性能基准测试
 */
router.post('/benchmark', async (req, res) => {
    try {
        const { algorithm, hardware, iterations = 100 } = req.body;

        if (!algorithm || !hardware) {
            return res.status(400).json({
                success: false,
                error: '算法和硬件配置不能为空',
                timestamp: new Date().toISOString()
            });
        }

        const result = await optimizer.runBenchmark(algorithm, hardware, iterations);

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
 * 获取性能报告
 */
router.get('/performance/report', (req, res) => {
    try {
        const report = optimizer.generatePerformanceReport();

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
 * 比较优化效果
 */
router.post('/compare', async (req, res) => {
    try {
        const { original, optimized, hardware } = req.body;

        if (!original || !optimized || !hardware) {
            return res.status(400).json({
                success: false,
                error: '原始算法、优化算法和硬件配置不能为空',
                timestamp: new Date().toISOString()
            });
        }

        // 运行原始算法基准测试
        const originalBenchmark = await optimizer.runBenchmark(original, hardware);

        // 运行优化算法基准测试
        const optimizedBenchmark = await optimizer.runBenchmark(optimized, hardware);

        // 计算改进指标
        const improvement = {
            executionTime: this.calculateImprovement(
                originalBenchmark.summary.averageExecutionTime,
                optimizedBenchmark.summary.averageExecutionTime
            ),
            memoryUsage: this.calculateImprovement(
                originalBenchmark.summary.averageMemoryUsage,
                optimizedBenchmark.summary.averageMemoryUsage
            ),
            accuracy: this.calculateImprovement(
                optimizedBenchmark.summary.averageAccuracy,
                originalBenchmark.summary.averageAccuracy
            )
        };

        res.json({
            success: true,
            data: {
                original: originalBenchmark,
                optimized: optimizedBenchmark,
                improvement: improvement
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
 * 获取优化建议
 */
router.get('/recommendations', (req, res) => {
    try {
        const recommendations = optimizer.generateOptimizationRecommendations();

        res.json({
            success: true,
            data: recommendations,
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
 * 计算改进百分比
 */
function calculateImprovement(original, optimized) {
    if (original === 0) return 0;
    return ((original - optimized) / original) * 100;
}

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;