# 029 方案依据

[GitHub 事件](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)支持按推送分支和合并请求目标分支过滤。采用普通合并请求事件及[只读权限](https://docs.github.com/en/actions/reference/security/secure-use)。两个官方动作固定提交。沿用现有 CLI，本阶段不引入镜像发布动作。

[Aceternity 官方原件](https://ui.aceternity.com/registry/3d-card.json)的源码 SHA-256 与[登记值](../../brand/design/component-sources.json)一致。临时检出可恢复相同文件，无需向外部贡献者提供注册表凭证。
