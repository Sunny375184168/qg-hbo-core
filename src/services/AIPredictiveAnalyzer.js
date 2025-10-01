/**
 * AI预测分析器 - 基于历史数据进行趋势预测和智能预警
 */

class AIPredictiveAnalyzer {
    constructor() {
        this.model = null;
        this.predictionHistory = [];
        this.isInitialized = false;
    }

    /**
     * 初始化AI分析器
     */
    async initialize() {
        try {
            console.log('🤖 初始化AI预测分析器...');
            this.isInitialized = true;
            return true;
        } catch (error) {
            console.error('AI分析器初始化失败:', error);
            this.isInitialized = false;
            return false;
        }
    }

    /**
     * 预测系统健康趋势
     */
    async predictTrends(assessmentHistory, currentMetrics, performanceAnalysis) {
        if (!this.isInitialized || assessmentHistory.length < 5) {
            return this.generateBasicPredictions(currentMetrics, performanceAnalysis);
        }

        try {
            const recentAssessments = assessmentHistory.slice(-10);
            
            // 分析健康度趋势
            const healthTrend = this.analyzeHealthTrend(recentAssessments);
            
            // 预测未来趋势
            const futurePredictions = this.predictFutureHealth(healthTrend);
            
            // 生成风险评估
            const riskAssessment = this.assessRisks(currentMetrics, performanceAnalysis);
            
            return {
                trend: healthTrend.direction,
                confidence: healthTrend.confidence,
                predictedScore: futurePredictions.score,
                timeToCritical: futurePredictions.timeToCritical,
                risks: riskAssessment,
                recommendations: this.generateAIPredictions(healthTrend, riskAssessment)
            };
            
        } catch (error) {
            console.error('AI预测失败:', error);
            return this.generateBasicPredictions(currentMetrics, performanceAnalysis);
        }
    }

    /**
     * 分析健康度趋势
     */
    analyzeHealthTrend(assessments) {
        const scores = assessments.map(a => a.healthScore.overall);
        const timestamps = assessments.map(a => new Date(a.timestamp).getTime());
        
        // 简单线性回归分析趋势
        const n = scores.length;
        const sumX = timestamps.reduce((a, b) => a + b, 0);
        const sumY = scores.reduce((a, b) => a + b, 0);
        const sumXY = timestamps.reduce((sum, x, i) => sum + x * scores[i], 0);
        const sumX2 = timestamps.reduce((sum, x) => sum + x * x, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        
        let direction = 'stable';
        let confidence = 0.5;
        
        if (slope < -0.1) {
            direction = 'deteriorating';
            confidence = Math.min(0.9, Math.abs(slope) * 10);
        } else if (slope > 0.1) {
            direction = 'improving';
            confidence = Math.min(0.9, slope * 10);
        }
        
        return { direction, confidence, slope };
    }

    /**
     * 预测未来健康度
     */
    predictFutureHealth(healthTrend) {
        const currentTime = Date.now();
        const oneHour = 60 * 60 * 1000;
        
        let predictedScore = 60; // 默认值
        let timeToCritical = Infinity;
        
        if (healthTrend.direction === 'deteriorating' && healthTrend.slope < -0.05) {
            // 基于斜率预测临界时间
            const criticalThreshold = 50;
            const currentScore = 58; // 从最新评估获取
            const timeToDrop = (currentScore - criticalThreshold) / Math.abs(healthTrend.slope) * oneHour;
            
            predictedScore = Math.max(30, currentScore + healthTrend.slope * 2);
            timeToCritical = Math.max(0, timeToDrop);
        }
        
        return { score: predictedScore, timeToCritical };
    }

    /**
     * 风险评估
     */
    assessRisks(currentMetrics, performanceAnalysis) {
        const risks = [];
        
        // 内存风险
        if (performanceAnalysis.memoryUsage > 80) {
            risks.push({
                type: 'memory_risk',
                level: performanceAnalysis.memoryUsage > 85 ? 'high' : 'medium',
                description: `内存使用率 ${performanceAnalysis.memoryUsage.toFixed(1)}%`
            });
        }
        
        // CPU风险
        if (performanceAnalysis.cpuUsage > 75) {
            risks.push({
                type: 'cpu_risk',
                level: performanceAnalysis.cpuUsage > 85 ? 'high' : 'medium',
                description: `CPU使用率 ${performanceAnalysis.cpuUsage.toFixed(1)}%`
            });
        }
        
        // 进程风险
        if (performanceAnalysis.processHealth && performanceAnalysis.processHealth.heapUsage > 90) {
            risks.push({
                type: 'process_risk',
                level: 'high',
                description: `进程堆使用率 ${performanceAnalysis.processHealth.heapUsage.toFixed(1)}%`
            });
        }
        
        return risks;
    }

    /**
     * 生成AI预测建议
     */
    generateAIPredictions(healthTrend, risks) {
        const predictions = [];
        
        if (healthTrend.direction === 'deteriorating') {
            predictions.push('系统健康度呈下降趋势，建议立即检查资源使用情况');
        }
        
        if (risks.some(risk => risk.level === 'high')) {
            predictions.push('检测到高风险因素，建议优先处理内存和进程问题');
        }
        
        if (healthTrend.confidence > 0.7) {
            predictions.push('预测置信度高，建议根据趋势采取预防措施');
        }
        
        return predictions.length > 0 ? predictions : ['系统运行相对稳定，继续保持监控'];
    }

    /**
     * 基础预测（当数据不足时）
     */
    generateBasicPredictions(currentMetrics, performanceAnalysis) {
        return {
            trend: 'stable',
            confidence: 0.3,
            predictedScore: performanceAnalysis.overallHealth || 60,
            timeToCritical: Infinity,
            risks: this.assessRisks(currentMetrics, performanceAnalysis),
            recommendations: ['数据不足，使用基础预测模式']
        };
    }

    /**
     * 关闭AI分析器
     */
    async shutdown() {
        this.isInitialized = false;
        this.model = null;
        console.log('🤖 AI预测分析器已关闭');
    }
}

module.exports = AIPredictiveAnalyzer;