// Build the menu art only. This script never reads or writes game state or code.
const fs = require('node:fs')
const path = require('node:path')
const { Pixels, sprite, nine } = require('./src/pixels.cjs')
const { makeSprites, gold, amethyst, colors, mint } = require('./src/art.cjs')
const glyphs = require('./src/font.cjs')
const makeFont = require('./src/type.cjs')
const artwork = makeSprites()
function write(file,data){
  const target=path.join(__dirname,file)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,data)
}
const manifest = {image:'menu-atlas.png', pixelRatio:1, frames:{}}
const atlas = new Pixels(512,512)
let x=2,y=2,height=0
for (const [key,{img,stretch,padding}] of Object.entries(artwork)){
  const {w,h}=img
  if(x+w+2>atlas.w){x=2;y+=height+2;height=0}
  atlas.stamp(img,x,y)
  manifest.frames[key]={x,y,w,h,stretch,padding}
  if(key==='loading/spark-strip') manifest.frames[key].strip={count:8,frameWidth:17,frameHeight:17}
  write('assets/'+key+'.png',img.png())
  if(stretch) {
    const id='tf_'+key.replace(/[\/-]/g,'_')
    write('assets/android/drawable-nodpi/'+id+'.9.png',nine(img,stretch,padding).png())
  }
  x+=w+2;height=Math.max(h,height)
}
write('assets/menu-atlas.png',atlas.png())
write('assets/menu-atlas.json',JSON.stringify(manifest,null,2)+'\n')
write('assets/type/MoonlitArcade.ttf',makeFont())
const palette = [gold,amethyst,mint,Object.values(colors)].map(row=>row.map(n=>'#'+n.toString(16).padStart(6,'0')))
write('assets/palette.json',JSON.stringify({gold:palette[0],amethyst:palette[1],jade:palette[2],icons:palette[3]},null,2)+'\n')

// Monochrome bitmap font for sprite renderers, plus metadata in BMFont text format.
const bitmap=new Pixels(128,36)
const keys=Object.keys(glyphs).sort()
const fnt=[
  'info face="Moonlit Arcade" size=8 bold=0 italic=0 charset="" unicode=1 stretchH=100 smooth=0 aa=1 padding=0,0,0,0 spacing=1,2',
  'common lineHeight=9 base=7 scaleW=128 scaleH=36 pages=1 packed=0',
  'page id=0 file="moonlit.png"', 'chars count='+keys.length
]
keys.forEach((ch,i)=>{
  const g=sprite(glyphs[ch],{'#':0xffffff}), x=i%16*8, y=Math.floor(i/16)*9
  bitmap.stamp(g,x,y)
  fnt.push('char id='+ch.charCodeAt(0)+' x='+x+' y='+y+' width='+g.w+' height=7 xoffset=0 yoffset=0 xadvance='+(g.w+1)+' page=0 chnl=15')
})
write('assets/type/moonlit.png',bitmap.png())
write('assets/type/moonlit.fnt',fnt.join('\n')+'\n')

// A static asset proof, independent of any eventual screen arrangement.
const width=512, heightProof=492
const proof=new Pixels(width,heightProof).rect(0,0,width,heightProof,0x150c2b)
const sample=(key,x,y,s=1)=>proof.stamp(artwork[key].img,x,y,s)
const light=0xffedb9, cool=0xd5bbfa
function text(label,x,y,c=light,scale=1,tracking=1,center=false) {
  const shapes=[...label].map(ch=>sprite(glyphs[ch],{'#':c}))
  if(center)x-=Math.floor((shapes.reduce((t,img)=>t+img.w+tracking,0)-tracking)*scale/2)
  for(const img of shapes){
    proof.stamp(img,x,y,scale);x+=(img.w+tracking)*scale
  }
}
function band(y,label,end){
  proof.rect(16,y+3,480,1,0x49275e)
  proof.rect(16,y,end-16,7,0x150c2b)
  text(label,16,y,0xffc57a,1,2)
}
proof.rect(0,0,512,48,0x211036)
sample('ornaments/crest',14,2)
text('TEMPTING FORTUNE',70,12,light,2)
text('MOONLIT ARCADE   /   MENU ASSETS',70,32,cool)
sample('ornaments/divider',368,15)
band(61,'BUTTONS',82)
for(const [i,state] of ['idle','pressed','focused','disabled'].entries()){
  const top=77+i*40
  text(state.toUpperCase(),18,top+14,cool)
  sample('buttons/brass-'+state,107,top)
  sample('buttons/violet-'+state,264,top)
  sample('buttons/socket-'+state,428,top)
}
band(247,'ICONS',67)
const names=['icons/coin','icons/token-heads','icons/token-tails',
  ...Object.keys(artwork).filter(k=>k.startsWith('icons/')&&!k.startsWith('icons/token')&&k!=='icons/coin')]
names.forEach((key,i)=>sample(key,18+i*29,265))
sample('currency/coin-stack',455,255)
band(299,'FRAMES',76)
sample('frames/panel',16,317);sample('frames/rim',154,317)
sample('ornaments/star-long',295,312);sample('ornaments/star-short',315,312)
sample('ornaments/bulb-dark',319,355);sample('ornaments/bulb-lit',319,371)
text('LOADING',365,317,cool)
sample('loading/track',365,330)
sample('loading/fill-brass',378,350)
sample('loading/fill-jade',378,360)
sample('loading/spark-strip',364,375)
band(407,'MOONLIT ARCADE',140)
text('ABCDEFGHIJKLMNOPQRSTUVWXYZ',16,425,light,2)
text('0123456789',16,449,light,2)
text("+-/:.!?&%,'",183,449,cool,2)
text('★☽◆←↑→↓✦',355,449,light,2)
;[...gold,...amethyst,...mint].forEach((color,i)=>proof.rect(16+i*23,478,20,5,color))
write('menu-assets.png',new Pixels(width*3,heightProof*3).stamp(proof,0,0,3).png())
console.log(Object.keys(artwork).length+' sprites, '+keys.length+' bitmap glyphs, '+Object.values(artwork).filter(a=>a.stretch).length+' Android nine-patches.')
