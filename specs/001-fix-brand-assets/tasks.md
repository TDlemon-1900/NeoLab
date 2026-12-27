# Tasks: 恢复预览页品牌资源

## Phase 1 · 准备

- [X] T001 对照 `index.html`、`brand/logo/` 和 `reference/AlloVariable.woff2` 确认原件与字体来源（FR-003）。

## Phase 2 · 共享构建

- [X] T002 在 `tests/brand-assets.test.mjs` 通过隔离构建复现遗漏，验证内嵌资源与源文件相同（FR-001、FR-002、FR-003）。
- [X] T003 按 [data-model.md](data-model.md) 的 Asset.path 和 Asset.mime 修正 `scripts/build.mjs`，覆盖两个入口，失配时报出路径（FR-001、FR-002）。
- [X] T004 运行 `npm test` 与 `npm run build` 生成并核验 `dist/NeoLab.html`（FR-003）。

## Phase 3 · US1 开发预览 (P1)

- [X] T005 [P] [US1] 在开发服务首开、刷新后对照 `index.html` 检查页眉、字体与原稿开关（FR-001、FR-003、SC-001、SC-002）。

## Phase 4 · US2 离线演示 (P1)

- [X] T006 [P] [US2] 仅复制 `dist/NeoLab.html` 至空目录，断网核对页眉、字体与原稿开关（FR-002、FR-003、SC-001、SC-002）。

## Phase 5 · 交付

- [X] T007 检查差异，在 `specs/001-fix-brand-assets/tasks.md` 分开记录自动化与界面验收（SC-001、SC-002）。

## Dependencies & Implementation Strategy

T001 → T002 → T003 → T004 → (T005、T006) → T007。两种入口共用一次修复，先恢复开发预览，再确认独立分发。自动化通过后，开发服务检查与断网副本检查可在独立浏览器上下文并行进行。

## 2026-12-26 验收记录

**自动化检查** · 新测试在旧构建上因缺少合照失败，修复后 `npm test` 通过 23/23，`npm run build` 成功。四项资源与原件一致。开发根页面与离线文件逐字节相同。在临时目录故意改错字标引用，构建失败并指出缺失路径。差异检查通过。

**界面检查** · Chrome 159，1280 × 800，设备像素比 2。开发预览首次打开、刷新、空目录单文件断网打开三次均显示完整合照和字标，无加载错误。三次页眉左上角 340 × 96 区域截图与源码页完全一致。断网对照请求返回 ERR_INTERNET_DISCONNECTED，离线页只读取自身。两个入口的 GLB 英文均由 Allo Variable 渲染，“看原稿”均可显示和关闭。
