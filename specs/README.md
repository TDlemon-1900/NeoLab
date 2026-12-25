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
- `checklists/` 保存需求质量或实现验收检查清单。

不要在没有对应规格和任务的情况下直接新增功能代码。
