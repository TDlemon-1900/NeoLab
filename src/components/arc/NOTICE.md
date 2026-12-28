# NeoLab 使用的 Arc 原件

以下文件随 NeoLab 应用使用，保留原件内的作者与许可声明。按 [Arc 官方许可](https://uiarc.dev/license)区分免费组件与 Arc Pro。登记日期为 2026-12-28。

## Arc Pro

以下文件及配套素材受 Arc Pro 商业许可约束，排除在 NeoLab 自身的开源许可和本目录的 MIT 许可之外。仅作为应用的一部分提供，使用或提取 Arc Pro 原件须另行遵守原许可。不得作为组件库、模板或独立素材再分发。

| 来源 | 应用内路径 |
| --- | --- |
| [Sidebar Rail](https://arc.collectui.pro/components/blocks/sidebar-rail) V1 | `blocks/sidebar-rail/sidebar-rail.module.css`。中文菜单由 NeoLab 提供，原版 Northline 演示未打入应用 |
| [Liquid Tab Bar](https://arc.collectui.pro/components/liquid-tab-bar) V1 | `liquid-tab-bar/` |
| [Glass Split Signin](https://arc.collectui.pro/components/blocks/glass-split-signin) V1 | `blocks/glass-split-signin/`、随原件提供的 `lib/media.ts` 与仓库下 `public/media/blender/glass-split-signin/`、`public/media/people/sofia-ramirez.svg` |

## Arc UI

其余 Arc 组件和共享依赖保留[上游 MIT 许可](LICENSE)。工作台以[设计稿原件清单](../../../brand/design/component-sources.json)登记的 V1 内容为准。`lib/arc-provider.tsx` 采用清单中 Avatar 的共享版本。注册页采用 [Login 的 Signup Form 变体](https://arc.collectui.pro/components/blocks/login?variant=signup-form)，来源为 [signup-form](https://uiarc.dev/r/v1/signup-form.json) 与 [password-field](https://uiarc.dev/r/v1/password-field.json)。

## 校验

在仓库根目录执行 `sha256sum -c src/components/arc/SHA256SUMS`。摘要覆盖原始 TS、TSX、CSS 和实际使用的媒体。注册表回执与密钥不随项目分发。
