/**
 * 量子节点集群模拟器
 * 支持大规模节点测试
 */

const cluster = require('cluster');
const numCPUs = require('os').cpus().length;
const { nodeSimulator } = require('./node-simulator');

if (cluster.isMaster) {
  console.log(`主进程 ${process.pid} 正在运行`);
  
  // 衍生工作进程
  const workerCount = Math.min(numCPUs, 8); // 最多8个节点
  for (let i = 0; i < workerCount; i++) {
    cluster.fork({ 
      NODE_ID: `quantum-node-${i}`,
      NODE_PORT: 41234 + i
    });
  }

  cluster.on('exit', (worker) => {
    console.log(`工作进程 ${worker.process.pid} 已退出`);
  });
} else {
  // 工作进程运行节点模拟器
  nodeSimulator({
    id: process.env.NODE_ID,
    port: parseInt(process.env.NODE_PORT)
  });
}