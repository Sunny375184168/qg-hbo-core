# 开发者指南

## 多语言示例
### Python
```python
import requests
api_url = "http://your-host/api/metrics"
headers = {"Authorization": "Bearer your_jwt_token"}
response = requests.get(api_url, params={"type": "cpu"}, headers=headers)
print(response.json())
```

### Node.js
```javascript
const axios = require('axios');
axios.get('http://your-host/api/history', {
  params: { metric: 'memory' },
  headers: { Authorization: 'Bearer your_jwt_token' }
}).then(console.log);
```

### Java
```java
HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("http://your-host/api/metrics?type=cpu"))
    .header("Authorization", "Bearer your_jwt_token")
    .build();
client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
    .thenApply(HttpResponse::body)
    .thenAccept(System.out::println);
```

### Go
```go
req, _ := http.NewRequest("GET", "http://your-host/api/history", nil)
req.Header.Add("Authorization", "Bearer your_jwt_token")
q := req.URL.Query()
q.Add("metric", "memory")
resp, _ := http.DefaultClient.Do(req)
defer resp.Body.Close()
body, _ := io.ReadAll(resp.Body)
fmt.Println(string(body))
```

## 调试指南
1. 本地开发配置：
```bash
export API_ENDPOINT="http://localhost:10091"
export API_TOKEN="dev_test_token"
```
2. 请求日志捕获：
```javascript
// Node.js调试中间件
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});
```

## 性能优化
1. 批量查询：
```json
POST /api/query-batch
{
  "metrics": ["cpu", "memory"],
  "start": "2025-09-01",
  "end": "2025-09-30"
}
```
2. 流式处理：
```python
# 使用SSE接收实时数据
event_source = EventSource('http://your-host/api/stream')
event_source.onmessage = lambda e: print(e.data)
```

## 安全规范
1. JWT管理：
- 令牌有效期≤24小时
- 使用HTTPS传输
2. 数据加密：
```python
from cryptography.fernet import Fernet
cipher = Fernet(key)
encrypted = cipher.encrypt(b"Sensitive Data")
```