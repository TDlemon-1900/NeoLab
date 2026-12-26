# 验收入口

打开 `dist/NeoLab-Design-System.html` 后点「用户反馈」，按[体验说明](../../docs/design/feedback.md)触发反馈。无需启动服务或连接网络。

在有本机独立源码目录的环境下，更新 `docs/design/feedback-showcase.*` 和 `docs/design/feedback-opinions.*` 后同步到 `dist/design-source/`。运行 `npm --prefix dist/design-source run build`。离线打开生成的 HTML，按下文复查。更新上层 HTML 后执行 `node scripts/check-component-sources.mjs` 核对原件和交付物。受许可源码不进入 Git。
