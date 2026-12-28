# Implementation Plan · 029 开发分支自动检查

## Summary

以一份只读工作流验证 `dev` 源码。服务只运行在 GitHub 临时环境。保留通过检查的 Git 提交供后续部署。

## Technical Context

沿用 Node、pnpm、Prisma、PostgreSQL 和 Chrome。锁定安装后核对组件摘要，运行已有格式、静态检查、类型检查和构建命令。启动生产模式官网和品牌预览后，使用隔离的数据库实例执行 Vitest，使用 Playwright 检查官网。专用机性能预算沿用 [018](../018-postgres-prisma/quickstart.md)。

## Constitution Check

按[宪章](../../.specify/memory/constitution.md)保留原生组件、真实依赖和分支边界。当前按用户要求只同步开发源码，镜像与生产部署留待部署阶段。使用只读权限，无新增产品接口或密钥。

## Project Structure

- [需求](spec.md)、[方案依据](research.md)、[运行记录](data-model.md)、[验证方法](quickstart.md)及任务保存在本目录。
- `.github/workflows/ci.yml` 是唯一执行入口。

## Complexity Tracking

单任务串行执行，按步骤定位失败。无自定义编排、镜像仓库或部署插件。
