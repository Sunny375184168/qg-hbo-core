# 监控系统使用指南

## 仪表板功能
- CPU/内存监控
- 响应时间分析
- 异常告警配置

## 监控指标说明
| 指标名称 | 类型 | 正常范围 | 说明 |
|---------|------|---------|------|
| process_cpu_seconds_total | Counter | <90% | 服务CPU累计使用时间 |
| http_request_duration_seconds | Histogram | <500ms | 请求响应时间分布 |

## 告警配置指南
1. 邮件告警设置：
```json
{
  "contactPoints": [{
    "type": "email",
    "settings": {
      "addresses": "your-team@example.com"
    }
  }]
}
```

## 常见问题处理
### 服务无响应
1. 检查端口占用
```powershell
netstat -ano | findstr "10091"
```
2. 查看错误日志
```powershell
Get-Content .\logs\security-monitor-error.log -Tail 20
```

## 快速入门
1. 关键仪表板：`QG-HBO服务监控`
2. 核心指标：CPU使用率/响应时间
3. 紧急联系人：devops@example.com