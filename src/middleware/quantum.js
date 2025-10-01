/**
 * 量子算法参数验证中间件
 */

const validAlgorithms = ['grover', 'shor', 'qft'];

const validateAlgorithmParams = (req, res, next) => {
  const { algorithm, params } = req.body;
  
  // 检查算法名称是否有效
  if (!validAlgorithms.includes(algorithm)) {
    return res.status(400).json({
      error: `无效的算法名称，支持: ${validAlgorithms.join(', ')}`
    });
  }

  // 检查参数是否存在
  if (!params || typeof params !== 'object') {
    return res.status(400).json({
      error: '缺少算法参数'
    });
  }

  next();
};

module.exports = { validateAlgorithmParams };