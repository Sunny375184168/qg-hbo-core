/**
 * 量子计算操作审计服务 (增强版)
 * 提供完整的安全审计和异常检测功能
 */

const crypto = require('crypto');
const { QuantumSecurityService } = require('./quantum-security');

class QuantumAuditLogger {
    constructor() {
        this.sensitiveOperations = [
            'task_start', 
            'algorithm_run',
            'admin_access'
        ];
        this.behaviorBaseline = new Map();
    }

    static async logAccess(userId, resourceType) {
        const logEntry = this.createLogEntry({
            userId,
            action: 'access',
            resource: resourceType,
            details: `${userId} accessed ${resourceType}`,
            securityLevel: 'standard'
        });
        
        await this.storeLog(logEntry);
        this.analyzeBehavior(userId, 'access');
    }

    static async logTaskStart(userId, platform, circuit) {
        // 敏感操作二次验证
        const verification = await QuantumSecurityService
            .verifyOperation(userId, 'task_start');
        
        if (!verification.valid) {
            throw new Error(`Operation verification failed: ${verification.reason}`);
        }

        const logEntry = this.createLogEntry({
            userId,
            action: 'task_start',
            platform,
            circuitHash: this.hashCircuit(circuit),
            details: `${userId} started quantum task on ${platform}`,
            securityLevel: 'high',
            verificationId: verification.id
        });
        
        await this.storeLog(logEntry);
        this.analyzeBehavior(userId, 'task_start');
    }

    static async logAlgorithmRun(userId, algorithm, platform) {
        // 敏感操作二次验证
        const verification = await QuantumSecurityService
            .verifyOperation(userId, 'algorithm_run');
        
        if (!verification.valid) {
            throw new Error(`Operation verification failed: ${verification.reason}`);
        }

        const logEntry = this.createLogEntry({
            timestamp: new Date().toISOString(),
            userId,
            action: 'algorithm_run',
            algorithm,
            platform,
            details: `${userId} executed ${algorithm} on ${platform}`,
            securityLevel: 'high',
            verificationId: verification.id,
            riskScore: this.calculateRiskScore(userId, algorithm)
        });
        
        await this.storeLog(logEntry);
        this.analyzeBehavior(userId, 'algorithm_run');
    }

    static createLogEntry(data) {
        return {
            ...data,
            timestamp: new Date().toISOString(),
            sessionId: crypto.randomBytes(8).toString('hex'),
            deviceFingerprint: this.getDeviceFingerprint(),
            encrypted: false
        };
    }

    static async storeLog(logEntry) {
        // 加密敏感日志
        if (logEntry.securityLevel === 'high') {
            logEntry = await QuantumSecurityService.encryptLog(logEntry);
        }
        
        // 写入审计数据库
        await QuantumDatabaseService.insertAuditLog(logEntry);
        
        // 实时告警检查
        if (logEntry.riskScore > 70) {
            QuantumAlertService.triggerAlert(
                'high_risk_operation', 
                logEntry
            );
        }
    }

    static analyzeBehavior(userId, actionType) {
        // 更新用户行为基线
        const userBaseline = this.behaviorBaseline.get(userId) || {
            accessPattern: {},
            operationFrequency: {}
        };
        
        userBaseline.operationFrequency[actionType] = 
            (userBaseline.operationFrequency[actionType] || 0) + 1;
        
        this.behaviorBaseline.set(userId, userBaseline);
        
        // 异常检测
        if (this.detectAnomaly(userId, actionType)) {
            QuantumSecurityService.flagSuspiciousActivity(userId);
        }
    }

    static detectAnomaly(userId, actionType) {
        const baseline = this.behaviorBaseline.get(userId);
        if (!baseline) return false;
        
        // 简单异常检测逻辑
        const freq = baseline.operationFrequency[actionType] || 0;
        const expected = baseline.operationFrequency[actionType] || 1;
        
        return freq > expected * 3; // 超过预期频率3倍视为异常
    }

    static calculateRiskScore(userId, operation) {
        let score = 0;
        
        // 操作类型风险
        if (this.sensitiveOperations.includes(operation)) score += 40;
        
        // 时间段风险
        const hour = new Date().getHours();
        if (hour < 6 || hour > 22) score += 20;
        
        // 行为异常风险
        if (this.detectAnomaly(userId, operation)) score += 40;
        
        return Math.min(100, score);
    }

    static hashCircuit(circuit) {
        return crypto
            .createHash('sha512')
            .update(JSON.stringify(circuit))
            .digest('hex');
    }

    static getDeviceFingerprint() {
        // 生成设备指纹 (简化版)
        return crypto
            .createHash('md5')
            .update(navigator.userAgent)
            .digest('hex')
            .substring(0, 12);
    }

    static async generateAuditReport(userId, period = '7d') {
        const report = {
            timestamp: new Date().toISOString(),
            userId,
            period,
            summary: await QuantumDatabaseService.getAuditSummary(userId, period),
            anomalies: await QuantumDatabaseService.getAnomalies(userId, period),
            recommendations: this.generateRecommendations(userId)
        };
        
        return report;
    }

    static generateRecommendations(userId) {
        const baseline = this.behaviorBaseline.get(userId);
        if (!baseline) return [];
        
        return [
            {
                type: 'behavior_analysis',
                suggestion: 'Review operation frequency patterns',
                urgency: 'medium'
            },
            {
                type: 'security_validation',
                suggestion: 'Enhance multi-factor authentication',
                urgency: 'high'
            }
        ];
    }
}

module.exports = new QuantumAuditLogger();