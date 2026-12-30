const fs=require('fs')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const {GIFEncoder,quantize,applyPalette}=require('gifenc')
const root='visuals/assets/'
const {spinFrame,streakTexture}=new Function(fs.readFileSync(root+'cabinet/reels/drum.js','utf8')+'\nreturn {spinFrame,streakTexture}')()
async function render(){
 const tiles={}
 for(const [id,name,n] of [['s','swords',7],['a','swords',6],['d','cups',3],['c','cups',4],['p','pentacles',5],['w','staves',8],['b','staves',9],['k','kings-clean/2x/cards/pentacles'],['f','queens-pixel/cards/cups']]){
  const tile=tiles[id]=createCanvas(176,276),g=tile.getContext('2d')
  g.drawImage(await loadImage(root+(n?'surfaces/':'')+name+'.png'),0,0,176,276)
  if(n)g.drawImage(await loadImage(root+'numbers/'+n+'.png'),38,88,100,100)
 }
 const [glass,window]=await Promise.all(['glass','window'].map(x=>loadImage(root+'cabinet/reels/'+x+'.svg')))
 const lane=createCanvas(200,620),panel=createCanvas(800,620),g=panel.getContext('2d')
 const out=createCanvas(480,372),ctx=out.getContext('2d')
 const bg=g.createLinearGradient(0,0,0,620)
 for(const [offset,color] of [[0,'#100911'],[.18,'#44232a'],[.26,'#9e6440'],[.3,'#3b1e21'],[.7,'#250f19'],[.74,'#965b35'],[.85,'#351b20'],[1,'#100911']])bg.addColorStop(offset,color)
 const streak=streakTexture([tiles.k,tiles.d,tiles.p,tiles.a,tiles.f,tiles.b],createCanvas)
 function frame(ms){
  g.fillStyle=bg;g.fillRect(0,0,800,620)
  for(let i=0;i<4;i++){
   const strip=['fsdk'[i],'awpf'[i],'k','s','c','pabd'[i]].map(id=>tiles[id])
   spinFrame(lane,strip,i,ms,streak)
   for(const layer of [lane,glass,window])g.drawImage(layer,i*200,0,200,620)
  }
  ctx.drawImage(panel,0,0,480,372)
  return ctx.getImageData(0,0,480,372).data
 }
 const palette=quantize(frame(2700),256)
 const gif=GIFEncoder()
 for(let ms=0;ms<=2680;ms+=40){
  gif.writeFrame(applyPalette(frame(ms),palette),480,372,{palette,repeat:0,delay:ms===2680?1250:40})
 }
 gif.finish()
 fs.writeFileSync('work/Spin-burst.gif',gif.bytes())
}
render().catch(e=>{console.error(e);process.exitCode=1})
