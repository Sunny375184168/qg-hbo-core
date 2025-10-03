# Web界面PR创建指南

## 1. 操作步骤
1. 访问 https://github.com/your-org/qg-hbo-core/pulls
2. 点击 "New pull request"
3. 选择：
   - base: main 
   - compare: feature/quantum-noise
4. 粘贴以下PR描述：

## PR描述模板
```markdown
### 量子噪声模型增强
- 新增退相干噪声处理
- 保真度动态计算优化
- 测试覆盖率92%

### 验证要点
1. 噪声参数边界测试
2. 保真度衰减验证
```

## 2. 审核者分配
手动添加：@quantum-team