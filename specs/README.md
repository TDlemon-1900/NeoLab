# NeoLab 功能规格

本目录保存 GitHub Spec-Kit 管理的 SDD 产物。每个功能使用独立目录：

```text
specs/<编号>-<功能名>/
├── spec.md
├── plan.md
├── tasks.md
└── checklists/
```

- `spec.md` 描述用户价值、场景、需求和成功标准。
- `plan.md` 描述技术方案、边界、数据、接口和风险。
- `tasks.md` 描述依赖顺序、验收关联和执行状态。
- `checklists/` 只记录需求质量。`requirements.md` 由规格与澄清阶段维护，自定义清单由审查者确认。勾选不代表产品已验收。
- `research.md` 说明取舍，`data-model.md` 和 `contracts/` 分别定义数据及接口，`quickstart.md` 提供复现步骤。业务工单引用 [业务基线](../docs/product/NeoLab-平台业务逻辑与产品定位.md)。

历史工单中的代码路径和验证记录保留当时的目录结构。当前[品牌工程](../brand/)和[设计稿示例](../brand/design/)的使用方式见[项目文档](../docs/README.md)及各工单的 `quickstart.md`。

不要在没有对应规格和任务的情况下直接新增功能代码。
