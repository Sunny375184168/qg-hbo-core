/**
 * 量子错误校正验收测试
 */

const { SurfaceCode } = require('../quantum/ErrorCorrection');
const { QuantumCircuit } = require('../quantum/core');

// 测试配置
const TEST_ROUNDS = 100;
const CODE_DISTANCE = 3;

// 测试用例
const testCases = [
  { errorRate: 0.05, desc: "低错误率(5%)" },
  { errorRate: 0.15, desc: "中等错误率(15%)" }, 
  { errorRate: 0.3, desc: "高错误率(30%)" }
];

async function runTests() {
  const corrector = new SurfaceCode(CODE_DISTANCE);
  
  for (const {errorRate, desc} of testCases) {
    let success = 0;
    const start = Date.now();
    
    for (let i = 0; i < TEST_ROUNDS; i++) {
      // 准备测试量子比特
      const logicalQubit = { id: 'test', state: '|1>' };
      const physicalQubits = corrector.encode(logicalQubit);
      
      // 注入错误
      const corrupted = physicalQubits.map(q => 
        Math.random() < errorRate ? 
        { ...q, state: '|0>', error: 'X' } : q
      );
      
      // 纠错并验证
      const corrected = corrector.correctErrors(corrupted);
      if (corrected.some(q => q.state === '|1>')) {
        success++;
      }
    }
    
    const duration = Date.now() - start;
    console.log(
      `${desc}测试结果:\n` +
      `- 纠错成功率: ${(success/TEST_ROUNDS*100).toFixed(1)}%\n` +
      `- 平均耗时: ${duration/TEST_ROUNDS}ms/次\n`
    );
  }
}

runTests();