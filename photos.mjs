import sharp from "sharp"
import {mkdir, writeFile} from "node:fs/promises"
const ids=[63,50,51,7,40,6,49,67,3,4,8,9,10,11,13,19,20,24,30,44,52,58,59,14,26,61,36,43,46,39,42,37,48]
const dimensions={}
await mkdir("public/beelden",{recursive:true})
for(const id of ids){
 const image=sharp('public/'+id+'.webp',{failOn:'warning'})
 const {width,height}=await image.metadata()
 dimensions[id]=[width,height]
 for(const size of [480,960]){
 await image.clone().resize({width:size,withoutEnlargement:true}).webp({quality:size===480?80:85}).toFile('public/beelden/'+id+'-'+size+'.webp')
 }
}
await sharp('public/logo.webp').resize({width:480}).webp({quality:93}).toFile('public/beelden/casa.webp')
await writeFile('dimensions.json',JSON.stringify(dimensions))

await sharp('public/logo.webp').flatten({background:'#ffffff'}).resize({width:312}).png({compressionLevel:9}).toFile('public/beelden/casa-mail-v2.png')
await sharp('public/61.webp').rotate().resize(1200,300,{fit:'cover',position:'centre'}).jpeg({quality:86,mozjpeg:true}).toFile('public/beelden/terras-mail-v2.jpg')
