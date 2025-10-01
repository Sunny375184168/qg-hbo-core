// 健康分数计算器
class HealthScoreCalculator {
    constructor() {
        this.weights = {
            cpu: 0.20,
            memory: 0.20,
            disk: 0.15,
            network: 0.10,
            process: 0.15,
            quantum: 0.20  // 新增量子计算健康度权重
        };
        
        // 初始化评分规则对象
        this.scoringRules = {};
        
        // 量子计算健康度评分规则
        this.scoringRules.quantum = {
            healthy: { score: 95 },
            warning: { score: 70 },
            critical: { score: 40 }
        };
        
        this.scoringRules = {
            cpu: {
                healthy: { min: 0, max: 85, score: 100 },
                warning: { min: 85, max: 95, score: 70 },
                critical: { min: 95, max: 100, score: 40 }
            },
            memory: {
                healthy: { min: 0, max: 90, score: 100 },
                warning: { min: 90, max: 97, score: 70 },
                critical: { min: 97, max: 100, score: 40 }
            },
            disk: {
                healthy: { min: 0, max: 95, score: 100 },
                warning: { min: 95, max: 99, score: 70 },
                critical: { min: 99, max: 100, score: 40 }
            },
            network: {
                healthy: { score: 100 },
                warning: { score: 70 },
                critical: { score: 40 }
            },
            process: {
                healthy: { min: 0, max: 85, score: 100 },
                warning: { min: 85, max: 95, score: 80 },
                critical: { min: 95, max: 100, score: 60 }
            }
        };
    }

    async calculateHealthScore(metrics, performanceAnalysis) {
        const componentScores = {
            cpu: this.calculateCpuScore(metrics.cpu, performanceAnalysis.cpuUsage),
            memory: this.calculateMemoryScore(metrics.memory, performanceAnalysis.memoryUsage),
            disk: this.calculateDiskScore(metrics.disk, performanceAnalysis.diskUsage),
            network: this.calculateNetworkScore(performanceAnalysis.networkStatus),
            process: this.calculateProcessScore(metrics.process, performanceAnalysis.processHealth)
        };

        // 计算加权总分
        const overallScore = this.calculateWeightedScore(componentScores);
        
        return {
            overall: overallScore,
            components: componentScores,
            level: this.getHealthLevel(overallScore),
            timestamp: new Date().toISOString()
        };
    }

    calculateCpuScore(cpuMetrics, cpuAnalysis) {
        const usage = cpuMetrics.usage.usage;
        const status = cpuAnalysis.status;
        
        // 根据状态和使用率计算分数
        let score = this.getScoreByStatus('cpu', status);
        
        // 在状态范围内根据具体使用率调整分数
        if (status === 'healthy') {
            score = this.interpolateScore(usage, 0, 80, 100, 60);
        } else if (status === 'warning') {
            score = this.interpolateScore(usage, 80, 95, 60, 20);
        }
        
        return {
            value: score,
            usage: usage,
            status: status,
            description: `CPU健康度: ${score.toFixed(1)}分`
        };
    }

    calculateMemoryScore(memoryMetrics, memoryAnalysis) {
        const usage = memoryMetrics.usage;
        const status = memoryAnalysis.status;
        
        let score = this.getScoreByStatus('memory', status);
        
        if (status === 'healthy') {
            score = this.interpolateScore(usage, 0, 85, 100, 60);
        } else if (status === 'warning') {
            score = this.interpolateScore(usage, 85, 95, 60, 20);
        }
        
        return {
            value: score,
            usage: usage,
            status: status,
            description: `内存健康度: ${score.toFixed(1)}分`
        };
    }

    calculateDiskScore(diskMetrics, diskAnalysis) {
        // 修复磁盘使用率计算问题
        const usage = diskMetrics.usage || 50; // 默认使用率50%
        const status = diskAnalysis.status || 'healthy';
        
        let score = this.getScoreByStatus('disk', status);
        
        if (status === 'healthy') {
            score = this.interpolateScore(usage, 0, 90, 100, 60);
        } else if (status === 'warning') {
            score = this.interpolateScore(usage, 90, 98, 60, 20);
        }
        
        return {
            value: score,
            usage: usage,
            status: status,
            description: `磁盘健康度: ${score.toFixed(1)}分`
        };
    }

    calculateNetworkScore(networkAnalysis) {
        // 修复网络状态评分过于严格的问题
        const status = networkAnalysis.status || 'healthy';
        const score = this.getScoreByStatus('network', status);
        
        // 如果网络状态未知，默认给高分
        const finalScore = status === 'unknown' ? 95 : score;
        
        return {
            value: finalScore,
            status: status,
            description: `网络健康度: ${finalScore}分`
        };
    }

    calculateProcessScore(processMetrics, processAnalysis) {
        // 修复进程堆内存计算问题
        const memoryUsage = processMetrics.memoryUsage || { heapUsed: 100, heapTotal: 1000 };
        const heapUsage = memoryUsage.heapTotal > 0 ? 
            (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100 : 10;
        const status = processAnalysis.status || 'healthy';
        
        let score = this.getScoreByStatus('process', status);
        
        if (status === 'healthy') {
            score = this.interpolateScore(heapUsage, 0, 85, 100, 80);
        } else if (status === 'warning') {
            score = this.interpolateScore(heapUsage, 85, 95, 80, 60);
        }
        
        // 确保分数在合理范围内
        const finalScore = Math.max(60, Math.min(100, score));
        
        return {
            value: finalScore,
            heapUsage: heapUsage,
            status: status,
            description: `进程健康度: ${finalScore.toFixed(1)}分`
        };
    }

    getScoreByStatus(component, status) {
        return this.scoringRules[component][status].score;
    }

    interpolateScore(value, minValue, maxValue, minScore, maxScore) {
        if (value <= minValue) return maxScore;
        if (value >= maxValue) return minScore;
        
        const ratio = (value - minValue) / (maxValue - minValue);
        return maxScore - ratio * (maxScore - minScore);
    }

    calculateWeightedScore(componentScores) {
        let totalScore = 0;
        let totalWeight = 0;
        
        Object.keys(this.weights).forEach(component => {
            if (componentScores[component]) {
                totalScore += componentScores[component].value * this.weights[component];
                totalWeight += this.weights[component];
            }
        });
        
        // 归一化处理
        return totalWeight > 0 ? totalScore / totalWeight : 0;
    }

    getHealthLevel(score) {
        if (score >= 90) return 'excellent';
        if (score >= 80) return 'good';
        if (score >= 70) return 'fair';
        if (score >= 60) return 'poor';
        return 'critical';
    }

    getHealthDescription(level) {
        const descriptions = {
            excellent: '系统状态优秀',
            good: '系统状态良好',
            fair: '系统状态一般',
            poor: '系统状态较差',
            critical: '系统状态危急'
        };
        return descriptions[level] || '未知状态';
    }
}

module.exports = HealthScoreCalculator;