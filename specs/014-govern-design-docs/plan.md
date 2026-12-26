# 014 · 文档管理方案

## Summary

设计细节集中在 DESIGN.md，开发规则合并到 .specify/memory/constitution.md。AGENTS.md 仅引导 Codex 读取这两份文件，项目模板在各阶段提供操作提示。收口从工单的任务记录检查版本和实际文件。

## Technical Context

本机 Spec-Kit 1.5.1、Bash、Node ES modules、Markdown。沿用 dev 分支与本机 feature.json，独立验证放临时目录。没有账号、服务和运行时改动。

## Constitution Check

落实 I、IV、V，宪章增加双文档管理，其他原则保持。无外部上传、无企业数据、无视觉改动。创建、更新、例外、退役、恢复均关联编号工单。

## Project Structure

- DESIGN.md 为设计选择与数值的入口，引用 docs/design 和共享样式。AGENTS.md 仅为发现入口，宪章和设计文档各自记录版本、日期与最后变更工单。
- .specify/memory/constitution.md 与 .specify/templates/overrides/ 负责制度与生成，保留技能和内置文件。
- scripts/check-governance.mjs、package.json 与 tests/governance.test.mjs 验证相互引用、工单记录和模板生成，复用 npm test。见 [验证路径](quickstart.md)。

## Complexity Tracking

无新依赖。使用项目模板替代修改分发脚本。登记在原有任务记录，避免另建文档副本。自动检查不推断设计语义。

## 规范影响

- .specify/memory/constitution.md　更新。整合代理开发约定及治理，保留原生宪章位置与批准日期。
- DESIGN.md　更新。首次汇总设计基线，细节与行为接受来源核对。
