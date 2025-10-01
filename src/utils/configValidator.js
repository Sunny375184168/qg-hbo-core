/**
 * 配置验证工具
 * 确保服务器配置完整有效
 */

const requiredConfig = [
  'server.port',
  'database.mongodb.url',
  'database.redis.url',
  'security.jwtSecret',
  'security.apiSecret',
  'cors.origins'
];

const validateConfig = (config) => {
  // 检查必需配置项
  requiredConfig.forEach(path => {
    const keys = path.split('.');
    let current = config;
    
    for (const key of keys) {
      if (!current[key]) {
        throw new Error(`缺少必需配置: ${path}`);
      }
      current = current[key];
    }
  });

  // 验证端口范围
  if (config.server.port < 1024 || config.server.port > 65535) {
    throw new Error('服务器端口必须在1024-65535之间');
  }

  // 验证JWT密钥长度
  if (config.security.jwtSecret.length < 32) {
    throw new Error('JWT密钥长度至少32字符');
  }
};

module.exports = { validateConfig };