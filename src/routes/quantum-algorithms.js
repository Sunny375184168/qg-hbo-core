/**
 * 量子算法API路由
 */

const express = require('express');
const router = express.Router();
const QuantumAlgorithmService = require('../services/QuantumAlgorithmService');
const { validateAlgorithmParams } = require('../middleware/quantum');

// 初始化服务
const algorithmService = new QuantumAlgorithmService();

// 示例量子算法
const quantumAlgorithms = {
  grover: require('../algorithms/grover'),
  shor: require('../algorithms/shor'),
  qft: require('../algorithms/qft')
};

/**
 * @openapi
 * /api/algorithms/benchmark:
 *   post:
 *     tags: [Quantum]
 *     summary: 执行量子算法基准测试
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               algorithm:
 *                 type: string
 *               params:
 *                 type: object
 *     responses:
 *       200:
 *         description: 基准测试结果
 */
router.post('/benchmark', 
  validateAlgorithmParams,
  async (req, res) => {
    try {
      const { algorithm, params } = req.body;
      const result = await algorithmService.benchmark(
        algorithm, 
        quantumAlgorithms[algorithm],
        params
      );
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }
);

/**
 * @openapi
 * /api/algorithms/suggestions:
 *   post:
 *     tags: [Quantum]
 *     summary: 获取算法优化建议
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               benchmarkResults:
 *                 type: object
 *     responses:
 *       200:
 *         description: 优化建议列表
 */
router.post('/suggestions', async (req, res) => {
  try {
    const { benchmarkResults } = req.body;
    const suggestions = algorithmService.getOptimizationSuggestions(benchmarkResults);
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ 
      error: error.message 
    });
  }
});

// 标记为Express路由
router.__isExpressRouter = true;

module.exports = router;