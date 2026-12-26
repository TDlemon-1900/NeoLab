# Implementation Plan: 中文排版与阅读体验

## Summary

以现有 NeoLab 单文件设计稿为界面入口，在仓库沉淀独立样式和使用规范。规格 [spec.md](spec.md)。

## Technical Context

保留 Node.js 和 ES modules 应用，不引入生产依赖。预览沿用原独立 React 样稿、Aceternity UI 的品牌组件、Arc UI 的按钮与分段控件及 Arc Pro 侧栏。通过原预览打包器内联共享 CSS，导出同源样式。示例用虚构研发记录。无后端、账号或业务状态持久化。

## Constitution Check

规格和原型分开，工作台只展示企业研发场景。复用既有品牌与已取得的组件，不发布第三方组件源文件。现有应用预览、构建脚本和模型不变。交付前分开记录自动检查与浏览器验收。

## Project Structure

- `src/styles/typography.css` 提供字号、字距、行距和语义选择器。以无单位行高和相对字号适配浏览器偏好。
- `docs/design/typography.md` 说明取舍、接入和验收，`AGENTS.md` 提供入口。
- `dist/NeoLab-Design-System.html` 为独立离线评审文件，同步到既有样稿路径。导出 CSS 与仓库基线一致。此文件不由三角色构建脚本生成。
- `tests/typography.test.mjs` 验证 CSS 能打包、桌面与窄屏字号契约。断行与可读性由浏览器另验。

## Complexity Tracking

不增加全局 reset、排版库或自动改写用户输入的脚本。浏览器缺少增强属性时保持自然断行与原文字。离线图文仅保存本地。
