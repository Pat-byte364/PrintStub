import http from 'node:http'
import './build.js'
import app from './dist/server/index.js'
http.createServer(async(req,res)=>{
 const result=await app.fetch(new Request('http://localhost'+req.url),process.env)
 res.writeHead(result.status,Object.fromEntries(result.headers))
 res.end(Buffer.from(await result.arrayBuffer()))
}).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||5173,'0.0.0.0')
