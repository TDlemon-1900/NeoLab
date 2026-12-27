# Tasks · 016 全栈工程脚手架初始化

**状态**　2026-12-27 完成 8/8 项任务，用户逐项验收通过 15/15，016 已关闭。见[用户验收](quickstart.md#用户验收)和[开发验收记录](quickstart.md#验收记录)。

**依据**　[规格](spec.md) · [方案](plan.md) · [技术依据](research.md) · [运行配置](data-model.md) · [本地运行约定](contracts/local-web.md)

路径相对仓库根目录。`[P]` 表示满足前置条件后可与同组其他任务并行。每项任务在相应操作和验证完成后再勾选。

## Phase 1 · Setup

- [X] T001 核对 Node.js 26 LTS 与 pnpm 11 的实际执行版本及依赖兼容性，在 `.node-version` 和 `package.json` 固定可用版本，按 A1 记录版本。关联 FR-001、SC-001。

## Phase 2 · Foundational

- [X] T002 在根 `package.json` 建立单个 Next.js 与 React 应用，声明方案所需依赖及开发、构建、生产命令，生成 `pnpm-lock.yaml`。按 A1 验证冻结安装，保留现有仓库内容。关联 FR-001、FR-002、FR-005、SC-001。

**前置条件**　T001 完成后执行 T002。依赖可以从根锁文件安装后进入页面与检查配置工作。

## Phase 3 · User Story 1 - 在新环境中开始开发（P1）

**目标与独立验证**　开发者从全新副本打开正式入口。执行 A1、A3 的开发启动部分、A4 的开发端口冲突部分及 B1 的开发场景。配置反例从 T006 开始验证。

- [X] T003 [P] [US1] 在 `tsconfig.web.json` 启用严格类型检查及正式工程的类型范围，在 `package.json` 配置独立类型检查。按 A2 检查类型错误反例。关联 FR-003、SC-003。
- [X] T004 [P] [US1] 在 `src/app/layout.tsx`、`src/app/page.tsx` 建立最小根布局和验证页面，通过 `src/app/icon.svg` 提供站点图标，在 `next.config.ts` 关闭框架对代理规则的自动写入，在 `README.md` 说明模块边界、开发入口与安装方式。按 B1 验证服务端输出及热更新。关联 FR-001、FR-002、SC-001、SC-002、SC-007。

**检查点**　T003、T004 合并后检查正式工程能独立安装、类型检查和开发运行。

## Phase 4 · User Story 2 - 在交付前发现错误并运行生产版本（P1）

**目标与独立验证**　正确输入可以构建并运行，静态错误与错误配置能被识别。按 A2–A5 验证异常和恢复，再执行 B1 的生产场景。

- [X] T005 [P] [US2] 在 `eslint.config.mjs`、`.prettierrc.json` 和 `package.json` 配置 ESLint、Prettier 的独立检查，限定正式工程文件并禁止直接导入品牌预览实现。用 A2 分别验证正常与错误输入。关联 FR-003、FR-006、SC-003。
- [X] T006 [P] [US2] 先按 A4 明确反例，再在 `src/server/env.ts` 和 `src/instrumentation.ts` 落实 [data-model.md](data-model.md) 中的 `RuntimeConfig.APP_ORIGIN`，供 `src/app/layout.tsx` 使用。更新 `.gitignore`、`.env.example` 和 `README.md`，按 A1b、A3–A5 验证启动、配置隔离与恢复。关联 FR-004、FR-005、SC-004、SC-005。

## Phase 5 · User Story 3 - 保留独立的品牌预览（P2）

**目标与独立验证**　正式 Web 与品牌工程互不依赖。按 A1–A3 验证品牌私有文件缺失时的正式构建，按 B2、B3 验证现有工作区的独立性。

- [X] T007 在 `README.md` 区分正式入口与 `brand/package.json` 的独立预览命令，核对 `brand/` 下原件及 `brand/dist/` 两份离线页面。验证停启互不影响，保留文件对照和界面记录。关联 FR-006、SC-001、SC-006。

## Phase 6 · Polish & Cross-Cutting Concerns

- [X] T008 对同一候选版本汇总各场景证据，按 `specs/016-fullstack-scaffold/quickstart.md` 补齐开发与生产验证、三轮构建与停启、热更新、空闲内存样本及预算处理结论。更新该文件验收记录，核对根 `README.md` 可复现。关联 FR-001 至 FR-007、SC-001 至 SC-009。

## Dependencies & Execution Order

**依赖**　T001 → T002 → T003 与 T004 → T005 与 T006 → T007 → T008。每组并行任务完成后再验证合并结果。016 验收通过后，017 才进入容器环境建设。

| 场景 | 可并行工作 | 合并后的独立检查 |
| --- | --- | --- |
| US1 | T003 处理类型，T004 处理页面。类型反例等页面可用后验证 | 无品牌依赖也能开发，保存后页面自动更新 |
| US2 | T005 处理静态检查，T006 处理配置和启动。共享工作区中涉及运行进程的验证串行执行 | 错误输入可定位，生产版本能独立启动 |
| US3 | T007 的本机原件核对与全新副本的构建验证可分别执行 | 入口独立，离线成果完整 |

## Implementation Strategy

先交付 T001–T004 的最小开发环境，再完成配置、生产运行和品牌共存。最终验收复用同一候选版本上仍有效的检查结果。未达到[判定条件](spec.md#measurable-outcomes)时保持未完成，禁止用空工程数据替代 028 的整体验收。
