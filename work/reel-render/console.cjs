const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas')
const dir='visuals/assets/cabinet/console/',out='work/'
const window={}
new Function('window',fs.readFileSync(dir+'layers.js','utf8'))(window)
const art=window.consoleArt,{width,height,layers}=art
const lookup=id=>layers.find(l=>l.id===id)
const shaft=lookup('shaft'),knob=lookup('knob')
const cx=shaft.x+shaft.pivot[0],cy=shaft.y+shaft.pivot[1]
const dx=knob.x+knob.w/2-cx,dy=knob.y+knob.h/2-cy
async function build(){
 const images={}
 for(const l of layers){
  const buffer=fs.readFileSync(dir+l.file)
  images[l.id]=await loadImage(buffer)
  if(l.source){
   const [x,y,w,h]=l.source
   if(x+w>images[l.id].width||y+h>images[l.id].height)throw Error('Invalid source bounds for '+l.id)
  }
  l.src='data:image/'+(l.file.endsWith('.svg')?'svg+xml':'png')+';base64,'+buffer.toString('base64')
 }
 function render(scale,down=0){
  const sheet=createCanvas(Math.round(width*scale),Math.round(height*scale)),ctx=sheet.getContext('2d')
  ctx.scale(scale,scale)
  ctx.imageSmoothingQuality='high'
  const tx=dx+Math.hypot(dx,dy)*.04*Math.sin(Math.PI*down),ty=dy+Math.min(-dy*1.5,height-knob.y-knob.h)*down
  for(const l of layers){
   ctx.save()
   if(l.id==='shaft'){
    ctx.translate(cx,cy);ctx.rotate(Math.atan2(tx,-ty));ctx.scale(1,Math.hypot(tx,ty)/Math.hypot(dx,dy));ctx.translate(-cx,-cy)
   }
   if(l.id==='knob')ctx.translate(tx-dx,ty-dy)
   ctx.drawImage(images[l.id],...(l.source||[]),l.x,l.y,l.w,l.h)
   ctx.restore()
  }
  return sheet
 }
 const original=fs.readFileSync('visuals/cabinet/console-preview.html','utf8')
 const html=original.replace('<script src="../assets/cabinet/console/layers.js"></script>',()=>'<script>window.consoleArt='+JSON.stringify(art)+'</script>')
 if(!html.includes('window.consoleArt={'))throw Error('missing artwork')
 for(const block of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(block[1])
 fs.writeFileSync(out+'Console-C-pixel.html',html)
 fs.writeFileSync(out+'Console-C-pixel.png',render(1).toBuffer('image/png'))
 if(process.argv.includes('--verify')){
  for(let t of [0,.5,1])console.log(render(t?360/width:1080/width,t).toBuffer('image/png').toString('base64'))
 }
}
build().catch(e=>{console.error(e);process.exitCode=1})
