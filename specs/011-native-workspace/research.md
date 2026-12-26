# 依据与取舍

- [Kiro 官网](https://kiro.dev/)公开的首页 HTML 和配套样式中，demo-showcase 以宽画布容纳产品，浅色衬底和薄内框分出层次，宽屏侧面承载切换控件。借用空间关系，颜色和资产继续使用 NeoLab。未对 Kiro 做实机截图对比。
- Arc MCP 用于定位 SidebarRail。实际断点依据指定注册表回执对应的 sidebar-rail.tsx 和样式，代码以 ResizeObserver 读取 clientWidth。外框 1 px 边线不计入容器内宽。窗口宽度不能直接套用这些数值。
- 该版本没有注入自定义业务视图的接口。原版保留 Northline 及其英文内容。中文定制 Demo 另作可切换的体验，复核入口和筛选语义不变。React Activity 只处理隐藏与恢复，停用隐藏视图的快捷键监听。
