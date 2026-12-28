# Tasks · 023 NeoLab 产品官网

**状态**　2026-12-28 完成 16/16 项任务，[开发验收](quickstart.md#验收记录)和[用户逐项验收](quickstart.md#用户验收)均为 10/10 通过，023 已关闭。T001–T016 仅用于 023。[一期 T050–T058 对照](plan.md#summary) · [规格](spec.md) · [技术方案](plan.md) · [依据](research.md)

路径相对仓库根目录。`[P]` 表示前置条件具备后可独立处理。真实认证及系统状态联调单独验收。

## Phase 1 · Setup

- [X] T001 在 `README.md` 和 `.gitignore` 落实[组件原件约定](contracts/landing.md#组件原件)。核对 `brand/design/component-sources.json`，从授权来源恢复 `src/components/ui/3d-card.tsx`，先确认忽略，再核对回执与 SHA-256。对应 FR-002、SC-002。
- [X] T002 [P] 在 `package.json` 和 `pnpm-lock.yaml` 锁定方案中实际使用的官网依赖、Playwright 和样式编译依赖。在 `playwright.config.ts` 限定 `tests/landing/*.e2e.ts` 及本地测试地址。确认冻结安装可复现，保留现有 React 与 Next.js 版本。对应 FR-001、002、SC-004。

## Phase 2 · Foundational

- [X] T003 在 `tsconfig.web.json`、`src/lib/utils.ts`、`postcss.config.mjs`、`src/app/landing/landing.css` 打通原件导入和 Tailwind 工具类生成。核对 `eslint.config.mjs`、`.prettierignore` 的原件范围，将 `tests/landing/` 与 Playwright 配置纳入类型、Lint 和格式检查，保留手写代码检查。对应 FR-002、SC-002。
- [X] T004 [P] 从 `brand/logo/`、`brand/reference/` 和已核准的字体来源准备 `src/app/landing/assets/` 的透明合照、字体子集与许可。记录尺寸与生成参数到 `README.md`，保持品牌原始文件不变。对应 FR-002、007、SC-002、010。

## Phase 3 · User Story 1 · 了解产品（P1，首次预览）

**目标与独立验证**　首页能独立说明产品受众和用途。先预览桌面与手机首屏，验证 LP-01 至 LP-03 的阅读和无数据库访问路径。

- [X] T005 [P] [US1] 在 `tests/landing/public.e2e.ts` 定义标题、产品能力、无脚本阅读及资源失败场景。对照旧标题页确认测试能识别缺失内容。将 `tests/database/access.test.ts` 中绑定原标题的匹配改成对品牌和实际主标题的校验，保留原有停启与恢复断言。对应 FR-001、005、SC-001、004。
- [X] T006 [US1] 在 `src/app/page.tsx` 及 `src/app/landing/landing.module.css` 实现中文首屏、字标、合照、产品能力与页脚。落实 [data-model.md](data-model.md#公开内容) 的 `Page.identity`、`Page.sections` 和 `Example.questions`，为后续预览留出结构位置。已有主操作仅链接已存在的章节。对应 FR-001、003、SC-001、004。
- [X] T007 [US1] 在 `src/app/page.tsx` 与 `public/landing/` 实现 [data-model.md](data-model.md#公开内容) 的 `Page.share`。用 `tests/landing/public.e2e.ts` 核对 A6 和 A4 的无数据库访问，输出 1440 与 390 px 首屏预览。对应 FR-005、SC-004、006。

**检查点**　用户可在 `http://127.0.0.1:3000/` 查看实际产品文案、合照与首屏构图。尚未完成的预览入口不显示。

## Phase 4 · User Story 2 · 查看工作台预览（P1）

**目标与独立验证**　从 `/#preview` 可以直接了解运行完成与结果待复核的区别。按 LP-04 至 LP-06 核对预览、章节定位及返回。

- [X] T008 [P] [US2] 在 `tests/landing/navigation.e2e.ts` 按[页面入口](contracts/landing.md#导航与入口)覆盖三处预览链接、能力锚点、直接访问、未知锚点、刷新和前进后退。检查没有未上线的登录或控制台请求。对应 FR-003、004、SC-003。
- [X] T009 [P] [US2] 按 [data-model.md](data-model.md#公开内容) 的 `Example.outcome` 和已确认的 `Page.sections`，在 `src/app/page.tsx`、`src/app/landing/assets/` 和 `src/app/landing/landing.module.css` 加入工作台展示图、可读说明、示例标识及收尾操作。对应 FR-001、003、SC-001、003。
- [X] T010 [US2] 在 `src/app/landing/header.tsx`、`src/app/page.tsx` 和 `src/app/landing/landing.module.css` 实现 [data-model.md](data-model.md#入口与外观) 的 `Action.destination`、`View.section`。完成页头、主次操作、回顶及当前章节指示，运行 A1、A3，按[联调约定](contracts/landing.md#跨工单联调)保留 A/B 待验证。对应 FR-003、004、SC-001、003。

## Phase 5 · User Story 3 · 跨端与无障碍（P2）

**目标与独立验证**　桌面有原生合照交互。手机、键盘、读屏和减少动态效果下，预览与导航仍可用。按 LP-07 至 LP-09 验证。

- [X] T011 [P] [US3] 在 `tests/landing/experience.e2e.ts` 覆盖原件布局、指针移入移出、首次滚动、主题、触控、键盘及 28 组矩阵。人工读屏项目留在 `specs/023-landing-page/quickstart.md`。对应 FR-002、006、SC-002、005。
- [X] T012 [P] [US3] 在 `src/app/landing/artwork.tsx` 和 `src/app/landing/artwork.module.css` 组合原生卡片与两层自有素材，接入 `src/app/page.tsx`。落实 [data-model.md](data-model.md#公开内容) 的 `Artwork.layers` 和 [data-model.md](data-model.md#入口与外观) 的 `View.motion`。核对原件尺寸、悬停、复位及静态降级。对应 FR-002、006、SC-002、005。
- [X] T013 [US3] 在 `src/app/landing/header.tsx`、`src/app/landing/landing.module.css` 实现 [data-model.md](data-model.md#入口与外观) 的 `View.theme`，完成键盘焦点、放大文字、窄屏与深色适配。执行 A2、A5，记录模拟触控、读屏、真机的实际覆盖。对应 FR-006、007、SC-002、005、007。

## Phase 6 · Polish & Cross-Cutting Concerns

- [X] T014 按 `README.md` 从干净检出恢复原件并冻结安装，完成类型、Lint、格式和生产构建。执行 `tests/landing/` 中尚未验证的组合及 `tests/database/access.test.ts` 的 A7，核对实际构建引用、公开产物及 `brand/` 未变。对应 FR-001、002、005、SC-002、004、006。
- [X] T015 按 `specs/023-landing-page/quickstart.md` 的 M1–M5 在生产构建测量交互、加载、动效、传输、缓存与内存，保留各轮证据和超预算处理结论。对应 FR-007、SC-007 至 SC-010。
- [X] T016 在 `specs/023-landing-page/quickstart.md` 汇总 A1–A7、M1–M5 的证据，逐项登记 SC-001 至 SC-010。更新同目录 `spec.md`、`plan.md`、`tasks.md` 的实际状态，单列用户确认、联调 A/B 和上线后 INP。对应 FR-001 至 FR-007。

## Dependencies & Execution Order

- T001、T002 可同时准备。T003 需要两者就绪，T004 的素材准备可独立进行。原件受阻时仅暂停相关接入与核验。
- US1 先完成 T005、T006，再执行 T007。US2 依赖 US1 的内容结构，T008 与 T009 分文件准备，随后 T010。US3 的原件核对和素材工作可提前，完整交互测试依赖 T010、T012、T013。
- T014 → T015 → T016。正式性能采样与构建、数据库演练分开。已有的同版本有效证据可复用，修复后仅复验受影响的部分。

### Parallel Opportunities

US1 的阅读场景检查可与素材整理并行。US2 的导航用例与预览展示分开准备。US3 的交互测试与原生合照组合互不修改对方文件。共用 `page.tsx` 的整合依次完成。

## Implementation Strategy

先展示 US1 的真实首页，再开放 US2 的预览路径，最后完成 US3 和跨端回归。首次预览用于确认方向，正式交付按全部 P0 和 P1 记录判定。
