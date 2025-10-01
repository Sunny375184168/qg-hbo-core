/**
 * 量子系统安全中间件
 * 包含RBAC和量子资源访问控制
 */

const jwtService = require('../auth/jwt.service');
const { QuantumResourceValidator } = require('../services/quantum');

class SecurityMiddleware {
  static authenticate(req, res, next) {
    const token = req.headers['x-quantum-token'];
    if (!token) return res.status(401).json({ error: 'Authentication required' });

    try {
      req.user = jwtService.verifyToken(token);
      next();
    } catch (err) {
      res.status(403).json({ error: 'Invalid authentication' });
    }
  }

  static authorize(requiredRoles = []) {
    return (req, res, next) => {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      
      const hasRole = requiredRoles.some(role => 
        req.user.roles.includes(role)
      );
      
      if (!hasRole) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      next();
    };
  }

  static quantumResourceCheck(resourceType) {
    return async (req, res, next) => {
      try {
        const isValid = await QuantumResourceValidator.validateAccess(
          req.user.id,
          resourceType,
          req.params.id
        );
        
        if (!isValid) {
          return res.status(403).json({ error: 'Quantum resource access denied' });
        }
        next();
      } catch (err) {
        res.status(500).json({ error: 'Quantum validation failed' });
      }
    };
  }
}

module.exports = SecurityMiddleware;