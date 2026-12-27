# 离线验证

1. 在具备[本地授权源码及依赖](../../docs/design/component-sources.md#在当前机器复查)的机器上，直接修改 `brand/design/` 中的示例。在仓库根目录运行 `npm --prefix brand/design run build`。来源脚本最后比较受检构建与 `brand/dist/` 中的交付稿。
2. 离线打开 `brand/dist/NeoLab-Design-System.html`，进入「信息架构与导航」并检查工作台和文档导航。
3. 断网打开 brand/dist/NeoLab-Design-System.html，在「导航系统」按[体验路径](../../docs/design/navigation.md)操作。切换深浅主题、调节根字号，在窄屏检查本节标题、目录、筛选条件、返回结果、菜单回焦与原生文档。
