# Implementation Plan: 恢复两种预览的品牌资源

**Branch** `dev` · 2026-12-26 · [规格](spec.md)

## Summary

开发请求和离线构建共用 `scripts/build.mjs` 的 `bundle()`。在这里按入口实际引用嵌入原始文件，删除对旧字标的打包依赖，保留旧文件。资源清单与入口失配时明确报出路径。

## Technical Context

使用现有 Node.js、ES modules、esbuild 和 node:test。开发服务仍只提供根页面，离线页通过 file:// 打开。保留完整 SVG 内嵌字体会增加单文件大小，换取原字形与独立分发能力。不加外部请求、存储、依赖或系统安装步骤。

## Constitution Check

方案前后均符合宪章。规格先行，仅涉及品牌预览，原始图片、字体、样式、角色及企业数据边界不变。自动化与浏览器验收分别记录。

## Project Structure

- [调查](research.md) 记录原因和取舍。[资源表](data-model.md) 和 [预览约定](contracts/preview.md) 界定输入与输出。
- `scripts/build.mjs` 统一处理四项资源，重新生成本地 `dist/NeoLab.html`。
- `tests/brand-assets.test.mjs` 在临时目录执行真实构建，核对内嵌内容，避免依赖旧产物。
- 按 [验证步骤](quickstart.md) 检查两个入口，在 [任务](tasks.md) 记录结果。
