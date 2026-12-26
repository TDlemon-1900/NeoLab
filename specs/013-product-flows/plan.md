# 方案

仅在 dev 的独立样稿中扩展 docs/design、dist/design-source 入口、来源清单及测试，复用原依赖，不改主构建。入口新增 #flows。用 Arc Stepper 表达演练进度、RadioCards 选择组与分级、Dialog 确认、Switch 模拟失败、Timeline 查看事件，Arc Pro SlideToConfirm 用于回滚且提供普通按钮替代。Arc Pro ReleaseReadiness 完整独立展示，头像通过已有 ArcProvider 指向本机资源，官方英文与布局保持不变。

流程为本地单会话样例。输入由视图持有，纯函数确定允许的状态变化与事件，等待有明确的禁用状态。确认前取消不执行。不扩展到审批链、账户系统、真实知识内容或 API。每次切换起点隔离未完成的操作。保留其他章节、密度和主题。验证依据为项目业务文档、注册表、状态测试、离线 Chrome 交互、界面检查和独立审查。
