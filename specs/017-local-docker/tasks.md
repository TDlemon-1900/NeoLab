# Tasks · 017 本地 Docker 开发环境

**状态**　2026-12-28 完成 12/12 项任务，开发验证和用户逐项验收均为 9/9 通过，017 已关闭。见[用户验收](quickstart.md#用户验收)和[开发验收记录](quickstart.md#验收记录)。

**依据**　[规格](spec.md) · [方案](plan.md) · [选型依据](research.md) · [配置与生命周期](data-model.md) · [命令约定](contracts/local-docker.md) · [验收步骤与记录](quickstart.md)

路径相对仓库根目录。本工单中的 A0–A6、M1–M3 均指 [quickstart.md](quickstart.md) 中的步骤。涉及同一端口的验证串行执行。

## Phase 1 · Setup

- [X] T001 按 `specs/017-local-docker/quickstart.md` 的 A0 核对本机引擎、Compose、宿主机客户端、已有资源与 3 个端口，记录两处页面基线。确认官方 PostgreSQL 17.x 补丁、架构与摘要，单列首次获取时间。关联 FR-001、FR-006、FR-007、SC-001、SC-006、SC-007。

## Phase 2 · Foundational

- [X] T002 [P] 在 `.env.example` 保留 Web 配置，按 `specs/017-local-docker/data-model.md` 的 `LocalDatabase.password` 增加留空的 `NEOLAB_POSTGRES_PASSWORD`。核对 `.gitignore` 已忽略 `.env.local`，在 `.dockerignore` 排除私有配置及构建产物，准备仅本轮使用的隔离配置。关联 FR-004、SC-004。
- [X] T003 [P] 在 `compose.yaml` 定义单个 PostgreSQL 17 服务、锁定镜像、固定回环映射、项目命名卷和 TCP 健康检查。按 `specs/017-local-docker/data-model.md` 的 `LocalDatabase.password` 对密码做必填非空插值并仅映射到数据库初始化字段。关联 FR-001、FR-002、FR-003、FR-004、FR-005、FR-006、SC-001、SC-002、SC-003、SC-004、SC-005、SC-006。

**检查点**　T002、T003 完成后，先用隔离配置进行静默校验，核对范围和资源归属，再进入运行验证。

## Phase 3 · User Story 1 · 首次启动与连接（P1）

**目标与独立测试**　在干净副本准备配置，用一次启动命令取得健康状态，并从宿主机完成真实查询。覆盖 AC-01 至 AC-03。

- [X] T004 [US1] 根据 `specs/017-local-docker/contracts/local-docker.md` 在 `README.md` 写明本机前提、配置合并、镜像准备、启动、状态、日志和宿主机连接方法。注明 Web 可独立运行。关联 FR-001、FR-002、SC-001、SC-002。
- [X] T005 [US1] 依照 `README.md` 在首轮隔离项目执行 A1、A2，记录首次启动至查询的 M1 样本、地址绑定、10 次认证结果、3 次重复启动及标记。将结果写入 `specs/017-local-docker/quickstart.md`，保留该实例供 T007 复用。关联 FR-001、FR-002、FR-003、FR-007、SC-001、SC-002、SC-007。

## Phase 4 · User Story 2 · 停启与保卷重建（P1）

**目标与独立测试**　给定可访问的隔离实例，提交本轮标记，分别停启和保卷重建，核对实例标识、卷、数据及原页面。覆盖 AC-04 至 AC-06。

- [X] T006 [US2] 按 `specs/017-local-docker/data-model.md` 的生命周期在 `README.md` 补充日常停启和保卷重建说明，区分开发数据与验收资源。关联 FR-001、FR-003、FR-006、SC-003、SC-006。
- [X] T007 [US2] 在 `specs/017-local-docker/quickstart.md` 记录首轮 A3 和 A6 页面结果，再串行完成另外两轮 A1、A3。汇总 3 轮停启、3 轮保卷重建、6 次数据比对和 M1 的两组原始耗时，保留最后一轮实例。关联 FR-001、FR-002、FR-003、FR-006、FR-007、SC-001、SC-003、SC-006、SC-007。

## Phase 5 · User Story 3 · 配置和启动故障恢复（P2）

**目标与独立测试**　在隔离副本中按 A4、A5 逐个引入故障，每次独立恢复。覆盖 AC-07 至 AC-10。

- [X] T008 [US3] 在 `README.md` 写明运行引擎不可达、端口被占用、缺失和空密码，以及存量卷凭据不匹配时的判断与恢复方法。关联 FR-001、FR-004、FR-005、SC-004、SC-005。
- [X] T009 [US3] 按 `specs/017-local-docker/quickstart.md` 执行 A4、A5。记录 5 种故障及恢复结果、原数据与监听者对照、脱敏证据。确保没有改动原上下文或借用用户数据。关联 FR-002、FR-004、FR-005、FR-006、SC-004、SC-005、SC-006。

## Phase 6 · Polish & Cross-Cutting Concerns

- [X] T010 依据 `specs/017-local-docker/quickstart.md` 完成 M2 和 M3，汇总 100 次查询、120 组资源样本、峰值和重启次数。与 M1 一同对照预算，保留所有异常。关联 FR-002、FR-007、SC-007、SC-008、SC-009。
- [X] T011 完成 `specs/017-local-docker/quickstart.md` 的 A6 资源核对，按归属回收本轮临时资源。依 `README.md` 在 `.env.local` 仅补缺失值，启动日常开发项目并核对本机连接。检查既有页面、文件、资源及开发数据保留情况。关联 FR-001、FR-002、FR-004、FR-006、SC-001、SC-004、SC-006。
- [X] T012 在 `specs/017-local-docker/quickstart.md` 分项登记 SC-001 至 SC-009 的证据和判定，检查待交付材料中的测试密码匹配数，更新 `specs/017-local-docker/tasks.md`。开发验证和用户确认分开记录。关联 FR-004、FR-007、SC-004、SC-007、SC-008、SC-009。

## Dependencies & Execution Order

- T001 → T002 与 T003 → T004、T005 → T006、T007 → T008、T009 → T010 → T011 → T012。
- T001 先记录 A6 启动前基线，T005 在首轮就绪时检查页面，T007 在停止与重建后补齐页面检查。三轮使用同一套镜像和测量方法。
- T009 先在最后一轮已有卷上验证凭据恢复，再停止该实例以释放固定端口。其余反例使用独立验收项目；释放端口后恢复最后一轮实例供 T010 使用，恢复过程不混入 M1。

### Parallel Opportunities

T002 和 T003 只依赖 T001，分别编辑不同文件。US1 可在启动期间核对连接说明，US2 可在读回数据时对照页面，US3 可在故障恢复期间核对脱敏记录。涉及同一文件的修改和同一端口的启停均由单一执行者完成。

## Implementation Strategy

先完成 T001–T005，得到可从宿主机使用的最小本地环境。随后检验重建、故障恢复和资源开销，最后交付日常环境及证据。任何未执行或受阻项目保留未勾选状态。用户验收 017 前不将后续数据接入计入本工单。
