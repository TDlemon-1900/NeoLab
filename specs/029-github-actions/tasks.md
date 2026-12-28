# 029 开发分支自动检查

## 准备与基础

- [x] T001 核对 `specs/029-github-actions/spec.md` 的交付范围和远端分支。`dev` 已快进至 `fb3b724`。
- [x] T002 以全新检出验证依赖和 `brand/design/component-sources.json` 登记的官网原件。

## US1 提交后查看结果

- [x] T003 [US1] 在 `.github/workflows/ci.yml` 接入只读检查、生产构建、真实数据库与官网测试，覆盖 SC-001、SC-003。

## US2 确认可用版本

- [x] T004 [US2] 按 `specs/029-github-actions/quickstart.md` 检查触发范围、失败路径与回退说明，覆盖 SC-002。

## 交付

- [x] T005 使用 actionlint 校验 `.github/workflows/ci.yml`，在全新检出核验原件、品牌打包、格式、静态检查、类型与生产构建。

T001、T002 可独立核对，随后按 T003–T005 顺序交付。同一临时环境复用构建，避免重复安装。

推送后以 [GitHub Actions](https://github.com/TDlemon-1900/NeoLab/actions/workflows/ci.yml?query=branch%3Adev) 中对应提交的运行记录为准。
