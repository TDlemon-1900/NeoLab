# Implementation Plan: 图标系统

## Summary

在原设计稿导航和正文中增加图标系统。选中图形复用相同的 Lucide 组件，真实尺寸卡片作为导出源。继续使用 Arc UI 分段选择器、按钮和 Arc Pro 示例，保留 Aceternity UI 品牌区。

## Technical Context

沿用当前独立设计稿工具链，不给 Three.js 应用新增 React 或依赖。用内联 SVG 和 CSS 画辅助网格。原生单选控件提供方向键、选中状态与文本。浏览器通过 Blob 本地下载 SVG。HTML 在原路径和 dist 下同步交付。

## Constitution Check

通过。只读原始资料与既有品牌，所有示例均为演示。没有改动生产数据、权限或角色模型。先运行自动化检查，再看浏览器截图。

## Project Structure

- `src/styles/icons.css` 暴露图标变量与可复用类，加入 CSS 导出。
- `docs/design/icon-showcase.tsx` 与同名样式保存可编辑的界面示例。图标使用静态导入，避免打包整套库。
- `AGENTS.md` 和 `docs/design/icons.md` 提供入口、规则与来源。项目测试覆盖样式和示例打包。
- `dist/NeoLab-Design-System.html` 是本地离线评审文件，不是角色预览构建目标。

## Complexity Tracking

不做图标绘制编辑器或第二套组件库。Arc 内部专用图形与品牌标识保留各自规则。
