/**
 * 自动伸缩服务
 * 根据负载动态调整量子计算资源
 */

const config = require('../../config/quantum.json').scaling;
const pm2 = require('pm2');

class AutoScaler {
  constructor() {
    this.currentNodes = 4; // 初始节点数
    this.maxNodes = config.maxNodes;
  }

  async monitor() {
    setInterval(() => this.checkAndScale(), 30000); // 每30秒检查一次
  }

  async checkAndScale() {
    const { cpuUsage, queueLength } = await this.getMetrics();
    
    if (cpuUsage > config.cpuThreshold && this.currentNodes < this.maxNodes) {
      await this.scaleUp();
    } else if (queueLength < config.queueThreshold && this.currentNodes > 1) {
      await this.scaleDown();
    }
  }

  async getMetrics() {
    // 模拟获取系统指标
    return {
      cpuUsage: Math.random() * 100,
      queueLength: Math.floor(Math.random() * 30)
    };
  }

  async scaleUp() {
    this.currentNodes++;
    await pm2.scale('quantum-node', this.currentNodes);
  }

  async scaleDown() {
    this.currentNodes--;
    await pm2.scale('quantum-node', this.currentNodes);
  }
}

module.exports = AutoScaler;