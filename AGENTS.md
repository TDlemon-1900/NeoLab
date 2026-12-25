# NeoLab 代理开发约定

## 项目定位

NeoLab 是面向企业的重应用 Agent 管理与知识平台。当前仓库保存 NeoLab 的品牌交互预览、Three.js 角色模型、Allo 字体标识和可离线构建产物。第一阶段产品范围以企业平台为主，先管理研发部自己的 Agent 和研发知识，再支持首个客户部署。

NeoLab 直接管理 Agent 的注册、版本、授权、运行状态、知识沉淀、验证、部署、更新、停用和回滚。模型推理、GPU、集群、Infra 运营以及 Agent 具体业务能力不属于 NeoLab 的应用代码职责。Agent 开发由 Agent 提供方负责，平台只收录符合接入要求的 Agent。

## 开始工作前

每次开始任务时，必须先完成以下检查：

1. 阅读本文件和 `.specify/memory/constitution.md`。
2. 运行 `git status --short --branch`，确认当前分支和未提交变更。
3. 阅读 `README.md` 和与任务相关的 `docs/`、`brand/`、`src/`、`tests/` 文件。
4. 查找 `specs/` 中相关功能的 `spec.md`、`plan.md`、`tasks.md` 和检查清单。
5. 在编码、删除、重构、模型替换或依赖变更前，说明影响范围、涉及文件和验证方式。

现有 Figma 原型和品牌图片用于验证产品结构与视觉方向。它们不能替代功能规格、技术方案和业务验收条件。

## GitHub Spec-Kit SDD

本项目使用 GitHub Spec-Kit 1.5.1 和 Codex skills 进行规格驱动开发。功能开发默认按以下顺序推进：

`speckit-specify → speckit-clarify（需要时）→ speckit-plan → speckit-checklist（需要时）→ speckit-tasks → speckit-analyze（需要时）→ speckit-implement → speckit-converge`

每个功能必须放在 `specs/<编号>-<功能名>/` 下，并至少包含：

- `spec.md`，用户价值、用户场景、需求和成功标准
- `plan.md`，技术方案、数据、接口、边界和风险
- `tasks.md`，按依赖顺序排列的实现任务和完成状态
- `checklists/`，需要需求质量或验收检查时使用

实现前不能用代码替代缺失的规格、方案或任务。需求发生变化时，先更新规格和任务，再修改实现。

## 技术约定

- 运行环境：Node.js，ES modules
- 3D 渲染：Three.js `0.180.0`
- 字体：Allo，现有字体资源位于 `reference/`
- 构建：esbuild，入口脚本位于 `scripts/build.mjs`
- 角色模型：`models/ACT.glb`、`models/CONNECT.glb`、`models/THINK.glb`
- 源代码：`src/`
- 测试：`tests/`
- 品牌资产：`brand/` 和 `reference/`

常用验证命令：

```bash
npm test
npm run build
npm run dev
```

没有规格依据时，不得升级 Three.js、替换 Allo 字体、重新制作角色模型，或删除已有品牌资产和构建产物。

## 品牌与视觉资产

- 优先复用 `brand/` 和 `reference/` 中的现有资产。
- 不得在没有规格依据的情况下重新设计角色形状、配饰语义、颜色关系或 Logo 结构。
- 角色交互必须保持 ACT、CONNECT、THINK 的既定语义和可识别性。
- 3D 效果、动画、配色板和离线页面的修改必须通过截图或可复现的界面检查验证。

## 数据与业务边界

- 企业知识默认留在企业部署范围内，不跨企业共享，不写入个人空间。
- Agent 授权、版本、停用、更新、回滚和知识发布必须可追溯。
- 接入外部模型或 API 时，只管理 NeoLab 所需的接入契约、授权、配额、状态和反馈，不实现推理服务或 Infra 运维。
- 发现需求扩大到个人平台、Agent 开发工具、模型服务或复杂组织系统时，先停在规格阶段并记录边界决策。

## 质量与验证

- 每项需求必须映射到用户场景、验收条件和验证方式。
- 先运行自动化检查，再进行截图、界面或部署验证，并分开记录两类结果。
- 不把构建通过、源代码检查或单元测试通过描述成视觉验收完成。
- 不虚构外部服务、账号权限、模型运行数据、部署结果或未实际执行的验证。
- 每次变更保持规格、方案、任务、代码和验证结果之间的可追溯关系。

## 交付流程

1. 使用 `$speckit-specify` 创建或更新功能规格。
2. 在需要时使用 `$speckit-clarify` 处理高影响歧义。
3. 使用 `$speckit-plan`、`$speckit-tasks` 形成技术方案和任务。
4. 使用 `$speckit-analyze` 检查规格、方案和任务的一致性。
5. 使用 `$speckit-implement` 按任务实现，并在任务文件中更新完成状态。
6. 使用 `$speckit-converge` 对照规格验证实现与验收结果。
7. 提交前检查 `git diff`、`git status`、自动化测试和界面验证记录。

Spec-Kit Git 扩展默认不自动提交。提交必须由当前任务明确检查变更后执行。
