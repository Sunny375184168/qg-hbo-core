/**
 * 联邦学习系统验收测试
 */

const FederatedLearningService = require('../services/FederatedLearningService');

// 测试配置
const NODE_COUNT = 5;
const TEST_ROUNDS = 3;

async function runTests() {
  const flService = new FederatedLearningService();
  
  // 模拟参与者注册
  const nodes = Array(NODE_COUNT).fill().map((_, i) => ({
    id: `node-${i}`,
    key: `key-${i}`,
    updates: Array(10).fill().map((_, j) => ({
      param: `w${j}`,
      value: Math.random() * 2 - 1
    }))
  }));
  
  nodes.forEach(node => {
    flService.addParticipant(node.id, node.key);
  });

  // 多轮联邦学习测试
  for (let round = 0; round < TEST_ROUNDS; round++) {
    console.log(`\n=== 第 ${round+1} 轮联邦训练 ===`);
    
    // 模拟节点提交更新
    nodes.forEach(node => {
      const update = node.updates.map(u => ({
        ...u,
        value: u.value + (Math.random() * 0.2 - 0.1) // 添加噪声模拟本地训练
      }));
      // 测试时直接传递对象，跳过加密
      flService.submitUpdate(node.id, update); 
    });
    
    // 聚合并验证
    const globalModel = flService.aggregateUpdates();
    console.log('全局模型参数:');
    console.log(globalModel);
    
    // 验证参数范围
    const isValid = Object.values(globalModel)
      .every(v => v >= -1 && v <= 1);
    console.log(`参数有效性: ${isValid ? '通过' : '失败'}`);
  }
}

runTests();