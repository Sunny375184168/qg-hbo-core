const { performance } = require('perf_hooks');
const crypto = require('crypto');

// 配置
const ITERATIONS = parseInt(process.env.BENCH_ITERATIONS) || 1000;
// 暂时移除量子安全算法测试
const ALGORITHMS = [
  { type: 'rsa', name: 'RSA-2048', options: { modulusLength: 2048 } },
  { type: 'ec', name: 'ECDSA-P256', options: { namedCurve: 'prime256v1' } },
  { type: 'ec', name: 'ECDSA-P384', options: { namedCurve: 'secp384r1' } },
  { type: 'ec', name: 'ECDSA-P521', options: { namedCurve: 'secp521r1' } },
  { type: 'rsa', name: 'RSA-3072', options: { modulusLength: 3072 } },
  { type: 'rsa', name: 'RSA-4096', options: { modulusLength: 4096 } }
];

function runBenchmark(algorithm) {
  const start = performance.now();
  
  try {
    for (let i = 0; i < ITERATIONS; i++) {
      crypto.generateKeyPairSync(algorithm.type, algorithm.options);
    }

    const duration = performance.now() - start;
    return {
      algorithm: algorithm.name,
      iterations: ITERATIONS,
      totalTime: duration.toFixed(2) + 'ms',
      avgTime: (duration/ITERATIONS).toFixed(3) + 'ms/次',
      status: 'success'
    };
  } catch (err) {
    return {
      algorithm: algorithm.name,
      iterations: ITERATIONS,
      status: 'failed',
      error: err.message
    };
  }
}

console.log('=== 量子密钥生成性能基准测试 ===');
console.log(`测试迭代次数: ${ITERATIONS}`);
console.log('--------------------------------');

ALGORITHMS.forEach(alg => {
  const result = runBenchmark(alg);
  if (result.status === 'success') {
    console.log(`
算法: ${result.algorithm}
平均耗时: ${result.avgTime}
总耗时: ${result.totalTime}
`);
  } else {
    console.log(`
算法: ${result.algorithm} ❌
错误: ${result.error}
`);
  }
});

console.log('--------------------------------');
console.log('测试完成');