const {createCanvas,loadImage}=require('../../work/reel-render/node_modules/@napi-rs/canvas')
const fs=require('fs')
const dir=__dirname+'/../assets/majors/hermit/'
const save=(c,name)=>fs.writeFileSync(dir+name+'.png',c.toBuffer('image/png'))
async function render(){
 const art=await loadImage(dir+'portrait.png'),frame=await loadImage(dir+'../../surfaces/overlays/major.png')
 const icon=createCanvas(32,32),g=icon.getContext('2d')
 const dark='#100b22',gold='#ef9b32',lit='#fff1aa',shade='#894026'
 function bar(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function band(y,w,h,col){bar(16-w/2,y,w,h,col)}
 band(0,6,2,gold);bar(12,1,2,5,gold);bar(18,1,2,5,gold)
 band(5,10,2,lit);band(7,16,2,gold);band(9,22,2,shade)
 band(11,26,16,dark);band(11,22,15,gold);band(12,20,13,'#241437')
 band(10,26,2,gold);band(10,18,1,lit)
 band(26,26,2,shade);band(26,22,1,lit);band(28,14,1,gold);band(29,6,2,shade);band(29,2,3,lit)
 for(const x of [5,26])bar(x,13,1,10,lit)
 for(let i=0;i<9;i++){
  bar(10,14+i,2,1,lit)
  const offset=Math.round(i*6/8)
  bar(15+offset,14+i,2,1,lit);bar(21-offset,14+i,2,1,lit)
 }
 for(const y of [14,22])bar(8,y,6,1,lit)
 for(const x of [2,29]){bar(x,3,1,5,lit);bar(x-1,5,3,1,lit)}
 save(icon,'flourish')
 for(const scale of [1,2,3]){
  const face=createCanvas(112*scale,176*scale),ctx=face.getContext('2d')
  ctx.scale(scale,scale);ctx.imageSmoothingQuality='high'
  ctx.drawImage(art,16,40,80,96)
  ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,0,0,112,176);ctx.drawImage(icon,75,4,32,32)
  save(face,scale===1?'card':'card-'+scale+'x')
 }
}
render()
