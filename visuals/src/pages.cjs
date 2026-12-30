// Pack the 2x2 court artwork into the existing center windows. No game dependencies.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {inflateSync}=require('node:zlib')
const {Pixels}=require('./pixels.cjs')
// Run with --pixel to render at 60x72 and keep the standard frame sizes.
// --knights, --queens and --kings use the same reduced render by default.
// node visuals/src/pages.cjs --kings --clean renders the original sheet
// directly at 1x and 2x. The 4x cards double the 2x grid to retain pixel edges.
const helms=process.argv.includes('--helms')
const rank=process.argv.includes('--kings')?'kings':process.argv.includes('--queens')?'queens':helms||process.argv.includes('--knights')?'knights':'pages'
const clean=process.argv.includes('--clean')
if(clean)assert(!helms&&!process.argv.includes('--pixel'),'Use --clean with a 2x2 sheet without --pixel')
const reduced=!clean&&(rank!=='pages'||process.argv.includes('--pixel'))
const sourceDir=path.join(__dirname,'../assets',rank)
const dir=clean?sourceDir+'-clean':helms?sourceDir+'-helms':reduced?sourceDir+'-pixel':sourceDir
const {window:win}=require('../assets/surfaces/surfaces.json')
const {x,y,w,h}=win
function save(name,p){
 const file=path.join(dir,name+'.png')
 fs.mkdirSync(path.dirname(file),{recursive:true})
 fs.writeFileSync(file,p.png())
}
// Source PNG is RGB8, noninterlaced. Unfilter its rows to read the four tiles.
const src=fs.readFileSync(path.join(helms?dir:sourceDir,'source.png'))
const width=src.readUInt32BE(16),height=src.readUInt32BE(20),channels=src[25]===6?4:3
assert([2,6].includes(src[25])&&src[24]===8)
const blocks=[]
for(let i=8;i<src.length;){
 const n=src.readUInt32BE(i)
 if(src.toString('ascii',i+4,i+8)==='IDAT')blocks.push(src.subarray(i+8,i+8+n))
 i+=n+12
}
const pixels=inflateSync(Buffer.concat(blocks)),stride=width*channels+1
function paeth(a,b,c){
 const p=a+b-c,u=Math.abs(p-a),v=Math.abs(p-b),w=Math.abs(p-c)
 return u<=v&&u<=w?a:v<=w?b:c
}
for(let j=0;j<pixels.length;j+=stride){
 const f=pixels[j]
 for(let k=1;k<stride;k++){
   const t=j+k,a=k>channels?pixels[t-channels]:0,b=j?pixels[t-stride]:0,c=j&&k>channels?pixels[t-stride-channels]:0
   pixels[t]+=f===0?0:f===1?a:f===2?b:f===3?(a+b)>>1:paeth(a,b,c)
 }
}
function tile(i,scale){
 const p=new Pixels(w*scale,h*scale)
 const left=helms?Math.round(i*width/3)+3:i%2*573,top=helms?0:Math.floor(i/2)*687
 const tw=helms?Math.floor(width/3)-6:572,th=helms?height:687
 for(let v=0;v<p.h;v++)for(let u=0;u<p.w;u++){
   const cx=left+(u+.5)*tw/p.w,cy=top+(v+.5)*th/p.h
   let color=0
   for(let channel=0;channel<3;channel++){
     let sum=0
     for(const dx of [-1,0,1])for(const dy of [-1,0,1]){
       const ix=Math.floor(cx+dx*1.65/scale),iy=Math.floor(cy+dy*1.65/scale)
       sum+=pixels[iy*stride+1+ix*channels+channel]
     }
     color=(color<<8)+Math.round(sum/9)
   }
   p.put(u,v,color)
 }
 return p
}
function fitWindow(base){
 const result=new Pixels(w,h)
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
   result.put(u,v,base.get(Math.floor((u+.5)*base.w/w),Math.floor((v+.5)*base.h/h)))
 }
 return result
}
const proofs=[]
for(const scale of clean?[1,2]:[1]){
 proofs[scale]={
   strip:new Pixels(496*scale,200*scale).rect(0,0,496*scale,200*scale,0x130c24),
   atlas:new Pixels(w*4*scale,h*scale),frames:{}
 }
}
for(const [i,key] of ['staves','cups','swords','pentacles'].entries()){
 const rim=new Pixels(112,176)
 const png=fs.readFileSync(path.join(dir,'../surfaces/overlays',key+'.png'))
 rim.data=inflateSync(png.subarray(41,41+png.readUInt32BE(33)))
 let fitted
 if(reduced){
   const native=helms&&key==='pentacles'?new Pixels(60,72):tile(i,0.75)
   if(helms&&key==='pentacles'){
     const original=fs.readFileSync(path.join(sourceDir+'-pixel','native','pentacles.png'))
     native.data=inflateSync(original.subarray(41,41+original.readUInt32BE(33)))
   }
   save('native/'+key,native)
   fitted=fitWindow(native)
 }
 const detailed=clean?tile(i,2):null
 for(const scale of clean?[1,2,4]:[1,4]){
   const prefix=scale===1?'':scale===2?'2x/':'large/'
   let portrait
   if(reduced)portrait=new Pixels(w*scale,h*scale).stamp(fitted,0,0,scale)
   else if(clean&&scale===4)portrait=new Pixels(w*4,h*4).stamp(detailed,0,0,2)
   else portrait=scale===2?detailed:tile(i,scale)
   const card=new Pixels(112*scale,176*scale).stamp(portrait,x*scale,y*scale).stamp(rim,0,0,scale)
   save(prefix+'portraits/'+key,portrait)
   save(prefix+'cards/'+key,card)
   for(let v=0;v<card.h;v++)for(let u=0;u<card.w;u++){
     const a=Math.floor(u/scale),b=Math.floor(v/scale)
     const inside=a>=x&&a<x+w&&b>=y&&b<y+h
     if(inside)assert.notEqual(card.get(u,v),null)
     if(!inside||rim.get(a,b)!==null)assert.equal(card.get(u,v),rim.get(a,b))
   }
   if(proofs[scale]){
     const {atlas,frames,strip}=proofs[scale]
     atlas.stamp(portrait,i*portrait.w,0)
     frames[key]={x:i*portrait.w,y:0,w:portrait.w,h:portrait.h}
     strip.stamp(card,(6+124*i)*scale,12*scale)
   }
 }
}
for(const scale of clean?[1,2]:[1]){
 const {atlas,frames,strip}=proofs[scale]
 const prefix=scale===1?'':'2x/'
 save(prefix+rank,atlas)
 const window=scale===1?win:{x:x*scale,y:y*scale,w:w*scale,h:h*scale}
 fs.writeFileSync(path.join(dir,prefix+rank+'.json'),JSON.stringify({image:rank+'.png',frames,window},null,2))
 const zoom=scale===1?3:2
 save(clean&&scale===1?'preview-1x':'preview',new Pixels(strip.w*zoom,strip.h*zoom).stamp(strip,0,0,zoom))
}
console.log('Verified four card windows and their original borders at every export size.')
