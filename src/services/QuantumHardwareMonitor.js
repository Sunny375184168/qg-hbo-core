/**
 * 量子硬件监控服务
 * 负责监控量子芯片状态、冷却系统、硬件故障预警等
 */

const EventEmitter = require('events');
const { Kafka } = require('kafkajs');
const redis = require('redis');

class QuantumHardwareMonitor extends EventEmitter {
    constructor(options = {}) {
        super();
        
        this.kafka = options.kafka;
        this.redis = options.redis;
        this.prometheus = options.prometheus;
        
        // 配置
        this.config = {
            kafkaTopic: 'quantum-hardware-data',
            redisKey: 'hardware:latest',
            updateInterval: 1000, // 1秒更新
            threshold: {
                t2: 50, // T2阈值(微秒)
                fidelity: 0.95, // 门保真度阈值
                temperature: 0.015, // 温度阈值(K)
                power: 100 // 功耗阈值(W)
            }
        };
        
        // 状态
        this.isRunning = false;
        this.hardwareData = new Map();
        this.consumer = null;
        this.producer = null;
        
        // 初始化指标
        this.initializeMetrics();
    }
    
    /**
     * 初始化Prometheus指标
     */
    initializeMetrics() {
        // 量子比特相干时间指标
        this.t2Metric = new this.prometheus.Gauge({
            name: 'quantum_hardware_t2_coherence',
            help: '量子比特相干时间(T2)',
            labelNames: ['chip_id', 'qubit_id', 'type']
        });
        
        // 门保真度指标
        this.fidelityMetric = new this.prometheus.Gauge({
            name: 'quantum_hardware_gate_fidelity',
            help: '量子门保真度',
            labelNames: ['chip_id', 'gate_type', 'qubit_pair']
        });
        
        // 温度指标
        this.temperatureMetric = new this.prometheus.Gauge({
            name: 'quantum_hardware_temperature',
            help: '硬件温度',
            labelNames: ['chip_id', 'sensor_type', 'location']
        });
        
        // 功耗指标
        this.powerMetric = new this.prometheus.Gauge({
            name: 'quantum_hardware_power_consumption',
            help: '硬件功耗',
            labelNames: ['chip_id', 'component']
        });
        
        // 故障指标
        this.failureMetric = new this.prometheus.Counter({
            name: 'quantum_hardware_failures_total',
            help: '硬件故障总数',
            labelNames: ['chip_id', 'failure_type', 'severity']
        });
    }
    
    /**
     * 启动监控服务
     */
    async start() {
        if (this.isRunning) {
            console.log('⚠️ 量子硬件监控服务已在运行');
            return;
        }
        
        try {
            console.log('🚀 启动量子硬件监控服务...');
            
            // 创建Kafka生产者和消费者
            this.producer = this.kafka.producer();
            this.consumer = this.kafka.consumer({ 
                groupId: 'qg-hbo-hardware-monitor' 
            });
            
            // 连接Kafka
            await this.producer.connect();
            await this.consumer.connect();
            
            // 订阅硬件数据主题
            await this.consumer.subscribe({ 
                topic: this.config.kafkaTopic, 
                fromBeginning: false 
            });
            
            // 开始消费消息
            await this.consumer.run({
                eachMessage: async ({ topic, partition, message }) => {
                    await this.processHardwareMessage(message);
                }
            });
            
            // 启动定时数据更新
            this.updateInterval = setInterval(() => {
                this.updateMetrics();
            }, this.config.updateInterval);
            
            this.isRunning = true;
            console.log('✅ 量子硬件监控服务启动成功');
            
        } catch (error) {
            console.error('❌ 量子硬件监控服务启动失败:', error);
            throw error;
        }
    }
    
    /**
     * 处理硬件数据消息
     */
    async processHardwareMessage(message) {
        try {
            const data = JSON.parse(message.value.toString());
            
            // 验证数据格式
            if (!this.validateHardwareData(data)) {
                console.warn('⚠️ 无效的硬件数据格式:', data);
                return;
            }
            
            const chipId = data.chip_id;
            
            // 更新硬件数据缓存
            this.hardwareData.set(chipId, {
                ...data,
                timestamp: Date.now(),
                lastUpdate: new Date().toISOString()
            });
            
            // 保存到Redis
            await this.redis.hSet(
                this.config.redisKey, 
                chipId, 
                JSON.stringify(this.hardwareData.get(chipId))
            );
            
            // 检查阈值告警
            await this.checkThresholdAlerts(data);
            
            // 触发数据更新事件
            this.emit('hardwareUpdate', data);
            
            console.log(`📊 硬件数据更新: ${chipId} - T2: ${data.t2_coherence}μs`);
            
        } catch (error) {
            console.error('❌ 处理硬件数据消息错误:', error);
        }
    }
    
    /**
     * 验证硬件数据格式
     */
    validateHardwareData(data) {
        const requiredFields = [
            'chip_id', 't2_coherence', 'gate_fidelity', 
            'temperature', 'power_consumption', 'status'
        ];
        
        return requiredFields.every(field => data[field] !== undefined);
    }
    
    /**
     * 检查阈值告警
     */
    async checkThresholdAlerts(data) {
        const alerts = [];
        const chipId = data.chip_id;
        
        // T2相干时间检查
        if (data.t2_coherence < this.config.threshold.t2) {
            alerts.push({
                type: 'T2_COHERENCE_LOW',
                severity: 'WARNING',
                message: `芯片 ${chipId} T2相干时间低于阈值: ${data.t2_coherence}μs < ${this.config.threshold.t2}μs`,
                value: data.t2_coherence,
                threshold: this.config.threshold.t2
            });
            
            // 记录故障指标
            this.failureMetric.inc({
                chip_id: chipId,
                failure_type: 'T2_COHERENCE_LOW',
                severity: 'WARNING'
            });
        }
        
        // 门保真度检查
        if (data.gate_fidelity < this.config.threshold.fidelity) {
            alerts.push({
                type: 'GATE_FIDELITY_LOW',
                severity: 'ERROR',
                message: `芯片 ${chipId} 门保真度低于阈值: ${data.gate_fidelity} < ${this.config.threshold.fidelity}`,
                value: data.gate_fidelity,
                threshold: this.config.threshold.fidelity
            });
            
            this.failureMetric.inc({
                chip_id: chipId,
                failure_type: 'GATE_FIDELITY_LOW',
                severity: 'ERROR'
            });
        }
        
        // 温度检查
        if (data.temperature > this.config.threshold.temperature) {
            alerts.push({
                type: 'TEMPERATURE_HIGH',
                severity: 'CRITICAL',
                message: `芯片 ${chipId} 温度超过阈值: ${data.temperature}K > ${this.config.threshold.temperature}K`,
                value: data.temperature,
                threshold: this.config.threshold.temperature
            });
            
            this.failureMetric.inc({
                chip_id: chipId,
                failure_type: 'TEMPERATURE_HIGH',
                severity: 'CRITICAL'
            });
        }
        
        // 如果有告警，保存到Redis并发送通知
        if (alerts.length > 0) {
            await this.handleAlerts(alerts, chipId);
        }
    }
    
    /**
     * 处理告警
     */
    async handleAlerts(alerts, chipId) {
        const alertData = {
            chip_id: chipId,
            alerts: alerts,
            timestamp: new Date().toISOString(),
            resolved: false
        };
        
        // 保存告警到Redis
        await this.redis.lPush('hardware:alerts', JSON.stringify(alertData));
        
        // 限制告警列表长度
        await this.redis.lTrim('hardware:alerts', 0, 99);
        
        // 发送实时通知
        this.emit('hardwareAlert', alertData);
        
        console.log(`🚨 硬件告警: ${chipId} - ${alerts.length}个告警`);
    }
    
    /**
     * 更新Prometheus指标
     */
    updateMetrics() {
        for (const [chipId, data] of this.hardwareData) {
            // 更新T2相干时间指标
            this.t2Metric.set(
                { chip_id: chipId, qubit_id: 'average', type: 'superconducting' },
                data.t2_coherence
            );
            
            // 更新门保真度指标
            this.fidelityMetric.set(
                { chip_id: chipId, gate_type: 'average', qubit_pair: 'all' },
                data.gate_fidelity
            );
            
            // 更新温度指标
            this.temperatureMetric.set(
                { chip_id: chipId, sensor_type: 'dilution', location: 'chip' },
                data.temperature
            );
            
            // 更新功耗指标
            this.powerMetric.set(
                { chip_id: chipId, component: 'total' },
                data.power_consumption
            );
        }
    }
    
    /**
     * 获取最新硬件数据
     */
    async getLatestData() {
        const data = {};
        
        for (const [chipId, hardwareData] of this.hardwareData) {
            data[chipId] = hardwareData;
        }
        
        return data;
    }
    
    /**
     * 获取特定芯片数据
     */
    async getChipData(chipId) {
        if (this.hardwareData.has(chipId)) {
            return this.hardwareData.get(chipId);
        }
        
        // 从Redis获取
        const cachedData = await this.redis.hGet(this.config.redisKey, chipId);
        if (cachedData) {
            return JSON.parse(cachedData);
        }
        
        return null;
    }
    
    /**
     * 获取硬件告警
     */
    async getAlerts(limit = 20) {
        const alerts = await this.redis.lRange('hardware:alerts', 0, limit - 1);
        return alerts.map(alert => JSON.parse(alert));
    }
    
    /**
     * 获取硬件健康度评分
     */
    async getHealthScore(chipId = null) {
        let chips = chipId ? [chipId] : Array.from(this.hardwareData.keys());
        let totalScore = 0;
        let chipCount = 0;
        
        for (const chip of chips) {
            const data = await this.getChipData(chip);
            if (data) {
                const score = this.calculateChipHealthScore(data);
                totalScore += score;
                chipCount++;
            }
        }
        
        return chipCount > 0 ? Math.round(totalScore / chipCount) : 100;
    }
    
    /**
     * 计算芯片健康度评分
     */
    calculateChipHealthScore(data) {
        let score = 100;
        
        // T2相干时间权重: 40%
        const t2Score = Math.max(0, (data.t2_coherence / this.config.threshold.t2) * 100);
        score = score * 0.6 + t2Score * 0.4;
        
        // 门保真度权重: 30%
        const fidelityScore = Math.max(0, (data.gate_fidelity / this.config.threshold.fidelity) * 100);
        score = score * 0.7 + fidelityScore * 0.3;
        
        // 温度权重: 20%
        const tempScore = Math.max(0, (this.config.threshold.temperature / data.temperature) * 100);
        score = score * 0.8 + tempScore * 0.2;
        
        // 状态权重: 10%
        const statusScore = data.status === 'operational' ? 100 : 0;
        score = score * 0.9 + statusScore * 0.1;
        
        return Math.min(100, Math.max(0, Math.round(score)));
    }
    
    /**
     * 停止监控服务
     */
    async stop() {
        if (!this.isRunning) return;
        
        console.log('🛑 停止量子硬件监控服务...');
        
        clearInterval(this.updateInterval);
        
        if (this.consumer) {
            await this.consumer.disconnect();
        }
        
        if (this.producer) {
            await this.producer.disconnect();
        }
        
        this.isRunning = false;
        console.log('✅ 量子硬件监控服务已停止');
    }
    
    /**
     * 检查服务是否运行
     */
    isRunning() {
        return this.isRunning;
    }
}

module.exports = QuantumHardwareMonitor;