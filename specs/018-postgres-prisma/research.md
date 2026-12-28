# 018 · 技术依据与取舍

**日期**　2026-12-28。复用[宪章 2.3.1](../../.specify/memory/constitution.md#web-工程基线)和 [017 的交付记录](../017-local-docker/quickstart.md#交付时状态)。方案阶段查阅版本元数据和公开源码。实施后的版本与结果见[验收记录](quickstart.md#验收记录)。

## 上游案例

| 参考项目与版本 | 技术栈与架构 | 复用内容与成本 | 维护与许可 |
| --- | --- | --- | --- |
| [Prisma Examples · 4791e91](https://github.com/prisma/prisma-examples/blob/4791e91b9bb6dded27227c640a67fab165f0a4e0/orm/authjs-nextjs/lib/prisma.ts) | Next.js、TypeScript、Prisma，服务端复用客户端 | 沿用开发热重载时先读缓存的方式，把池与客户端作为一个实例复用。成本低，不引入示例认证栈 | 官方示例，[依赖](https://github.com/prisma/prisma-examples/blob/4791e91b9bb6dded27227c640a67fab165f0a4e0/orm/authjs-nextjs/package.json)早于本项目，[Apache-2.0](https://github.com/prisma/prisma-examples/blob/4791e91b9bb6dded27227c640a67fab165f0a4e0/LICENSE) |
| [Prisma ORM · 7.10.1](https://github.com/prisma/orm/blob/7.10.1/packages/adapter-pg/src/pg.ts#L284-L321) | TypeScript 适配器把查询、事务交给驱动 | 共用一个外部池。明确池的所有者并检查驱动解析结果，适配成本中等 | [官方版本](https://github.com/prisma/orm/releases/tag/7.10.1)，[Apache-2.0](https://github.com/prisma/orm/blob/7.10.1/LICENSE) |
| [node-postgres · pg 8.23.1](https://github.com/brianc/node-postgres/blob/0980cefebe0ae461da8883703be049fe13ca96cf/packages/pg-pool/index.js#L190-L235) | Node.js 驱动、进程内按需建连 | 复用原生借还、排队及超时机制。仅测试进程对真实借出计时，成本低 | 8.x 发布线，[MIT](https://github.com/brianc/node-postgres/blob/pg@8.23.1/LICENSE) |
| [PostgreSQL · REL_17_12](https://github.com/postgres/postgres/tree/REL_17_12/src/bin/pg_dump) | 关系数据库、单库逻辑备份和恢复工具 | 直接使用 017 同版本容器内的工具，另建空库恢复，无常驻备份服务。成本低 | [17 维护线](https://www.postgresql.org/support/versioning/)，[PostgreSQL 许可](https://www.postgresql.org/about/licence/) |

四处来源均未给出与 NeoLab 相同硬件、数据量、查询、并发和计时口径的吞吐、P95/P99、内存或恢复时间，可比结果未知。复用依据为接口和架构匹配度。017 的 0.298 毫秒仅测已建连的常量查询，22.71 MiB 仅测空闲容器，两者均非 018 实测。018 的统一对照方法见[验收步骤](quickstart.md#性能测量)。

## 决策

1. **版本**　遵照宪章，对齐 [CLI](https://registry.npmjs.org/prisma/7.10.1)、[Client](https://registry.npmjs.org/@prisma%2fclient/7.10.1) 和 [适配器](https://registry.npmjs.org/@prisma%2fadapter-pg/7.10.1) 至 7.10.1。CLI 和 Client 声明的引擎范围覆盖 Node 26，适配器声明 `pg ^8.16.3`，候选 [pg 8.23.1](https://registry.npmjs.org/pg/8.23.1)。实施时核对锁文件、编译和实际连接。无需升级 ORM 主版本。
2. **首次迁移**　使用[版本化迁移](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/development-and-production)，首版只建立应用对专用模式的访问授权。当前没有获批业务表。[7.10.1 生成命令](https://github.com/prisma/orm/blob/7.10.1/packages/cli/src/Generate.ts#L116)默认允许无模型，按[生成器约定](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/generating-prisma-client)明确输出路径。先实际验证无模型生成和连接，再用同一客户端的[参数化查询](https://www.prisma.io/docs/orm/v7/prisma-client/using-raw-sql/raw-queries)与[事务](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions)操作隔离表。保留迁移历史，避免用直接推送结构替代迁移。
3. **运行边界**　[CLI 配置](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)加载时提前索取必填连接会影响无库生成。生成、迁移与运行分开提供配置。按[模式权限](https://www.postgresql.org/docs/17/ddl-schemas.html)和[授权范围](https://www.postgresql.org/docs/17/sql-grant.html)区分访问、建表和改写历史的能力，应用只取得明确授权。
4. **池与统计**　沿用[驱动池](https://node-postgres.com/apis/pool)，由持有外部池的一方在退出时关闭。连接数不能替代等待时长。以同一池的借出时间计等待，以[服务端统计](https://www.postgresql.org/docs/17/monitoring-stats.html)交叉检查会话、死锁及缓冲区。暂不引入独立连接代理。
5. **恢复**　使用 [pg_dump 自定义归档](https://www.postgresql.org/docs/17/app-pgdump.html)和 [pg_restore 单事务恢复](https://www.postgresql.org/docs/17/app-pgrestore.html)。[单库备份](https://www.postgresql.org/docs/17/backup-dump.html)不包含集群角色，目标先准备对应角色。只在独立空库恢复本轮可信归档，避免原库覆盖、整卷复制及只比行数。
