# NeoLab

NeoLab 是面向企业的 Agent 管理与知识平台。

## 本地 Web 开发

使用 `.node-version` 指定的 Node.js 26.15.1 和 `package.json` 指定的 pnpm 11.29.1。在仓库根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
cp -n .env.example .env.local
pnpm dev
```

访问 [本地 Web](http://127.0.0.1:3000/)。016 仅提供用于验证服务端输出和热更新的 NeoLab 标题页，无需启动其他服务。

`.env.local` 仅保存在本机。必填的 `APP_ORIGIN` 为页面元数据提供公共源地址，示例值为 `http://127.0.0.1:3000`。监听端口由启动命令指定，被占用时退出。修改本地配置后重启，生产验证前重新构建。

根目录管理单个 Next.js 应用。`src/app/` 放路由和布局，`src/server/` 放服务端专用配置。后续业务按功能组织，跨模块只调用公开接口。正式应用不直接导入 `brand/` 中的预览实现。Next.js 和类型检查共用 `tsconfig.web.json`，避免品牌打包器继承 Web 编译选项。

## 检查与生产模式

在根目录分别运行 `pnpm typecheck`、`pnpm lint` 和 `pnpm format:check`。停止开发服务后执行 `pnpm build`、`pnpm start`，在同一地址验证生产版本。具体操作见 [016 验收说明](specs/016-fullstack-scaffold/quickstart.md)。

[品牌预览](docs/brand/README.md)使用独立的 npm 依赖。在根目录执行 `npm --prefix brand ci` 和 `npm --prefix brand run dev`，打开 [品牌预览页](http://127.0.0.1:24173/)。正式 Web 无需安装品牌依赖。

## 项目资料

- [项目文档](docs/README.md)汇总产品定位、[设计规范](docs/DESIGN.md)和品牌资料。
- [品牌工程](brand/)包含角色预览、视觉资产和设计系统样稿。运行方式见[品牌预览与素材](docs/brand/README.md)。
- [项目宪章](.specify/memory/constitution.md)规定技术架构、业务边界和交付流程。[AGENTS.md](AGENTS.md)规定代理开发约定。
- [功能规格](specs/README.md)由 [Spec-Kit 原生工作流](.specify/workflows/speckit/workflow.yml)管理。
