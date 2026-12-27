# 017 · 本地 Docker 操作约定

以下为待实施的操作接口。工作目录为仓库根目录。保持本机 Docker 上下文，使用 Compose 插件。开发项目名固定为 `neolab`，服务名为 `postgres`。隔离验收在每条命令中使用本轮专用项目名替代 `neolab`，不能混用。

| 操作 | 拟用命令 | 预期结果 |
| --- | --- | --- |
| 校验配置 | `docker compose -p neolab --env-file .env.local config -q` | 有效时退出 0。缺失或空密码时指明变量，非零退出，不输出展开后的配置 |
| 启动或恢复 | `docker compose -p neolab --env-file .env.local up -d --wait --wait-timeout 60` | 仅启动一个服务。等待健康超时或端口冲突时非零退出。首次镜像获取先单独完成 |
| 查看状态 | `docker compose -p neolab --env-file .env.local ps -a` | 可辨别启动、健康、异常与已停止状态，并核对发布地址 |
| 查看日志 | `docker compose -p neolab --env-file .env.local logs --tail 50 postgres` | 可定位服务初始化或启动问题，不回显密码 |
| 宿主机验证 | `psql -X -h 127.0.0.1 -p 15432 -U postgres -d neolab_dev` | 建立真实 TCP 连接，核对当前身份和库名，简单查询返回 1。日常交互使用密码提示，批量测量见[验收步骤](../quickstart.md) |
| 正常停止 | `docker compose -p neolab --env-file .env.local stop` | 释放端口，保留实例与卷 |
| 移除运行实例 | `docker compose -p neolab --env-file .env.local down` | 仅移除本项目容器及默认网络，保留命名卷。再次启动前后比对数据 |

## 边界

- 宿主机固定为 `127.0.0.1:15432`，映射至容器的 `5432/tcp`。Compose 默认项目网络内可通过 `postgres:5432` 寻址。Web 和品牌预览仍分别使用本机 3000、24173。
- 卷逻辑名 `pgdata`，由项目名隔离。仅限 17.x 的挂载点为 `/var/lib/postgresql/data`。普通停止及移除操作不使用删卷选项。
- 初始库 `neolab_dev`，初始化角色 `postgres` 具有管理权限，仅用于本地初始化与本工单验证。后续应用接入须使用单独的最小权限角色。
- 仅显式映射[本地密码](../data-model.md)。宿主机同名变量优先，验收前在当前子进程中排除覆盖。Compose 管理权限可读取容器配置，禁止分享原始环境、完整检查输出或含密码的连接串。
- 使用 Compose 退出码判断编排结果。宿主机认证和读写另行判断。无需新增 API、Web 路由或命令包装脚本。
