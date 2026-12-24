# NeoFuture

NeoFuture 的 ACT、CONNECT、THINK 三角色互动预览与品牌素材工作区。

## 入口

- `index.html` 是主互动预览。支持角色筛选、拖拽旋转、缩放、漂浮、配饰开关、配色切换和 GLB 导出。
- `brand/coloring/NeoFuture-Coloring-Board.html` 是手工染色板。区域归属只在内部填色映射中使用，默认不在原始黑白蒙版上叠加辅助边界，线稿已嵌入页面以支持直接用 `file://` 打开。
- `brand/three/NeoFuture-Group-Portrait.html` 是使用主预览真实模型的 Three.js 三角色合照页。
- `brand/logo/NeoFuture-Group-Hug-Logo.png` 是当前主品牌合照 Logo，主入口使用 Allo 字体补充 NeoFuture 字标。
- `dist/NeoFuture.html` 是可离线打开的单文件构建产物。

## 开发

```bash
npm install
npm test
npm run build
npm run dev
```

`npm run dev` 会在 `http://127.0.0.1:5173/` 提供主预览，并实时按请求重新打包。项目依赖 Three.js 和 Allo 字体，GLB 导出基于 Three.js 的 `GLTFExporter`。

## 染色板约定

染色板保留 `brand/logo/NeoFuture-Trio-Ink.svg` 作为原始底稿。角色、CONNECT 手臂、ACT 帽子、THINK 耳机和 CONNECT 星镜的语义归属由内部区域映射控制。默认导出不包含辅助边界线，只有手动打开“显示辅助边界线框”时才会加入该图层。
