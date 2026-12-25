import fs from 'node:fs'
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript; charset=utf-8',jpg:'image/jpeg',svg:'image/svg+xml',ttf:'font/ttf'}
const assets=Object.fromEntries(fs.readdirSync('public').map(f=>['/'+f,[types[f.split('.').pop()],fs.readFileSync('public/'+f,'base64')]]))
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker.js','utf8')+'\nconst assets='+JSON.stringify(assets))
