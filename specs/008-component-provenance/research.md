# 资料与接口

Aceternity 的 3d-card 和 Arc 的组件来自当前用户指定的 registry。Arc MCP 检索并核对 slider、bar-chart、progress 与 sidebar-rail 的适用场景。下载的 Registry Item 中声明了官方支持文件 URL。实装源文件优先于其他版本的 MCP 示例。

官方 SidebarRail 没有 items、children、onSelect 或业务注入接口，内部自行管理 Northline 示例。直接用该区块代替中文工作台会失去复核回焦与筛选。把两者明确分开，避免同时注册两个全局快捷键。中文示例原作者的定制及全部原始文件均留在 Git 忽略的构建目录。
