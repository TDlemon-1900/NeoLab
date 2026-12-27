# 本机复核

1. 在 NeoLab 根目录运行 `node brand/scripts/check-component-sources.mjs`。该命令需要本机保留的授权原件和构建回执，不能只根据模块名或缺少原件的副本判断通过。
2. 需要重建时在当前目录运行 `npm --prefix brand/design run build`。受检文件输出至 `brand/design/NeoLab-Design-System.html`。单独验证该文件后再替换`brand/dist/` 中的交付文件。原注册表内容不含鉴权头，不要提交授权组件或本地密钥。
3. 断网打开 `brand/dist/NeoLab-Design-System.html`。在工作台进入「运行记录」，切到「Arc Pro 原版」，查看 Checkout redesign 页面、头像、Home 导航和窄屏侧栏。切回「NeoLab 定制」时仍应在「运行记录」。
4. 在「动效系统」拖动 Slider、点按轨道、使用方向键，切换周期并观察七根柱形，运行和取消本地校验。
