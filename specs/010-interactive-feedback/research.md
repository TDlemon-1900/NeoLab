# 组件依据

Arc MCP 通过通知、进度、空状态与意见收集检索组件。原始文件以项目指定 CollectUI 注册表回执为准。MCP 文档用于确认使用范围，接口和依赖再与原件核对。

单条 Toast 面向单次成功提示。示例要求连续触发、状态区分和关闭，选用 ToastStack。NotificationCenter 负责回看。原生通知中心按初始数组建立列表，NeoLab 同步读状态、移除事件和新消息。Alert 表达在操作区持续存在的结果。已知工作量使用 Progress，未知时长用 Skeleton。

UndoToast 只对允许恢复的模拟报告生效。ResponseFeedback 记录单条回复的评价，FeedbackMorph 收集针对整个页面的建议。三者使用独立的正式 Arc Pro 条目。保留原生样式与固定英文文案。没有接入外部服务。
