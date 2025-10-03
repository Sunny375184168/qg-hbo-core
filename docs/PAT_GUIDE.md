# GitHub令牌使用指南

## 1. 令牌创建
1. 访问 https://github.com/settings/tokens
2. 生成新令牌（至少勾选repo权限）
3. 复制令牌字符串

## 2. 本地配置
```bash
git config --global credential.helper store
git remote set-url origin https://[TOKEN]@github.com/your-org/qg-hbo-core.git
```

## 3. 推送验证
```bash
git push origin feature/quantum-noise --force