# Implementation Plan · 024 Dashboard 工作台

**分支**　`024-dev`　**基线**　`58f3431`　**日期**　2026-12-28　**状态**　已实施，含追加的登录、注册原件。2026-12-28 [用户验收通过](quickstart.md#个人验收单)，024 已关闭 · [实测结果](quickstart.md#开发实测记录)

[规格](spec.md) · [任务](tasks.md) · [来源与决策](research.md) · [状态](data-model.md) · [页面约定](contracts/dashboard.md) · [验收](quickstart.md)

## Summary

| 项目 | 设计 |
| --- | --- |
| 用户 | 研发负责人和测试负责人，本轮使用本机验收人员身份查看示例 |
| 任务 | 在同一个左侧导航和右侧内容框架中查看授权、知识发布状态和业务结果 |
| 主要操作 | 从「运行记录」打开「生成回归用例」并核对待复核结果 |
| 数据 | HTML 工作台中三栏各 4 条只读样例，关联到「用例生成 v1.8.0」。零真实用户、租户和系统指标 |
| 页面 | Next.js 正式应用中的本机预览。桌面左侧常驻、右侧切换，窄屏按 Arc 原生规则改变导航 |

**已确认**　024 从「Agent 管理」预览进入，原版 Northline 留在设计稿，中文工作台以现有定制层组合原件。运行详情增加「关联资源」只读页签。正式管理员登录后的目标保持 `/dashboard/system`。

## Technical Context

### 入口与框架

- 沿用 Node.js 26.15.1、pnpm 11.29.1、TypeScript 6.0.3、React 19.3.1、Next.js 16.5.3 App Router，单应用、同一 3000 端口。品牌预览继续使用 24173。预览本身无需数据库。
- 官网路由组和 `dashboard` 采用两个根布局。将现有根布局与首页移动到 `src/app/(site)/`，保留 `src/app/landing/` 的实现和资源，仅调整相对引用。保持官网路径、图标、元数据、交互与构建方式。工作台独立设置根属性、字体与 Foundation，避免官网加载后台主题。跨区域可整页导航，工作台内部只更新右侧子路由。
- `src/app/(preview)/layout.tsx` 是独立 Arc 根布局，服务端在 `src/proxy.ts` 对页面与预取统一判定可见性。`src/app/(preview)/dashboard/layout.tsx` 保持导航框架。栏目使用真实链接，路径决定当前项。交互、阅读位置和主题在浏览器处理。
- 服务端配置边界一次解析可选预览标记，默认关闭。沿用本机监听与现有 `APP_ORIGIN` 校验，按[入口约定](contracts/dashboard.md#入口)在服务端渲染前判断。入口与栏目共用同一访问决策，覆盖直接请求、链接跳转和预取。预览页面按请求决定可见性，关闭时不得复用开启时生成的页面。官网保持静态。
- 025 交接时移除临时开关和示例数据访问，不允许保留可绕过鉴权的例外。按身份检查每个受保护数据入口。只在 025、026、027 具备相应能力后启用和验收真实路径。

### 组件边界

本机设计稿的 `SidebarRail()` 无传入菜单、页面或子内容的公开参数。原版 TSX 保留作对照。中文导航沿用现有 `Demo.tsx` 中 NeoLab 自有的组织方式及原版配套样式，不将定制层计作原版区块。原件不得改名替换、裁切、重写内部节点、改写 CSS 或改变尺寸。不得把演示工程直接导入产品。

| 区域 | 原件与版本 | NeoLab 的职责 |
| --- | --- | --- |
| 侧栏与顶栏 | Arc Pro V1 `sidebar-rail` 原版样式，Arc UI `tooltip`，样稿使用的 Radix Dialog | 复用已有中文导航的布局、折叠、遮罩和手机面板，将样稿内部选中状态接到路由。明确记录哪些样式来自原版、哪些交互由中文层负责 |
| 路径与品牌 | Arc UI `breadcrumb`、ArcProvider、原有 Logo 和 Allo | 当前栏目和研发部范围使用中文。路径中可导航项通过公开链接适配 Next.js，普通范围标签无伪操作 |
| 列表与筛选 | Arc UI `button`、`badge`、`tooltip` | 沿用稿中列表和列标题，窄屏将字段名移入行内。筛选选中态与结果数同步。使用文字区分执行状态和采纳结论 |
| 详情 | Arc UI `drawer` 与 Arc Pro `liquid-tab-bar` 原件 | 右侧只读详情。通过 `open/onOpenChange` 管理抽屉，通过 `tabs/value/onValueChange/id` 绑定两个带图标页签，使用 `liquidTabId` 和 `liquidPanelId` 关联面板。窄屏通过公开 `labels` 调整标签。保留原生关闭名称 `Close drawer` |
| 外观与反馈 | Arc UI `button`、`segmented-control`、`skeleton`、`empty-state`、`alert` | 主题切换、密度选择、等待占位、空结果、失败和重试。仅在相应情境出现。按[状态表](contracts/dashboard.md#状态与反馈)实现 |

**来源验收**　实际渲染的 Arc Pro 原生交互以 LiquidTabBar 的 TSX、CSS、模块引用和浏览器操作共同证明。SidebarRail 的模块样式与原版 TSX 分项记录。只使用其样式不计为渲染了原版 TSX。若要求直接把完整 Northline 原件作为业务布局，当前接口缺少必要的菜单与内容插槽，需重新确认使用范围。

### 依赖与交付

1. **固定原件**　以[清单](../../brand/design/component-sources.json)为基准，先恢复 `arc-foundation` 和 `arc-motion-tokens`，再恢复上表使用的原件与传递依赖。在受控工作区核对回执、落盘路径、SHA-256、实际构建引用。保留根级和 `lib/` 两个动效文件。Breadcrumb 的共享 `lib/arc-provider.tsx` 按清单 `reuse` 使用 Avatar 对应版本，避免同名文件被后一次安装覆盖。
2. **范围控制**　已有 React 与 Lucide 继续复用。按样稿核对 Motion 15.0.3、Radix Dialog 1.3.7、Radix Tooltip 1.5.2 和 Radix Checkbox 1.4.7。仅引入所选组件依赖。不引入整套设计稿、额外状态库、UI 库、图表或服务。
3. **授权边界**　2026-12-28 用户根据 [Arc 许可](https://uiarc.dev/license)确认，NeoLab 实际使用的原件可以随应用保留。在 `src/components/arc/` 保留原件、MIT 许可、Pro 声明和摘要。Pro 文件仅作为本应用的一部分，排除在项目自身的开源许可之外。凭据、注册表回执与含源码的构建附件不公开。格式化和自动修复不处理原件，保持类型检查。
4. **全新检出**　在本机和只读 GitHub Actions 用同一份 `SHA256SUMS` 核对实际使用的源文件、样式和媒体，不需要 Arc 密钥。缺件或摘要不同直接失败。仅官网的 Aceternity 继续按 023 方式恢复。
5. **回归入口**　`playwright.config.ts` 默认发现官网 44 例和工作台 28 例。显式传入 `NEOLAB_DASHBOARD_PREVIEW=0` 时独立检查 6 条路径的关闭行为。只扩展现有 CI 工作流，维持只读权限。授权配置和远程操作均不在本次规划内。

### 登录与注册页面增补

- 本机增加 `/login` 和 `/signup`，与工作台共用预览边界和 Arc 根布局，入口仅在预览内。原版 [Glass Split Signin](https://arc.collectui.pro/components/blocks/glass-split-signin) 使用 Arc Pro V1 的原始 TSX、数据、CSS、媒体工具、双主题渲染图和头像。[Signup Form](https://arc.collectui.pro/components/blocks/login?variant=signup-form) 使用 Arc V1 同名注册表变体，恢复 Checkbox、Input 和 PasswordField 等依赖。
- 登录通过公开的 `onCreateAccount` 转到注册。注册原件内置的 Sign in 按钮仅提示，页面层另提供返回登录链接。保持两块原文、图像、内部交互与响应式，页外明确本机演示。不开通身份服务。防止页面未激活时表单原生提交，不记录表单内容。
- 024 增加独立原件验收 SC-012。原定 025 负责真实认证和权限，登录页预览不可访问任何受保护内容。

### 视觉与交互

- [工作台尺寸](contracts/dashboard.md#导航响应)以容器内宽为准。使用原版框架样式时保持最大宽 1080 px、高 640 px，侧栏 240 / 64 px。手机导航保留样稿语义和手势。展示页外层的尺寸切换、原版切换及说明文案不进入产品。不用缩放或强制拉伸来铺满屏幕。
- Dashboard 根布局只加载一次实际恢复的 `@/components/arc/foundation.css`，再加载项目主题和字体。`html` 使用 `data-accent="neo"`、`data-theme="dark"` 和舒适模式的 `data-arc-density="comfortable"`。默认紧凑。核对浮层、焦点和状态样式实际继承。
- 保留电光蓝 `#004CFF`。选择与焦点使用语义强调色，浅色 `#0649E5`、深色 `#90B3FF`。Allo 仅用于字标，Geist、Inter、Noto Sans SC 按[中文排版](../../docs/DESIGN.md#中文排版)分工。检查 023 字体子集的覆盖范围，缺字仅补工作台所需字形并保留系统回退。
- 页面一个 `h1`。项目层主标题参考 28/40、正文 15/24、列表 14/22、时间 12/18 px。已由原组件定义的字阶、控件和点击区优先保持原值。行内数字对齐，状态带文字和图形，保留原生键盘焦点。动效只用于选中变化、侧栏和详情进退，支持反向操作、取消及减少动效。
- 路径和筛选由地址表达。侧栏、每栏阅读位置与外观按[有效期](data-model.md)保留，不新增持久化存储。仅静态带摘要资源用于缓存预算，示例页面和未来的受保护数据不纳入共享缓存。

## Constitution Check

| 约束 | 方案与后续核对 |
| --- | --- |
| 一期与产品边界 | 024 为只读工作台与登录注册演示。025 身份，026–027 运行数据，028 整体验收。按[一期顺序](../018-postgres-prisma/tasks.md)保留原编号 |
| 模块与界面 | 单应用共享路由布局。主工程禁止导入 `brand/`。沿用原生 V1，原件与业务组合分项核对。中文组合和预览入口已确认 |
| 数据与权限 | 不添加登录捷径、运行指标、写接口或依赖服务。涉及构建授权与访问边界时，由独立审查者核对最终改动和证据 |
| 可验证性 | [验收单](quickstart.md)分列本机开发实测、用户确认与后续联调。原件摘要、回归日志、读屏字幕与性能样本均保存在本机 |

## Project Structure

| 计划位置 | 责任 |
| --- | --- |
| `specs/024-dashboard/` | 规格、技术方案、任务、研究、页面状态、交互约定和验收记录 |
| `src/app/(site)/`、`src/app/landing/` | 官网根布局、原有首页及资源，保持访问路径不变 |
| `src/app/(preview)/` | Arc 根布局、外观、预览导航和原版登录注册表单 |
| `src/app/(preview)/dashboard/` | 持久工作台、入口、缺失与错误反馈。三个列表放在 `(sections)/`，只有列表加载时使用占位，入口保留 307，未知栏目保留 404 |
| `src/app/(preview)/dashboard/_components/` | 持久导航、只读列表、详情及页面级样式。单次使用的逻辑就近放置 |
| `src/components/arc/` | 已核实且受授权管理的原件。业务代码不放入此目录 |
| `src/server/env.ts`、`src/proxy.ts`、`.env.example` | 本机预览的服务端配置边界与关闭方式 |
| `tests/dashboard/`、`playwright.config.ts`、`.github/workflows/ci.yml` | 工作台用例、测试发现、原件核对与回归 |

## Complexity Tracking

保留同一套应用与测试工具。双根布局的成本是移动官网两个入口文件和一次跨区整页导航，收益是根级主题及后台资源隔离。三个栏目共享同一工作台布局。当前无新增数据模型、服务或部署流程。
