/**
 * 内存优化器 - 自动管理内存使用，防止内存泄漏和过度使用
 */

class MemoryOptimizer {
    constructor() {
        this.cleanupThreshold = 75; // 内存使用率阈值（从80%降低到75%）
        this.forceCleanupThreshold = 85; // 强制清理阈值（从90%降低到85%）
        this.lastCleanupTime = null;
        this.cleanupCount = 0;
        this.cleanupInterval = null;
    }

    /**
     * 执行内存清理
     */
    cleanup() {
        try {
            const memoryUsage = process.memoryUsage();
            const usagePercentage = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
            
            console.log(`🧹 内存使用率: ${usagePercentage.toFixed(1)}%`);
            
            if (usagePercentage > this.forceCleanupThreshold) {
                return this.forceCleanup();
            } else if (usagePercentage > this.cleanupThreshold) {
                return this.gentleCleanup();
            }
            
            return { success: true, action: 'none', memoryUsage };
            
        } catch (error) {
            console.error('内存清理失败:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * 温和清理 - 释放可回收内存
     */
    gentleCleanup() {
        try {
            const beforeMemory = process.memoryUsage();
            
            // 强制垃圾回收（如果可用）
            if (global.gc) {
                global.gc();
            }
            
            // 清理全局缓存（如果有）
            this.clearGlobalCaches();
            
            // 清理定时器（如果有泄漏的定时器）
            this.cleanupOrphanedTimers();
            
            const afterMemory = process.memoryUsage();
            const freedMemory = beforeMemory.heapUsed - afterMemory.heapUsed;
            
            this.lastCleanupTime = new Date();
            this.cleanupCount++;
            
            console.log(`🧹 温和清理完成，释放内存: ${(freedMemory / 1024 / 1024).toFixed(2)} MB`);
            
            return {
                success: true,
                action: 'gentle',
                freedMemory: freedMemory,
                before: beforeMemory,
                after: afterMemory
            };
            
        } catch (error) {
            console.error('温和清理失败:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * 强制清理 - 激进的内存释放
     */
    forceCleanup() {
        try {
            const beforeMemory = process.memoryUsage();
            
            console.warn('🚨 执行强制内存清理...');
            
            // 强制垃圾回收
            if (global.gc) {
                for (let i = 0; i < 3; i++) {
                    global.gc();
                }
            }
            
            // 清理所有可能的缓存
            this.clearAllCaches();
            
            // 清理模块缓存（谨慎使用）
            this.clearModuleCache();
            
            // 清理事件监听器
            this.cleanupEventListeners();
            
            const afterMemory = process.memoryUsage();
            const freedMemory = beforeMemory.heapUsed - afterMemory.heapUsed;
            
            this.lastCleanupTime = new Date();
            this.cleanupCount++;
            
            console.log(`🧹 强制清理完成，释放内存: ${(freedMemory / 1024 / 1024).toFixed(2)} MB`);
            
            return {
                success: true,
                action: 'force',
                freedMemory: freedMemory,
                before: beforeMemory,
                after: afterMemory
            };
            
        } catch (error) {
            console.error('强制清理失败:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * 清理全局缓存
     */
    clearGlobalCaches() {
        try {
            // 清理可能的全局缓存对象
            if (global.cache) {
                const keys = Object.keys(global.cache);
                for (const key of keys) {
                    if (key.startsWith('temp_') || key.startsWith('cache_')) {
                        delete global.cache[key];
                    }
                }
            }
            
            // 清理require缓存中的临时模块
            this.clearRequireCache();
            
        } catch (error) {
            console.warn('清理全局缓存时出错:', error);
        }
    }

    /**
     * 清理require缓存
     */
    clearRequireCache() {
        try {
            const cacheKeys = Object.keys(require.cache);
            const tempModules = cacheKeys.filter(key => 
                key.includes('temp') || 
                key.includes('cache') ||
                key.includes('tmp')
            );
            
            for (const key of tempModules) {
                delete require.cache[key];
            }
            
            console.log(`🧹 清理了 ${tempModules.length} 个临时模块缓存`);
            
        } catch (error) {
            console.warn('清理require缓存时出错:', error);
        }
    }

    /**
     * 清理模块缓存（谨慎使用）
     */
    clearModuleCache() {
        try {
            // 只清理非核心模块的缓存
            const cacheKeys = Object.keys(require.cache);
            const nonCoreModules = cacheKeys.filter(key => 
                !key.includes('node_modules') &&
                !key.includes('internal') &&
                Date.now() - require.cache[key].timestamp > 300000 // 5分钟前的模块
            );
            
            for (const key of nonCoreModules) {
                delete require.cache[key];
            }
            
            console.log(`🧹 清理了 ${nonCoreModules.length} 个旧模块缓存`);
            
        } catch (error) {
            console.warn('清理模块缓存时出错:', error);
        }
    }

    /**
     * 清理孤儿定时器
     */
    cleanupOrphanedTimers() {
        try {
            // 获取当前活跃定时器数量
            const timerCount = this.getActiveTimersCount();
            console.log(`⏰ 当前活跃定时器: ${timerCount}`);
            
            // 这里可以添加更复杂的定时器清理逻辑
            // 但需要谨慎，避免影响正常功能
            
        } catch (error) {
            console.warn('清理定时器时出错:', error);
        }
    }

    /**
     * 清理事件监听器
     */
    cleanupEventListeners() {
        try {
            // 检查process的事件监听器
            const listeners = process.listeners('warning');
            if (listeners.length > 10) {
                console.log(`🎯 清理 ${listeners.length - 10} 个多余的事件监听器`);
                // 保留最后10个监听器
                process.removeAllListeners('warning');
                for (let i = Math.max(0, listeners.length - 10); i < listeners.length; i++) {
                    process.on('warning', listeners[i]);
                }
            }
            
        } catch (error) {
            console.warn('清理事件监听器时出错:', error);
        }
    }

    /**
     * 清理所有缓存
     */
    clearAllCaches() {
        this.clearGlobalCaches();
        this.clearRequireCache();
        this.clearModuleCache();
    }

    /**
     * 获取活跃定时器数量
     */
    getActiveTimersCount() {
        try {
            // 这个方法可能不准确，但可以提供参考
            return Object.keys(global).filter(key => 
                key.startsWith('_timeout') || 
                key.startsWith('_interval')
            ).length;
        } catch (error) {
            return 0;
        }
    }

    /**
     * 获取内存优化统计
     */
    getStats() {
        return {
            cleanupCount: this.cleanupCount,
            lastCleanupTime: this.lastCleanupTime,
            thresholds: {
                gentle: this.cleanupThreshold,
                force: this.forceCleanupThreshold
            },
            currentMemory: process.memoryUsage()
        };
    }

    /**
     * 强制清理（外部调用）
     */
    forceCleanupExternal() {
        return this.forceCleanup();
    }
}

module.exports = MemoryOptimizer;