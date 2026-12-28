# 024 · 设计与接入依据

2026-12-28，分支 `024-dev`，起点 `58f3431`。本页保留实施前的设计稿核对与选型依据。产品运行证据见[验收单](quickstart.md)。

## 工作台的两种来源

在 Chrome 离线打开 `brand/dist/NeoLab-Design-System.html`，核对工作台的两种版本。运行已有的 [原件校验](../../brand/scripts/check-component-sources.mjs) 通过。受检稿与交付稿 SHA-256 均为 `5e4eb354b3d04c62aa7ba1d4243a345a70041500bb153513a5eef9df4be6f5b4`。全稿共 56 项来源、119 个去重文件、5 个头像，正式工程仅取实际使用的子集。

| 对象 | 原始证据 | 取舍 |
| --- | --- | --- |
| Arc Pro SidebarRail | 本机 `brand/design/src/components/arc/blocks/sidebar-rail/sidebar-rail.tsx` 的 `SidebarRail()` 无参数。V1 MCP 同样列出空参数表。菜单、示例页面、当前项和用户内置 | Northline 原件留在设计稿。避免复制后改写英文数据、操作内部节点或嵌入整份 HTML |
| WorkspaceSidebar | V1 目录提供切换通知、默认折叠等接口，工作区、收藏和项目仍用内置数据 | 不适合中文三栏目和右侧业务路由 |
| NeoLab 定制 | [工作台展示层](../../brand/design/workspace-example.tsx) 将原版与定制分开。本机 `brand/design/Demo.tsx` 使用原版样式模块、中文导航、独立数据与复核回调 | 沿用已有中文组合的导航与视图边界。页面负责链接、可供阅读的中文内容和返回上下文。原生组件只经公开参数使用 |
| Arc Pro LiquidTabBar | [导航样例](../../docs/design/navigation.md) 已用原件。V1 允许受控的带图标同级页签和标签显隐 | 提议用于详情的「运行详情」「关联资源」，使用原生标签和面板标识。避开重复的主导航和不需要的编辑表格 |
| 侧栏宽度 | V1 目录说明提到 640 px 以下使用菜单。实际 TSX 的阈值为 480、640、760，CSS 在 479 px 及以下隐藏图标栏，[设计文档](../../docs/DESIGN.md#工作台)与之相符 | 以固定回执、实际源码和渲染为准。侧栏的依据为容器内宽，预览工具显示的宽度包含外框 |

**现有界面观察**　桌面视口 1440 × 900、减少动效、离线。原版容器内宽为 1078、688、388 px 时，分别见展开侧栏、图标栏和手机菜单，外高 640 px。前两档精确指针开关为 32 × 32 px。中文手机菜单按 Esc 后焦点回到「打开导航」。进入「运行记录」后筛选待复核，仅剩「生成回归用例」，同时显示「已完成」「待复核」。正式页面的断点、粗指针、读屏和性能单独验证。

## 版本与交付

- 本机 [Arc V1 登记清单](../../brand/design/component-sources.json) 和[来源说明](../../docs/design/component-sources.md)是比对依据。Arc MCP 指定 `version=1` 搜索侧栏、导航与记录，取回 9 个 Arc UI 与 2 个 Arc Pro 候选的公开接口，安装命令预览跳过 0 个。规划阶段未安装。实施时按以下清单提取原件。
- V1 命令预览返回 `@uiarc-v1` 和 `@uiarc-pro-v1`。历史清单对应旧的 `@uiarc`、`@uiarc-pro` 地址。优先取已授权的同版回执，依靠文件摘要判定版本。Foundation 和动效参数属于依赖条目，在本机清单与回执中核对。升级 V2 另议。
- 2026-12-28 在 Arc MCP 取得 Glass Split Signin 原始四文件，在 [Arc V1 注册表](https://uiarc.dev/r/v1/signup-form.json)取得 Signup Form 两个原件。核对 [Arc 许可](https://uiarc.dev/license)后，用户决定把实际用到的原件作为 NeoLab 产品组成部分保留。MIT 与 Arc Pro 的适用范围分别声明，不需要把安装凭据写入 CI。

## 页面与部署边界

采用单一 Next.js 应用。按照 [布局和页面](https://nextjs.org/docs/app/getting-started/layouts-and-pages) 的共享布局机制保留工作台。Arc Foundation 改变根级变量，官网使用独立样式。采用[两个根布局](https://nextjs.org/docs/app/api-reference/file-conventions/layout)隔离。跨区域允许重新加载，栏目内保持同一文档。对照[认证指南](https://nextjs.org/docs/app/guides/authentication)，后续每次读取受保护数据均由服务端校验身份和权限。

沿用 [023 测量方法](../023-landing-page/quickstart.md)和[设计规范](../../docs/DESIGN.md#复查与交付)。工作台增加导航和抽屉，首屏脚本、样式与内存预算按本单单列。预算已在本工单确认，没有引用其他应用的测量值。
