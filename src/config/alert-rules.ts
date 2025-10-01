// 智能告警规则
export const AlertRules = {
  highFailureRate: {
    condition: (stats: any) => stats.failureRate > 0.15,
    severity: 'critical',
    message: '通知失败率超过15%'
  },
  increasingDelay: {
    condition: (stats: any, history: any[]) => {
      const delays = history.filter(h => h.status === 'delayed')
      return delays.length > 10 && 
        delays.slice(-5).length === 5 // 最近5条都是延迟
    },
    severity: 'warning',
    message: '连续出现5次以上延迟通知'
  }
}