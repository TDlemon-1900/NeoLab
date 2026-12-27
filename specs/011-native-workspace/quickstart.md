# 本机验收

1. 在具备[本地授权源码及依赖](../../docs/design/component-sources.md#在当前机器复查)的机器上，直接修改 `brand/design/` 中的示例。在仓库根目录运行 `npm --prefix brand/design run build`。受检稿和交付稿一致时，`node brand/scripts/check-component-sources.mjs` 输出来源数量与 HTML 摘要。
2. 离线打开 `brand/dist/NeoLab-Design-System.html`，检查主题、字号、键盘操作、触控、抽屉回焦和两版工作台的状态。
3. 浏览器打开 `brand/dist/NeoLab-Design-System.html`。进入「工作台」，在宽屏切换平板、手机、自适应。检查图标栏、抽屉、Esc 返回和原页面保持。切换「NeoLab 定制」，打开运行记录，在「只看待复核」下打开并关闭记录。切回原版后再返回，确认筛选还在。
4. 使用开发者工具调整展示容器，在 Northline workspace 的 clientWidth 为 479/480、639/640、759/760 时核对[原版行为](../../docs/design/visual-finish.md)。宽度预览与模拟触控不替代真机验收。
