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

## 本地 PostgreSQL

Web 和品牌预览可独立运行。需要数据库时，先启动 Docker Desktop，在仓库根目录运行 `docker context show`、`docker version` 和 `docker compose version`，确认引擎在本机且 Compose 支持 `up --wait`。宿主机连接使用 PostgreSQL 17 的 `psql` 客户端，无需安装数据库服务。

保留 `.env.local` 中已有的配置。首次使用时将 `.env.example` 中缺少的字段补到本机文件，为 `NEOLAB_POSTGRES_PASSWORD` 设置独立的非空随机值。避免在终端历史、截图和提交中记录密码。终端中的同名变量会优先于文件生效。

首次使用先校验配置并获取镜像。后续直接运行启动命令即可。

```sh
docker compose -p neolab --env-file .env.local config -q
docker compose -p neolab --env-file .env.local pull postgres
docker compose -p neolab --env-file .env.local up -d --wait --wait-timeout 60
```

查看状态和日志，再从宿主机连接。按提示输入本机数据库密码。连接后执行 `SELECT current_database(), current_user, 1;`，应返回 `neolab_dev`、`postgres` 和 `1`。输入 `\q` 退出。初始化角色 `postgres` 仅用于本地管理与验证。

```sh
docker compose -p neolab --env-file .env.local ps -a
docker compose -p neolab --env-file .env.local logs --tail 50 postgres
psql -X -h 127.0.0.1 -p 15432 -U postgres -d neolab_dev
```

日常结束执行 `docker compose -p neolab --env-file .env.local stop`。下次使用上面的启动命令恢复。需要重建容器时，先执行 `docker compose -p neolab --env-file .env.local down`，再启动并检查连接。这两种操作均保留 `neolab_pgdata` 卷。删除数据卷会丢失库内数据。

涉及重建或故障测试时，按 [017 验收步骤](specs/017-local-docker/quickstart.md) 使用独立的项目名、配置和卷，固定端口必须空闲。只清理本轮创建的验收资源。

| 现象 | 处理方式 |
| --- | --- |
| 无法连接 Docker 引擎 | 启动 Docker Desktop，确认当前上下文连接本机，再运行 `docker version` 检查服务端 |
| 15432 已占用 | 用 `lsof -nP -iTCP:15432 -sTCP:LISTEN` 确认原进程，保留无关服务。端口释放后重试 |
| 密码字段缺失或为空 | 检查 `.env.local` 和终端同名变量，补齐非空值后用 `config -q` 校验。避免分享完整配置输出 |
| 显示健康但认证失败 | 首次初始化后，修改配置文件不会更新卷中的密码。恢复与原库匹配的配置，重新连接验证，保留原卷 |

## 检查与生产模式

在根目录分别运行 `pnpm typecheck`、`pnpm lint` 和 `pnpm format:check`。停止开发服务后执行 `pnpm build`、`pnpm start`，在同一地址验证生产版本。具体操作见 [016 验收说明](specs/016-fullstack-scaffold/quickstart.md)。

[品牌预览](docs/brand/README.md)使用独立的 npm 依赖。在根目录执行 `npm --prefix brand ci` 和 `npm --prefix brand run dev`，打开 [品牌预览页](http://127.0.0.1:24173/)。正式 Web 无需安装品牌依赖。

## 项目资料

- [项目文档](docs/README.md)汇总产品定位、[设计规范](docs/DESIGN.md)和品牌资料。
- [品牌工程](brand/)包含角色预览、视觉资产和设计系统样稿。运行方式见[品牌预览与素材](docs/brand/README.md)。
- [项目宪章](.specify/memory/constitution.md)规定技术架构、业务边界和交付流程。[AGENTS.md](AGENTS.md)规定代理开发约定。
- [功能规格](specs/README.md)由 [Spec-Kit 原生工作流](.specify/workflows/speckit/workflow.yml)管理。
