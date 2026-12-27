# NeoLab 图标规范

在离线设计稿的「图标系统」中选中「通知」。先看 20 px 的铃铛和「3 条知识等待验证」放在一起时，读者能否一眼看清消息。再切到 16 px，观察铃舌和钟身之间的留白。打开辅助网格可以检查轮廓和中心线，关闭网格可以判断图形本身的重心。

## 按含义选图

| 用途 | 示例 | 选择依据 |
| --- | --- | --- |
| 导航 | 通知 Bell、知识库 BookOpen、运行记录 History | 同一入口在侧栏和卡片中使用同一图形。收起侧栏后，悬停和键盘聚焦时仍能查看名称。 |
| 操作 | 搜索 Search、下载 Download、删除 Trash2 | 文字写明动作和对象。删除等重要操作要说明后果。 |
| 状态 | 等待中 Clock3、已完成 CircleCheck、已验证 ShieldCheck | 运行结束和来源验证是两个不同的结果，分别配以形状和文字，颜色作补充。 |

完整的 24 枚图标和对应场景见 [交互示例](../../brand/design/icon-showcase.tsx)。保留品牌专用图形与 Arc 组件内置符号。新增通用图标时优先从 Lucide 中选择，减少同义图形。

## 从网格回到界面

使用 `viewBox="0 0 24 24"`，四周各留 1 单位作为绘图参考。线条圆头、圆角连接，默认无填充，描边用 `currentColor`。绘制时先统一同类轮廓和圆角，再比较圆形、方形和斜线图标的视觉重量。虚线仅作参考，保留 Lucide 原始路径。遇到细节挤在一起时优先换用更简洁的图形。

Lucide 的绘图母版以 2 单位为基准。NeoLab 的界面采用 Arc 的 `strokeWidth={1.75}`，线宽随图形等比缩放。下表中的线宽是 SVG 显示后的近似 CSS 像素值。

| 图标尺寸 | 对应变量 | 实际线宽 | 使用位置 |
| --- | --- | --- | --- |
| 16 px | `--icon-sm` | 1.17 px | 按钮文字旁、表格行内 |
| 20 px | `--icon-md` | 1.46 px | 侧栏导航、工具栏、常规卡片 |
| 24 px | `--icon-lg` | 1.75 px | 重点提示、独立状态 |

NeoLab 图文示例间距 8 px。图标尺寸只控制图形。独立图标按钮的外观尺寸、内边距和触摸范围沿用原生实现，保留可见的键盘焦点。由按钮提供动作名称，旁边已有等义文字的 SVG 使用 `aria-hidden="true"`。在浅色和深色背景下，识别操作或状态所需的图形与相邻背景对比度至少 3∶1。把颜色去掉后，用户仍应能判断状态。

## 复用

引入 [图标样式](../../brand/design/icons.css) 后，给内联 SVG 添加 `neo-icon`。默认尺寸为 20 px，使用 `data-size="16"` 或 `data-size="24"` 切换。示例中的图标按钮同时标明下载对象。

```tsx
<Button type="button" variant="ghost" aria-label="下载运行报告" onClick={downloadReport}>
  <Download className="neo-icon" size={20} strokeWidth={1.75} aria-hidden="true" />
</Button>
```

在设计稿中切换尺寸后点击「下载 SVG」，即可取得对应尺寸的矢量图形。下载文件保留 [Lucide 许可](../../brand/design/lucide-LICENSE.txt) 和原始路径。要继承文字颜色，将 SVG 内联到页面。单独打开文件时，颜色由查看器决定。

[展示组件](../../brand/design/icon-showcase.tsx) 和 [展示样式](../../brand/design/icon-showcase.css) 供现有 React 设计稿复用。它们依赖 Arc Button、SegmentedControl、Foundation、设计稿的颜色与排版变量、共享图标样式和 lucide-react 1.96.0。Vite 通过 `?raw` 读取相邻的许可文件。独立设计稿位于 `brand/dist/NeoLab-Design-System.html`，角色预览的 `npm --prefix brand run build` 不生成该文件。

## 依据与取舍

[Cuvii 中文《图标》](https://cuvii.dev/notes/zh/icons/) 和 [英文版](https://cuvii.dev/notes/icons/) 在核对时均标明尚未写完。公开简介提到从 24 × 24 画布出发，用铃铛和实际卡片检验图形，并整理 SVG 规则。这里采用这一展示思路。绘图依据来自 [Lucide 绘图原则](https://lucide.dev/contribute/icons/design-principles) 和 [描边说明](https://lucide.dev/guide/react/basics/stroke-width)，界面尺寸与描边沿用 Arc 约定。操作名称与对比度参考 [Lucide 无障碍说明](https://lucide.dev/how-to/accessibility) 和 [WCAG 2.2 非文本对比度](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)。各组件的原生尺寸示例见[空间布局](../DESIGN.md#空间布局)。
