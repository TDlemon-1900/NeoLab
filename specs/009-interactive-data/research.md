# 组件选择依据

通过 Arc MCP 核对组件接口，再依据实际注册表内容确认文件和依赖。复用已有的 LineChart、BarChart、SegmentedControl、SearchField、Drawer 与反馈组件。其余增量见[组件来源](../../docs/design/component-sources.md)。日期选择器所需 Calendar 采用同一指定注册表里的版本，避免跨版本 Button 参数差异。

历史记录需要排序和勾选，选用只读 SortableDataTable。额度试算需要编辑、取消和选区，用 Arc Pro DataGrid 单独呈现。NeoLab 负责两者各自的数据、作用域和业务反馈。原生控件未开放的英文标签予以保留。
