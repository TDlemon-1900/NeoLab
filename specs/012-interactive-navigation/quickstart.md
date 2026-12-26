# 离线验证

1. 在本机仓库根目录执行 `node scripts/check-component-sources.mjs`。独立样稿、受授权原件和构建依赖在 Git 忽略的 dist/design-source。重新构建时将 docs/design 的 navigation-model.ts、navigation-showcase.tsx、navigation-showcase.css 同步至该目录，执行 `npm --prefix dist/design-source run build`。来源脚本最后比较受检构建与 dist 交付稿。
2. 离线打开 `dist/NeoLab-Design-System.html`，进入「信息架构与导航」并检查工作台和文档导航。
3. 断网打开 dist/NeoLab-Design-System.html，在「导航系统」按[体验路径](../../docs/design/navigation.md)操作。切换深浅主题、调节根字号，在窄屏检查本节标题、目录、筛选条件、返回结果、菜单回焦与原生文档。
