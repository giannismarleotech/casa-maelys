import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
let html=readFileSync('public/index.html','utf8')
for(const file of ['app.js','globals.css']){
 const hash=createHash('sha256').update(readFileSync('public/'+file)).digest('hex').slice(0,12)
 const path=hash+'-'+file
 copyFileSync('public/'+file,'public/'+path)
 html=html.replace('/'+file,'/'+path)
}
writeFileSync('public/index.html',html)
