// 量子噪声自适应补偿系统
import { QuantumState } from './types'

export class NoiseFilter {
  private history: number[] = []
  private readonly windowSize = 100

  apply(state: QuantumState): QuantumState {
    const filtered = this.adaptiveFilter(state.amplitude)
    return { ...state, amplitude: filtered }
  }

  private adaptiveFilter(value: number): number {
    this.history.push(value)
    if (this.history.length > this.windowSize) {
      this.history.shift()
    }
    
    const avg = this.history.reduce((s, x) => s + x, 0) / this.history.length
    const variance = this.history.reduce((s, x) => s + Math.pow(x - avg, 2), 0) / this.history.length
    
    return variance > 0.1 
      ? avg * 0.8 + value * 0.2  // 高噪声时强滤波
      : avg * 0.5 + value * 0.5    // 低噪声时弱滤波
  }
}