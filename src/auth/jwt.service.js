/**
 * JWT认证服务
 * 量子计算系统安全核心模块
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class JWTService {
  constructor() {
    this.secret = this.generateSecureSecret();
    this.algorithm = 'HS512';
    this.expiresIn = '8h';
  }

  generateSecureSecret() {
    return crypto.randomBytes(64).toString('hex');
  }

  generateToken(payload) {
    return jwt.sign({
      ...payload,
      quantumAccess: this.verifyQuantumAccess(payload.roles)
    }, this.secret, {
      algorithm: this.algorithm,
      expiresIn: this.expiresIn
    });
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, this.secret, { algorithms: [this.algorithm] });
    } catch (err) {
      throw new Error('Invalid token: ' + err.message);
    }
  }

  verifyQuantumAccess(roles) {
    const quantumRoles = ['quantum_engineer', 'system_admin'];
    return roles.some(role => quantumRoles.includes(role));
  }

  refreshSecret() {
    this.secret = this.generateSecureSecret();
  }
}

module.exports = new JWTService();