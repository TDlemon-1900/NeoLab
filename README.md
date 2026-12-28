# NeoLab

NeoLab 是面向企业的 Agent 管理与知识平台。

## 本地 Web 开发

使用 `.node-version` 指定的 Node.js 26.15.1 和 `package.json` 指定的 pnpm 11.29.1。在仓库根目录执行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm exec prisma generate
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

## 服务端数据库

公开页面只依赖 `APP_ORIGIN`。生成客户端无需连接数据库。每次检出或更改 `prisma/schema.prisma` 后执行 `pnpm exec prisma generate`。生成目录不入库。

只有需要接入日常库时才执行以下初始化。确认 `docker context show` 指向本机，按上节启动 PostgreSQL。先在 `psql` 中核对 `SELECT current_database(), current_user;`、`\du neolab*` 和 `\dn+ neolab`。目标须为 `neolab_dev`。同名角色或模式若不属于本项目，先核实归属，保留原对象。

```sh
docker compose -p neolab --env-file .env.local exec -T postgres \
  psql -X -v ON_ERROR_STOP=1 -U postgres -d neolab_dev < prisma/bootstrap.sql
```

该操作只准备角色和专用模式，可以重复执行。遇到已有权限冲突时会中止并保留原状。若提示应用角色持有迁移历史权限，先核对并纠正该表的误授权，再重新初始化。首次创建后，在交互式 `psql` 会话分别执行 `\password neolab_migrate` 和 `\password neolab_app`，为两个角色各设置一个独立随机密码。复用已有角色时保留原密码。

| 本机配置 | 变量和格式 |
| --- | --- |
| `.env.local` | `DATABASE_URL=postgresql://neolab_app:<编码后的应用密码>@127.0.0.1:15432/neolab_dev` |
| `.env.migrate.local` | `MIGRATION_DATABASE_URL=postgresql://neolab_migrate:<编码后的迁移密码>@127.0.0.1:15432/neolab_dev?schema=neolab` |

将上述占位符替换为实际密码，保留字按 URL 规则百分号编码。两个配置文件权限设为 `0600`。迁移命令优先使用当前进程显式传入的迁移变量。日常 Web 进程不提供迁移凭据。配置好后运行以下命令。

```sh
pnpm exec prisma migrate deploy
pnpm exec prisma migrate status
```

首版仅授权应用使用 `neolab` 模式，后续业务表和相应授权随迁移一起创建。服务端通过 `src/server/db.ts` 的 `getDatabase()` 访问 Prisma Client，按进程复用连接，不逐请求断开。历史失败时先核对实际结构与迁移记录，保留已有卷和数据。已执行的迁移不回改。仅在独立、可丢弃的开发库和影子库上生成新迁移。

### 隔离验证与恢复

先启动本机 Docker，按 017 取得镜像，并完成上面的安装与客户端生成。读写与故障验证还需保持 Web 和品牌预览运行。在根目录按需单独执行。

```sh
pnpm exec vitest run tests/database/access.test.ts
pnpm exec vitest run tests/database/restore.test.ts
```

每个文件单独创建带随机标识的本机 Compose 项目、连接和卷，配置来自 `compose.yaml`。验收无需提供日常数据库的密码。访问测试会在隔离项目中停启和重建服务。恢复测试用镜像内的 `pg_dump -Fc` 将隔离数据备份到仓库外私有临时目录。只向本轮独立项目中用 `template0` 预建的空库恢复，先核对项目归属、摘要和 `pg_restore --list`，再用 `pg_restore --single-transaction --exit-on-error` 保留所有者和授权。

错误目标、损坏归档或命令失败会使对应操作停止。恢复成功后比对内容、约束、权限、迁移和序列，再以应用身份写入并读回。测试退出时回收专用卷和临时归档。如遇强制中断，先核对项目标签和对应临时目录，只清理本轮资源。详见 [018 验收记录](specs/018-postgres-prisma/quickstart.md)。

性能验收单独运行 `pnpm exec vitest run tests/database/performance.test.ts --reporter=verbose --silent=false`。预留约 51 分钟，期间保持本机唤醒，避免其他负载测试和构建。命令会输出临时样本目录，保留各轮的汇总、原始计时、执行计划和容器资源记录。

## 检查与生产模式

在根目录分别运行 `pnpm typecheck`、`pnpm lint` 和 `pnpm format:check`。停止开发服务后执行 `pnpm build`、`pnpm start`，在同一地址验证生产版本。具体操作见 [016 验收说明](specs/016-fullstack-scaffold/quickstart.md)。

[品牌预览](docs/brand/README.md)使用独立的 npm 依赖。在根目录执行 `npm --prefix brand ci` 和 `npm --prefix brand run dev`，打开 [品牌预览页](http://127.0.0.1:24173/)。正式 Web 无需安装品牌依赖。

## 项目资料

- [项目文档](docs/README.md)汇总产品定位、[设计规范](docs/DESIGN.md)和品牌资料。
- [品牌工程](brand/)包含角色预览、视觉资产和设计系统样稿。运行方式见[品牌预览与素材](docs/brand/README.md)。
- [项目宪章](.specify/memory/constitution.md)规定技术架构、业务边界和交付流程。[AGENTS.md](AGENTS.md)规定代理开发约定。
- [功能规格](specs/README.md)由 [Spec-Kit 原生工作流](.specify/workflows/speckit/workflow.yml)管理。
