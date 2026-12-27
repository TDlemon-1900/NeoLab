# 实施方案

保留 dev 上独立设计稿 dist/design-source 的 React、Vite 与 Arc Foundation。主入口在反馈之后引入 docs/design/navigation-showcase.tsx 和配套样式，顶部十二章锚点按可用空间排布。Arc Pro LiquidTabBar 控制目录、筛选和原版 DocsSidebar。通过 Activity 保留面板状态。沿用已验证的本地五头像与 ArcProvider。不给原版传入自绘内容，不改内部 CSS 或媒体条件。

Arc UI 的 TreeView、Breadcrumb、Tabs、CommandPalette 与现有 Button、Dialog、FilterToolbar、Pagination 组合。本地示例对象按 ID 共享。目录和分面列表各自保留位置，返回时恢复触发项。仅安装新条目依赖的 Radix Tabs 到被忽略的设计稿目录。新条目按指定注册表回执落盘，遇到同一路径不同版本的共享文件保留原文件并明确记录依赖差异或隔离放置。构建比对来源和产物。保留其他工作区变更，根项目构建、品牌、原有工作台与业务逻辑不动。
