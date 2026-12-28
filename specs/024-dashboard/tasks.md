# 024 · Dashboard 工作台任务拆解

**状态**　开发任务完成 23/23，独立复核通过。2026-12-28 [用户逐项验收通过 12/12](quickstart.md#个人验收单)，024 已关闭。编号仅用于 024。`[P]` 表示前置条件满足后可并行处理。所有路径相对仓库根目录。

[需求与门槛](spec.md#measurable-outcomes) · [技术方案](plan.md) · [交互约定](contracts/dashboard.md) · [验收单](quickstart.md)

## 阶段 1 · 接入准备

- [X] T001 按[原件约定](plan.md#依赖与交付)核对许可与子集，在 `src/components/arc/NOTICE.md` 和 `README.md` 说明 MIT、Arc Pro 边界和全新检出核对方法。关联 SC-004。
- [X] T002 [P] 在 `package.json` 和 `pnpm-lock.yaml` 锁定实际需要的 Motion、Radix 依赖，核对 React、Lucide 与样稿兼容性。验证冻结安装，不引入整套品牌预览。关联 SC-007。
- [X] T003 [P] 在 `playwright.config.ts` 将发现范围扩展到 `tests/landing/` 和 `tests/dashboard/`，保留已有 Chrome、语言、测试地址、匹配规则和 44 个官网用例。关联 SC-007。

## 阶段 2 · 共享基础

- [X] T004 恢复 `src/components/arc/` 下登记的 V1 原件，核对 Foundation、动效参数及 Provider 的来源与摘要。`.prettierignore` 与 `eslint.config.mjs` 仅为受管原件限定自动修改范围。验证缺件及摘要不符时明确失败。关联 SC-004。
- [X] T005 在 `.github/workflows/ci.yml` 中校验原件摘要并在全新副本复验，保留只读权限和无密钥回归。关联 SC-004、007。
- [X] T006 将官网根布局及首页分别迁至 `src/app/(site)/layout.tsx` 和 `src/app/(site)/page.tsx`，保留 `src/app/landing/` 原实现。建立 `src/app/(preview)/layout.tsx` 独立根布局，先引入 Foundation，核对首页、图标、字体和样式隔离。关联 SC-007。

## 阶段 3 · US1 在同一工作台切换任务（P1）

**最小交付与独立验证**　按 [A1、A2](quickstart.md#功能验证) 在本机打开预览，验证三栏可直达、切换时框架不重建，关闭预览后无法获取内容。先展示真实可操作的导航和每栏的只读摘要。

- [X] T007 [US1] 在 `tests/dashboard/navigation.e2e.ts` 先覆盖[入口](contracts/dashboard.md#入口)、未知地址、前进后退、收起后换栏、文档与侧栏节点保持。分别运行关闭和开启两组服务配置。关联 SC-001、002。
- [X] T008 [US1] 在 `src/server/env.ts`、`src/proxy.ts`、`.env.example` 和 `src/app/(preview)/dashboard/page.tsx` 实现仅服务端读取的预览配置与非永久跳转。在各子路由共用同一预览边界，验证默认关闭、错误值及非本机源地址。关联 SC-001。
- [X] T009 [US1] 在 `src/app/(preview)/dashboard/(sections)/agents/page.tsx`、`src/app/(preview)/dashboard/(sections)/knowledge/page.tsx`、`src/app/(preview)/dashboard/(sections)/runs/page.tsx` 和 `src/app/(preview)/dashboard/_components/workspace.tsx` 实现[栏目路径](data-model.md#liststate) `ListState.section`、标题、面包屑、链接、当前项与示例标识。关联 SC-002。
- [X] T010 [US1] 在 `src/app/(preview)/dashboard/_components/navigation.tsx` 与 `src/app/(preview)/dashboard/workspace.module.css` 接入已有中文导航组合，处理[框架状态](data-model.md#shellstate) `ShellState.navigation`、`ShellState.overlay`。保持原生样式和[容器断点](contracts/dashboard.md#导航响应)，完成桌面折叠与手机菜单。关联 SC-002、004。

## 阶段 4 · US2 核对待复核运行结果（P1）

**独立验证**　按 [A3](quickstart.md#功能验证) 在三栏分别筛选，核验「生成回归用例」的执行状态、业务结果、关联版本和原位返回。

- [X] T011 [US2] 在 `tests/dashboard/records.e2e.ts` 先覆盖 12 条样例、三次筛选往返、跨栏返回、地址恢复、抽屉回焦及零业务写入。关联 SC-003。
- [X] T012 [US2] 在 `src/app/(preview)/dashboard/_components/examples.ts` 准备[只读样例](data-model.md#样例)，对照[栏目约定](contracts/dashboard.md#栏目)校对名称、版本、归属、执行和结果，按同一标识关联「用例生成」。关联 SC-003。
- [X] T013 [US2] 在 `src/app/(preview)/dashboard/_components/records.tsx` 和三个栏目页面组合原生 Button、Badge 与样稿列表。实现[列表状态](data-model.md#liststate) `ListState.filter`、`ListState.anchor`、`ListState.focus` 及空结果恢复。关联 SC-002、003、006。
- [X] T014 [US2] 在 `src/app/(preview)/dashboard/_components/run-detail.tsx` 使用 Drawer、LiquidTabBar 及其面板关联接口，落实[详情状态](data-model.md#detailstate) `DetailState.record`、`DetailState.panel`。验证关闭、回焦与手机导航互斥。关联 SC-003、004、006。

## 阶段 5 · US3 跨设备和中断恢复（P1）

**独立验证**　按 [A4–A6](quickstart.md#功能验证) 验证六个临界宽度、40 组显示组合、键盘和触控路径、减少动效与中断恢复。

- [X] T015 [US3] 在 `tests/dashboard/accessibility.e2e.ts` 先覆盖[界面矩阵](quickstart.md#界面矩阵)、键盘与触控取消、跨断点、快速切换、失败重试及焦点恢复。关联 SC-004 至 006。
- [X] T016 [US3] 在 `src/app/(preview)/dashboard/layout.tsx`、`src/app/(preview)/dashboard/_components/workspace.tsx` 和 `src/app/(preview)/dashboard/workspace.module.css` 处理[显示偏好](data-model.md#shellstate) `ShellState.appearance`，核对字号、主题、密度、浮层继承和减少动效。关联 SC-005、006。
- [X] T017 [US3] 在 `src/app/(preview)/dashboard/(sections)/loading.tsx`、`src/app/(preview)/dashboard/error.tsx` 和 `src/app/(preview)/dashboard/not-found.tsx` 按[状态表](contracts/dashboard.md#状态与反馈)处理真实等待、错误恢复和返回路径，核对中断后导航与阅读位置。关联 SC-006。

## 阶段 6 · 回归与交付

- [X] T018 在 `specs/024-dashboard/quickstart.md` 按 A1–A7 分开记录全新检出、自动化、官网回归、原件核对和人工观察。受控环境确认原生组件实际进入构建并被使用。关联 SC-001 至 007。
- [X] T019 按 `specs/024-dashboard/quickstart.md` 的 M1–M6 串行测量生产构建的反馈、绘制、资源、复访缓存、浏览器与服务端内存及帧稳定性，记录环境、样本、最差值和超预算复测。关联 SC-008 至 011。
- [X] T020 由独立审查者核对受控原件、预览边界及验证证据。在 `specs/024-dashboard/quickstart.md` 和本文件分列开发结果、遗留项和 025–028 交接。已根据用户逐项确认，在个人验收单登记 12 项结论。关联全部 SC。

## 增补 · US4 登录注册页面（P1）

在 T004 恢复来源后实施，随 T018 一同回归。按 A8 独立验收。

- [X] T021 [US4] 核对两份指定原件及依赖。先在 `tests/dashboard/auth.e2e.ts` 覆盖原始表单、预览开关、相互跳转及无真实提交。
- [X] T022 [US4] 在 `src/app/(preview)/auth-example.tsx`、`src/app/(preview)/login/page.tsx` 与 `src/app/(preview)/signup/page.tsx` 接入未经修改的 Arc 原件及媒体资源，使用公开回调和独立页面导航。
- [X] T023 [US4] 记录 `specs/024-dashboard/quickstart.md` A8 原件摘要、20 组布局和表单交互实测。

## 验收对应关系

| 需求 | 开发任务 | 验收 |
| --- | --- | --- |
| FR-001 本机预览与入口 | T007、T008 | SC-001、007 |
| FR-002 持久框架与历史 | T006、T009、T010、T013 | SC-002、004、008 |
| FR-003 三栏与只读详情 | T011–T014 | SC-003、006、008 |
| FR-004 原件、外观与交互 | T001、T002、T004、T010、T014–T017 | SC-004 至 006、011 |
| FR-005 独立运行与隔离 | T003、T005–T008、T018 | SC-001、007、009、010 |
| FR-006 验证与交接 | T018–T020 | SC-001 至 SC-012 |
| FR-007 登录与注册原件 | T021–T023 | SC-012 |

## 开发结果与交接

- 2026-12-28 在本机完成开发实测与独立复核。P0 通过 10/10，P1 达标 2/2。三个审查问题已修正并复验，详见[实测记录](quickstart.md#开发实测记录)。用户已确认工作台及登录、注册预览全部 12 项通过，见[个人验收单](quickstart.md#个人验收单)。
- 模拟手机已测，实体手机留待有设备时复核。GitHub 工作流仅完成本地验证，本次未提交、推送或上线。
- 025 接入真实认证、权限与管理员入口，撤下预览开关。026、027 接入真实运行数据和系统状态。028 验收正式路径与整套性能。

## 依赖与实施顺序

1. T001–T003 可分别核对授权、依赖和测试发现。T004 依赖 T001、T002。T005 依赖 T003、T004。全新检出应能在没有 Arc 密钥时构建。
2. T004 后可在本机开展 T006。T007–T010 交付最小可操作框架。US1 的入口用例与导航用例可独立设计。
3. T011–T014 依赖 US1 的可用路径。T012 准备示例时可核对详情原生参数。T015–T017 依赖导航与详情接入，尺寸矩阵与故障恢复用例可分别准备。
4. T018 需要 T005 及四个用户故事的实现。T019 使用同一候选版本，测量时不并行运行构建和数据库压力测试。T020 核对最终结果。远端推送、合并和上线另行授权。
