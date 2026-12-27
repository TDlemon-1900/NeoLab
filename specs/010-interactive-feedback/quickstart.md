# 验收入口

打开 `brand/dist/NeoLab-Design-System.html` 后点「用户反馈」，按[体验说明](../../docs/design/feedback.md)触发反馈。无需启动服务或连接网络。

在具备[本地授权源码及依赖](../../docs/design/component-sources.md#在当前机器复查)的机器上，直接修改 `brand/design/` 中的示例。在仓库根目录运行 `npm --prefix brand/design run build`。离线打开生成的 HTML，按下文复查。更新 `brand/dist/` 中的交付稿后执行 `node brand/scripts/check-component-sources.mjs` 核对原件和交付物。受许可源码不进入 Git。
