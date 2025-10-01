/**
 * IBM Quantum云适配器
 * 提供对IBM量子计算机的访问接口
 */

const { IBMQuantum } = require('@ibm/quantum-computing');
const config = require('../config');

class IBMQuantumAdapter {
  constructor() {
    this.apiKey = config.ibm.apiKey;
    this.backend = 'ibmq_qasm_simulator'; // 默认使用模拟器
    this.connected = false;
  }

  async connect() {
    try {
      this.client = new IBMQuantumExperience(this.apiKey);
      await this.client.getBackends();
      this.connected = true;
      return true;
    } catch (error) {
      console.error('IBM Quantum连接失败:', error);
      return false;
    }
  }

  async execute(circuit) {
    if (!this.connected) {
      throw new Error('未连接到IBM Quantum服务');
    }

    const job = await this.client.runExperiment(circuit, {
      backend: this.backend,
      shots: 1024
    });

    return job;
  }

  async getResult(jobId) {
    return this.client.getResult(jobId);
  }
}

module.exports = IBMQuantumAdapter;