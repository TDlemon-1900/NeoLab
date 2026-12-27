// 打包成一个可以在 file:// 下离线打开的预览；运行 npm run dev 时重新加载页面即可看到改动。
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const target = 'dist/NeoLab.html';
async function bundle() {
  const { outputFiles } = await build({
    entryPoints: ['src/studio.js'],
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    target: 'es2020',
    legalComments: 'inline',
  });
  let html = await readFile('index.html', 'utf8');
  for (const [path, mime] of [
    ['logo/NeoLab-Group-Hug-Logo.png', 'image/png'],
    ['logo/NeoLab-Allo.svg', 'image/svg+xml'],
    ['reference/trio.png', 'image/png'],
    ['reference/AlloVariable.woff2', 'font/woff2'],
  ]) {
    if (!html.includes(path)) throw new Error(`index.html 未引用待嵌入的资源：${path}`);
    const data = await readFile(path, 'base64');
    html = html.replaceAll(path, `data:${mime};base64,${data}`);
  }
  return html.replace(
    '<script type="module" src="./src/studio.js"></script>',
    () => '<script>' + outputFiles[0].text.replace(/<\/script/gi, '<\\/script') + '</script>',
  );
}
await mkdir('dist', { recursive: true });
await writeFile('dist/THREE-LICENSE.txt', await readFile('node_modules/three/LICENSE'));
await writeFile(target, await bundle());
console.log(target);
if (process.argv.includes('--serve')) {
  const port = 24173;
  createServer(async (req, res) => {
    if (req.url !== '/') return res.writeHead(404).end();
    try {
      const text = await bundle();
      res.writeHead(200, { 'content-type': 'text/html;charset=UTF-8', 'cache-control': 'no-store' });
      res.end(text);
    } catch (e) {
      res.writeHead(500);
      res.end(e.message);
    }
  }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
}

// 角色单文件版：包含全部几何工具，仅依赖 three，不引用本项目路径。
for (const id of ['ACT', 'CONNECT', 'THINK']) {
  await build({
    entryPoints: ['src/characters/' + id + '.js'],
    outfile: 'dist/' + id + '.js',
    bundle: true,
    format: 'esm',
    external: ['three'],
    charset: 'utf8',
    target: 'es2020',
    banner: {
      js:
        '// NeoLab · ' +
        id +
        ' | Three.js r180\n// import create' +
        id +
        ' from "./' +
        id +
        '.js"; scene.add(create' +
        id +
        '());\n// Options: palette (soda, candy, porcelain), bodyColor, eyeColor, accessory, resolution.\n// Root: setAccessoryVisible(boolean), setPalette(name), pose({blink,lift,wave,beat}), react(seconds), actionDuration, createActionClip(), dispose().',
    },
  });
}
