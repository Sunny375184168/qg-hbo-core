# GitHub SSH密钥配置指南

## 1. 添加公钥
1. 访问 https://github.com/settings/keys
2. 点击 "New SSH key"
3. 粘贴以下公钥内容：
```
[公钥将在此显示]
```

## 2. 仓库配置
```bash
git remote set-url origin git@github.com:your-org/qg-hbo-core.git
```

## 3. 连接测试
```bash
ssh -T git@github.com