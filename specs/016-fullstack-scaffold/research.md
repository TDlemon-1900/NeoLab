# 016 · 技术依据与取舍

本工单沿用[宪章 2.3.1 的 Web 工程基线](../../.specify/memory/constitution.md#web-工程基线)。核心选型已确认，本次没有新增架构选型或替换依赖。

| 问题 | 方案和依据 | 其他方案及取舍 |
| --- | --- | --- |
| 在已有仓库中建项 | 在根目录按 [Next.js 手动安装](https://nextjs.org/docs/app/getting-started/installation)创建单应用。使用 [pnpm 冻结安装](https://pnpm.io/cli/install)复现依赖 | 整套示例模板可能改动现有文档和品牌资源。另建多包工作区会增加维护范围 |
| 如何固定入口 | 依据 [Next.js CLI](https://nextjs.org/docs/app/api-reference/cli/next)给两种模式显式传主机和端口 | 默认端口遇占用可能递增，应用环境文件加载晚于端口选择 |
| 何时检查配置 | 按 [instrumentation](https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation) 在服务就绪前对实际配置执行一次校验。按[环境变量说明](https://nextjs.org/docs/app/guides/environment-variables)隔离私有变量 | 只在页面访问时校验会漏过启动失败场景。将私有值放入公开前缀会进入浏览器包 |
| 如何验证生产模式 | 使用原生构建和生产启动，检查真实 HTTP 响应和静态资源 | [standalone 输出](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)用于后续容器部署，016 不提前制作镜像 |
| 品牌工程如何共存 | [品牌预览](../../docs/brand/README.md)使用独立 npm 锁文件。[本机设计稿依赖](../../brand/design/.gitignore)中有未跟踪文件，正式工程只检查自身源码 | 合并依赖或扫描全仓库会让干净检出依赖本机文件，也可能改写原件 |

编制时本机终端使用 Node.js 24.24.0。实施时先选择项目指定的 Node.js 26 LTS 并确认实际执行版本。依赖可获取性、补丁兼容性和本机性能留待实施验证，不在规格阶段安装或变更环境。
