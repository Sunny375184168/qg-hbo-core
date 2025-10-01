# 跨云通信协议规范

## 1. 通信架构
```mermaid
graph LR
    A[QG-HBO Core] -->|gRPC| B(云服务网关)
    B -->|REST| C[AWS量子服务]
    B -->|MQTT| D[Azure量子节点]
```

## 2. 消息格式
```protobuf
message CloudTask {
    string task_id = 1;
    bytes quantum_circuit = 2;
    map<string, string> metadata = 3;
    int32 priority = 4;
}
```

## 3. 错误处理
| 错误码 | 含义 | 重试策略 |
|--------|------|----------|
| 408    | 超时 | 指数退避 |
| 503    | 不可用 | 跨云切换 |

## 4. 安全要求
- 传输层：TLS 1.3 + 量子密钥分发
- 认证：JWT + 硬件指纹