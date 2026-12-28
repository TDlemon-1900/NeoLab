# Implementation Plan · 023 NeoLab 产品官网

**Branch**　`023-dev`　|　**Date**　2026-12-28　|　**Spec**　[spec.md](spec.md)　|　**状态**　已实施，2026-12-28 [用户验收通过](quickstart.md#用户验收) · [本机验收记录](quickstart.md#验收记录)

## Summary

以 `a261c5c` 为起点，沿用 016 的公开首页和 018 的可用性要求。先交付可独立阅读的官网首屏，再接入清晰标注的工作台预览、页面导航、主题和原生品牌交互。官网可以在未启动 Docker 的本机独立开发。真实登录与管理员落地路径见[跨工单联调](contracts/landing.md#跨工单联调)。

| 一期任务 | 023 交付 | 目标 |
| --- | --- | --- |
| T050、T051 | 核验并接入 Aceternity UI 原件，准备品牌图、字标与中英文字体 | SC-002、010 |
| T052、T053 | 响应式页头、首屏、图文与角色交互 | SC-001、002、005、007 |
| T054、T055 | 产品能力、工作台预览、主次操作、收尾与页脚 | SC-001、003、005 |
| T056 | 先交付有效预览动作和真实入口约定。登录依赖 025，控制台依赖 024、025、027 | SC-003，联调 A/B 待后续验收 |
| T057 | 标题、描述、规范地址和 Open Graph 预览 | SC-006 |
| T058 | 功能、可访问性、适配、性能、原生来源及 018 回归 | SC-001 至 SC-010 |

## Technical Context

| 项目 | 方案 |
| --- | --- |
| 正式工程 | Node.js 26.15.1、pnpm 11.29.1、TypeScript 6.0.3 strict、Next.js 16.5.3 App Router、React 19.3.1，单一应用 |
| 渲染与数据 | `/` 静态生成。产品内容和锚点由服务端组件输出，浏览器处理页内定位。仅把主题、当前章节与交互插图放在客户端边界。无新接口、数据表、账号、埋点或后台请求 |
| 组件与样式 | 已核验 `@aceternity/3d-card`、`cn@0.5.2`、Tailwind CSS 与 `@tailwindcss/postcss` 4.3.5、PostCSS 8.5.35、CSS Modules、CSS Variables。图标按需复用样稿同版 Lucide React 1.96.0。已在独立检出中冻结安装 |
| 兼容性 | 桌面、平板和手机浏览器，支持明暗、键盘、触控、读屏、文字放大和减少动态效果。样稿两种工作台密度不进入官网 |
| 验证 | Playwright 验证关键路径，Chrome Performance 与 Network 记录绘制、资源、缓存和内存，Lighthouse 记录性能与无障碍。按[验收步骤](quickstart.md)区分开发、生产、模拟设备、真机与线上数据 |
| 预算 | 对照[十项验收标准](spec.md#measurable-outcomes)。首次操作反馈 P95 ≤ 100 ms，冷访问 LCP ≤ 2.5 s、CLS ≤ 0.1。首屏总传输目标 ≤ 1.2 MB，稳定脚本堆目标 ≤ 60 MB |

### 1. 静态首页与入口

- 保留 `src/app/page.tsx` 为唯一根页，复用 `layout.tsx` 的语言和 `metadataBase`。通过首页 Metadata 设置标题、描述、canonical 及 Open Graph，分享图使用自有图形和同源绝对地址。附明确宽高与替代文字。构建只需要已校验的 `APP_ORIGIN`，不得硬编码开发端口作为生产分享地址。
- 按[页面约定](contracts/landing.md)直接组合语义化标题、导航、图文和链接。首屏主操作与收尾操作到 `#preview`，次操作到 `#capabilities`。使用常规锚点和滚动留白，不强制初始化定位。当前章节只更新提示，不驱动页面滚动。窄屏换行，放大文字时避免停靠栏遮住正文，必要时取消停靠。
- 预览采用「NeoLab 定制」场景的静态展示和同等信息的正文。保留样稿宽幅薄框与内容区的宽窄变化。不得引入 Arc 运行时、可执行工作台或虚构服务指标。真实认证前后均可访问静态内容。

### 2. 原生组件与样式隔离

- 按[组件原件约定](contracts/landing.md#组件原件)取得原件并核验。正式工程独立解析 `@/*` 到 `src/*`，`src/lib/utils.ts` 转导 `cn`。原生文件含未使用参数、显式 `any` 和原注释。只对原件路径处理对应 Lint 冲突及格式化，保留类型检查、原始字节和手写代码现有约束。
- 在首页样式入口按样稿引入 Tailwind 主题和工具类，显式扫描被 Git 忽略的原件与必要页面路径，关闭全局 Preflight。项目样式限于官网容器。不改卡片类名、宽高、内边距、变换逻辑与响应式规则。确认实际生成 `h-96`、`w-96`、`py-20` 和过渡类，防止仅有正确源码而样式缺失。
- 页面先渲染占位尺寸稳定的合照。在可精确悬停、动效允许且可用宽度容纳 24rem 时，用原生 `CardContainer`、`CardBody` 与两个 `CardItem` 增强同一内容。桌面角色及装饰的 `translateZ` 分别为 16、32。保留原生 200 ms 过渡。其他条件下使用同一静态合照，杜绝重复朗读、图片二次下载和注入后的布局偏移。无粒子、全屏视差和持续循环。
- 采用[首屏尺寸](../../docs/DESIGN.md#首屏)。版心上限 1320 px，章节间距 64–116 px，桌面图文列宽 1.12∶1，≤1080 px 等宽，≤760 px 上文下图，手机插图区域上限取 80% 与 278 px 的较小值。首屏标题使用 `clamp(3rem, 5.05vw, 4.75rem)`，手机 `clamp(2rem, 9vw, 2.75rem)`。只调整页面外层和自有素材。
- 使用[色彩与中文排版](../../docs/DESIGN.md#色彩系统)的语义变量，保留 `#004CFF`，浅深主题操作色分别为 `#0649E5`、`#90B3FF`。主题作用域限本页，预留后续工作台的独立样式入口。Allo 字标沿用 `wght 780`、`ROND 86`、`opsz 32` 和 −0.044em 字距。Geist 用于英文标题，Inter 用于界面和数字，Noto Sans SC 按字符范围加载，回退苹方、微软雅黑和无衬线字体。

### 3. 资源与可靠性

- 只读取仓库中已授权的原始品牌资产，保留 `brand/` 原件。为正式工程准备带内容指纹的本地字体、透明合照与预览衍生图，随附许可。实际使用的字形按需分包，`font-display: swap`。首屏合照保留 3∶2 比例并优先发现。预览图设固有尺寸，按显示宽度选择资源，非首屏图片延迟加载。记录实际网络请求，计入首屏内可见预览。
- 公开内容不导入 `src/server/db.ts`，不查询会话，不读取迁移配置。禁用脚本仍可阅读和导航。保持 `APP_ORIGIN` 与数据库地址的既有校验，不用格式错误的配置模拟宕机。
- [018 的 A7 断言](../../tests/database/access.test.ts#L267)绑定旧标题。替换首页时同步改为校验状态、品牌和实际公开主标题，保留独立品牌页检查及数据库恢复断言。若需回退，恢复本单前首页和对应检查，移除本单新增依赖及引用，保留 018 数据与品牌工程。

## Constitution Check

| 条款 | 设计前核对 | 设计后结论 |
| --- | --- | --- |
| I、IV、V | 依据[已确认的顺序](../018-postgres-prisma/tasks.md)先交付 023 | 规格、验收和任务可追溯。用户已确认范围、方案和分阶段交付，联调另记 |
| II、III | 企业研发场景限公开说明 | 无真实企业数据、认证写入或员工信息，预览常显示例标识 |
| VI | [设计规范](../../docs/DESIGN.md)、[来源清单](../../brand/design/component-sources.json)及离线 HTML 已核对 | 选择已核验原件，沿用原生视图，声明项目编排与静态降级范围 |
| VII | 复用既有单应用、端口、品牌及数据库隔离 | 官网独立样式入口，无新增常驻服务，无新架构例外。正式原件需按授权恢复，纳入干净检出验收 |

## Project Structure

### Documentation (this feature)

[规格](spec.md) · [取舍依据](research.md) · [内容与状态](data-model.md) · [页面约定](contracts/landing.md) · [验收步骤](quickstart.md) · [任务](tasks.md)

### Source Code (repository root)

下表记录实际交付路径。干净检出先恢复已核验的原件，类型检查先运行 `next typegen` 生成 Next.js 资源类型，再由 TypeScript 检查应用与测试。

| 路径 | 用途 |
| --- | --- |
| `src/app/page.tsx`、`src/app/landing/` | 首页内容、Metadata、导航、主题、插图和局部样式 |
| `src/components/ui/3d-card.tsx`、`src/lib/utils.ts` | 受控恢复的原件和独立的导入适配文件 |
| `src/app/landing/assets/`、`public/landing/` | 构建指纹资源、字体许可与公开分享图 |
| `package.json`、`pnpm-lock.yaml`、`postcss.config.mjs`、`tsconfig.web.json` | 依赖、样式编译、路径与类型 |
| `.gitignore`、`eslint.config.mjs`、`.prettierignore` | 限制原件和私有材料的提交、检查与格式化范围 |
| `playwright.config.ts`、`tests/landing/`、`tests/database/access.test.ts`、`README.md` | 限定端到端目录与 `*.e2e.ts` 匹配，避免被 Vitest 默认发现。同步覆盖类型与静态检查，更新 018 受影响的回归及干净检出说明 |
