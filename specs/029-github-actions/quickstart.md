# 029 验证方法

1. 打开 [GitHub Actions](https://github.com/TDlemon-1900/NeoLab/actions/workflows/ci.yml)，选择 `dev` 最新推送。手动复验时选 `Run workflow` 和 `dev`。
2. 核对提交号、依赖与原件、格式、静态检查、类型、生产构建、数据库集成和官网浏览器用例。失败时从首个失败步骤定位原因。
3. 如需撤销普通提交，在 `dev` 执行 `git revert <提交号>` 并推送到 `origin dev`。涉及数据库变更时单独核对[恢复条件](../018-postgres-prisma/quickstart.md)。
