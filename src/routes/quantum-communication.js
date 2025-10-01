/**
 * 量子通信和量子密钥分发API路由
 */

const express = require('express');
const router = express.Router();
const QuantumCommunication = require('../services/QuantumCommunication');

const quantumCommService = new QuantumCommunication();

/**
 * BB84量子密钥分发协议
 */
router.post('/bb84', (req, res) => {
  try {
    const { keyLength, eavesdroppingProbability } = req.body;
    
    const result = quantumCommService.bb84Protocol(
      keyLength || 256,
      eavesdroppingProbability || 0.1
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
 * E91量子密钥分发协议
 */
router.post('/ekert91', (req, res) => {
  try {
    const { keyLength, channelLoss } = req.body;
    
    const result = quantumCommService.ekert91Protocol(
      keyLength || 256,
      channelLoss || 0.05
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
 * 量子安全直接通信
 */
router.post('/secure-communication', (req, res) => {
  try {
    const { message, protocol } = req.body;
    
    const result = quantumCommService.quantumSecureDirectCommunication(
      message || 'Hello Quantum World!',
      protocol || 'bb84'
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
 * 量子网络模拟
 */
router.post('/network-simulation', (req, res) => {
  try {
    const { nodes, connections, protocol } = req.body;
    
    const result = quantumCommService.simulateQuantumNetwork(
      nodes || 5,
      connections || 3,
      protocol || 'bb84'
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
 * 获取支持的协议
 */
router.get('/protocols', (req, res) => {
  try {
    res.json({
      success: true,
      data: quantumCommService.protocols,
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
 * 获取量子态定义
 */
router.get('/quantum-states', (req, res) => {
  try {
    res.json({
      success: true,
      data: quantumCommService.quantumStates,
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
 * 性能测试 - 多协议比较
 */
router.post('/performance-test', (req, res) => {
  try {
    const { tests, keyLength } = req.body;
    
    const testCount = tests || 5;
    const protocols = ['bb84', 'ekert91'];
    const results = {};
    
    protocols.forEach(protocol => {
      const protocolResults = [];
      
      for (let i = 0; i < testCount; i++) {
        let result;
        if (protocol === 'bb84') {
          result = quantumCommService.bb84Protocol(keyLength || 128, 0.05);
        } else {
          result = quantumCommService.ekert91Protocol(keyLength || 128, 0.03);
        }
        
        protocolResults.push({
          test: i + 1,
          keyLength: result.siftedKeyLength || result.secureKeyLength,
          errorRate: result.errorRate || 0,
          security: result.security,
          executionTime: Math.random() * 100 + 50 // 模拟执行时间
        });
      }
      
      results[protocol] = {
        tests: protocolResults,
        summary: calculateProtocolSummary(protocolResults)
      };
    });
    
    res.json({
      success: true,
      data: {
        protocols: results,
        comparison: compareProtocols(results),
        recommendations: generateRecommendations(results)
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
 * 计算协议性能摘要
 */
function calculateProtocolSummary(protocolResults) {
  const keyLengths = protocolResults.map(r => r.keyLength);
  const errorRates = protocolResults.map(r => r.errorRate);
  const executionTimes = protocolResults.map(r => r.executionTime);
  
  return {
    averageKeyLength: keyLengths.reduce((a, b) => a + b, 0) / keyLengths.length,
    averageErrorRate: errorRates.reduce((a, b) => a + b, 0) / errorRates.length,
    averageExecutionTime: executionTimes.reduce((a, b) => a + b, 0) / executionTimes.length,
    securityLevels: analyzeSecurityLevels(protocolResults.map(r => r.security)),
    reliability: calculateReliability(errorRates)
  };
}

/**
 * 分析安全等级
 */
function analyzeSecurityLevels(securityLevels) {
  const counts = {};
  securityLevels.forEach(level => {
    counts[level] = (counts[level] || 0) + 1;
  });
  
  return {
    distribution: counts,
    dominantLevel: Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b),
    confidence: Math.max(...Object.values(counts)) / securityLevels.length
  };
}

/**
 * 计算可靠性
 */
function calculateReliability(errorRates) {
  const avgErrorRate = errorRates.reduce((a, b) => a + b, 0) / errorRates.length;
  return 1 - avgErrorRate;
}

/**
 * 比较不同协议
 */
function compareProtocols(results) {
  const protocols = Object.keys(results);
  const comparison = {};
  
  protocols.forEach(protocol => {
    const summary = results[protocol].summary;
    comparison[protocol] = {
      performanceScore: calculatePerformanceScore(summary),
      securityScore: calculateSecurityScore(summary.securityLevels),
      efficiency: summary.averageKeyLength / summary.averageExecutionTime
    };
  });
  
  return {
    protocols: comparison,
    bestPerformance: protocols.reduce((a, b) => 
      comparison[a].performanceScore > comparison[b].performanceScore ? a : b
    ),
    bestSecurity: protocols.reduce((a, b) => 
      comparison[a].securityScore > comparison[b].securityScore ? a : b
    ),
    mostEfficient: protocols.reduce((a, b) => 
      comparison[a].efficiency > comparison[b].efficiency ? a : b
    )
  };
}

/**
 * 计算性能得分
 */
function calculatePerformanceScore(summary) {
  const keyLengthWeight = 0.4;
  const errorRateWeight = 0.4;
  const executionTimeWeight = 0.2;
  
  const normalizedKeyLength = summary.averageKeyLength / 256; // 相对于最大密钥长度
  const normalizedErrorRate = 1 - summary.averageErrorRate;
  const normalizedExecutionTime = 1 - (summary.averageExecutionTime / 500); // 相对于最大执行时间
  
  return (normalizedKeyLength * keyLengthWeight) +
         (normalizedErrorRate * errorRateWeight) +
         (normalizedExecutionTime * executionTimeWeight);
}

/**
 * 计算安全得分
 */
function calculateSecurityScore(securityLevels) {
  const securityWeights = {
    'high': 1.0,
    'secure': 0.9,
    'medium': 0.7,
    'low': 0.5,
    'marginal': 0.3,
    'compromised': 0.1
  };
  
  return securityWeights[securityLevels.dominantLevel] * securityLevels.confidence;
}

/**
 * 生成推荐
 */
function generateRecommendations(results) {
  const comparison = compareProtocols(results);
  
  const recommendations = [];
  
  if (comparison.bestPerformance === comparison.bestSecurity) {
    recommendations.push({
      type: 'optimal',
      protocol: comparison.bestPerformance,
      reason: '该协议在性能和安全性方面都表现最佳'
    });
  } else {
    recommendations.push({
      type: 'performance',
      protocol: comparison.bestPerformance,
      reason: '追求最高性能时的最佳选择'
    });
    recommendations.push({
      type: 'security',
      protocol: comparison.bestSecurity,
      reason: '追求最高安全性时的最佳选择'
    });
  }
  
  if (comparison.mostEfficient !== comparison.bestPerformance) {
    recommendations.push({
      type: 'efficiency',
      protocol: comparison.mostEfficient,
      reason: '资源受限环境下的高效选择'
    });
  }
  
  return recommendations;
}

/**
 * 量子通信安全审计
 */
router.post('/security-audit', (req, res) => {
  try {
    const { protocol, parameters, threatModel } = req.body;
    
    const auditResult = performSecurityAudit(protocol, parameters, threatModel);
    
    res.json({
      success: true,
      data: auditResult,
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
 * 执行安全审计
 */
function performSecurityAudit(protocol, parameters, threatModel) {
  const threats = threatModel || {
    eavesdropping: { probability: 0.1, impact: 'high' },
    intercept_resend: { probability: 0.05, impact: 'medium' },
    denial_of_service: { probability: 0.02, impact: 'low' }
  };
  
  const vulnerabilities = identifyVulnerabilities(protocol, parameters, threats);
  const riskAssessment = assessRisk(vulnerabilities);
  const mitigationStrategies = generateMitigationStrategies(vulnerabilities);
  
  return {
    protocol: protocol,
    threatModel: threats,
    vulnerabilities: vulnerabilities,
    riskAssessment: riskAssessment,
    mitigationStrategies: mitigationStrategies,
    overallRiskLevel: determineOverallRisk(riskAssessment)
  };
}

/**
 * 识别漏洞
 */
function identifyVulnerabilities(protocol, parameters, threats) {
  const vulnerabilities = [];
  
  Object.keys(threats).forEach(threat => {
    const threatInfo = threats[threat];
    const vulnerability = {
      threat: threat,
      probability: threatInfo.probability,
      impact: threatInfo.impact,
      description: getThreatDescription(threat, protocol),
      countermeasures: getCountermeasures(threat, protocol)
    };
    
    vulnerabilities.push(vulnerability);
  });
  
  return vulnerabilities;
}

/**
 * 获取威胁描述
 */
function getThreatDescription(threat, protocol) {
  const descriptions = {
    eavesdropping: `在${protocol}协议中，窃听者可能拦截量子信道并测量量子态`,
    intercept_resend: `攻击者拦截量子态并重新发送，可能破坏量子密钥的安全性`,
    denial_of_service: `拒绝服务攻击可能干扰量子通信信道`
  };
  
  return descriptions[threat] || '未知威胁类型';
}

/**
 * 获取对策
 */
function getCountermeasures(threat, protocol) {
  const countermeasures = {
    eavesdropping: ['使用诱骗态检测', '实施基比对', '增加密钥长度'],
    intercept_resend: ['量子态 tomography', '错误率监测', '贝尔不等式测试'],
    denial_of_service: ['信道冗余', '快速切换协议', '网络监控']
  };
  
  return countermeasures[threat] || ['实施通用安全措施'];
}

/**
 * 评估风险
 */
function assessRisk(vulnerabilities) {
  let totalRisk = 0;
  const riskDetails = [];
  
  vulnerabilities.forEach(vuln => {
    const riskScore = calculateRiskScore(vuln.probability, vuln.impact);
    totalRisk += riskScore;
    
    riskDetails.push({
      threat: vuln.threat,
      riskScore: riskScore,
      riskLevel: getRiskLevel(riskScore)
    });
  });
  
  return {
    totalRisk: totalRisk / vulnerabilities.length,
    details: riskDetails,
    overallLevel: getRiskLevel(totalRisk / vulnerabilities.length)
  };
}

/**
 * 计算风险得分
 */
function calculateRiskScore(probability, impact) {
  const impactWeights = {
    'high': 1.0,
    'medium': 0.7,
    'low': 0.3
  };
  
  return probability * impactWeights[impact];
}

/**
 * 获取风险等级
 */
function getRiskLevel(riskScore) {
  if (riskScore > 0.7) return 'critical';
  if (riskScore > 0.5) return 'high';
  if (riskScore > 0.3) return 'medium';
  return 'low';
}

/**
 * 生成缓解策略
 */
function generateMitigationStrategies(vulnerabilities) {
  const strategies = [];
  
  vulnerabilities.forEach(vuln => {
    strategies.push({
      threat: vuln.threat,
      strategies: vuln.countermeasures,
      priority: getMitigationPriority(vuln.riskScore)
    });
  });
  
  return strategies.sort((a, b) => b.priority - a.priority);
}

/**
 * 获取缓解优先级
 */
function getMitigationPriority(riskScore) {
  return riskScore * 100; // 风险越高，优先级越高
}

/**
 * 确定总体风险等级
 */
function determineOverallRisk(riskAssessment) {
  return riskAssessment.overallLevel;
}

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;