# 复现

在新标签页打开 `brand/dist/NeoLab-Design-System.html`，分别用默认动效和减少动态效果确认首屏保持在顶部。用 `#icons`、`#data` 或 `#flows` 打开时应直接定位对应章节。

点「数据展示」，按[体验路径](../../docs/design/data.md)操作。日期面板取消或按 Esc 后焦点回到日期按钮，运行次数仍为 212。应用「近 7 天」后应显示 114 次，再点「工作台」确认可以返回。只查看成品无需联网、开发服务器或授权信息。

在具备[本地授权源码及依赖](../../docs/design/component-sources.md#在当前机器复查)的机器上，直接修改 `brand/design/` 中的示例。在仓库根目录运行 `npm --prefix brand/design run build`。离线打开生成的 HTML，按下文复查。通过后更新交付 HTML，再执行 `node brand/scripts/check-component-sources.mjs` 核对交付物及注册表原件。
