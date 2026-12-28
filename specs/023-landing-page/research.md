# 023 · 依据与取舍

**日期**　2026-12-28　|　**基线**　`a261c5c`、[宪章 2.3.1](../../.specify/memory/constitution.md#web-界面架构)、[设计规范 1.1.0](../../docs/DESIGN.md#首屏)、本机设计稿 v1.12.1

## 1. 从企业访客的问题组织官网

**决定**　保留样稿首屏及紧随其后的宽幅工作台展示。用研发部「生成回归用例」说明完成、复核和采纳的区别。产品能力回答可用版本、结果复核和知识生效三个问题。

**依据**　[企业版范围](../../docs/product/NeoLab-平台业务逻辑与产品定位.md#2-企业版)、[设计规范](../../docs/DESIGN.md)和[展示页说明](../../docs/design/visual-finish.md)。已在 Chrome 159 查看旧稿 1440 × 900、390 × 844、320 × 700 的首屏。桌面左文右图，窄屏上文下图，下一节为浅色衬底上的工作台。两份离线文件 `brand/design/NeoLab-Design-System.html` 和 `brand/dist/NeoLab-Design-System.html` 的 SHA-256 同为 `5e4eb354b3d04c62aa7ba1d4243a345a70041500bb153513a5eef9df4be6f5b4`。这些观察只针对现有设计稿。

**取舍**　样稿含 13 个演示章节和默认的 Northline 英文示例。官网只提取与访客任务相关的构图与公开信息，无需加载整份 7,341,674 字节的离线文件或后台依赖。

## 2. Aceternity UI 原件与公开仓库

**决定**　只选已核验的 [3D Card](https://ui.aceternity.com/components/3d-card-effect)。本机 `brand/design/registry/3d-card.json` 的 `files[0].content` 与 `brand/design/src/components/ui/3d-card.tsx` 逐字节相同，摘要符合[来源清单](../../brand/design/component-sources.json)的 `registry.3d-card`，构建模块清单包含此路径。

| 对象 | 核对结果 | 正式工程处理 |
| --- | --- | --- |
| `@aceternity/3d-card` | SHA-256 `ec2f994a294aa81bb10d8a4a8512e1d9d90acdccf2fb1c8eadf83874c5be34e8` | 按[原件恢复约定](contracts/landing.md#组件原件)独立恢复同一字节流 |
| 公开接口 | `CardContainer`、`CardBody`、`CardItem`。内部使用鼠标事件、React 和 `@/lib/utils` | 保留 `py-20`、`w-96 h-96`、200 ms 过渡及移出复位。两层仅传入原生 `translateZ` |
| 依赖 | 样稿的 `@/lib/utils` 转导 `cn@0.5.2`，属项目适配 | 补正式路径映射并锁定版本。该卡片无需 Three.js、Motion 或 Arc |
| 授权 | [Aceternity 的免费组件使用说明](https://ui.aceternity.com/guides/free-vs-all-access)区分产品使用和组件源文件再分发 | 本项目为公开仓库。忽略原件与私有回执，保留公开来源、摘要和恢复步骤。凭据仅供本机获取 |

**取舍**　[组件来源说明](../../docs/design/component-sources.md)已区分原生卡片和项目编排。Hero Sections、Bento Grid、Resizable Navbar 只列为设计参考。页头、锚点、按钮、预览及页脚采用项目语义结构，避免将未取得的组件或仿写代码标为原件。

## 3. 样式与资产

**决定**　按样稿仅加载 [Tailwind 主题与工具类](https://tailwindcss.com/docs/preflight#disabling-preflight)，正式工程采用 [PostCSS 集成](https://tailwindcss.com/docs/installation/using-postcss)，保留原生工具类。品牌衍生资源按页面实际字形与展示宽度准备。

**依据**　合照原图 1536 × 1024、1,132,864 字节，Allo 原字体 953,628 字节。两者分别与样稿 `logo.png` 和 `allo.woff2` 一致，原文件均大于对应首屏预算。Allo 与本机 `allo-font` 包中的同名字体摘要一致。核对[字体来源](https://allo.joshpuckett.me/)和 [OFL 条款](https://openfontlicense.org/open-font-license-official-text/)，衍生字体随附版权和许可，遵守保留名称约束。

**取舍**　合照导出保留透明度的响应式图像，Allo 只携带字标所需字形及轴，中文按实际文案裁剪。单独记录可重现的生成参数。直接加载完整字体、原图或全量样稿会占用首屏预算。样稿的 `brand/design/` 私有目录不作为正式构建依赖。

## 4. 路由、回归与测量

**决定**　沿用[一期调整顺序](../018-postgres-prisma/tasks.md)，采用[服务端页面与局部客户端组件](https://nextjs.org/docs/app/getting-started/server-and-client-components)。`/` 静态提供公开内容和[分享元数据](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)。入口联调先后依赖 025、027。没有可用目的地时显示预览动作。

**依据**　当前 `src/app/page.tsx` 只有字标，`src/app/layout.tsx` 已设置 `metadataBase`。[018 停机回归](../../tests/database/access.test.ts#L267)把整个主标题固定为 NeoLab。实施时同时更新该断言，保留对响应码、品牌与公开主内容的检查。

**取舍**　不为更换按钮把账号查询引入静态首页。分开记录本地实验、上线后[真实用户指标](https://web.dev/articles/vitals)及 [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) 人工检查。公开资料提供测量定义，项目预算和实测结论以本单为准。
