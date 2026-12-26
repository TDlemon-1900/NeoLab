# 复现

打开 `dist/NeoLab-Design-System.html`，点「数据展示」，按[体验路径](../../docs/design/data.md)操作。只查看成品无需联网、开发服务器或授权信息。

在已具备本地授权源码和依赖的机器上，将 `docs/design/` 中的 data-model.ts、data-showcase.tsx、data-showcase.css、quota-grid.tsx、quota-grid.css 同步至 `dist/design-source/`，执行 `npm --prefix dist/design-source run build`。离线打开生成的 HTML，按下文复查。通过后更新交付 HTML，再执行 `node scripts/check-component-sources.mjs` 核对交付物及注册表原件。
