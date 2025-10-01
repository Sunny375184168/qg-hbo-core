// 警报服务
class AlertService {
    constructor() {
        this.alerts = new Map();
        this.alertHistory = [];
        this.maxHistorySize = 1000;
    }

    checkForAlerts(assessmentReport) {
        const alerts = [];
        const { healthScore, performanceAnalysis } = assessmentReport;

        // 检查整体健康度
        if (healthScore.level === 'critical') {
            alerts.push(this.createAlert(
                'SYSTEM_CRITICAL',
                '系统健康度危急',
                `整体健康分数: ${healthScore.overall.toFixed(1)}`,
                'critical'
            ));
        }

        // 检查CPU警报
        if (performanceAnalysis.cpuUsage.status === 'critical') {
            alerts.push(this.createAlert(
                'CPU_CRITICAL',
                'CPU使用率过高',
                `CPU使用率: ${performanceAnalysis.cpuUsage.value.toFixed(1)}%`,
                'critical'
            ));
        }

        // 检查内存警报
        if (performanceAnalysis.memoryUsage.status === 'critical') {
            alerts.push(this.createAlert(
                'MEMORY_CRITICAL',
                '内存使用率过高',
                `内存使用率: ${performanceAnalysis.memoryUsage.value.toFixed(1)}%`,
                'critical'
            ));
        }

        // 检查磁盘警报
        if (performanceAnalysis.diskUsage.status === 'critical') {
            alerts.push(this.createAlert(
                'DISK_CRITICAL',
                '磁盘空间不足',
                `磁盘使用率: ${performanceAnalysis.diskUsage.value.toFixed(1)}%`,
                'critical'
            ));
        }

        // 检查警告级别警报
        if (performanceAnalysis.overallStatus === 'warning') {
            alerts.push(this.createAlert(
                'SYSTEM_WARNING',
                '系统性能警告',
                '多个系统组件出现警告级别问题',
                'warning'
            ));
        }

        // 处理新警报
        alerts.forEach(alert => this.processAlert(alert));

        return alerts;
    }

    createAlert(type, title, message, severity = 'warning') {
        return {
            id: this.generateAlertId(type),
            type,
            title,
            message,
            severity,
            timestamp: new Date().toISOString(),
            acknowledged: false,
            resolved: false
        };
    }

    generateAlertId(type) {
        return `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    processAlert(alert) {
        const existingAlert = this.alerts.get(alert.id);
        
        if (!existingAlert) {
            // 新警报
            this.alerts.set(alert.id, alert);
            this.alertHistory.push(alert);
            
            // 限制历史记录大小
            if (this.alertHistory.length > this.maxHistorySize) {
                this.alertHistory.shift();
            }
            
            // 触发警报通知
            this.notifyAlert(alert);
        } else if (!existingAlert.acknowledged && !existingAlert.resolved) {
            // 更新现有警报
            this.alerts.set(alert.id, { ...existingAlert, ...alert });
        }
    }

    notifyAlert(alert) {
        // 这里可以实现各种通知方式
        // 例如：邮件、短信、WebSocket推送、日志记录等
        
        console.log(`[ALERT ${alert.severity.toUpperCase()}] ${alert.title}: ${alert.message}`);
        
        // WebSocket通知（如果可用）
        this.sendWebSocketAlert(alert);
    }

    sendWebSocketAlert(alert) {
        // 实现WebSocket推送逻辑
        // 需要与主服务器集成
    }

    acknowledgeAlert(alertId) {
        const alert = this.alerts.get(alertId);
        if (alert && !alert.acknowledged) {
            alert.acknowledged = true;
            alert.acknowledgedAt = new Date().toISOString();
            this.alerts.set(alertId, alert);
            return true;
        }
        return false;
    }

    resolveAlert(alertId) {
        const alert = this.alerts.get(alertId);
        if (alert && !alert.resolved) {
            alert.resolved = true;
            alert.resolvedAt = new Date().toISOString();
            this.alerts.set(alertId, alert);
            return true;
        }
        return false;
    }

    getActiveAlerts() {
        return Array.from(this.alerts.values())
            .filter(alert => !alert.resolved);
    }

    getAlertHistory(limit = 50) {
        return this.alertHistory
            .slice(-limit)
            .reverse();
    }

    getAlertStatistics() {
        const activeAlerts = this.getActiveAlerts();
        
        return {
            total: this.alertHistory.length,
            active: activeAlerts.length,
            critical: activeAlerts.filter(a => a.severity === 'critical').length,
            warning: activeAlerts.filter(a => a.severity === 'warning').length,
            acknowledged: activeAlerts.filter(a => a.acknowledged).length,
            unacknowledged: activeAlerts.filter(a => !a.acknowledged).length
        };
    }

    clearResolvedAlerts() {
        const resolvedAlerts = Array.from(this.alerts.values())
            .filter(alert => alert.resolved);
        
        resolvedAlerts.forEach(alert => {
            this.alerts.delete(alert.id);
        });
        
        return resolvedAlerts.length;
    }
}

module.exports = AlertService;