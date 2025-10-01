const express = require('express');
const router = express.Router();
const { system } = require('systeminformation');

class SystemResourcesController {
    constructor() {
        this.router = router;
        this.setupRoutes();
    }

    setupRoutes() {
        // CPU使用率
        router.get('/cpu', async (req, res) => {
            try {
                const cpu = await system.cpu();
                const load = await system.currentLoad();
                res.json({
                    manufacturer: cpu.manufacturer,
                    brand: cpu.brand,
                    speed: cpu.speed,
                    cores: cpu.cores,
                    load: load.currentload
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // 内存使用情况
        router.get('/memory', async (req, res) => {
            try {
                const mem = await system.mem();
                res.json({
                    total: mem.total,
                    free: mem.free,
                    used: mem.used,
                    active: mem.active
                });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });

        // 磁盘使用情况
        router.get('/disks', async (req, res) => {
            try {
                const disks = await system.fsSize();
                res.json(disks.map(disk => ({
                    fs: disk.fs,
                    type: disk.type,
                    size: disk.size,
                    used: disk.used,
                    use: disk.use,
                    mount: disk.mount
                })));
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
    }

    getRouter() {
        return this.router;
    }
}

module.exports = SystemResourcesController;