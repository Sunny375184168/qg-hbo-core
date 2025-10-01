/**
 * 安全管理器
 * 负责用户认证、授权、速率限制等安全功能
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

class SecurityManager {
    constructor(options = {}) {
        this.redis = options.redis;
        this.jwtSecret = options.jwtSecret || 'qg-hbo-secret-key';
        this.apiSecret = options.apiSecret || 'qg-hbo-api-secret';
        this.tokenExpiry = options.tokenExpiry || '24h';
        this.signatureExpiry = options.signatureExpiry || 300000; // 5分钟
        
        // 初始化速率限制器
        this.rateLimiter = rateLimit({
            windowMs: 15 * 60 * 1000, // 15分钟
            max: 100, // 限制每个IP每15分钟最多100个请求
            message: {
                error: '请求过于频繁，请稍后再试'
            },
            standardHeaders: true,
            legacyHeaders: false
        });
    }
    
    /**
     * 生成JWT令牌
     */
    generateToken(user) {
        const payload = {
            id: user.id,
            username: user.username,
            role: user.role || 'user',
            permissions: user.permissions || []
        };
        
        return jwt.sign(payload, this.jwtSecret, {
            expiresIn: this.tokenExpiry
        });
    }
    
    /**
     * 验证JWT令牌
     */
    verifyToken(token) {
        try {
            return jwt.verify(token, this.jwtSecret);
        } catch (error) {
            throw new Error('令牌无效或已过期');
        }
    }
    
    /**
     * 认证中间件
     */
    authenticateToken(req, res, next) {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
        
        if (!token) {
            return res.status(401).json({
                error: '访问令牌缺失'
            });
        }
        
        try {
            const user = this.verifyToken(token);
            req.user = user;
            next();
        } catch (error) {
            return res.status(403).json({
                error: '令牌验证失败'
            });
        }
    }
    
    /**
     * 检查权限
     */
    checkPermission(requiredPermission) {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({
                    error: '用户未认证'
                });
            }
            
            const userPermissions = req.user.permissions || [];
            
            if (!userPermissions.includes(requiredPermission)) {
                return res.status(403).json({
                    error: '权限不足'
                });
            }
            
            next();
        };
    }
    
    /**
     * 密码加密
     */
    async hashPassword(password) {
        const saltRounds = 12;
        return await bcrypt.hash(password, saltRounds);
    }
    
    /**
     * 密码验证
     */
    async verifyPassword(password, hashedPassword) {
        return await bcrypt.compare(password, hashedPassword);
    }
    
    /**
     * 记录安全事件
     */
    async logSecurityEvent(event) {
        if (this.redis) {
            try {
                const timestamp = new Date().toISOString();
                const eventData = {
                    ...event,
                    timestamp,
                    ip: event.ip || 'unknown'
                };
                
                await this.redis.lPush('security:events', JSON.stringify(eventData));
                await this.redis.lTrim('security:events', 0, 999); // 保留最近1000条记录
            } catch (error) {
                console.error('安全事件记录失败:', error);
            }
        }
    }
    
    /**
     * 检查IP黑名单
     */
    async isIpBlacklisted(ip) {
        if (!this.redis) return false;
        
        try {
            const isBlacklisted = await this.redis.sIsMember('security:blacklisted_ips', ip);
            return isBlacklisted;
        } catch (error) {
            console.error('IP黑名单检查失败:', error);
            return false;
        }
    }
    
    /**
     * 添加IP到黑名单
     */
    async blacklistIp(ip, reason = '恶意行为') {
        if (!this.redis) return false;
        
        try {
            await this.redis.sAdd('security:blacklisted_ips', ip);
            
            // 记录黑名单事件
            await this.logSecurityEvent({
                type: 'ip_blacklisted',
                ip: ip,
                reason: reason,
                severity: 'high'
            });
            
            return true;
        } catch (error) {
            console.error('IP黑名单添加失败:', error);
            return false;
        }
    }
    
    /**
     * 移除IP黑名单
     */
    async unblacklistIp(ip) {
        if (!this.redis) return false;
        
        try {
            await this.redis.sRem('security:blacklisted_ips', ip);
            
            // 记录移除事件
            await this.logSecurityEvent({
                type: 'ip_unblacklisted',
                ip: ip,
                severity: 'low'
            });
            
            return true;
        } catch (error) {
            console.error('IP黑名单移除失败:', error);
            return false;
        }
    }
    
    /**
     * 获取安全统计
     */
    async getSecurityStats() {
        if (!this.redis) return {};
        
        try {
            const [
                totalEvents,
                blacklistedIps,
                recentEvents
            ] = await Promise.all([
                this.redis.lLen('security:events'),
                this.redis.sCard('security:blacklisted_ips'),
                this.redis.lRange('security:events', 0, 9) // 最近10条事件
            ]);
            
            return {
                totalEvents,
                blacklistedIps,
                recentEvents: recentEvents.map(event => JSON.parse(event))
            };
        } catch (error) {
            console.error('安全统计获取失败:', error);
            return {};
        }
    }

    /**
     * 验证请求签名
     */
    verifyRequestSignature(method, path, timestamp, headers, body, signature) {
        const now = Date.now();
        if (Math.abs(now - parseInt(timestamp)) > this.signatureExpiry) {
            throw new Error('请求签名已过期');
        }

        const data = `${method}
${path}
${timestamp}
${JSON.stringify(headers)}
${JSON.stringify(body)}`;
        const hmac = crypto.createHmac('sha256', this.apiSecret);
        const expectedSignature = hmac.update(data).digest('hex');
        
        return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(expectedSignature)
        );
    }

    /**
     * 请求签名验证中间件
     */
    verifySignature() {
        return (req, res, next) => {
            if (req.path.startsWith('/api') && !req.path.startsWith('/api-docs')) {
                const signature = req.headers['x-api-signature'];
                const timestamp = req.headers['x-api-timestamp'];
                
                if (!signature || !timestamp) {
                    return res.status(401).json({ error: 'Missing authentication headers' });
                }

                try {
                    const isValid = this.verifyRequestSignature(
                        req.method,
                        req.path,
                        timestamp,
                        req.headers,
                        req.body,
                        signature
                    );

                    if (!isValid) {
                        return res.status(403).json({ error: 'Invalid request signature' });
                    }
                } catch (error) {
                    return res.status(403).json({ error: error.message });
                }
            }
            next();
        };
    }
}

module.exports = SecurityManager;