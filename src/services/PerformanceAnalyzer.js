// 性能分析器
class PerformanceAnalyzer {
    constructor() {
        this.thresholds = {
            cpu: { warning: 80, critical: 95 },
            memory: { warning: 85, critical: 95 },
            disk: { warning: 90, critical: 98 },
            responseTime: { warning: 1000, critical: 5000 } // 毫秒
        };
    }

    async analyze(metrics) {
        const analysis = {
            timestamp: new Date().toISOString(),
            cpuUsage: this.analyzeCpuUsage(metrics.cpu),
            memoryUsage: this.analyzeMemoryUsage(metrics.memory),
            diskUsage: this.analyzeDiskUsage(metrics.disk),
            networkStatus: this.analyzeNetworkStatus(metrics.network),
            processHealth: this.analyzeProcessHealth(metrics.process),
            overallStatus: 'healthy'
        };

        // 确定整体状态
        analysis.overallStatus = this.determineOverallStatus(analysis);
        
        return analysis;
    }

    analyzeCpuUsage(cpuMetrics) {
        const usage = cpuMetrics.usage.usage;
        const status = this.getStatusLevel(usage, this.thresholds.cpu);
        
        return {
            value: usage,
            status,
            description: this.getCpuDescription(usage, status)
        };
    }

    analyzeMemoryUsage(memoryMetrics) {
        const usage = memoryMetrics.usage;
        const status = this.getStatusLevel(usage, this.thresholds.memory);
        
        return {
            value: usage,
            status,
            description: this.getMemoryDescription(usage, status)
        };
    }

    analyzeDiskUsage(diskMetrics) {
        const usage = diskMetrics.usage;
        const status = this.getStatusLevel(usage, this.thresholds.disk);
        
        return {
            value: usage,
            status,
            description: this.getDiskDescription(usage, status)
        };
    }

    analyzeNetworkStatus(networkMetrics) {
        // 简化网络状态分析
        const hasExternalInterface = Object.values(networkMetrics.interfaces)
            .some(iface => iface.some(info => !info.internal));
        
        return {
            status: hasExternalInterface ? 'healthy' : 'warning',
            description: hasExternalInterface ? 
                '网络接口正常' : '未检测到外部网络接口'
        };
    }

    analyzeProcessHealth(processMetrics) {
        const memoryUsage = processMetrics.memoryUsage;
        const heapUsage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
        const status = this.getStatusLevel(heapUsage, this.thresholds.memory);
        
        return {
            heapUsage,
            status,
            uptime: processMetrics.uptime,
            description: `进程运行时间: ${Math.floor(processMetrics.uptime)}秒`
        };
    }

    getStatusLevel(value, thresholds) {
        if (value >= thresholds.critical) return 'critical';
        if (value >= thresholds.warning) return 'warning';
        return 'healthy';
    }

    getCpuDescription(usage, status) {
        const descriptions = {
            healthy: `CPU使用率正常 (${usage.toFixed(1)}%)`,
            warning: `CPU使用率较高 (${usage.toFixed(1)}%)`,
            critical: `CPU使用率过高 (${usage.toFixed(1)}%)`
        };
        return descriptions[status];
    }

    getMemoryDescription(usage, status) {
        const descriptions = {
            healthy: `内存使用率正常 (${usage.toFixed(1)}%)`,
            warning: `内存使用率较高 (${usage.toFixed(1)}%)`,
            critical: `内存使用率过高 (${usage.toFixed(1)}%)`
        };
        return descriptions[status];
    }

    getDiskDescription(usage, status) {
        const descriptions = {
            healthy: `磁盘使用率正常 (${usage.toFixed(1)}%)`,
            warning: `磁盘使用率较高 (${usage.toFixed(1)}%)`,
            critical: `磁盘空间不足 (${usage.toFixed(1)}%)`
        };
        return descriptions[status];
    }

    determineOverallStatus(analysis) {
        const criticalCount = [
            analysis.cpuUsage.status,
            analysis.memoryUsage.status,
            analysis.diskUsage.status
        ].filter(status => status === 'critical').length;

        const warningCount = [
            analysis.cpuUsage.status,
            analysis.memoryUsage.status,
            analysis.diskUsage.status
        ].filter(status => status === 'warning').length;

        if (criticalCount > 0) return 'critical';
        if (warningCount > 1) return 'warning';
        return 'healthy';
    }
}

module.exports = PerformanceAnalyzer;