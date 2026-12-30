const fs=require('node:fs'),path=require('node:path')
const {createCanvas,loadImage}=require('../../work/reel-render/node_modules/@napi-rs/canvas')
const root=path.resolve(__dirname,'../assets/majors')
const titles='Fool|Magician|High Priestess|Empress|Emperor|Hierophant|Lovers|Chariot|Strength|Hermit|Wheel of Fortune|Justice|Hanged Man|Death|Temperance|Devil|Tower|Star|Moon|Sun|Judgement|World'.split('|')
const numbers='0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ')
const marks='feather infinity crescent venus crown blessing heart wings lion lantern wheel scales ankle skull chalice horns lightning star eclipse sun trumpet wreath'.split(' ')
const patterns=[
'       ###/     #####/    #####/   ### #/  ####/  ##/ #/#',
'  ##     ##/ #  #   #  #/#    # #    #/#     #     #/#    # #    #/ #  #   #  #/  ##     ##',
'#       #/##     ##/###   ###/ #######/  #####/    #',
'  ###/ #   #/ #   #/  ###/   #/ #####/   #',
'     #/#   ###   #/##  ###  ##/###########/ #########/ #########',
'   #/  ###/   #/ #####/   #/#######/   #/   #',
' ###   ###/##### #####/###########/ #########/  #######/   #####/     #',
'####       ####/ ####  #  ####/  ### ### ###/   ##  #  ##/     #####/       #',
' ## ### ##/ #########/  # ### #/  ### ###/   ## ##/    ###/     #',
'',
'   ###/ ## # ##/ # ### #/#########/ # ### #/ ## # ##/   ###',
'     #/ #########/  #  #  #/ # # # # #/#   ###   #/ ### # ###/    ###',
'#########/    #/    #/   ##/  # #/   ##/    #',
'  #####/ #######/#########/##  #  ##/##  #  ##/ ### ###/  #####/  # # #',
'#########/ #######/  #####/   ###/    #/    #/  #####',
'#         #/#         #/##       ##/ ###   ###/  #######/    ###/     #',
'     ###/    ###/   ###/  ######/    ###/   ###/  ##/ #',
'    #/ #  #  #/  #####/ #######/  #####/ #  #  #/    #',
'  ####/ ##   #/###/###    #/###/ ##   #/  ####',
'    #/ # ### #/  #####/#### ####/  #####/ # ### #/    #',
'        ##/      ####/   #######/##########/   #######/    #   ##/    #',
'  #     #/ #       #/##       ##/ #       #/ ##     ##/  ### ###/    ###'
]
function crest(i){
 const c=createCanvas(32,32),g=c.getContext('2d')
 const gold='#ef9b32',light='#fff1aa',shade='#894026',dark='#241437'
 const accent=['#70edbc','#ff8871','#a4dbff','#ffafa5','#ff8357','#ffe798','#ff7589','#77e2ff','#ffb158','','#ffd46a','#9ae6e2','#83e8aa','#fff5e6','#7ae6ff','#ff6159','#ffe444','#ffffac','#afd3ff','#ffca44','#fff1cd','#90ed99'][i]
 function b(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 const rows=patterns[i].split('/'),ox=Math.floor((32-Math.max(...rows.map(r=>r.length)))/2)
 rows.forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='#')b(ox+x,y+9-rows.length,1,1,y===0?light:accent)}))
 const n=numbers[i],width=n.split('').reduce((w,l)=>w+(l==='I'?3:5)+1, -1)
 const half=Math.max(10,Math.ceil(width/2)+3)
 for(let y=0;y<17;y++){
  const cut=Math.max(0,3-Math.min(y,16-y))
  b(16-half+cut,10+y,2*(half-cut),1,y>12?shade:gold)
  if(y>1&&y<15)b(18-half+cut,10+y,2*(half-cut)-4,1,dark)
 }
 b(20-half,10,2*half-8,1,light); b(20-half,25,2*half-8,1,gold)
 let x=Math.floor((32-width)/2)
 for(const ch of n){
  for(let j=0;j<9;j++){
   const d=Math.round(j/2)
   if(ch==='I')b(x+(j%8?1:0),14+j,j%8?1:3,1,light)
   if(ch==='0'){b(x,14+j,5,1,light);if(j%8)b(x+1,14+j,3,1,dark)}
   if(ch==='X'||ch==='V'){const a=ch==='X'?d:Math.floor(d/2);b(x+a,14+j,1,1,light);b(x+4-a,14+j,1,1,light)}
  }
  x+=ch==='I'?4:6
 }
 for(const k of [3,28]){b(k,3,1,5,light);b(k-1,5,3,1,light)}
 b(11,27,10,1,gold);b(14,28,4,2,accent);b(15,30,2,2,light)
 return c
}
async function build(){
 const frame=await loadImage(path.join(root,'../surfaces/overlays/major.png'))
 const cards=[]
 for(const [i,title] of titles.entries()){
  const slug=title.toLowerCase().replaceAll(' ','-'),dir=path.join(root,slug)
  if(!fs.existsSync(path.join(dir,'portrait.png'))){if(process.argv.includes('--draft'))continue;throw Error('Missing '+title)}
  const write=(c,name)=>fs.writeFileSync(path.join(dir,name+'.png'),c.toBuffer('image/png'))
  if(i!==9){
   const art=await loadImage(path.join(dir,'portrait.png')),icon=crest(i)
   write(icon,'flourish')
   console.log(i,title,art.width,art.height)
   for(const scale of [1,2,3]){
    const face=createCanvas(112*scale,176*scale),ctx=face.getContext('2d')
    ctx.scale(scale,scale);ctx.imageSmoothingQuality='high'
    const w=Math.min(art.width,art.height*5/6),h=w*6/5
    ctx.drawImage(art,(art.width-w)/2,(art.height-h)/2,w,h,16,40,80,96)
    ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,0,0,112,176);ctx.drawImage(icon,75,4,32,32)
    write(face,scale===1?'card':'card-'+scale+'x')
   }
  }
  cards.push({id:i,title,slug,number:numbers[i],motif:marks[i]})
 }
 const template=fs.readFileSync(path.join(__dirname,'majors-gallery.html'),'utf8')
 fs.writeFileSync(path.join(root,'index.html'),template.replace('/*CARDS*/[]',JSON.stringify(cards)))
 const sheet=createCanvas(6*196+24,4*311+24),g=sheet.getContext('2d')
 g.fillStyle='#100e22';g.fillRect(0,0,sheet.width,sheet.height)
 for(const {id,slug,title} of cards){
  const col=id<18?id%6:id-17,x=24+196*col,y=22+311*Math.floor(id/6)
  g.drawImage(await loadImage(path.join(root,slug,'card-3x.png')),x,y,172,270)
  g.font='bold 17px Georgia';g.fillStyle='#ffe3ae';g.textAlign='center';g.fillText(title,x+86,y+292)
 }
 fs.writeFileSync(path.join(root,'Major-Arcana.png'),sheet.toBuffer('image/png'))
 fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify(cards,null,2)+'\n')
}
build().catch(e=>{console.error(e);process.exitCode=1})
