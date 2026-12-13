import { build } from 'vite'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const out='outputs'
const inputs=['models','materials','photos','geo']
const files={}
const enc=p=>readFileSync(join('public',p)).toString('base64')
for(const folder of inputs){
  for(const file of readdirSync('public/'+folder)){
    const path=folder+'/'+file
    files[path]=enc(path)
  }
}
const fontData=name=>'data:font/woff2;base64,'+enc('fonts/'+name+'.woff2')
const icon='data:image/svg+xml;base64,'+enc('mark.svg')
const bundle=await build({
  configFile:false,base:'./',publicDir:'public',logLevel:'warn',
  plugins:[{
    name:'single-file-resources',enforce:'pre',
    transform(code,id){
      if(!id.replaceAll('\\','/').endsWith('/src/render/assets.ts'))return
      const src=code.replace('import.meta.env.BASE_URL+path','globalThis.yuxiResource(path)')
      if(code===src)throw new Error('无法定位资源加载器')
      return src
    }
  }],
  build:{
    target:'es2022',write:false,copyPublicDir:false,minify:true,
    lib:{entry:'src/main.ts',formats:['iife'],name:'RoamYuxi'},
    rolldownOptions:{output:{codeSplitting:false}}
  }
})
const result=Array.isArray(bundle)?bundle[0]:bundle
const css=result.output.filter(o=>extname(o.fileName)==='.css').map(o=>o.source).join('\n')
  .replace(/url\([^)]*?fonts\/(brush|song)\.woff2[^)]*\)/g,(_,name)=>'url('+fontData(name)+')')
const js=result.output.filter(o=>o.type==='chunk')
if(js.length!==1||!css.includes('data:font/woff2'))throw new Error('无法生成独立站点')
const loader=`
  (()=>{
    const files=${JSON.stringify(files)},links=new Map()
    globalThis.yuxiResource=path=>{
      if(!links.has(path)){
        const bytes=Uint8Array.from(atob(files[path]),c=>c.charCodeAt(0))
        const blob=new Blob([bytes],{type:path.endsWith('.webp')?'image/webp':'application/octet-stream'})
        links.set(path,URL.createObjectURL(blob))
        delete files[path]
      }
      return links.get(path)
    }
  })();
`
const license=['fonts/brush-OFL.txt','fonts/song-OFL.txt','fonts/sans-OFL.txt','licenses/three.txt','licenses/lucide.txt']
  .map(path=>readFileSync('public/'+path,'utf8')).join('\n\n')
const html=readFileSync('index.html','utf8')
  .replaceAll('/mark.svg',icon)
  .replace(/<link rel="preload".*?>/,'')
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="text/plain" id="licenses">'+license+'</script><script>'+loader+js[0].code.replace(/<\/script/gi,'<\\/script')+'</script>')
mkdirSync(out,{recursive:true})
writeFileSync(out+'/漫游玉溪.html',html)
console.log('漫游玉溪.html',Object.keys(files).length,'assets',(Buffer.byteLength(html)/1e6).toFixed(2),'MB')
