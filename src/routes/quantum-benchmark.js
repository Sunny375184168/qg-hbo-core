/**
 * 量子算法基准测试和性能分析API路由
 */

const express = require('express');
const router = express.Router();
const QuantumBenchmark = require('../services/QuantumBenchmark');

const benchmarkService = new QuantumBenchmark();

/**
 * 执行量子算法基准测试
 */
router.post('/benchmark', (req, res) => {
  try {
    const { algorithm, problemSize, hardwarePlatform } = req.body;
    
    const result = benchmarkService.runBenchmark(
      algorithm || 'grover',
      problemSize || 100,
      hardwarePlatform || 'superconducting'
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
 * 比较不同算法性能
 */
router.post('/compare-algorithms', (req, res) => {
  try {
    const { algorithms, problemSize, hardwarePlatform } = req.body;
    
    const result = benchmarkService.compareAlgorithms(
      algorithms || ['grover', 'shor', 'qft'],
      problemSize || 100,
      hardwarePlatform || 'superconducting'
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
 * 比较不同硬件平台
 */
router.post('/compare-platforms', (req, res) => {
  try {
    const { algorithm, problemSize, platforms } = req.body;
    
    const result = benchmarkService.compareHardwarePlatforms(
      algorithm || 'grover',
      problemSize || 100,
      platforms || ['superconducting', 'trapped_ion', 'photonics']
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
 * 量子优势分析
 */
router.post('/quantum-advantage', (req, res) => {
  try {
    const { quantumAlgorithm, classicalAlgorithm, problemSizes } = req.body;
    
    const result = benchmarkService.analyzeQuantumAdvantage(
      quantumAlgorithm || 'grover',
      classicalAlgorithm || 'linear_search',
      problemSizes || [10, 100, 1000, 10000]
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
 * 获取支持的算法
 */
router.get('/algorithms', (req, res) => {
  try {
    res.json({
      success: true,
      data: benchmarkService.algorithms,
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
 * 获取支持的硬件平台
 */
router.get('/hardware-platforms', (req, res) => {
  try {
    res.json({
      success: true,
      data: benchmarkService.hardwarePlatforms,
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
 * 性能测试 - 多算法多平台基准测试
 */
router.post('/comprehensive-test', (req, res) => {
  try {
    const { algorithms, problemSizes, platforms } = req.body;
    
    const testAlgorithms = algorithms || ['grover', 'shor', 'qft', 'vqe'];
    const testProblemSizes = problemSizes || [10, 100, 1000];
    const testPlatforms = platforms || ['superconducting', 'trapped_ion'];
    
    const comprehensiveResults = {};
    
    testAlgorithms.forEach(algorithm => {
      comprehensiveResults[algorithm] = {};
      
      testProblemSizes.forEach(problemSize => {
        comprehensiveResults[algorithm][problemSize] = {};
        
        testPlatforms.forEach(platform => {
          const result = benchmarkService.runBenchmark(algorithm, problemSize, platform);
          comprehensiveResults[algorithm][problemSize][platform] = {
            performance: result.performance,
            feasibility: result.feasibility.overall,
            keyMetrics: {
              executionTime: result.performance.executionTime,
              successProbability: result.performance.successProbability,
              quantumVolume: result.performance.quantumVolume
            }
          };
        });
      });
    });
    
    // 生成综合报告
    const summary = generateComprehensiveSummary(comprehensiveResults);
    
    res.json({
      success: true,
      data: {
        comprehensiveResults: comprehensiveResults,
        summary: summary,
        recommendations: generateComprehensiveRecommendations(comprehensiveResults, summary)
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
 * 生成综合摘要
 */
function generateComprehensiveSummary(results) {
  const algorithms = Object.keys(results);
  const problemSizes = Object.keys(results[algorithms[0]] || {});
  const platforms = Object.keys(results[algorithms[0]][problemSizes[0]] || {});
  
  const summary = {
    totalTests: algorithms.length * problemSizes.length * platforms.length,
    feasibleTests: 0,
    bestPerformance: { algorithm: '', platform: '', problemSize: 0, metric: 0 },
    mostFeasible: { algorithm: '', platform: '', problemSize: 0, feasibility: 0 },
    platformComparison: {}
  };
  
  let maxAlgorithmicGain = 0;
  let maxFeasibility = 0;
  
  algorithms.forEach(algorithm => {
    problemSizes.forEach(problemSize => {
      platforms.forEach(platform => {
        const result = results[algorithm][problemSize][platform];
        
        if (result.feasibility) {
          summary.feasibleTests++;
        }
        
        // 寻找最佳性能
        if (result.keyMetrics.quantumVolume > maxAlgorithmicGain) {
          maxAlgorithmicGain = result.keyMetrics.quantumVolume;
          summary.bestPerformance = {
            algorithm: algorithm,
            platform: platform,
            problemSize: parseInt(problemSize),
            metric: result.keyMetrics.quantumVolume
          };
        }
        
        // 寻找最可行配置
        const feasibilityScore = result.keyMetrics.successProbability * (result.feasibility ? 1 : 0.5);
        if (feasibilityScore > maxFeasibility) {
          maxFeasibility = feasibilityScore;
          summary.mostFeasible = {
            algorithm: algorithm,
            platform: platform,
            problemSize: parseInt(problemSize),
            feasibility: feasibilityScore
          };
        }
        
        // 平台比较
        if (!summary.platformComparison[platform]) {
          summary.platformComparison[platform] = {
            totalTests: 0,
            feasibleTests: 0,
            averageSuccessProbability: 0,
            averageExecutionTime: 0
          };
        }
        
        summary.platformComparison[platform].totalTests++;
        if (result.feasibility) {
          summary.platformComparison[platform].feasibleTests++;
        }
        summary.platformComparison[platform].averageSuccessProbability += result.keyMetrics.successProbability;
        summary.platformComparison[platform].averageExecutionTime += result.keyMetrics.executionTime;
      });
    });
  });
  
  // 计算平台平均值
  Object.keys(summary.platformComparison).forEach(platform => {
    const platformData = summary.platformComparison[platform];
    platformData.averageSuccessProbability /= platformData.totalTests;
    platformData.averageExecutionTime /= platformData.totalTests;
    platformData.feasibilityRate = platformData.feasibleTests / platformData.totalTests;
  });
  
  summary.feasibilityRate = summary.feasibleTests / summary.totalTests;
  
  return summary;
}

/**
 * 生成综合建议
 */
function generateComprehensiveRecommendations(results, summary) {
  const recommendations = [];
  
  // 基于最佳性能的建议
  recommendations.push({
    type: '性能优化',
    description: '基于量子体积最大化的配置',
    recommendation: `使用${summary.bestPerformance.algorithm}算法在${summary.bestPerformance.platform}平台上处理${summary.bestPerformance.problemSize}规模的问题`
  });
  
  // 基于可行性的建议
  recommendations.push({
    type: '实际部署',
    description: '基于最高可行性的配置',
    recommendation: `使用${summary.mostFeasible.algorithm}算法在${summary.mostFeasible.platform}平台上处理${summary.mostFeasible.problemSize}规模的问题`
  });
  
  // 平台选择建议
  const bestPlatform = Object.keys(summary.platformComparison).reduce((a, b) => 
    summary.platformComparison[a].feasibilityRate > summary.platformComparison[b].feasibilityRate ? a : b
  );
  
  recommendations.push({
    type: '平台选择',
    description: '基于整体可行性率',
    recommendation: `推荐使用${bestPlatform}平台，可行性率${(summary.platformComparison[bestPlatform].feasibilityRate * 100).toFixed(1)}%`
  });
  
  // 算法选择建议
  const algorithmStats = calculateAlgorithmStatistics(results);
  const bestAlgorithm = Object.keys(algorithmStats).reduce((a, b) => 
    algorithmStats[a].averageFeasibility > algorithmStats[b].averageFeasibility ? a : b
  );
  
  recommendations.push({
    type: '算法选择',
    description: '基于平均可行性',
    recommendation: `推荐使用${bestAlgorithm}算法，平均可行性${(algorithmStats[bestAlgorithm].averageFeasibility * 100).toFixed(1)}%`
  });
  
  return recommendations;
}

/**
 * 计算算法统计
 */
function calculateAlgorithmStatistics(results) {
  const algorithms = Object.keys(results);
  const stats = {};
  
  algorithms.forEach(algorithm => {
    const problemSizes = Object.keys(results[algorithm]);
    const platforms = Object.keys(results[algorithm][problemSizes[0]]);
    
    stats[algorithm] = {
      totalTests: problemSizes.length * platforms.length,
      feasibleTests: 0,
      averageSuccessProbability: 0,
      averageExecutionTime: 0
    };
    
    problemSizes.forEach(problemSize => {
      platforms.forEach(platform => {
        const result = results[algorithm][problemSize][platform];
        
        if (result.feasibility) {
          stats[algorithm].feasibleTests++;
        }
        
        stats[algorithm].averageSuccessProbability += result.keyMetrics.successProbability;
        stats[algorithm].averageExecutionTime += result.keyMetrics.executionTime;
      });
    });
    
    stats[algorithm].averageSuccessProbability /= stats[algorithm].totalTests;
    stats[algorithm].averageExecutionTime /= stats[algorithm].totalTests;
    stats[algorithm].averageFeasibility = stats[algorithm].feasibleTests / stats[algorithm].totalTests;
  });
  
  return stats;
}

/**
 * 资源需求预测
 */
router.post('/resource-prediction', (req, res) => {
  try {
    const { algorithm, targetProblemSize, targetSuccessProbability } = req.body;
    
    const prediction = predictResourceRequirements(
      algorithm || 'grover',
      targetProblemSize || 1000,
      targetSuccessProbability || 0.9
    );
    
    res.json({
      success: true,
      data: prediction,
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
 * 预测资源需求
 */
function predictResourceRequirements(algorithm, targetProblemSize, targetSuccessProbability) {
  const algoInfo = benchmarkService.algorithms[algorithm];
  if (!algoInfo) {
    throw new Error(`未知的量子算法: ${algorithm}`);
  }
  
  // 简化的预测模型
  const qubitsRequired = benchmarkService.calculateQubitsRequired(algoInfo, targetProblemSize);
  const gatesRequired = benchmarkService.calculateGatesRequired(algoInfo, targetProblemSize);
  
  // 计算所需的门保真度
  const requiredGateFidelity = Math.pow(targetSuccessProbability, 1 / gatesRequired);
  
  const prediction = {
    algorithm: algoInfo.name,
    targetProblemSize: targetProblemSize,
    targetSuccessProbability: targetSuccessProbability,
    predictedRequirements: {
      qubits: qubitsRequired,
      gates: gatesRequired,
      circuitDepth: benchmarkService.calculateCircuitDepth(gatesRequired, qubitsRequired),
      requiredGateFidelity: requiredGateFidelity
    },
    hardwareRecommendations: generateHardwareRecommendations(requiredGateFidelity, qubitsRequired)
  };
  
  return prediction;
}

/**
 * 生成硬件推荐
 */
function generateHardwareRecommendations(requiredGateFidelity, qubitsRequired) {
  const platforms = benchmarkService.hardwarePlatforms;
  const recommendations = [];
  
  Object.keys(platforms).forEach(platform => {
    const platformInfo = platforms[platform];
    const platformFidelity = benchmarkService.parseFidelity(platformInfo.gateFidelity);
    const platformQubits = parseInt(platformInfo.qubitCount.split('-')[1]) || 50;
    
    const suitability = {
      platform: platformInfo.name,
      gateFidelity: platformInfo.gateFidelity,
      availableQubits: platformQubits,
      meetsFidelityRequirement: platformFidelity >= requiredGateFidelity,
      meetsQubitRequirement: platformQubits >= qubitsRequired,
      suitabilityScore: calculateSuitabilityScore(platformFidelity, platformQubits, requiredGateFidelity, qubitsRequired)
    };
    
    recommendations.push(suitability);
  });
  
  // 按适合度排序
  recommendations.sort((a, b) => b.suitabilityScore - a.suitabilityScore);
  
  return {
    recommendations: recommendations,
    bestPlatform: recommendations[0]?.platform || '无合适平台'
  };
}

/**
 * 计算适合度得分
 */
function calculateSuitabilityScore(platformFidelity, platformQubits, requiredFidelity, requiredQubits) {
  const fidelityScore = platformFidelity >= requiredFidelity ? 1 : platformFidelity / requiredFidelity;
  const qubitScore = platformQubits >= requiredQubits ? 1 : platformQubits / requiredQubits;
  
  return (fidelityScore * 0.6 + qubitScore * 0.4) * 100; // 加权得分
}

// 标记为Express Router
router.__isExpressRouter = true;
module.exports = router;