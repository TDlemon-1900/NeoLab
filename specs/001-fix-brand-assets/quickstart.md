# 验证步骤

在仓库根目录执行 `npm --prefix brand ci` 安装预览依赖，再运行 `npm --prefix brand run build`。确认构建生成 `brand/dist/NeoLab.html`。

1. 运行 `python3 -m http.server 4173 --directory brand --bind 127.0.0.1`，用 Chrome 打开 http://127.0.0.1:4173/index.html 作为原始页面基准。
2. 另开终端运行 `npm --prefix brand run dev`。用相同窗口尺寸打开 http://127.0.0.1:24173/ 并刷新，核对页眉合照与字标，检查网络面板无图片加载错误。
3. 只复制 `brand/dist/NeoLab.html` 到空目录，在无缓存、断网的浏览器中直接打开。确认页眉与基准一致，无额外资源请求。
4. 在两个入口分别确认“导出 GLB”中的英文使用 Allo Variable，并点两次“看原稿”按钮，确认原稿能显示和关闭。
