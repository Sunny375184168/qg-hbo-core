// 健康评估服务主模块 - 增强版（含AI预警和内存优化）
const SystemMetricsCollector = require('./SystemMetricsCollector');
const PerformanceAnalyzer = require('./PerformanceAnalyzer');
const HealthScoreCalculator = require('./HealthScoreCalculator');
const AIPredictiveAnalyzer = require('./AIPredictiveAnalyzer');
const MemoryOptimizer = require('./MemoryOptimizer');

class HealthAssessmentService {
    constructor() {
        this.metricsCollector = new SystemMetricsCollector();
        this.performanceAnalyzer = new PerformanceAnalyzer();
        this.healthCalculator = new HealthScoreCalculator();
        this.aiAnalyzer = new AIPredictiveAnalyzer();
        this.memoryOptimizer = new MemoryOptimizer();
        this.assessmentHistory = [];
        this.alertHistory = [];
        this.isRunning = false;
        this.memoryCleanupInterval = null;
    }

    /**
     * 启动健康评估服务（增强版）
     */
    async start() {
        this.isRunning = true;
        
        // 启动内存优化定时清理
        this.memoryCleanupInterval = setInterval(() => {
            this.memoryOptimizer.cleanup();
        }, 60000); // 每分钟清理一次
        
        // 启动AI分析器
        await this.aiAnalyzer.initialize();
        
        console.log('✅ 健康评估服务已启动（AI预警+内存优化）');
        return true;
    }

    /**
     * 停止健康评估服务（增强版）
     */
    async stop() {
        this.isRunning = false;
        
        // 清理内存优化定时器
        if (this.memoryCleanupInterval) {
            clearInterval(this.memoryCleanupInterval);
            this.memoryCleanupInterval = null;
        }
        
        // 停止AI分析器
        await this.aiAnalyzer.shutdown();
        
        // 执行最终内存清理
        this.memoryOptimizer.forceCleanup();
        
        console.log('🛑 健康评估服务已停止');
        return true;
    }

    /**
     * 检查服务是否运行
     */
    isRunning() {
        return this.isRunning;
    }

    /**
     * 获取评估历史
     */
    getAssessmentHistory() {
        return this.assessmentHistory;
    }

    /**
     * 获取最新评估
     */
    getLatestAssessment() {
        return this.assessmentHistory.length > 0 
            ? this.assessmentHistory[this.assessmentHistory.length - 1] 
            : null;
    }

    /**
     * 获取健康分数（兼容旧版本）
     */
    async getHealthScore() {
        const assessment = await this.performHealthAssessment();
        return assessment.healthScore || assessment.score || 100; // 修复健康分数返回逻辑
    }

    async performHealthAssessment() {
        try {
            // 收集系统指标
            const metrics = await this.metricsCollector.collectMetrics();
            
            // 分析性能数据
            const performanceAnalysis = await this.performanceAnalyzer.analyze(metrics);
            
            // 计算健康分数
            const healthScore = await this.healthCalculator.calculateHealthScore(
                metrics, 
                performanceAnalysis
            );
            
            // AI预测分析
            const aiPredictions = await this.aiAnalyzer.predictTrends(
                this.assessmentHistory,
                metrics,
                performanceAnalysis
            );
            
            // 生成智能警报
            const alerts = this.generateAlerts(healthScore, performanceAnalysis, aiPredictions);
            
            // 生成评估报告
            const assessmentReport = {
                timestamp: new Date().toISOString(),
                metrics,
                performanceAnalysis,
                healthScore,
                aiPredictions,
                alerts,
                recommendations: this.generateRecommendations(healthScore, performanceAnalysis, aiPredictions)
            };
            
            // 保存评估历史
            this.assessmentHistory.push(assessmentReport);
            if (this.assessmentHistory.length > 100) {
                this.assessmentHistory.shift();
            }
            
            // 保存警报历史
            if (alerts.length > 0) {
                this.alertHistory.push(...alerts);
                if (this.alertHistory.length > 200) {
                    this.alertHistory = this.alertHistory.slice(-200);
                }
            }
            
            return assessmentReport;
            
        } catch (error) {
            console.error('健康评估失败:', error);
            throw error;
        }
    }

    generateAlerts(healthScore, performanceAnalysis, aiPredictions) {
        const alerts = [];
        
        // 健康度危急警报
        if (healthScore.overall < 60) {
            alerts.push({
                level: 'critical',
                type: 'health_score',
                message: `系统健康度危急: 整体健康分数: ${healthScore.overall.toFixed(1)}`,
                timestamp: new Date().toISOString(),
                details: healthScore
            });
        } else if (healthScore.overall < 70) {
            alerts.push({
                level: 'warning',
                type: 'health_score',
                message: `系统健康度警告: 整体健康分数: ${healthScore.overall.toFixed(1)}`,
                timestamp: new Date().toISOString(),
                details: healthScore
            });
        }
        
        // 内存使用警报
        if (performanceAnalysis.memoryUsage > 85) {
            alerts.push({
                level: 'critical',
                type: 'memory_usage',
                message: `内存使用率过高: ${performanceAnalysis.memoryUsage.toFixed(1)}%`,
                timestamp: new Date().toISOString(),
                details: performanceAnalysis
            });
        }
        
        // AI预测警报
        if (aiPredictions && aiPredictions.trend === 'deteriorating') {
            alerts.push({
                level: 'warning',
                type: 'ai_prediction',
                message: `AI预测: 系统健康度可能继续下降`,
                timestamp: new Date().toISOString(),
                details: aiPredictions
            });
        }
        
        return alerts;
    }

    generateRecommendations(healthScore, performanceAnalysis, aiPredictions) {
        const recommendations = [];
        
        // 基础健康度建议
        if (healthScore.overall < 70) {
            recommendations.push('系统健康度较低，建议进行性能优化');
        }
        
        // CPU优化建议
        if (performanceAnalysis.cpuUsage > 80) {
            recommendations.push('CPU使用率过高，建议优化计算任务分配');
        }
        
        // 内存优化建议
        if (performanceAnalysis.memoryUsage > 85) {
            recommendations.push('内存使用率过高，建议清理缓存或增加内存');
            recommendations.push('启用内存优化功能，定期清理缓存');
        }
        
        // 磁盘优化建议
        if (performanceAnalysis.diskUsage > 90) {
            recommendations.push('磁盘空间不足，建议清理临时文件');
        }
        
        // AI预测建议
        if (aiPredictions && aiPredictions.trend === 'deteriorating') {
            recommendations.push('根据AI预测，建议立即采取预防措施');
        }
        
        return recommendations;
    }


}

module.exports = HealthAssessmentService;