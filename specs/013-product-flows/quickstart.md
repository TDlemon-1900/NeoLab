# 复现验证

1. 在具备[本地授权源码及依赖](../../docs/design/component-sources.md#在当前机器复查)的机器上，直接修改 `brand/design/` 中的示例。在仓库根目录运行 `npm --prefix brand/design run build`。
2. 离线打开 `brand/design/NeoLab-Design-System.html` 并按下文复查。同步交付稿后执行 `node brand/scripts/check-component-sources.mjs`。
3. 离线打开 `brand/dist/NeoLab-Design-System.html`，点「产品流程」，按[体验说明](../../docs/design/workflow.md)操作。观察常规及减少动效下的焦点、手动拖动并取消、失败重试与放大文字下的按钮可达性。对照工作台、导航和其他章节是否保留。
