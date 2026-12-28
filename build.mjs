import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  loader: { '.mp3': 'base64' },
  minify: true,
  format: 'iife',
  write: false,
  legalComments: 'inline',
})
const html = read('src/index.html')
  .replace('/*styles*/', () => read('src/styles.css'))
  .replace('/*code*/', () =>
    result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'),
  )
mkdirSync('dist', { recursive: true })
writeFileSync(
  'dist/One-More-Plate.html',
  html + '\n<!--\n' + read('node_modules/three/LICENSE') + '\n-->',
)
