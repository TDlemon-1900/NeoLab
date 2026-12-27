# 017 · 技术依据与取舍

沿用[项目宪章 2.3.1](../../.specify/memory/constitution.md#开发与交付环境)的本机 Web、Compose、PostgreSQL 17 和数据卷方案。016 只约定了 017–022 的共同范围。本次提议先用一项可真实读写的服务验证本地容器环境。

## 现有实现

2026-12-27 查阅以下公开仓库。版本栏为参考版本或配置文件的 Git 对象短标识。仅复用运行模式，不复制项目代码或示例密码。

| 参考文件 | 版本与许可 | 技术与可复用部分 | 取舍及适配成本 |
| --- | --- | --- | --- |
| [Docker Awesome Compose](https://github.com/docker/awesome-compose/blob/master/nginx-golang-postgres/compose.yaml) | `2e662b9f04`，CC0-1.0 | Nginx、Go、PostgreSQL，以健康状态协调依赖 | 借用就绪条件，适配成本低。示例跨主版本浮动，卷路径按 17 的官方约定确定 |
| [Umami](https://github.com/umami-software/umami/blob/master/docker-compose.yml) | `57914540d0`，MIT | Web 与 PostgreSQL 15，命名卷、按库和用户探测 | 借用单库布局，适配成本低。宿主机访问另设回环映射，凭据从本机提供 |
| [Plausible CE](https://github.com/plausible/community-edition/blob/v3.2.2/compose.yml) | v3.2.2，编排仓库 MIT | PostgreSQL 16 和 ClickHouse 分开存储，分别判断健康 | 借用项目卷的生命周期管理，无需引入分析库，避免额外驻留进程 |
| [Supabase](https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml) | `8515e924b3`，Apache-2.0 | 多服务共用数据库，区分连接身份与服务依赖 | 整体移植需额外角色、脚本和常驻服务。017 仅借用分开验证依赖与身份的做法 |

以上项目技术栈、负载与版本不同，所查编排文件未提供同硬件下的启动、查询、CPU 或内存数据。没有可比的性能排名。017 使用上游维护的官方镜像，减少自建镜像维护；实施时核对 17.x 补丁、架构、摘要和更新说明。性能只按本机样本判定。

## 具体决策

| 决策 | 原因与替代方案 |
| --- | --- |
| 仅启动 PostgreSQL | 空的编排文件无法验证真实网络和数据恢复。全套依赖同时加入会混合各服务的故障和资源成本，缓存等后续单独确认 |
| 固定主版本、补丁与摘要 | [官方镜像说明](https://github.com/docker-library/docs/blob/master/postgres/README.md)中 17 及更早版本的默认数据目录为 `/var/lib/postgresql/data`。避免采用 18 起的父目录挂载习惯。使用[命名卷](https://docs.docker.com/engine/storage/volumes/)保留数据，不把数据目录写入工作树 |
| 命令显式指定本地配置 | [Compose 插值规则](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)中，宿主机同名变量优先，默认文件为 `.env`。使用 `--env-file .env.local` 并只传入所需值。检查配置使用静默模式 |
| 仅发布本机固定入口 | [端口发布](https://docs.docker.com/engine/network/port-publishing/)省略主机地址会扩大监听范围。15432 避开常见本机 5432，冲突时保留原进程 |
| 健康、身份与数据分别确认 | [官方入口脚本](https://github.com/docker-library/postgres/blob/master/docker-entrypoint.sh)初始化临时实例仅监听本地套接字，健康检查应明确使用 TCP。[pg_isready](https://www.postgresql.org/docs/17/app-pg-isready.html)无需正确凭据也可返回就绪，需额外用[宿主机客户端](https://www.postgresql.org/docs/17/app-psql.html)认证并查询 |
| 空卷与已有卷分开验证 | 初始化密码只对空数据目录生效。保留原卷、恢复匹配配置即可排除误改。常规[移除实例](https://docs.docker.com/reference/cli/docker/compose/down/)保留命名卷，重新[启动并等待健康](https://docs.docker.com/reference/cli/docker/compose/up/)后检查原记录 |
| 分开统计资源 | [Docker CLI 统计](https://docs.docker.com/reference/cli/docker/container/stats/)在 Linux 上扣除部分文件缓存。容器内存与 016 的宿主机 RSS、整台 Docker 虚拟机内存口径不同，不能直接相加 |
