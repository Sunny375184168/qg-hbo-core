# 手动PR创建指南

## 1. 仓库准备
1. 访问 https://github.com/new
2. 创建同名私有仓库 `qg-hbo-core`
3. 复制仓库HTTPS地址

## 2. 本地配置更新
```bash
git remote set-url origin [新仓库地址]
git push -u origin --all
```

## 3. PR创建步骤
1. 访问仓库的Pull Request页面
2. 选择分支：feature/quantum-noise → main
3. 粘贴以下PR描述：

## PR描述内容
```markdown
[粘贴PULL_REQUEST_TEMPLATE.md内容]
```

## 4. 审核者分配
手动添加：@quantum-team