/**
 * 系统监控API路由
 */

const express = require('express');
const router = express.Router();
const os = require('os');
const si = require('systeminformation');

router.get('/stats', async (req, res) => {
    try {
        // 获取CPU使用率
        const cpuUsage = await getCpuUsage();
        
        // 获取磁盘使用率
        const diskInfo = await getDiskUsage();
        
        // 获取内存、系统和进程信息
        const [memInfo, networkInfo, tempInfo, processes] = await Promise.all([
            getMemoryInfo(),
            getNetworkInfo(),
            getTemperatureInfo(),
            getProcesses()
        ]);
        
        res.json({
            success: true,
            data: {
                cpu: {
                    usage: cpuUsage,
                    cores: os.cpus().length
                },
                disk: {
                    usage: diskInfo.usage,
                    total: diskInfo.total,
                    free: diskInfo.free
                },
                memory: memInfo,
                network: networkInfo,
                temperature: tempInfo,
                processes: processes.slice(0, 10), // 返回CPU使用率最高的10个进程
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// 获取CPU使用率
async function getCpuUsage() {
    const cpu = await si.currentLoad();
    return cpu.currentload.toFixed(1);
}

// 获取磁盘使用情况
async function getDiskUsage() {
    const disks = await si.fsSize();
    const rootDisk = disks.find(d => d.mount === '/') || disks[0];
    return {
        usage: (rootDisk.use).toFixed(1),
        total: rootDisk.size,
        free: rootDisk.available
    };
}

// 获取内存信息
async function getMemoryInfo() {
    const mem = await si.mem();
    return {
        total: mem.total,
        free: mem.free,
        used: mem.used,
        active: mem.active,
        available: mem.available
    };
}

// 获取网络信息
async function getNetworkInfo() {
    const net = await si.networkStats();
    return {
        rx: net[0].rx_bytes,
        tx: net[0].tx_bytes,
        interfaces: net.map(i => ({
            name: i.iface,
            speed: i.operSpeed
        }))
    };
}

// 获取温度信息
async function getTemperatureInfo() {
    try {
        const temp = await si.cpuTemperature();
        return {
            main: temp.main,
            cores: temp.cores,
            max: temp.max
        };
    } catch {
        return { main: null };
    }
}

// 获取进程信息
async function getProcesses() {
    const ps = await si.processes();
    return ps.list
        .map(p => ({
            pid: p.pid,
            name: p.name,
            cpu: p.cpu.toFixed(1),
            memory: p.mem.toFixed(1),
            command: p.command.substring(0, 50) // 截取前50个字符
        }))
        .sort((a, b) => b.cpu - a.cpu); // 按CPU使用率降序排序
}

// 添加路由验证标记
router.__isExpressRouter = true;
module.exports = router;