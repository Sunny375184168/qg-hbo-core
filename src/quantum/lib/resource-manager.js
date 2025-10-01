const { Matrix } = require('ml-matrix');
const { REINFORCE } = require('reinforce-js');
const cloudScheduler = require('./cloud-scheduler');

class DynamicResourceAllocator {
  constructor() {
    this.cpuQuota = 1.0;
    this.memoryPool = [];
    this.healthStatus = true;
    this.loadHistory = [];
    this.clusterNodes = new Map();
  }

  checkHealth() {
    this.healthStatus = process.memoryUsage().heapUsed < 500 * 1024 * 1024;
    return this.healthStatus;
  }

  predictLoad() {
    try {
      if (this.loadHistory.length < 3) return 1.0;
      
      // 基础线性回归替代方案
      let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
      const n = this.loadHistory.length;
      
      this.loadHistory.forEach((y, x) => {
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumXX += x * x;
      });
      
      const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;
      
      return Math.max(0.5, Math.min(1.5, slope * 0.7 + intercept * 0.3));
    } catch (e) {
      console.error('⚠️ 负载预测降级:', e.message);
      return 1.0;
    }
  }

  syncClusterState(nodes = []) {
    // 初始化默认集群状态
    if (!nodes || nodes.length === 0) {
      return this.cpuQuota || 1.0; // 降级返回自身状态
    }

    try {
      this.clusterNodes = new Map(nodes);
      const validNodes = [...this.clusterNodes.values()].filter(n => 
        !isNaN(n.cpuQuota) && isFinite(n.cpuQuota));
      
      if (validNodes.length === 0) return 1.0;
      
      const totalQuota = validNodes.reduce((a,b) => a + b.cpuQuota, 0);
      const avg = totalQuota / validNodes.length;
      return isNaN(avg) ? 1.0 : avg;
    } catch (e) {
      console.error('⚠️ 集群状态同步降级:', e.message);
      return 1.0;
    }
  }

  adjustResources() {
    // 机器学习预测
    const predictedLoad = this.predictLoad();
    this.loadHistory.push(process.cpuUsage().system);
    if (this.loadHistory.length > 10) this.loadHistory.shift();

    // 集群协同
    const clusterAvg = this.syncClusterState();
    const localFactor = process.memoryUsage().heapUsed / (1024 * 1024);
    
    // 安全动态调整
    const newQuota = clusterAvg * 0.6 + predictedLoad * 0.4 - localFactor * 0.01;
    if (isNaN(newQuota) || !isFinite(newQuota)) {
      console.error('⚠️ 非法CPU配额计算:', {clusterAvg, predictedLoad, localFactor});
      this.cpuQuota = 1.0;
    } else {
      this.cpuQuota = Math.max(0.5, Math.min(1.5, newQuota));
    }
    
    // 安全内存分配 (分块初始化)
    const safeBase = 512; // 更保守的基数
    const poolSize = Math.min(256 * 1024, Math.floor(safeBase * this.cpuQuota));
    
    if (poolSize <= 0 || !Number.isFinite(poolSize)) {
      console.error('⚠️ 非法内存池大小:', poolSize);
      this.memoryPool = [];
      return;
    }

    // 分块初始化避免内存冲击
    this.memoryPool = [];
    const chunkSize = 10000;
    for (let i = 0; i < poolSize; i += chunkSize) {
      this.memoryPool.push(...new Array(Math.min(chunkSize, poolSize - i)));
    }

    if (poolSize >= 256 * 1024) {
      console.warn('⚠️ 内存池达到安全上限256MB');
    }
  }
}

module.exports = { DynamicResourceAllocator };