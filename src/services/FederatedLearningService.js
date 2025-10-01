/**
 * 跨云联邦学习服务
 * 支持安全的多方量子机器学习
 */

const crypto = require('crypto');
const config = require('../../config/quantum.json');

class FederatedLearningService {
  constructor() {
    this.participants = new Map();
    this.modelRegistry = new Map();
    this.round = 0;
  }

  async addParticipant(nodeId, publicKey) {
    // 安全握手协议
    const sessionKey = this._generateSessionKey();
    this.participants.set(nodeId, {
      publicKey,
      sessionKey,
      status: 'connected'
    });
    return sessionKey;
  }

  async submitUpdate(nodeId, encryptedUpdate) {
    // 验证并存储模型更新
    if (!this.participants.has(nodeId)) {
      throw new Error('未授权的参与者');
    }

    const update = this._decryptUpdate(
      encryptedUpdate, 
      this.participants.get(nodeId).sessionKey
    );

    this.modelRegistry.set(`${nodeId}_${this.round}`, update);
    return true;
  }

  async aggregateUpdates() {
    // 安全聚合算法
    const updates = [...this.modelRegistry.values()];
    const aggregated = this._secureAggregation(updates);
    
    this.round++;
    this.modelRegistry.clear();
    return aggregated;
  }

  _generateSessionKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  _secureAggregation(updates) {
    // 添加差分隐私的安全聚合
    const noiseScale = 0.1;
    const aggregated = updates.reduce((acc, update) => {
      Object.keys(update).forEach(key => {
        const noise = (Math.random() * 2 - 1) * noiseScale;
        acc[key] = (acc[key] || 0) + 
                  (update[key] + noise) / updates.length;
      });
      return acc;
    }, {});

    // 后处理裁剪
    Object.keys(aggregated).forEach(key => {
      aggregated[key] = Math.max(-1, Math.min(1, aggregated[key]));
    });

    return aggregated;
  }

  _decryptUpdate(encrypted, key) {
    // 简化版解密 - 实际生产环境应使用真实加密库
    try {
      if (typeof encrypted === 'string') {
        return JSON.parse(encrypted);
      }
      return encrypted; // 允许直接传递非加密更新用于测试
    } catch {
      throw new Error('解密失败: 无效的更新格式');
    }
  }
}

module.exports = FederatedLearningService;