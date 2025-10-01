/**
 * 量子机器学习API路由
 */

const express = require('express');
const router = express.Router();
const { validate } = require('../middleware/quantum');

/**
 * @openapi
 * /api/ml/train:
 *   post:
 *     tags: [Quantum]
 *     summary: 启动混合模型训练
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               modelType:
 *                 type: string
 *                 enum: [vqc, qnn]
 *               data:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       202:
 *         description: 训练会话已启动
 */
router.post('/train', 
  validate('mlTraining'),
  async (req, res) => {
    try {
      const result = await req.app.locals.quantumML.trainHybridModel(req.body);
      res.status(202).json(result);
    } catch (error) {
      res.status(500).json({ 
        error: error.message 
      });
    }
  }
);

/**
 * @openapi
 * /api/ml/status/{sessionId}:
 *   get:
 *     tags: [Quantum]
 *     summary: 获取训练状态
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 训练状态信息
 */
router.get('/status/:sessionId', async (req, res) => {
  const status = req.app.locals.quantumML.getTrainingStatus(
    req.params.sessionId
  );
  res.json(status);
});

// 标记为Express路由
router.__isExpressRouter = true;

module.exports = router;