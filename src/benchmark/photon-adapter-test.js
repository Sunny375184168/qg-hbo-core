/**
 * 光子量子适配器验收测试
 */

const PhotonAdapter = require('../quantum/PhotonAdapter');

// 测试配置
const DETECTOR_EFFICIENCY = 0.95;
const TEST_ROUNDS = 1000;

async function runTests() {
  const adapter = new PhotonAdapter({
    detectorEfficiency: DETECTOR_EFFICIENCY
  });

  // 单光子态测试
  let detectionCount = 0;
  for (let i = 0; i < TEST_ROUNDS; i++) {
    const photon = adapter.prepareState('|1>');
    if (adapter.measure(photon) !== null) {
      detectionCount++;
    }
  }
  const actualEfficiency = detectionCount / TEST_ROUNDS;
  console.log(
    `单光子探测测试:\n` +
    `- 理论效率: ${DETECTOR_EFFICIENCY*100}%\n` +
    `- 实际效率: ${(actualEfficiency*100).toFixed(1)}%\n` +
    `- 偏差: ${Math.abs(actualEfficiency-DETECTOR_EFFICIENCY)*100}%\n`
  );

  // 纠缠态测试
  let entanglementSuccess = 0;
  for (let i = 0; i < TEST_ROUNDS; i++) {
    const [photon1, photon2] = adapter.createEntangledPair();
    if (adapter.verifyEntanglement(photon1, photon2)) {
      entanglementSuccess++;
    }
  }
  console.log(
    `量子纠缠测试:\n` +
    `- 纠缠态制备成功率: ${(entanglementSuccess/TEST_ROUNDS*100).toFixed(1)}%\n`
  );
}

runTests();