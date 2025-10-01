/**
 * 量子傅里叶变换(QFT)实现
 * 量子计算中的核心算法，用于相位估计和周期查找
 */

function complexMultiply(a, b) {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re
  };
}

function complexAdd(a, b) {
  return {
    re: a.re + b.re,
    im: a.im + b.im
  };
}

function complexExp(theta) {
  return {
    re: Math.cos(theta),
    im: Math.sin(theta)
  };
}

module.exports = async function qft(params) {
  const { inputState } = params;
  
  // 验证输入状态
  if (!Array.isArray(inputState)) {
    throw new Error('inputState必须是一个数组');
  }
  const n = inputState.length;
  if (n === 0 || (n & (n - 1)) !== 0) {
    throw new Error('inputState长度必须是2的幂');
  }

  // 初始化输出状态
  const outputState = new Array(n).fill(0).map(() => ({ re: 0, im: 0 }));
  const norm = 1 / Math.sqrt(n);

  // 执行QFT
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < n; j++) {
      const angle = 2 * Math.PI * j * k / n;
      const phase = complexExp(angle);
      const term = complexMultiply(
        { re: inputState[j], im: 0 },
        phase
      );
      outputState[k] = complexAdd(outputState[k], term);
    }
    outputState[k].re *= norm;
    outputState[k].im *= norm;
  }

  return {
    success: true,
    outputState,
    qubits: Math.log2(n)
  };
};