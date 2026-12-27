# 品牌预览与素材

## 入口

- [主预览](../../brand/index.html)支持角色筛选、拖拽旋转、缩放、漂浮、配饰开关、配色切换和 GLB 导出。
- `brand/coloring/NeoLab-Coloring-Board.html` 是手工染色板。区域归属只在内部填色映射中使用，默认不在原始黑白蒙版上叠加辅助边界，线稿已嵌入页面以支持直接用 `file://` 打开。
- `brand/three/NeoLab-Group-Portrait.html` 是使用主预览真实模型的 Three.js 三角色合照页。
- `brand/logo/NeoLab-Group-Hug-Logo.png` 是当前主品牌合照 Logo，主入口使用 Allo 字体补充 NeoLab 字标。
- `brand/dist/NeoLab.html` 是可离线打开的单文件构建产物。

## 开发

在仓库根目录运行以下命令。

```bash
npm --prefix brand ci
npm --prefix brand run build
npm --prefix brand run dev
```

`npm --prefix brand run dev` 固定在 [http://127.0.0.1:24173/](http://127.0.0.1:24173/) 提供本机品牌预览，并实时按请求重新打包。项目依赖 Three.js 和 Allo 字体，GLB 导出基于 Three.js 的 `GLTFExporter`。

合照页使用浏览器原生模块。在仓库根目录运行 `python3 -m http.server 4173 --directory brand --bind 127.0.0.1`，打开 [三角色合照](http://127.0.0.1:4173/three/NeoLab-Group-Portrait.html)。操作与模型说明见[合照交互](group-portrait.md)。

设计系统样稿的源码和离线构建方式见[组件来源](../design/component-sources.md#在当前机器复查)。历史导出见 [Logo 版本](logo-variants.md)。

## 染色板约定

染色板保留 `brand/logo/NeoLab-Trio-Ink.svg` 作为原始底稿。角色、CONNECT 手臂、ACT 帽子、THINK 耳机和 CONNECT 星镜的语义归属由内部区域映射控制。默认导出不包含辅助边界线，只有手动打开“显示辅助边界线框”时才会加入该图层。
