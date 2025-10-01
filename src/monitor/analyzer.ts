// 智能分析模块
export function detectAnomalies(record: any): boolean {
  const thresholds = {
    noise: 0.2,
    fidelity: 0.85
  }
  return record.noiseLevel > thresholds.noise || 
         record.qubitFidelity < thresholds.fidelity
}

export function analyzeTrend(history: any[]) {
  if (history.length < 2) return 'insufficient data'
  
  const last = history[history.length - 1]
  const prev = history[history.length - 2]
  return last.noiseLevel > prev.noiseLevel ? 'worsening' : 'improving'
}