# Tasks: 图标系统

- [x] T001 记录 specs/003-icon-system/research.md 的来源和风险。
- [x] T002 [US1] 在 src/styles/icons.css 和 docs/design/icon-showcase.tsx、icon-showcase.css 建立图标映射及交互展示。
- [x] T003 [US2] 在 docs/design/icon-showcase.tsx 实现图形同步、键盘操作及导出，验证结果与预览一致。
- [x] T004 [P] [US3] 补充 AGENTS.md 与 docs/design/icons.md，标明原文状态和权威依据。
- [x] T005 [US3] 集成到 dist/NeoLab-Design-System.html，更新原路径与 CSS 导出，增加 tests/icons.test.mjs。
- [x] T006 在本文件记录构建测试和界面验证。

FR-001 对应 T002，FR-002 对应 T003，FR-003 对应 T004、T005。T002、T003 与 T004 可并行，合并后执行 T005、T006。

## 验证记录

自动化检查通过。项目 `npm test` 共 27 项通过，角色应用在临时目录执行 `npm run build` 成功。独立设计稿通过 TypeScript 检查、打包和内嵌资源检查。两份交付 HTML 与受测文件逐字节一致，SHA-256 为 `542e6fa328494e18e451401798a47d199d2e5abc860b90c348124ac7b61816cf`。

- SC-001 在 Chrome 离线环境逐个核对桌面端 24 枚图标，图形各不相同，选项、网格和卡片的路径一致。默认显示通知、20 px，网格开启。
- SC-002 在 320、390、768、1024、1440 px 检查切换、键盘、明暗主题与横向溢出。16、20、24 px 的 ShieldCheck 下载文件与预览的尺寸、视口、路径及描边一致，许可已内嵌。320 和 1440 px 下用回车下载 Bell 并独立渲染，网格及主题按钮均为 44 × 44 px，聚焦外框为 2 px。选中项与状态图标配色的最低对比度为浅色 5.58∶1、深色 6.65∶1。
- SC-003 无外部请求及页面报错。回归检查覆盖原有字号、阅读试排、复制、导航、筛选、主题及 CSS 导出。独立审查核对了交付内容和界面证据。按审查建议缩短说明并保留完整的数字与单位，更新后复测五档宽度图标交互，复看 320、390 px 截图，原断行问题已解决。

资料限制仍在。Cuvii 中英文页均未提供完整正文，全文研读未完成。公开简介、外部标准和项目决策分别记录在 [资料核对](research.md) 和 [图标规范](../../docs/design/icons.md) 中。
