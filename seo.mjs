import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'
import sharp from 'sharp'
import {build} from 'esbuild'
import {meta} from './seo-data.js'
import {pages,langs,url} from './locale.js'
const host='https://casamaelysdelsol.be',brand='Casa Maëlys del Sol'
const options={bundle:true,inject:['./jsx.js'],jsxFactory:'el',jsxFragment:'Frag'}
await build({...options,entryPoints:['site.tsx'],platform:'node',packages:'external',format:'esm',outfile:'.site.mjs'})
Object.assign(globalThis,{window:{innerWidth:1280,devicePixelRatio:1},parent:{},location:{pathname:'/',search:'',hash:''}})
const Site=(await import('./.site.mjs')).default
const template=read('public/index.html','utf8')
const head=template.slice(template.indexOf('<link rel="preload"'),template.indexOf('<body>'))
const body=template.slice(template.indexOf('<body>'))
for(const size of [48,96,180,192,512])await sharp('public/favicon.svg',{density:600}).resize(size).png().toFile('public/icon-'+size+'.png')
await sharp('public/61.webp').rotate().resize(1200,630).jpeg({quality:90}).toFile('public/casa-villamartin.jpg')
const icons='<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" type="image/png" sizes="96x96" href="/icon-96.png"><link rel="apple-touch-icon" href="/icon-180.png"><meta name="theme-color" content="#153f42">'
const paths=[]
const home=host+'/'
const apt={'@context':'https://schema.org','@type':'Apartment','@id':home+'#apartment',name:brand,url:home,image:[61,63,40,49,7,36].map(n=>host+'/'+n+'.webp'),numberOfBedrooms:2,numberOfBathroomsTotal:2,occupancy:{'@type':'QuantitativeValue',maxValue:4},address:{'@type':'PostalAddress',addressLocality:'Orihuela Costa',addressRegion:'Alicante',postalCode:'03189',addressCountry:'ES'},containedInPlace:{'@type':'Place',name:'Villamartín, Costa Blanca'},amenityFeature:['Wi-Fi','Air conditioning','Swimming pool','Parking','Terrace'].map(name=>({'@type':'LocationFeatureSpecification',name,value:true}))}
const target=(p,l)=>host+url(p,l)
for(const [i,l] of langs.entries()){
 if(i)mkdirSync('public/'+l,{recursive:true})
 for(const p of pages){
 const path=url(p,l),canonical=host+path
 location.pathname=path
 const [title,desc]=meta(l,p)
 const no=['privacy','gastengids'].includes(p)
 const alt=[...langs,'x-default'].map(x=>'<link rel="alternate" hreflang="'+x+'" href="'+target(p,x==='x-default'?'nl':x)+'">').join('')
 const html=renderToStaticMarkup(createElement(Site,{p}))
 if(!html.includes('<h1')||html.includes('undefined</'))throw Error(path+' missing content')
 const graph={'@context':'https://schema.org','@type':'WebPage',url:canonical,name:title,description:desc,inLanguage:l,isPartOf:{'@type':'WebSite',url:home,name:brand},about:apt}
 const doc='<!doctype html><html lang="'+l+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="'+(no?'noindex,follow':'index,follow,max-image-preview:large')+'"><title>'+title+'</title><meta name="description" content="'+desc+'"><link rel="canonical" href="'+canonical+'">'+alt+icons+head+
 '<meta property="og:type" content="website"><meta property="og:site_name" content="'+brand+'"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+desc+'"><meta property="og:url" content="'+canonical+'"><meta property="og:image" content="'+host+'/casa-villamartin.jpg"><meta property="og:locale" content="'+['nl_BE','en_GB','fr_FR','de_DE'][i]+'"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'+JSON.stringify(graph)+'</script></head>'+
 body.replace('Intro overslaan',['Intro overslaan','Skip intro','Passer l’introduction','Intro überspringen'][i]).replace('Overslaan',['Overslaan','Skip','Passer','Überspringen'][i]).replace('<div id="root"></div>',()=>'<div id="root">'+html+'</div>')
 write('public'+path+(p?'':'index')+'.html',doc)
 if(!no)paths.push(canonical)
 }
}
write('public/beheer.html',template.replace('<link rel="icon" href="/beelden/casa.webp">','').replace('<body>',icons+'<link rel="manifest" href="/beheer.webmanifest"><link rel="stylesheet" href="/beheer-v1.css"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Casa Beheer">'+'<body>').replace('<title>Casa Maëlys del Sol | Vakantie in Villamartín</title>','<title>Beheer | Casa Maëlys del Sol</title>'))
write('public/404.html','<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="robots" content="noindex"><title>404 | '+brand+'</title>'+icons+'<body style="text-align:center;padding:12vh 1em;color:#153f42;background:#fcf8ee"><img src="/beelden/casa.webp" width="145" alt="'+brand+'"><h1>404</h1><p>Pagina niet gevonden · Page not found · Page introuvable · Seite nicht gefunden</p><a href="/">Nederlands</a> · <a href="/en/">English</a> · <a href="/fr/">Français</a> · <a href="/de/">Deutsch</a></body></html>')
write('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(x=>'<url><loc>'+x+'</loc></url>').join('\n')+'\n</urlset>')
if(paths.length!==28||new Set(paths).size!==28)throw Error('Sitemap count')
for(const canonical of paths){
 const path=new URL(canonical).pathname
 const page=read('public'+path+(path.endsWith('/')?'index':'')+'.html','utf8')
 if((page.match(/<h1[ >]/g)||[]).length!==1||!page.includes('content="index,follow')||page.includes('content="noindex')||!page.includes('rel="canonical" href="'+canonical+'"')||(page.match(/rel="alternate" hreflang=/g)||[]).length!==5)throw Error('SEO check: '+path)
 const data=JSON.parse(page.split('<script type="application/ld+json">')[1].split('</script>')[0])
 if(data.url!==canonical||!data.description||!data.name)throw Error('Metadata: '+path)
}
console.log('Verified 28 canonical pages, headings, language alternates, index directives and JSON-LD')

