/**
 * Shor算法实现
 * 用于大整数质因数分解的量子算法
 */

function gcd(a, b) {
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

function modExp(a, b, n) {
  let result = 1n;
  a = BigInt(a) % BigInt(n);
  b = BigInt(b);
  
  while (b > 0n) {
    if (b % 2n === 1n) {
      result = (result * a) % BigInt(n);
    }
    a = (a * a) % BigInt(n);
    b = b / 2n;
  }
  return Number(result);
}

module.exports = async function shor(params) {
  const { N } = params;
  
  // 验证参数
  if (!N || N < 2) {
    throw new Error('必须提供大于1的整数N');
  }
  if (N % 2 === 0) {
    throw new Error('N不能是偶数');
  }

  // 经典部分：随机选择a
  const a = Math.floor(Math.random() * (N - 2)) + 2;
  
  // 检查是否已经互质
  const d = gcd(a, N);
  if (d > 1) {
    return {
      success: true,
      factors: [d, N / d],
      isQuantum: false
    };
  }

  // 模拟量子部分：寻找周期r
  let r = 1;
  let current = a;
  
  // 模拟量子傅里叶变换后的测量
  while (modExp(a, r, N) !== 1 && r < N) {
    r++;
  }

  if (r % 2 !== 0 || modExp(a, r/2, N) === N - 1) {
    throw new Error('未能找到有效周期');
  }

  const p = gcd(modExp(a, r/2, N) + 1, N);
  const q = gcd(modExp(a, r/2, N) - 1, N);

  return {
    success: true,
    factors: [p, q],
    isQuantum: true,
    period: r
  };
};