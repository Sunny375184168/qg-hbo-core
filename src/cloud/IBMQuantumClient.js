/**
 * IBM Quantum REST客户端
 * 通过API直接访问IBM量子计算服务
 */

const axios = require('axios');
const config = require('../config');

class IBMQuantumClient {
  constructor() {
    this.apiUrl = 'https://quantum-computing.ibm.com/api';
    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: {
        'Authorization': `Bearer ${config.ibm.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async getBackends() {
    const response = await this.client.get('/backends');
    return response.data.backends;
  }

  async runCircuit(circuit, backend = 'simulator') {
    const payload = {
      qobj: {
        id: `circuit-${Date.now()}`,
        config: {
          shots: 1024,
          memory: true
        },
        experiments: [{
          instructions: circuit
        }]
      },
      backend: {
        name: backend
      }
    };

    const response = await this.client.post('/jobs', payload);
    return response.data;
  }

  async getJobResult(jobId) {
    const response = await this.client.get(`/jobs/${jobId}/result`);
    return response.data;
  }
}

module.exports = IBMQuantumClient;