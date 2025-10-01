# 运维操作手册

## 故障恢复流程
1. 检查错误日志：`./scripts/log-manager.ps1 ERROR`
2. 验证监控阈值：`Get-Content config/alert-rules.json`
3. 执行健康检查：`./scripts/api-cli.ps1 test`

## 日常维护
- 日志归档：每日执行 `./scripts/log-manager.ps1`
- 告警规则更新：编辑 `config/alert-rules.json`
- 自动监控：
  - 任务状态检查：`./scripts/check-scheduled-task.ps1`
  - 日志验证：`./scripts/verify-logs.ps1`
  - 文档时效检查：每季度人工验证

## Windows环境特别说明
1. 日志目录：`C:\ProgramData\qg-hbo\logs`（自动创建命令：`New-Item -ItemType Directory -Path C:\ProgramData\qg-hbo\logs -Force`）
2. 计划任务调试：
   - 检查状态码：`(Get-ScheduledTaskInfo -TaskName "任务名").LastTaskResult`
   - 常见错误码：
     2147946720 → 权限不足（需添加NETWORK SERVICE权限）
     0x80070005 → 路径不存在
3. 日志验证：`Test-Path C:\ProgramData\qg-hbo\logs\$(Get-Date -Format "yyyyMMdd").log`
2. 等效命令：
   - Linux `crontab -l` → `Get-ScheduledTask | Where TaskName -like "*qg-hbo*"`
   - Linux `grep` → `Select-String`
3. 权限管理：右键目录→安全→添加服务账户权限