# 离线同步指南

## 变更包信息
- 补丁文件：`quantum-noise.patch`
- 提交哈希：`89b97e2`
- 影响文件：`src/quantum/simulator.js`

## 恢复步骤
1. 网络恢复后创建新仓库
2. 应用补丁：
   ```bash
   git apply quantum-noise.patch
   ```
3. 重建提交：
   ```bash
   git commit -c 89b97e2
   ```

## 验证命令
```bash
git diff 89b97e2^ 89b97e2