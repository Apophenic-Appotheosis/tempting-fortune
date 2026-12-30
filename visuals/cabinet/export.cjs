const fs=require('fs')
const dir='visuals/assets/'
const src=p=>'data:'+(p.endsWith('.ttf')?'font/ttf':p.endsWith('.svg')?'image/svg+xml':'image/png')+';base64,'+fs.readFileSync(dir+p).toString('base64')
const names=['kings-clean/2x/cards/pentacles','queens-pixel/cards/cups',...['cups','staves','swords','pentacles','back'].map(s=>'surfaces/'+s),...[3,4,5,6,7,8,9].map(n=>'numbers/'+n)]
const pics=Object.fromEntries(names.map(p=>[p,src(p+'.png')]))
const art=JSON.parse(fs.readFileSync(dir+'cabinet/console/layers.json'))
for(const l of art.layers)l.src=src('cabinet/console/'+l.file)
let h=fs.readFileSync('visuals/cabinet/upperdeck.html','utf8')
h=h.replace(/\.\.\/assets\/([a-zA-Z0-9/-]+\.(?:ttf|png|svg))/g,(_,p)=>src(p)).replace("src=\"../assets/'+path+'.png","src=\"'+pics[path]+'").replace("src=\"../assets/numbers/'+n+'.png","src=\"'+pics['numbers/'+n]+'").replace("layer.src||'../assets/cabinet/console/'+layer.file","layer.src")
h=h.replace(/<script src=.*?<\/script>/g,'').replace('<script>',()=>'<script>window.consoleArt='+JSON.stringify(art)+';const pics='+JSON.stringify(pics)+';'+fs.readFileSync(dir+'cabinet/reels/drum.js','utf8')+'\n')
if(h.includes('../assets/'))throw Error('Missing asset')
new Function(h.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('work/World-Table.html',h)
