# 方案

在独立设计稿入口数据展示和工作台之间追加 #feedback。沿用 Arc Foundation、现有字号、密度与色板，更新文档和摘要。保留原始回执和受许可文件在忽略目录。仅改与反馈相关的页面组合、测试、离线构建和验收记录，不改企业产品代码和根项目依赖。

| 场景 | 原始组件 | 本地行为 |
| --- | --- | --- |
| US1 任务与通知 | Progress、Alert、Badge、ToastStack、NotificationCenter | 本地计时、模拟网络中断、继续或终止、回看与管理已读 |
| US2 内容与纠错 | Skeleton、EmptyState、SegmentedControl、Input、Button、Dialog | 复现情境、下一步、字段校验、确认重置 |
| US3 归档与意见 | Arc Pro UndoToast、FeedbackMorph、ResponseFeedback | 移出与恢复、意见回执和回答评价 |
| US4 交付 | 基础设计变量及已登记组件 | 自动测试、字节核对、离线实操与独立审查 |

计时器随暂停、失败、取消、重置、完成清理。可逆动作直接生效，其余结果等本地状态完成再展示。常驻结果在操作区内可查，弹窗放弃无副作用，焦点返回。界面验收与代码、构建结果分开。
