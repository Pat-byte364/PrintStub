import fs from 'node:fs'
import { extname } from 'node:path'

// Only these files may be served to visitors. Never scan the repository.
const files = [
  'index.html', 'style.css', 'fonts.css', 'app.js', 'render.js', 'print.js',
  'tmdb.svg', 'space0.jpg', 'space1.jpg', 'space2.jpg', 'space3.jpg',
  'font0.ttf', 'font1.ttf', 'font2.ttf', 'font3.ttf', 'font4.ttf', 'font5.ttf', 'font6.ttf'
]
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ttf': 'font/ttf'
}
const assets = {}
for (const file of files) {
  if (!fs.lstatSync(file).isFile()) throw new Error('Expected a regular file: ' + file)
  assets['/' + file] = [types[extname(file)], fs.readFileSync(file, 'base64')]
}
const server = fs.readFileSync('worker.js', 'utf8')
fs.mkdirSync('dist/server', { recursive: true })
fs.writeFileSync('dist/server/index.js', server + '\nconst assets = ' + JSON.stringify(assets) + ';\n')
