/**
 * 高级量子计算研究API路由
 */

const express = require('express');
const router = express.Router();
const AdvancedQuantumResearch = require('../services/AdvancedQuantumResearch');

const researchService = new AdvancedQuantumResearch();

// 初始化研究服务
researchService.initialize();

/**
 * 获取研究统计信息
 */
router.get('/statistics', (req, res) => {
  try {
    const statistics = researchService.getResearchStatistics();
    
    res.json({
      success: true,
      data: statistics,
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
 * 获取研究项目列表
 */
router.get('/projects', (req, res) => {
  try {
    const projects = researchService.getResearchProjects();
    
    res.json({
      success: true,
      data: projects,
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
 * 获取实验历史
 */
router.get('/experiments', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const experiments = researchService.getExperimentHistory(limit);
    
    res.json({
      success: true,
      data: experiments,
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
    const algorithms = researchService.getSupportedAlgorithms();
    
    res.json({
      success: true,
      data: algorithms,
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
 * 执行量子机器学习实验
 */
router.post('/ml-experiment', async (req, res) => {
  try {
    const { algorithm, dataset, parameters } = req.body;
    
    if (!algorithm) {
      return res.status(400).json({
        success: false,
        error: '算法参数是必需的',
        timestamp: new Date().toISOString()
      });
    }
    
    const result = await researchService.runQuantumMLExperiment({
      algorithm: algorithm,
      dataset: dataset || { size: 1000, type: 'synthetic' },
      parameters: parameters || {}
    });
    
    res.json({
      success: result.success,
      data: result.success ? result.data : null,
      error: result.success ? null : result.error,
      executionTime: result.executionTime,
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
 * 执行量子优化实验
 */
router.post('/optimization-experiment', async (req, res) => {
  try {
    const { algorithm, problem, parameters } = req.body;
    
    if (!algorithm) {
      return res.status(400).json({
        success: false,
        error: '算法参数是必需的',
        timestamp: new Date().toISOString()
      });
    }
    
    const result = await researchService.runQuantumOptimizationExperiment({
      algorithm: algorithm,
      problem: problem || { complexity: 100, variables: 20 },
      parameters: parameters || {}
    });
    
    res.json({
      success: result.success,
      data: result.success ? result.data : null,
      error: result.success ? null : result.error,
      executionTime: result.executionTime,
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
 * 执行量子模拟实验
 */
router.post('/simulation-experiment', async (req, res) => {
  try {
    const { simulator, system, parameters } = req.body;
    
    if (!simulator) {
      return res.status(400).json({
        success: false,
        error: '模拟器参数是必需的',
        timestamp: new Date().toISOString()
      });
    }
    
    const result = await researchService.runQuantumSimulationExperiment({
      simulator: simulator,
      system: system || { complexity: 50, type: 'molecular' },
      parameters: parameters || {}
    });
    
    res.json({
      success: result.success,
      data: result.success ? result.data : null,
      error: result.success ? null : result.error,
      executionTime: result.executionTime,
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
 * 批量执行实验
 */
router.post('/batch-experiments', async (req, res) => {
  try {
    const { experiments } = req.body;
    
    if (!Array.isArray(experiments) || experiments.length === 0) {
      return res.status(400).json({
        success: false,
        error: '实验列表是必需的且不能为空',
        timestamp: new Date().toISOString()
      });
    }
    
    const results = [];
    
    for (const experiment of experiments) {
      let result;
      
      switch (experiment.type) {
        case 'ml':
          result = await researchService.runQuantumMLExperiment(experiment.config);
          break;
        case 'optimization':
          result = await researchService.runQuantumOptimizationExperiment(experiment.config);
          break;
        case 'simulation':
          result = await researchService.runQuantumSimulationExperiment(experiment.config);
          break;
        default:
          result = { success: false, error: `未知的实验类型: ${experiment.type}` };
      }
      
      results.push({
        type: experiment.type,
        config: experiment.config,
        result: result
      });
    }
    
    res.json({
      success: true,
      data: results,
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
router.post('/quantum-advantage-analysis', (req, res) => {
  try {
    const { algorithm, problemSize } = req.body;
    
    if (!algorithm || !problemSize) {
      return res.status(400).json({
        success: false,
        error: '算法和问题规模参数是必需的',
        timestamp: new Date().toISOString()
      });
    }
    
    const advantage = researchService.calculateQuantumAdvantage(algorithm, problemSize);
    
    res.json({
      success: true,
      data: advantage,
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
 * 研究进展报告
 */
router.get('/progress-report', (req, res) => {
  try {
    const statistics = researchService.getResearchStatistics();
    const projects = researchService.getResearchProjects();
    const experiments = researchService.getExperimentHistory(5);
    
    const report = {
      summary: statistics,
      activeProjects: projects,
      recentExperiments: experiments,
      recommendations: generateResearchRecommendations(statistics, projects)
    };
    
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
 * 生成研究建议
 */
function generateResearchRecommendations(statistics, projects) {
  const recommendations = [];
  
  // 基于成功率的建议
  if (statistics.successRate < 0.7) {
    recommendations.push({
      type: '成功率优化',
      priority: 'high',
      description: '实验成功率较低，建议优化实验参数和算法配置',
      suggestion: '增加训练数据量，调整超参数，使用更稳定的量子算法'
    });
  }
  
  // 基于突破性成果的建议
  if (statistics.breakthroughs === 0) {
    recommendations.push({
      type: '突破性研究',
      priority: 'medium',
      description: '尚未获得突破性成果，建议探索更前沿的研究方向',
      suggestion: '尝试量子-经典混合算法，研究量子纠错技术，探索量子机器学习新应用'
    });
  }
  
  // 基于项目进度的建议
  const lowProgressProjects = projects.filter(p => p.progress < 0.5);
  if (lowProgressProjects.length > 0) {
    recommendations.push({
      type: '项目加速',
      priority: 'medium',
      description: `${lowProgressProjects.length}个项目进度较慢`,
      suggestion: '增加资源投入，优化研究流程，寻求外部合作'
    });
  }
  
  // 基于实验数量的建议
  if (statistics.totalExperiments < 20) {
    recommendations.push({
      type: '实验扩展',
      priority: 'low',
      description: '实验数量较少，建议扩大研究规模',
      suggestion: '设计更多对比实验，测试不同参数组合，验证算法鲁棒性'
    });
  }
  
  return recommendations;
}

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;