# Implementation Plan · 016 全栈工程脚手架初始化

**Branch**　`dev`　|　**Date**　2026-12-27　|　**Spec**　[spec.md](spec.md)　|　**状态**　已实施，2026-12-27 [用户验收通过](quickstart.md#用户验收)

## Summary

在现有仓库根目录建立单个 TypeScript 全栈应用。交付范围包括可复现安装、本机开发与热更新、静态检查、启动配置校验、生产构建验证和品牌工程隔离。以一个可直接访问的最小页面串联验证，023 再接入正式官网。

## Technical Context

| 项目 | 016 方案 |
| --- | --- |
| 运行与包管理 | Node.js 26 LTS、pnpm 11.x。T001 确认实际补丁版本，通过 `.node-version`、`packageManager` 和根锁文件固定环境 |
| 语言与框架 | TypeScript 6.0.3，ES Modules、`strict`。Next.js 16.5.3 App Router、React 与 React DOM 19.3.1，Turbopack |
| 页面与模块 | `src/app/` 放根布局与页面。默认服务端组件，根地址直接返回可读 HTML。跨功能模块只通过公开接口调用，首个业务模块落地时再建相应目录 |
| 配置与数据 | Zod 4.x 在服务启动时校验[运行配置](data-model.md)。不要求任何外部服务、业务凭据或数据库 |
| 检查与测试 | TypeScript 类型检查、ESLint Flat Config、Prettier。用真实进程和浏览器确认启动、页面输出、热更新及失败场景。浏览器验证可用 Playwright 执行，不引入模拟服务 |
| 规模和平台 | 本机 Apple Silicon，单应用、单路由。开发和生产模式串行，品牌服务独立。暂不部署 |
| 性能 | 采用 [SC-007 至 SC-009](spec.md#measurable-outcomes) 及[统一计时与内存口径](quickstart.md#性能测量)，下载、安装和首次编译分项记录 |

## Constitution Check

对照[项目宪章 2.3.1](../../.specify/memory/constitution.md)、[设计规范 1.1.0](../../docs/DESIGN.md)及[产品定位](../../docs/product/NeoLab-平台业务逻辑与产品定位.md)。

| 约束 | 规划前核对 | 设计后核对 |
| --- | --- | --- |
| I、IV、V 规格、验收与范围 | 仅创建 016，沿用 `dev` | 用户已确认实施范围和指标。[任务](tasks.md)关联验收编号，自动化证据和浏览器记录分开 |
| II、III 业务与权限 | 工程初始化无需企业数据和用户身份 | 只返回公开工程标识。禁止向浏览器、日志、仓库写入私有配置，验收只用无敏感性的测试标记 |
| VI 设计与品牌 | 保留品牌预览工具链、现有资产与组件原件 | 根目录检查不扫描 `brand/`，应用无品牌预览工程依赖。Aceternity UI 与 Arc UI、Arc Pro 在界面工单接入 |
| VII 模块边界 | 单仓库、单应用、服务端封装配置 | 使用框架原生路由和构建，不创建独立后端、空业务模块或额外编排工具 |

方案与现行宪章一致。2026-12-27 用户确认范围和验收指标，授权实施 016。

## Project Structure

### Documentation (this feature)

[规格](spec.md) → [技术依据与取舍](research.md) → [运行配置](data-model.md)及[本地运行约定](contracts/local-web.md) → [任务拆解](tasks.md) → [验收步骤与记录](quickstart.md)。[需求清单](checklists/requirements.md)只检查规格质量。

### Source Code (repository root)

下表列出确认后拟涉及的文件。保留现有根目录文档和工具配置中与本工单无关的内容。

| 路径 | 职责 |
| --- | --- |
| `.node-version`、`package.json`、`pnpm-lock.yaml` | 运行版本、依赖、[命令入口](contracts/local-web.md) |
| `src/app/layout.tsx`、`src/app/page.tsx`、`src/app/icon.svg` | 文档语言、元数据基准地址与唯一验证页面。B1 首次检查发现浏览器默认图标请求 404。使用已有的 `brand/logo/NeoLab-Trio-Ink.svg` 原样副本作为站点图标，避免运行时依赖品牌工程 |
| `src/instrumentation.ts`、`src/server/env.ts`、`.env.example` | 启动注册、服务端共享校验结果、无密钥的配置示例 |
| `tsconfig.web.json`、`eslint.config.mjs`、`.prettierrc.json`、`.prettierignore` | 严格类型、禁止直接依赖品牌预览代码、格式规则。B2 发现品牌打包器会继承上层默认 TypeScript 配置，改用 Next.js 和类型检查命令显式指定的 Web 配置，避免改变品牌输出 |
| `next.config.ts` | 使用命令所在的项目根目录作为 Turbopack 边界，避免受上层锁文件影响。隔离试跑发现 Next.js 默认生成代理规则和升级指引，显式关闭两项自动写入，保持仓库的 `AGENTS.md` 原样 |
| `.gitignore`、`README.md` | 忽略本地环境文件、构建缓存与生成文件，保留配置示例。补充全新检出的本机启动说明 |
| `brand/` | 仅作对照，保留独立 `package-lock.json`、依赖、端口与离线产物 |

## 验证与风险

1. **环境和安装**　实施时先确认 Node 与 pnpm 实际版本，核对依赖发布及兼容性。若宪章版本无法解析，记录具体包和原因，提交版本调整建议再变更基线。
2. **启动与配置**　开发、生产均显式指定监听地址。按[本地运行约定](contracts/local-web.md)检查正常响应与启动失败。临时错误输入仅用于隔离副本，避免影响已有环境文件。
3. **品牌隔离**　源码检查限定正式工程，另用品牌导入反例检验边界。品牌预览脚本启动时会生成文件，使用独立副本启动或复用已有服务。正式工程操作前后单独核对原件。
4. **验收**　先完成静态、构建及真实进程检查，再进行浏览器、离线页面与性能验证。局部修复只复测相关项目。具体操作、样本量和结果位置见[验收说明](quickstart.md)。
