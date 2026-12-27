# 依据与选择

- [业务基线](../../docs/product/NeoLab-平台业务逻辑与产品定位.md)规定 Agent 的使用授权由管理员确认。候选知识独立验证和发布。演练沿用研发部的缺陷归类示例，分级题与版本内容均是样例。回滚恢复已发布知识，不回写历史任务。
- [组件清单](../../docs/design/component-sources.md)对应 Arc 目录与指定注册表回执。原版 ReleaseReadiness 内置项目和清单，开放发布回调。以独立视图保留原例，中文场景使用原生组件公开参数。版本门槛、权限和操作记录由 NeoLab 演练负责。
- 参考 [WCAG 2.2 拖动操作](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)与 [WAI-ARIA 模态对话框模式](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)。回滚提供普通按钮，取消返回触发点，完成后焦点进入下一任务。浏览器检查只覆盖指定行为。
