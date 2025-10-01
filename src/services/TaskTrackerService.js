/**
 * 量子任务追踪服务
 * 负责监控量子任务的执行状态、队列管理和性能分析
 */

const EventEmitter = require('events');
const { Kafka } = require('kafkajs');

class TaskTrackerService extends EventEmitter {
    constructor(options = {}) {
        super();
        
        this.kafka = options.kafka;
        this.mongo = options.mongo;
        this.redis = options.redis;
        
        // 配置
        this.config = {
            kafkaTopic: 'quantum-tasks-data',
            redisKey: 'tasks:latest',
            updateInterval: 2000, // 2秒更新
            maxQueueSize: 1000,
            timeout: 300000 // 5分钟超时
        };
        
        // 状态
        this.isRunning = false;
        this.tasks = new Map();
        this.taskQueue = [];
        this.consumer = null;
        this.producer = null;
        
        this.initialize();
    }
    
    /**
     * 初始化任务追踪服务
     */
    async initialize() {
        try {
            console.log('🚀 初始化量子任务追踪服务...');
            
            // 创建Kafka生产者和消费者
            this.producer = this.kafka.producer();
            this.consumer = this.kafka.consumer({ 
                groupId: 'qg-hbo-task-tracker' 
            });
            
            // 连接Kafka
            await this.producer.connect();
            await this.consumer.connect();
            
            // 订阅任务数据主题
            await this.consumer.subscribe({ 
                topic: this.config.kafkaTopic, 
                fromBeginning: false 
            });
            
            // 开始消费消息
            await this.consumer.run({
                eachMessage: async ({ topic, partition, message }) => {
                    await this.processTaskMessage(message);
                }
            });
            
            // 启动任务超时检查
            this.startTimeoutChecker();
            
            this.isRunning = true;
            console.log('✅ 量子任务追踪服务初始化成功');
            
        } catch (error) {
            console.error('❌ 量子任务追踪服务初始化失败:', error);
            throw error;
        }
    }
    
    /**
     * 处理任务数据消息
     */
    async processTaskMessage(message) {
        try {
            const taskData = JSON.parse(message.value.toString());
            
            // 验证任务数据格式
            if (!this.validateTaskData(taskData)) {
                console.warn('⚠️ 无效的任务数据格式:', taskData);
                return;
            }
            
            const taskId = taskData.id;
            
            // 更新任务状态
            this.updateTaskStatus(taskId, taskData);
            
            // 管理任务队列
            this.manageTaskQueue(taskId, taskData);
            
            // 保存到Redis缓存
            await this.cacheTaskData(taskId, taskData);
            
            // 触发任务更新事件
            this.emit('taskUpdate', taskData);
            
            console.log(`📋 任务数据更新: ${taskId} - ${taskData.status}`);
            
        } catch (error) {
            console.error('❌ 处理任务数据消息错误:', error);
        }
    }
    
    /**
     * 验证任务数据格式
     */
    validateTaskData(taskData) {
        const requiredFields = [
            'id', 'algorithm', 'qubits', 'status', 'priority'
        ];
        
        return requiredFields.every(field => taskData[field] !== undefined);
    }
    
    /**
     * 更新任务状态
     */
    updateTaskStatus(taskId, taskData) {
        const existingTask = this.tasks.get(taskId);
        
        if (existingTask) {
            // 更新现有任务
            this.tasks.set(taskId, {
                ...existingTask,
                ...taskData,
                lastUpdate: new Date().toISOString(),
                updateCount: (existingTask.updateCount || 0) + 1
            });
        } else {
            // 创建新任务
            this.tasks.set(taskId, {
                ...taskData,
                created: new Date().toISOString(),
                lastUpdate: new Date().toISOString(),
                updateCount: 1
            });
        }
    }
    
    /**
     * 管理任务队列
     */
    manageTaskQueue(taskId, taskData) {
        const queueIndex = this.taskQueue.findIndex(task => task.id === taskId);
        
        if (queueIndex !== -1) {
            // 更新队列中的任务
            this.taskQueue[queueIndex] = {
                ...this.taskQueue[queueIndex],
                ...taskData
            };
        } else {
            // 添加到队列
            this.taskQueue.push({
                id: taskId,
                algorithm: taskData.algorithm,
                status: taskData.status,
                priority: taskData.priority,
                added: new Date().toISOString()
            });
            
            // 保持队列大小
            if (this.taskQueue.length > this.config.maxQueueSize) {
                this.taskQueue.shift(); // 移除最旧的任务
            }
        }
        
        // 按优先级排序
        this.taskQueue.sort((a, b) => b.priority - a.priority);
    }
    
    /**
     * 缓存任务数据到Redis
     */
    async cacheTaskData(taskId, taskData) {
        try {
            await this.redis.hSet(
                this.config.redisKey,
                taskId,
                JSON.stringify(this.tasks.get(taskId))
            );
            
            // 更新任务队列缓存
            await this.redis.set(
                'tasks:queue',
                JSON.stringify(this.taskQueue.slice(-100)) // 只缓存最近100个任务
            );
            
        } catch (error) {
            console.error('❌ 缓存任务数据错误:', error);
        }
    }
    
    /**
     * 启动超时检查器
     */
    startTimeoutChecker() {
        setInterval(() => {
            this.checkTaskTimeouts();
        }, 30000); // 每30秒检查一次
    }
    
    /**
     * 检查任务超时
     */
    checkTaskTimeouts() {
        const now = Date.now();
        let timeoutCount = 0;
        
        for (const [taskId, task] of this.tasks) {
            const taskStart = new Date(task.created).getTime();
            const taskAge = now - taskStart;
            
            if (taskAge > this.config.timeout && task.status === 'running') {
                // 标记任务为超时
                this.tasks.set(taskId, {
                    ...task,
                    status: 'timeout',
                    timeoutAt: new Date().toISOString()
                });
                
                timeoutCount++;
                
                // 触发超时事件
                this.emit('taskTimeout', {
                    taskId: taskId,
                    task: task,
                    timeoutDuration: taskAge
                });
            }
        }
        
        if (timeoutCount > 0) {
            console.log(`⏰ 检测到 ${timeoutCount} 个任务超时`);
        }
    }
    
    /**
     * 获取任务统计信息
     */
    getTaskStatistics() {
        const stats = {
            total: this.tasks.size,
            byStatus: {},
            byAlgorithm: {},
            byPriority: {},
            queueLength: this.taskQueue.length
        };
        
        // 按状态统计
        for (const task of this.tasks.values()) {
            stats.byStatus[task.status] = (stats.byStatus[task.status] || 0) + 1;
        }
        
        // 按算法统计
        for (const task of this.tasks.values()) {
            stats.byAlgorithm[task.algorithm] = (stats.byAlgorithm[task.algorithm] || 0) + 1;
        }
        
        // 按优先级统计
        for (const task of this.tasks.values()) {
            const priority = task.priority || 'normal';
            stats.byPriority[priority] = (stats.byPriority[priority] || 0) + 1;
        }
        
        return stats;
    }
    
    /**
     * 获取任务执行性能指标
     */
    getPerformanceMetrics() {
        const completedTasks = Array.from(this.tasks.values())
            .filter(task => task.status === 'completed' && task.executionTime);
        
        if (completedTasks.length === 0) {
            return {
                averageTime: 0,
                successRate: 0,
                throughput: 0
            };
        }
        
        const totalTime = completedTasks.reduce((sum, task) => sum + task.executionTime, 0);
        const averageTime = totalTime / completedTasks.length;
        
        const successRate = (completedTasks.length / this.tasks.size) * 100;
        
        // 计算吞吐量（任务/分钟）
        const recentTasks = completedTasks
            .filter(task => {
                const taskTime = new Date(task.completed || task.lastUpdate).getTime();
                return Date.now() - taskTime < 60000; // 最近1分钟
            });
        
        const throughput = recentTasks.length;
        
        return {
            averageTime: Math.round(averageTime),
            successRate: Math.round(successRate * 100) / 100,
            throughput: throughput
        };
    }
    
    /**
     * 获取最新任务数据
     */
    async getLatestData() {
        const data = {
            tasks: Array.from(this.tasks.values()).slice(-50), // 最近50个任务
            queue: this.taskQueue.slice(-20), // 最近20个队列任务
            statistics: this.getTaskStatistics(),
            performance: this.getPerformanceMetrics(),
            timestamp: new Date().toISOString()
        };
        
        return data;
    }
    
    /**
     * 获取特定任务详情
     */
    async getTaskDetails(taskId) {
        if (this.tasks.has(taskId)) {
            return this.tasks.get(taskId);
        }
        
        // 从Redis获取
        try {
            const cachedData = await this.redis.hGet(this.config.redisKey, taskId);
            if (cachedData) {
                return JSON.parse(cachedData);
            }
        } catch (error) {
            console.error('❌ 获取任务详情错误:', error);
        }
        
        return null;
    }
    
    /**
     * 获取任务队列状态
     */
    getQueueStatus() {
        return {
            total: this.taskQueue.length,
            waiting: this.taskQueue.filter(task => task.status === 'queued').length,
            running: this.taskQueue.filter(task => task.status === 'running').length,
            completed: this.taskQueue.filter(task => task.status === 'completed').length,
            failed: this.taskQueue.filter(task => task.status === 'failed').length
        };
    }
    
    /**
     * 停止任务追踪服务
     */
    async stop() {
        if (!this.isRunning) return;
        
        console.log('🛑 停止量子任务追踪服务...');
        
        if (this.consumer) {
            await this.consumer.disconnect();
        }
        
        if (this.producer) {
            await this.producer.disconnect();
        }
        
        this.isRunning = false;
        console.log('✅ 量子任务追踪服务已停止');
    }
    
    /**
     * 检查服务是否运行
     */
    isRunning() {
        return this.isRunning;
    }
}

module.exports = TaskTrackerService;