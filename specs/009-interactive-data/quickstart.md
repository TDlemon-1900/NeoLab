# 复现

打开 `brand/dist/NeoLab-Design-System.html`，点「数据展示」，按[体验路径](../../docs/design/data.md)操作。只查看成品无需联网、开发服务器或授权信息。

在具备[本地授权源码及依赖](../../docs/design/component-sources.md#在当前机器复查)的机器上，直接修改 `brand/design/` 中的示例。在仓库根目录运行 `npm --prefix brand/design run build`。离线打开生成的 HTML，按下文复查。通过后更新交付 HTML，再执行 `node brand/scripts/check-component-sources.mjs` 核对交付物及注册表原件。
