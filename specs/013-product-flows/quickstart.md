# 复现验证

1. 设计稿使用本机 Git 忽略的 `dist/design-source`，其中包含注册表回执、原件、入口及锁定的构建依赖。将 `docs/design/` 的 `workflow-model.ts`、`workflow-showcase.tsx`、`workflow-showcase.css` 复制至该目录，执行 `npm --prefix dist/design-source run build`。
2. 离线打开 `dist/design-source/NeoLab-Design-System.html` 并按下文复查。同步交付稿后执行 `node scripts/check-component-sources.mjs`。
3. 离线打开 `dist/NeoLab-Design-System.html`，点「产品流程」，按[体验说明](../../docs/design/workflow.md)操作。观察常规及减少动效下的焦点、手动拖动并取消、失败重试与放大文字下的按钮可达性。对照工作台、导航和其他章节是否保留。
