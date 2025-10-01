/**
 * 量子节点模拟器
 * 响应分布式服务发现请求
 */

const zlib = require('zlib');
const zstd = {
  compress: zlib.brotliCompressSync,
  decompress: zlib.brotliDecompressSync
};
const { DynamicResourceAllocator } = require('./lib/resource-manager');

function nodeSimulator(config = {}) {
  const allocator = new DynamicResourceAllocator();
  const dgram = require('dgram');
  const socket = dgram.createSocket('udp4');
  const discoveryPort = config.port || 41234;
  const nodeId = config.id || `node-${Math.random().toString(36).substr(2, 8)}`;

  // 自适应噪声抑制
  const applyNoiseSuppression = (data) => {
    const envNoise = process.env.QUANTUM_NOISE_LEVEL || 0;
    const dynamicFactor = Math.min(0.1, config.noiseFactor + envNoise/100);
    return data.map(v => v * (1 - dynamicFactor));
  };

  socket.on('message', (msg, rinfo) => {
    msg = applyNoiseSuppression(msg);
    if (msg.toString() === 'QG_HBO_DISCOVERY') {
      const response = Buffer.from(nodeId);
      socket.send(response, 0, response.length, rinfo.port, rinfo.address);
    }
  });

  // 智能节点协同
  const syncClusterState = () => {
    const healthStatus = allocator.checkHealth();
    const interval = healthStatus ? 3000 : 10000;
    allocator.adjustResources();
    return interval;
  };

  socket.bind(discoveryPort, '0.0.0.0', () => {
    let syncInterval = 5000;
    const scheduleSync = () => {
      syncInterval = syncClusterState();
      setTimeout(scheduleSync, syncInterval);
    };
    scheduleSync();
    console.log(`🔮 量子节点模拟器已启动 (ID: ${nodeId}, Port: ${discoveryPort}, Host: 0.0.0.0)`);
    socket.setBroadcast(true);
  });

  process.on('SIGINT', () => {
    socket.close();
    process.exit();
  });
}

// 保持直接运行兼容性
if (require.main === module) {
  nodeSimulator();
}

module.exports = { nodeSimulator };