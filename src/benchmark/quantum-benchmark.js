#!/usr/bin/env node
/**
 * 量子算法基准测试工具
 */

const { performance } = require('perf_hooks');
const { QuantumCircuit } = require('../quantum/core');
const DistributedQuantumService = require('../services/DistributedQuantumService'); 
const { QuantumMLService } = require('../services/QuantumMLService');

// 测试配置
const TESTS = {
  grover: {
    iterations: 100,
    qubits: 4
  },
  shor: {
    numbers: [15, 21, 33],
    iterations: 5  
  },
  qft: {
    sizes: [4, 8, 16],
    iterations: 10
  }
};

async function runBenchmark() {
  const args = process.argv.slice(2);
  const testTypes = args.includes('--test') 
    ? args[args.indexOf('--test') + 1].split(',')
    : ['grover', 'shor', 'qft'];
  
  const iterations = args.includes('--iterations')
    ? parseInt(args[args.indexOf('--iterations') + 1])
    : 10;

  console.log('🚀 开始量子算法基准测试');
  
  // 初始化分布式服务
  const distService = new DistributedQuantumService();
  
  // 多节点发现测试
  console.log('🔍 发现量子节点...');
  await distService.discoverNodes();
  
  if (distService.nodes.size === 0) {
    console.log('⚠️ 未发现任何量子节点，使用本地模拟');
  } else {
    console.log(`✅ 发现 ${distService.nodes.size} 个量子节点`);
    
    // 负载均衡测试
    const loadTestTasks = Array(20).fill().map((_,i) => ({
      type: 'load-test',
      id: `task-${i}`
    }));
    
    const results = await Promise.all(
      loadTestTasks.map(task => distService.submitTask(task))
    );
    
    console.log('📊 负载均衡测试结果:');
    const nodeDistribution = {};
    results.forEach(res => {
      nodeDistribution[res.node] = (nodeDistribution[res.node] || 0) + 1;
    });
    
    console.table(nodeDistribution);
  }

  // 运行指定测试
  for (const test of testTypes) {
    if (!TESTS[test]) {
      console.warn(`⚠️ 未知测试类型: ${test}`);
      continue;
    }

    console.log(`\n🔍 运行 ${test} 测试...`);
    const start = performance.now();
    
    try {
      switch(test) {
        case 'grover':
          await runGroverTest(iterations);
          break;
        case 'shor':
          await runShorTest(iterations);
          break;
        case 'qft':
          await runQftTest(iterations);
          break;
      }
      
      const duration = ((performance.now() - start) / 1000).toFixed(2);
      console.log(`✅ ${test} 测试完成 - 耗时: ${duration}s`);
    } catch (error) {
      console.error(`❌ ${test} 测试失败:`, error.message);
    }
  }

  console.log('\n📊 基准测试完成');
}

// Grover搜索算法测试
async function runGroverTest(iterations) {
  const circuit = new QuantumCircuit(4);
  
  // Grover算法步骤
  circuit.h([0,1,2,3]); // 初始化叠加态
  circuit.x(3);
  circuit.h(3); // Oracle标记
  
  for (let i = 0; i < iterations; i++) {
    circuit.h([0,1,2,3]);
    circuit.x([0,1,2,3]);
    circuit.h(2);
    circuit.cx(0, 2);
    circuit.cx(1, 2);
    circuit.h(2);
    circuit.x([0,1,2,3]);
    circuit.h([0,1,2,3]);
    
    const result = circuit.measure();
    console.log(`Grover迭代 ${i+1}:`, result);
  }
}

// Shor因式分解测试 
async function runShorTest(iterations) {
  for (let i = 0; i < iterations; i++) {
    const circuit = new QuantumCircuit(8);
    // 量子阶发现电路
    circuit.h([0,1,2,3]);
    circuit.cx(0,4);
    circuit.cx(1,5);
    circuit.cx(2,6);
    circuit.cx(3,7);
    
    const result = circuit.measure();
    console.log(`Shor测试 ${i+1}:`, result.slice(0,4));
  }
}

// 量子傅里叶变换测试
async function runQftTest(iterations) {
  for (let i = 0; i < iterations; i++) {
    const size = 4 + (i % 3);
    const circuit = new QuantumCircuit(size);
    
    // QFT电路
    for (let j = 0; j < size; j++) {
      circuit.h(j);
      for (let k = j+1; k < size; k++) {
        circuit.crz(j, k, Math.PI/(1 << (k-j)));
      }
    }
    
    const result = circuit.measure();
    console.log(`QFT测试 ${i+1} (${size} qubits):`, result);
  }
}

runBenchmark();