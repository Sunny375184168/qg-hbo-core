/**
 * 量子纠错和容错计算API路由
 */

const express = require('express');
const router = express.Router();
const QuantumErrorCorrection = require('../services/QuantumErrorCorrection');

const errorCorrectionService = new QuantumErrorCorrection();

/**
 * 应用量子纠错码
 */
router.post('/apply-correction', (req, res) => {
  try {
    const { logicalQubit, errorCode, errorModel } = req.body;
    
    const result = errorCorrectionService.applyErrorCorrection(
      logicalQubit || { state: '0' },
      errorCode || 'steane',
      errorModel || 'depolarizing'
    );
    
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
 * 容错量子计算
 */
router.post('/fault-tolerant', (req, res) => {
  try {
    const { circuit, errorCode, rounds } = req.body;
    
    const result = errorCorrectionService.faultTolerantComputation(
      circuit || { gates: ['H', 'CNOT'], qubits: 2 },
      errorCode || 'surface',
      rounds || 3
    );
    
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
 * 量子错误缓解
 */
router.post('/error-mitigation', (req, res) => {
  try {
    const { noisyResults, technique } = req.body;
    
    const result = errorCorrectionService.quantumErrorMitigation(
      noisyResults || [
        { value: 0.85, confidence: 0.9 },
        { value: 0.78, confidence: 0.8 },
        { value: 0.92, confidence: 0.95 }
      ],
      technique || 'zero_noise_extrapolation'
    );
    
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
 * 获取可用的纠错码
 */
router.get('/codes', (req, res) => {
  try {
    res.json({
      success: true,
      data: errorCorrectionService.errorCodes,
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
 * 获取错误模型
 */
router.get('/error-models', (req, res) => {
  try {
    res.json({
      success: true,
      data: errorCorrectionService.errorModels,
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
 * 测试量子纠错性能
 */
router.post('/performance-test', (req, res) => {
  try {
    const { tests, qubits, errorRate } = req.body;
    
    const performanceResults = [];
    const testCount = tests || 10;
    
    for (let i = 0; i < testCount; i++) {
      const result = errorCorrectionService.applyErrorCorrection(
        { state: i % 2 === 0 ? '0' : '1' },
        'steane',
        'depolarizing'
      );
      
      performanceResults.push({
        test: i + 1,
        fidelity: result.fidelity,
        errorRate: result.errorRate,
        physicalQubits: result.physicalQubits
      });
    }
    
    const avgFidelity = performanceResults.reduce((sum, r) => sum + r.fidelity, 0) / testCount;
    const avgErrorRate = performanceResults.reduce((sum, r) => sum + r.errorRate, 0) / testCount;
    
    res.json({
      success: true,
      data: {
        tests: performanceResults,
        summary: {
          averageFidelity: avgFidelity,
          averageErrorRate: avgErrorRate,
          totalTests: testCount,
          improvement: ((avgFidelity - 0.5) / 0.5) * 100 // 相对于50%基准的改进
        }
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

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;