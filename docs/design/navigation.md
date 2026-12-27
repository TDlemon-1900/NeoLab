# 信息架构与导航

打开 `brand/dist/NeoLab-Design-System.html`，在顶部选择「导航系统」。研发部示例用 3 类、9 项本地数据演示同一对象的多条访问路径。第三个页签单独展示 Arc Pro 英文文档原例。

| 入口 | 尝试操作 | 预期反馈 |
| --- | --- | --- |
| 目录 | 展开「运行记录」，选「生成回归用例」 | 路径、标题与当前任务一致。运行已完成，复核状态仍为待复核 |
| 面包屑 | 在详情点「运行记录」或「研发部」 | 回到相应层级，显示摘要与数量 |
| 详情页签 | 打开「关联资源」，选择「用例生成」 | 定位到同一研发部中的 Agent，路径改为「Agent 管理」 |
| 快速跳转 | 本节可见时按 ⌘ K 或 Ctrl K，输入「回归」，使用方向键和 Enter，或直接点选 | 「回归清单」与「生成回归用例」分属不同目录。选中后焦点落在标题，Esc 取消回到触发项 |
| 分面与分页 | 切至「筛选」，翻到第 2 页，打开「检查接口变更」，选「返回筛选结果」 | 返回第 2 页和先前的结果按钮。可按类型与团队组合、移除或清空筛选 |
| 无结果 | 选择「运行记录」和「知识组」 | 结果为零，可移除其中一项或清空筛选 |
| 文档 | 在 Search docs 中搜 Quickstart，点击页内 Go live，再尝试上下页与版本菜单 | 原生目录跟随阅读位置。手机通过 Documentation menu 打开导航，Esc 返回 |
| 持久侧栏 | 选顶部「工作台」 | 进入上一版已有的 Northline。通过尺寸预览可比较常驻侧栏、折叠图标栏和手机抽屉 |

## 接入边界

- [展示层](../../brand/design/navigation-showcase.tsx)使用 Arc Pro LiquidTabBar、DocsSidebar 与 Arc UI 的 TreeView、Breadcrumb、Tabs、Dialog、CommandPalette、FilterMenu、FilterToolbar、Pagination、Badge、EmptyState 和 Button。使用文档原有的 CodeBlock 与 DropdownMenu。详见[来源和依赖](component-sources.md)。
- [资源模型](../../brand/design/navigation-model.ts)提供名称、类型、团队、关联关系及说明。目录和筛选用相同对象，搜索只在这九项中进行。通过公开的 keywords 补充中文词组。本地状态仅保留在当前页面，刷新清空。浏览器历史保留章节锚点，示例内部用面包屑和显式返回按钮。
- [展示样式](../../brand/design/navigation-showcase.css)只安排视图外层的布局。窄容器将树与详情上下排布，最窄时顶部 13 个章节链接分两行。放大字号后 LiquidTabBar 使用原生 active 模式，其他入口保留图标与可访问名称。原版文档负责侧栏、目录、滚动、版本及搜索，ArcProvider 复用原有离线头像。
- 工作台、文档里的英文原例和部分英文控件提示保留注册表原文。文档代码片段为静态示例，页面不发送示例请求，不接入真实知识或权限系统。

[复查说明](../../specs/012-interactive-navigation/quickstart.md)
