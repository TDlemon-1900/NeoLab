# 方案 · 在同一份样稿里验证密度与层级

## 架构

在既有独立 React 样稿中保留 Aceternity 品牌插图与 Arc Pro 持久侧栏。空间演示用 Arc Segmented Control、Line Chart 和 Badge，材质演示用 Arc Button 与 Dialog。优先采用已授权的原始组件和 Foundation 变量。以样稿中真实的容器为准，CSS 容器查询执行列切换，ResizeObserver 读取实际尺寸。通过共享状态联动示例，切换不重置工作台。

## 项目结构

新增 docs/design/layout-showcase.tsx、同名样式、使用说明和 tests/layout.test.mjs。独立设计稿构建目录沿用现有 Vite 环境，临时取得缺少的 Arc 免费组件，仅将自写示例纳入仓库。设计变量随原有 CSS 下载。同步受测单文件到 dist/NeoLab-Design-System.html 和既有预览路径。

## 风险与验证

变量编号不代表固定像素。以实际计算值为准，主题覆盖后的颜色也以最终值为准。图表和对话框检查离线打包、遮罩、文字及焦点行为。新增章节后检查小屏导航、缩放、减弱动效与五档宽度。先自动检查，再分别记录浏览器测试和截图。

## 宪章

遵守现有企业边界与最小变更。只用虚构研发数据，保留品牌、应用依赖与主构建，不操作真实企业知识。
