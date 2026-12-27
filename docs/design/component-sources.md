# 设计稿组件来源 · v1.12.1

本次以指定注册表实际返回的文件为准。共核对 56 个条目中按实际构建路径去重后的 119 个源码与样式文件，另核对 5 个官方示例头像。条目数包括 Foundation、动效参数和区块直接依赖。[来源清单](../../brand/design/component-sources.json) 记录每个地址、相对文件路径和 SHA-256。

## 在哪里看

| 页面位置 | 使用的原件 | NeoLab 负责的部分 |
| --- | --- | --- |
| 品牌首屏 | Aceternity UI 的 3d-card，使用 CardContainer、CardBody、CardItem | 角色合照、字标、中文文案、排版和主题 |
| 色彩、排版和图标 | Arc UI 的 Button、Badge、Input、SegmentedControl | 色板复制、文字试排、图标与下载。色块和图标选择使用原生按钮或单选框 |
| 空间与材质 | Arc Foundation、LineChart、Dialog | 栅格示意、间距量尺、容器、层级比较 |
| 交互示例 | Arc UI 的 FormField、Checkbox、Select、Switch、RadioGroup、SearchField、Alert、EmptyState、Skeleton、Drawer 等 | 模拟保存、筛选、复核与回焦。表单使用 FormField 包裹 HTML 输入框 |
| 动效 | Arc UI 的 Slider、BarChart、Progress、Button 和 SegmentedControl | 触发与时间控制、字标、按钮铺色和侧栏位移草图。三项演示采用浏览器动画、CSS 和本地数据 |
| 数据展示 → 指标、图表、运行明细 | Arc UI 的 MetricCard、DateRangePicker、Calendar、LineChart、BarChart、DonutChart、ActivityHeatmap、FilterToolbar、SortableDataTable、Pagination 等 | 指标选择与对比、模拟记录、图表联动、跨页选择及 CSV 导出 |
| 数据展示 → 额度试算 | Arc Pro 的 DataGrid 及配套文件 | 四个 Agent 的初始额度、输入约束、总计与恢复 |
| 用户反馈 → 状态与通知 | Arc UI 的 Progress、Alert、Skeleton、EmptyState、ToastStack、NotificationCenter、Input、ActionButton、Dialog | 同步进度与中断恢复、错误和空状态、字段校验、通知内容和重置范围 |
| 用户反馈 → 撤销与意见 | Arc Pro 的 UndoToast、ResponseFeedback、FeedbackMorph | 报告归档与恢复、回答和评价理由、本地意见回执 |
| 导航系统 → 目录与筛选 | Arc Pro LiquidTabBar，Arc UI TreeView、Breadcrumb、Tabs、Dialog、CommandPalette、FilterMenu、FilterToolbar、Pagination 等 | 研发资源、跳转目标、分面组合、页码和焦点恢复 |
| 导航系统 → 文档 | Arc Pro DocsSidebar 及其依赖 CodeBlock、DropdownMenu 等 | ArcProvider 在外层复用工作台的五个本地头像 |
| 产品流程 → NeoLab 演练 | Arc UI Stepper、RadioCards、Dialog、Timeline、DropdownMenu、Input、Switch 等，Arc Pro SlideToConfirm | 研发部示例、操作条件、记录、回焦和外层排版 |
| 产品流程 → Arc Pro 原版 | Arc Pro ReleaseReadiness | 通过 ArcProvider 在本地加载原版头像，发布回调仅模拟等待 |
| 工作台 → Arc Pro 原版 | SidebarRail 原始 TSX 与 CSS，含 AnimatedCounter、Avatar、AvatarGroup、Badge、Tooltip 等 | ArcProvider 将示例原有的五个头像路径映射到内嵌 SVG。沿用当前页面的主题与容器 |
| 工作台 → NeoLab 定制 | 以 SidebarRail 为基础，复用原版样式、Button、Badge、Tooltip 和 Arc 动效参数 | 中文导航、业务数据、筛选、复核和布局适配。该分支是经过修改的区块，未计入原版文件数 |

原版内置 Northline 示例，未提供传入中文业务页面的接口。打开「工作台」，切换两个选项即可直接比较。默认打开 Arc Pro 原版，切换时各自保留所在页面。尺寸预览仅改变[工作台外层](visual-finish.md)宽度。原版的示例内容、数字和图表均不代表业务记录。

[数据展示](data.md) 新增八个 Arc UI 条目和一个 Arc Pro 条目。折线图、柱状图、搜索框、抽屉和状态反馈沿用已核对的原件。Calendar 与 DateRangePicker 声明的同一份 `use-today.ts` 只计一个文件。

[用户反馈](feedback.md) 新增四个 Arc UI 条目和三个 Arc Pro 条目。CopyButton 是 ResponseFeedback 的依赖，复用相同的 `use-copy-feedback.ts`。本示例通过原生参数关闭回答复制。按钮和内置提示中未开放配置的文字保留英文。只在页面层适配窄屏布局、焦点和数据。

[信息架构与导航](navigation.md) 新增 6 个 Arc UI 条目与 2 个 Arc Pro 条目。Breadcrumb 回执自带的 arc-provider.tsx 与 Avatar 已安装的共享文件不同。保留两份回执，清单 reuse 字段指定实际复用 Avatar 所带的版本，支持现有头像参数。所有回执都按各自摘要比对，实际构建只计入使用的那一份。Breadcrumb 自身的 TSX、CSS 完全保留。DocsSidebar 的示例文字含演示用授权头，离线页面没有真实凭据或相应外部请求。

[产品交互流程](workflow.md) 新增 3 个 Arc UI 和 2 个 Arc Pro 条目，包含 11 个新文件。原版 ReleaseReadiness 保留自带的英文发布清单，与中文演练分开保存状态。原件、共享依赖与已有组件都未改写。

## 比对依据

- 从指定 CollectUI 注册表获取 Aceternity、Arc UI 和 Arc Pro 条目。SidebarRail 声明的四个额外依赖取自其原始 `registryDependencies` 地址。查询 Arc MCP 用于核对接口，判定文件一致性使用安装用的注册表回执。
- v1.7 复核发现旧稿的 13 个 Arc 导入映射和独立的 Input 改过动效参数导入路径，Button 样式少一行原注释，3D Card 删过两个未使用参数。当时已恢复完整原件。其他差异以本次清单和实际文件为准。
- 构建只保留 `@` 指向源码根目录的映射。[检查脚本](../../brand/scripts/check-component-sources.mjs) 比对注册表内容、本地文件和 Vite 输出模块。缺文件、内容变化、已登记文件没有进入构建、组件目录多出未登记模块均会报错。校验范围是本次组件库源码与配套文件，项目业务逻辑、布局样式、React、Motion、Radix、Lucide 和构建工具另行管理。
- 摘要用于锁定本次取得的版本。公开文档、MCP 目录和注册表可能随发布更新，升级时应重新拉取回执并复核差异。
- Aceternity 的 `@/lib/utils` 来自 shadcn 验证项目，转导 npm `cn@0.5.2`。该适配文件独立于上述 119 个注册表文件。

## 原版工作台头像

SidebarRail 原始示例使用站内 `/media/people/` 地址。清单中的 `portraitBaseUrl` 加 `portraits` 内的路径就是完整下载地址。以下五个 SVG 均从 Arc 官网获取，逐一用 `cmp` 核对响应与本地文件。构建时还校验每份文件的 SHA-256 和内嵌模块路径。

[Ava Mitchell](https://uiarc.dev/media/people/ava-mitchell.svg) · [Emma Collins](https://uiarc.dev/media/people/emma-collins.svg) · [Jasmine Brooks](https://uiarc.dev/media/people/jasmine-brooks.svg) · [Marcus Johnson](https://uiarc.dev/media/people/marcus-johnson.svg) · [Sofia Ramirez](https://uiarc.dev/media/people/sofia-ramirez.svg)

## 在当前机器复查

[设计稿源码目录](../../brand/design/)保存 NeoLab 示例和来源清单。授权组件原件、回执、头像、应用入口、定制版 Demo 和 Vite 构建环境仅保留在本机，由 Git 忽略。只阅读离线稿时，打开 `brand/dist/NeoLab-Design-System.html` 即可。

独立样稿使用 Tailwind CSS 4.3.5 和同版 `@tailwindcss/vite` 编译 Aceternity 3D Card 自带的工具类，仅扫描 `src/components/ui/3d-card.tsx`，不加载 Preflight。Arc 组件使用原有 Foundation 和 CSS Modules。

在已配置上述文件的机器上，从仓库根目录执行 `npm --prefix brand/design run build`。构建直接读取示例源码，并核对组件原件。离线检查 `brand/design/NeoLab-Design-System.html` 后，用以下命令更新交付稿并核对两份 HTML 的摘要。

```bash
cp brand/design/NeoLab-Design-System.html brand/dist/NeoLab-Design-System.html
node brand/scripts/check-component-sources.mjs
```
