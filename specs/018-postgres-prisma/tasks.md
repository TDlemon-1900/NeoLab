# Tasks · 018 PostgreSQL 与 Prisma

**状态**　2026-12-28 完成 20/20 项任务，[开发验收](quickstart.md#验收记录)和[用户逐项验收](quickstart.md#用户验收)均为 9/9 通过，018 已关闭。下列编号仅用于 018，原一期任务与本单的关系见[方案](plan.md#summary)。

**一期后续开发顺序**　2026-12-28 用户确认在 018 验收后优先开发 023 Landing Page 和 024 Dashboard，随后依次开展 025 管理员认证、019–022 基础设施、026–027 真实指标采集与系统状态页、028 整体验收。保留原工单编号、架构和验收标准。

**依据**　[规格](spec.md) · [方案](plan.md) · [选型依据](research.md) · [数据模型](data-model.md) · [命令约定](contracts/database.md) · [验收步骤](quickstart.md)

路径相对仓库根目录。A0–A7、M0–M3 由本单 `quickstart.md` 定义。所有数据库测试连接隔离的真实 PostgreSQL。

## Phase 1 · Setup

- [X] T001 在 `specs/018-postgres-prisma/quickstart.md` 记录 A0 的本机、版本、现有页面与 017 资源基线。核对 `compose.yaml` 镜像、端口和卷，明确排除日常库。关联 FR-007、SC-006。
- [X] T002 在 `package.json` 和 `pnpm-lock.yaml` 对齐三项 Prisma 依赖，锁定驱动、类型和测试工具。用 `pnpm-workspace.yaml` 限定安装脚本的包和版本。检查 `pg` 解析、Node 兼容性和冻结安装，保留原有 Web 启动方式。关联 FR-001、FR-003、SC-001。

## Phase 2 · Foundational

- [X] T003 [P] 在 `prisma/schema.prisma`、`prisma.config.ts` 和 `.gitignore` 配置生成路径与维护入口，按 [data-model.md](data-model.md#连接身份) 的 `Connection.migrationUrl` 处理迁移配置。验证无库生成、维护配置缺失时拒绝迁移。关联 FR-001、FR-002、SC-001、SC-002。
- [X] T004 [P] 在 `tests/database/fixtures.sql` 实现仅限隔离库的关联表、索引、授权和固定数据准备。按 [data-model.md](data-model.md#仅供验收的数据) 的 `Batch.id`、`Entry.id`、`Entry.batchId`、`Entry.marker`、`Entry.sortKey` 逐项落实约束，检查测试对象未进入正式迁移。关联 FR-003、FR-006、FR-007、SC-003、SC-006。

**检查点**　确认客户端可生成，测试表定义仅位于验收目录。实际建表在 T006 完成隔离库的角色与授权准备后执行。

## Phase 3 · User Story 1 · 初始化与权限（P1）

**目标与独立验证**　开发者可从空库初始化服务端数据入口。用新副本执行 A1、A2 及 A7 的未接入场景，覆盖 AC-01 至 AC-03。

- [X] T005 [US1] 在 `vitest.config.ts` 选择服务端测试条件，`tests/database/instance.ts` 准备隔离实例。在 `tests/database/access.test.ts` 编写配置缺失、地址错误、认证失败和权限反例，先确认缺失校验时的失败表现，保留有效配置对照。关联 FR-002、SC-002。
- [X] T006 [US1] 在 `README.md` 写明 `prisma/bootstrap.sql` 的首次角色与模式准备、现有卷检查和冲突处理。在 `prisma/migrations/` 纳入首版授权迁移和迁移锁，用维护身份核对实际权限与历史。关联 FR-001、FR-002、SC-001、SC-002。
- [X] T007 [US1] 按 [data-model.md](data-model.md#连接身份) 的 `Connection.runtimeUrl` 更新 `.env.example` 与 `src/server/env.ts`。在 `src/server/db.ts` 实现服务端惰性复用、连接池上限、限时借用、异常报告和退出释放。验证公开页面与迁移凭据解耦。关联 FR-002、FR-003、FR-004、SC-002、SC-004。
- [X] T008 [US1] 按 `specs/018-postgres-prisma/quickstart.md` 执行 A1、A2 和 A7 的未接入场景。验证三次初始化与重放、失败历史、身份隔离和凭据保护，运行 T005 的原测试并登记结果。关联 FR-001、FR-002、FR-007、SC-001、SC-002。

**检查点**　第一份可独立交付的增量为可重放的结构权限与可用的受限连接。后续各故事可基于同一准备方式另建副本。

## Phase 4 · User Story 2 · 读写与连接恢复（P1）

**目标与独立验证**　使用已有受限连接和验收表，执行 A3–A5。验证 AC-04 至 AC-07 和 AC-11 的释放条件。

- [X] T009 [US2] 在 `tests/database/access.test.ts` 通过正式客户端实现 A3 的增查改删、稳定分页、成功提交和两种回滚用例。断开写入会话后由独立连接逐项比对。关联 FR-003、SC-003。
- [X] T010 [US2] 在 `tests/database/access.test.ts` 验证 A4 的同进程重载、连接耗尽、超时与释放。检查借还记录、实际会话、闲置事务及死锁增量。关联 FR-004、SC-004。
- [X] T011 [US2] 在 `tests/database/access.test.ts` 保持原应用进程，按 `specs/018-postgres-prisma/quickstart.md` 执行 A5 和 A7 的中断场景。记录停启、重建、重新连接、关联完整性与原页面结果。用唯一标记核对结果未知的写入，确认未重发。关联 FR-005、FR-007、SC-002、SC-005。

## Phase 5 · User Story 3 · 独立恢复（P1）

**目标与独立验证**　从已知数据和空目标单独执行 A6，覆盖 AC-08、AC-09，无需先完成中断压力测试。

- [X] T012 [P] [US3] 在 `tests/database/restore.test.ts` 先编写来源、日常及非空目标和损坏归档的拒绝用例。对前两者只比较目标标识，不向受保护的库发起还原。关联 FR-006、FR-007、SC-006。
- [X] T013 [US3] 在 `tests/database/restore.test.ts` 落实目标归属核对，调用原生备份与恢复工具，核验备份前后标记、内容摘要、关联、约束、权限、迁移历史、序列及新写入，复验 T012。关联 FR-006、FR-007、SC-006。
- [X] T014 [US3] 在 `README.md` 写明隔离恢复操作、错误退出与归档保管方式，按 `specs/018-postgres-prisma/quickstart.md` 记录 A6 耗时、归档大小、来源和目标比对。关联 FR-006、FR-008、SC-006。

## Phase 6 · User Story 4 · 日常负载（P2）

**目标与独立验证**　在干净基准数据上串行运行 M0–M3，覆盖 AC-10、AC-11，不与其他演练争用本机资源。

- [X] T015 [P] [US4] 在 `tests/database/performance.test.ts` 实现稳定数据范围、五类操作、结果校验、真实借还计时及分轮样本记录，区分预热、正式、异常和复测。关联 FR-004、FR-008、SC-007、SC-008。
- [X] T016 [US4] 按 `specs/018-postgres-prisma/quickstart.md` 执行 M0–M2。初测主键 P95 超标后在 `src/server/db.ts` 使用驱动的预编译选项，复验所有受影响的负载窗口。记录空闲和两档负载的分轮原始数据、连接使用率、吞吐、错误、释放与慢操作。关联 FR-004、FR-008、SC-004、SC-007、SC-008、SC-009。
- [X] T017 [US4] 在 `specs/018-postgres-prisma/quickstart.md` 记录 M3 的索引计划、计数增量和命中率，按 `specs/018-postgres-prisma/samples/` 的脱敏样本复算每轮 P95 并核对单位。关联 FR-008、SC-007、SC-008、SC-009。

## Phase 7 · Polish & Cross-Cutting Concerns

- [X] T018 在 `package.json`、`tsconfig.web.json`、`eslint.config.mjs` 和 `.prettierignore` 覆盖新增手写文件。按 `README.md` 从干净检出冻结安装、显式生成、类型检查、Lint、格式检查及生产构建，核对公开页面和客户端产物。关联 FR-002、FR-007、SC-002。
- [X] T019 按 `specs/018-postgres-prisma/quickstart.md` 汇总 A7 的两组页面结果，核对验收资源归属，移除临时凭据、归档及测试资源。对照卷和工作区基线，复查待交付材料中的测试值。关联 FR-002、FR-007、SC-002、SC-006。
- [X] T020 在 `specs/018-postgres-prisma/quickstart.md` 按 SC-001 至 SC-009 登记证据和判定。对照 `specs/018-postgres-prisma/plan.md` 独立审查权限、迁移和恢复，更新 `specs/018-postgres-prisma/tasks.md`。单列用户验收状态。审查中补验既有迁移历史误授权、非空自定义模式及未知结果只读核对。关联 FR-002、FR-005、FR-006、FR-008、SC-001 至 SC-009。

## Dependencies & Execution Order

- T001 → T002 → T003 与 T004 → T005 → T006 与 T007 → T008。US1 是最小交付范围。
- US1 验证完成后，US2、US3、US4 可各自准备独立副本。US2 内 T009 → T010 → T011，US3 内 T012 → T013 → T014，US4 内 T015 → T016 → T017。
- 同一库的生命周期操作串行。正式性能采样前结束其他负载。各故事完成后执行 T018 → T019 → T020。未执行、失败或受阻的任务保持未勾选。

### Parallel Opportunities

T003 与 T004 分属生成配置和测试数据。US1 内 T006 的权限迁移和 T007 的连接入口可分开准备。US2 的 T009、US3 的 T012 和 US4 的 T015 可同时编写不同文件，实际演练按资源条件串行。

## Implementation Strategy

先用 US1 确认空库可初始化且权限正确，再以 US2 和 US3 分别证明事务、重建与备份恢复。最后在相同环境下完成 US4 的性能测量，避免用未验证的数据路径建立基准。
