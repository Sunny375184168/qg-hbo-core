# 合规验证API指南

## 验证器调用
```javascript
const results = await Promise.all([
  NISTValidator.validate({level: 6}),
  FIPSValidator.runTests({modules: ['crypto']})
]);
```

## 报告生成
```javascript
const report = await generateComplianceReport(data, {
  format: 'html',
  lang: 'zh-CN'
});
```

## 性能基准
```javascript
const metrics = await PerformanceBenchmark.run({
  iterations: 1000,
  warmup: 100
});