/**
 * 量子算法研究API路由
 * 提供Grover、Shor、QFT等量子算法的实验和研究接口
 */

const express = require('express');
const router = express.Router();
const QuantumAlgorithmResearch = require('../services/QuantumAlgorithmResearch');
const QuantumCircuitDesign = require('../services/QuantumCircuitDesign');

class QuantumResearchRoutes {
    constructor() {
        this.algorithmResearch = new QuantumAlgorithmResearch();
        this.circuitDesign = new QuantumCircuitDesign();
        this.setupRoutes();
    }

    setupRoutes() {
        // 获取支持的量子算法
        router.get('/algorithms', (req, res) => {
            try {
                const algorithms = this.algorithmResearch.getSupportedAlgorithms();
                res.json({
                    success: true,
                    data: algorithms,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 执行Grover搜索算法实验
        router.post('/algorithms/grover/run', async (req, res) => {
            try {
                const config = req.body;
                const result = await this.algorithmResearch.runGroverExperiment(config);
                
                res.json({
                    success: true,
                    data: result,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 执行Shor质因数分解实验
        router.post('/algorithms/shor/run', async (req, res) => {
            try {
                const config = req.body;
                const result = await this.algorithmResearch.runShorExperiment(config);
                
                res.json({
                    success: true,
                    data: result,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 执行量子傅里叶变换实验
        router.post('/algorithms/qft/run', async (req, res) => {
            try {
                const config = req.body;
                const result = await this.algorithmResearch.runQFTExperiment(config);
                
                res.json({
                    success: true,
                    data: result,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 执行VQE量子化学计算实验
        router.post('/algorithms/vqe/run', async (req, res) => {
            try {
                const config = req.body;
                const result = await this.algorithmResearch.runVQEExperiment(config);
                
                res.json({
                    success: true,
                    data: result,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 获取实验历史
        router.get('/experiments/history', (req, res) => {
            try {
                const history = this.algorithmResearch.getExperimentHistory();
                const statistics = this.algorithmResearch.getAlgorithmStatistics();
                
                res.json({
                    success: true,
                    data: {
                        history,
                        statistics,
                        report: this.algorithmResearch.generateExperimentReport()
                    },
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 电路设计相关路由
        router.get('/circuits/templates', (req, res) => {
            try {
                const templates = this.circuitDesign.getCircuitTemplates();
                const gates = this.circuitDesign.getQuantumGates();
                
                res.json({
                    success: true,
                    data: {
                        templates,
                        gates
                    },
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 创建新量子电路
        router.post('/circuits/create', (req, res) => {
            try {
                const config = req.body;
                const circuit = this.circuitDesign.createCircuit(config);
                
                res.json({
                    success: true,
                    data: circuit,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 添加量子门到电路
        router.post('/circuits/:circuitId/gates/add', (req, res) => {
            try {
                const { circuitId } = req.params;
                const gateConfig = req.body;
                const circuit = this.circuitDesign.addGate(circuitId, gateConfig);
                
                res.json({
                    success: true,
                    data: circuit,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 应用电路模板
        router.post('/circuits/:circuitId/templates/apply', (req, res) => {
            try {
                const { circuitId } = req.params;
                const { templateName } = req.body;
                const circuit = this.circuitDesign.applyTemplate(circuitId, templateName);
                
                res.json({
                    success: true,
                    data: circuit,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 模拟量子电路
        router.post('/circuits/:circuitId/simulate', async (req, res) => {
            try {
                const { circuitId } = req.params;
                const { shots = 1000 } = req.body;
                const result = await this.circuitDesign.simulateCircuit(circuitId, shots);
                
                res.json({
                    success: true,
                    data: result,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 可视化电路结构
        router.get('/circuits/:circuitId/visualize', (req, res) => {
            try {
                const { circuitId } = req.params;
                const visualization = this.circuitDesign.visualizeCircuit(circuitId);
                
                res.json({
                    success: true,
                    data: visualization,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 导出电路为QASM格式
        router.get('/circuits/:circuitId/export/qasm', (req, res) => {
            try {
                const { circuitId } = req.params;
                const qasm = this.circuitDesign.exportToQASM(circuitId);
                
                res.json({
                    success: true,
                    data: {
                        circuitId,
                        qasm,
                        format: 'OpenQASM 2.0'
                    },
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 获取电路历史
        router.get('/circuits/history', (req, res) => {
            try {
                const history = this.circuitDesign.getCircuitHistory();
                
                res.json({
                    success: true,
                    data: history,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 批量执行算法实验
        router.post('/experiments/batch', async (req, res) => {
            try {
                const { experiments } = req.body;
                const results = [];
                
                for (const exp of experiments) {
                    try {
                        let result;
                        switch (exp.algorithm) {
                            case 'grover':
                                result = await this.algorithmResearch.runGroverExperiment(exp.config);
                                break;
                            case 'shor':
                                result = await this.algorithmResearch.runShorExperiment(exp.config);
                                break;
                            case 'qft':
                                result = await this.algorithmResearch.runQFTExperiment(exp.config);
                                break;
                            case 'vqe':
                                result = await this.algorithmResearch.runVQEExperiment(exp.config);
                                break;
                            default:
                                throw new Error(`不支持的算法: ${exp.algorithm}`);
                        }
                        results.push(result);
                    } catch (error) {
                        results.push({
                            algorithm: exp.algorithm,
                            success: false,
                            error: error.message
                        });
                    }
                }
                
                res.json({
                    success: true,
                    data: results,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });

        // 性能基准测试
        router.post('/benchmark', async (req, res) => {
            try {
                const { algorithm, iterations = 10 } = req.body;
                const benchmarkResults = [];
                
                for (let i = 0; i < iterations; i++) {
                    const startTime = Date.now();
                    
                    let result;
                    switch (algorithm) {
                        case 'grover':
                            result = await this.algorithmResearch.runGroverExperiment({
                                searchSpaceSize: 100,
                                shots: 1000
                            });
                            break;
                        case 'shor':
                            result = await this.algorithmResearch.runShorExperiment({
                                number: 15,
                                shots: 1000
                            });
                            break;
                        default:
                            throw new Error(`不支持的基准测试算法: ${algorithm}`);
                    }
                    
                    const endTime = Date.now();
                    const executionTime = endTime - startTime;
                    
                    benchmarkResults.push({
                        iteration: i + 1,
                        executionTime,
                        success: result.success,
                        fidelity: result.metrics?.fidelity || 0
                    });
                }
                
                const averageTime = benchmarkResults.reduce((sum, r) => sum + r.executionTime, 0) / iterations;
                const successRate = (benchmarkResults.filter(r => r.success).length / iterations) * 100;
                
                res.json({
                    success: true,
                    data: {
                        algorithm,
                        iterations,
                        benchmarkResults,
                        summary: {
                            averageExecutionTime: averageTime,
                            successRate,
                            averageFidelity: benchmarkResults.reduce((sum, r) => sum + r.fidelity, 0) / iterations
                        }
                    },
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                res.status(500).json({
                    success: false,
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        });
    }

    getRouter() {
        return router;
    }
}

module.exports = QuantumResearchRoutes;