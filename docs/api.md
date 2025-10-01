# 监控系统API文档

## 认证方式
`Authorization: Bearer <JWT>`

## 告警接口
`POST /api/alert`
```json
// 请求
{
  "type": "cpu|memory|disk",
  "value": 95.5,
  "timestamp": "2025-09-29T23:00:00Z"
}
// 响应
{
  "status": "success",
  "alert_id": "alert_123456"
}
```

## 性能查询
`GET /api/metrics?type=cpu&days=7`
```json
{
  "metric": "cpu",
  "values": [
    {"timestamp": "2025-09-30T00:00:00Z", "value": 62.3}
  ]
}
```

## 历史数据
`GET /api/history`
```json
// 查询参数
{
  "metric": "cpu",
  "start": "2025-09-01",
  "end": "2025-09-30"
}
```

## 错误代码
| 代码 | 说明 |
|------|------|
| 401  | 认证失败 |
| 429  | 请求限流 |