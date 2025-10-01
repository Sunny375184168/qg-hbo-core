/**
 * AWS Braket量子计算适配器
 */

const { BraketClient, RunQuantumTaskCommand, GetQuantumTaskCommand } = require('@aws-sdk/client-braket');
const config = require('../../config/quantum.json').aws;

class AWSBraketAdapter {
  constructor() {
    this.client = new BraketClient({
      region: config.region
    });
    this.device = config.braketDevice;
  }

  async runCircuit(circuit) {
    const params = {
      deviceArn: this.device,
      circuit: JSON.stringify(circuit),
      shots: 1024
    };

    const command = new RunQuantumTaskCommand(params);
    return this.client.send(command);
  }

  async getTaskResult(taskArn) {
    const command = new GetQuantumTaskCommand({
      quantumTaskArn: taskArn
    });
    return this.client.send(command);
  }
}

module.exports = AWSBraketAdapter;