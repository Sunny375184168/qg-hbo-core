# 典型故障案例

## 案例1：CPU持续高负载
**现象**：CPU > 95% 持续10分钟  
**解决方案**：
1. 扩展服务实例
```powershell
Start-Process node -ArgumentList ".\services\securityMonitor.js" -WorkingDirectory $PSScriptRoot/..
```
2. 优化查询逻辑

## 案例2：日志文件暴涨
**现象**：security.log > 1GB  
**解决方案**：
1. 执行日志轮转
```powershell
.\scripts\log-rotate.ps1
```
2. 检查异常请求源