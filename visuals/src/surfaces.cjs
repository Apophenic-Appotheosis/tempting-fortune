// Tempting Fortune: reusable 112 × 176 pixel card surfaces. Node 22+.
const { Pixels, sprite } = require('./pixels.cjs')
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {inflateSync}=require('node:zlib')
const font=require('./font.cjs')
const root=path.join(__dirname,'../assets'), dir=path.join(root,'surfaces')
const W=112,H=176, ink=0x09081b, ivory=0xfff5c6
const schemes={
 // deep shadow, field, weave, center, secondary trim, metal, lit edge
 staves:    [0x230f3c,0x542077,0x662c8b,0x26103f,0xbe65ed,0xf5af4c,0xffefaa],
 cups:      [0x05232e,0x095352,0x126360,0x032e37,0x41dab2,0xefa855,0xffebb1],
 swords:    [0x101c40,0x264987,0x30599e,0x102349,0x68b9ff,0xaccef6,0xedfeff],
 pentacles: [0x360e26,0x791934,0x90233b,0x3b0d21,0xff6560,0xffac43,0xffe097],
 major:     [0x070e27,0x102554,0x193367,0x091938,0x779be7,0xf7bc5d,0xfff3b4],
 back:      [0x170a30,0x301052,0x451668,0x180933,0xc27bff,0xf8af48,0xffec9e]
}
function save(name,p){
 const file=path.join(dir,name+'.png')
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,p.png())
}
function tile(key){
 // Shared 32 px sprites exported with our zero-filter PNG writer.
 const png=fs.readFileSync(path.join(root,key+'.png'))
 assert.equal(png.readUInt32BE(16),32); assert.equal(png.readUInt32BE(20),32)
 const p=new Pixels(32,32)
 p.data=inflateSync(png.subarray(41,41+png.readUInt32BE(33)))
 assert.equal(p.data.length,4128)
 return p
}
const copy=p=>new Pixels(p.w,p.h).stamp(p,0,0)
function line(p,x,y,a,b,c){
 const n=Math.max(1,Math.abs(a-x),Math.abs(b-y))
 for(let i=0;i<=n;i++)p.put(Math.round(x+(a-x)*i/n),Math.round(y+(b-y)*i/n),c)
}
function stroke(p,c,points){
 for(let i=1;i<points.length;i++)line(p,...points[i-1],...points[i],c)
}
function spark(p,x,y,n,c){
 for(let j=-n;j<=n;j++){
  let k=Math.abs(j)===0?n:Math.floor((n-Math.abs(j))/3)
  p.rect(x-k,y+j,k*2+1,1,c)
 }
 p.put(x,y,ivory)
}
function stone(p,x,y,r,s){
 for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){
   const d=Math.abs(u)+Math.abs(v)
   if(d<=r)p.put(x+u,y+v,d===r?ink:d===r-1?s[v<0?6:5]:d===r-2?s[0]:
    (u===0||v===0)?ivory:s[u*v>0?4:2])
 }
}
function crescent(p,x,y,side,r,s){
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(i*i+j*j<=r*r&&(i+side*Math.ceil(r*.55))**2+j*j>r*r)
    p.put(x+i,y+j,s[j>2?5:6])
 }
}
function blank(s){
 const p=new Pixels(W,H)
 p.bevel(0,0,W,H,7,ink).bevel(1,1,110,174,6,s[0]).bevel(2,2,108,172,6,s[1])
 for(let y=3;y<173;y++)for(let x=3;x<109;x++){
   if(p.get(x,y)!==s[1])continue
   if((x+y)%12===0||(x-y)%12===0)p.put(x,y,s[2])
   if(x%12===0&&y%12===0)p.put(x,y,s[0])
 }
 return p
}
// Split the double line just before the upper-right emblem, then wrap the well.
function face(s){
 const p=blank(s)
 for(const offset of [0,4]){
  const d=5+offset
  const rail=[[70,d],[14,d],[d,14],[d,161],[14,175-d],[97,175-d],[111-d,161],[111-d,42]]
  stroke(p,s[0],rail.map(([x,y])=>[x+1,y+1]));stroke(p,s[offset?4:5],rail)
  p.rect(69,d-1,3,3,s[6]);p.rect(110-d,41,3,3,s[6])
 }
 for(let i=0;i<2;i++){
  const d=12+i*3,t=36+i*3
  p.bevel(d,t,W-2*d,H-2*t,10-i*2,s[i?4:5])
  p.bevel(d+1,t+1,W-2*d-2,H-2*t-2,9-i*2,s[i?3:0])
 }
 for(const flip of [false,true]){
   const X=x=>flip?111-x:x
   for(const bottom of [false,true]){
     const Y=y=>bottom?175-y:y
     stroke(p,s[6],[[X(14),Y(47)],[X(14),Y(43)],[X(19),Y(38)],[X(23),Y(38)]])
     p.put(X(19),Y(43),s[5])
   }
   stone(p,X(9),87,5,s)
   const x=X(17)
   stroke(p,s[5],[[x,146],[X(22),151],[X(37),151],[X(41),155],[X(50),155]])
   stroke(p,s[4],[[x,160],[X(21),156],[X(29),156]])
   spark(p,X(34),156,2,s[6]);spark(p,X(20),146,1,s[6])
   crescent(p,X(42),153,flip?-1:1,7,s)
 }
 stone(p,55,153,10,s)
 for(const x of [19,60])spark(p,x,22,2,s[6])
 p.rect(24,22,31,1,s[5])
 stone(p,39,22,8,s)
 // Keep the symbol inside a separate socket at the break in the rails.
 p.bevel(71,1,40,39,7,s[0]).bevel(72,2,38,37,6,s[5])
 p.bevel(73,3,36,35,5,s[3])
 return p
}
function back(){
 const s=schemes.back,p=blank(s)
 for(const d of [5,8,13]){
   p.bevel(d,d,W-2*d,H-2*d,9,s[d===8?4:5])
   for(let y=d+1;y<H-d-1;y++)for(let x=d+1;x<W-d-1;x++){
     const a=Math.min(x,W-1-x)-d,b=Math.min(y,H-1-y)-d
     if(a+b>=10)p.put(x,y,d===13?s[3]:s[1])
   }
 }
 for(let y=19;y<87;y+=6)for(let x=18;x<96;x+=6){
   if((x+y)%12===1)p.put(x,y,s[2])
 }
 for(const side of [-1,1]){
  const X=x=>side<0?111-x:x
  stroke(p,s[5],[[X(8),41],[X(18),31],[X(18),22],[X(23),17],[X(37),17],[X(45),9]])
  stroke(p,s[4],[[X(20),47],[X(31),36],[X(40),36],[X(51),25]])
  stone(p,X(13),13,6,s)
  spark(p,X(26),26,4,s[6]);spark(p,X(20),54,2,s[4])
  spark(p,X(38),43,2,s[6])
  crescent(p,X(40),28,side,7,s)
 }
 stone(p,55,23,9,s)
 // Compass, engraved orbits and a central eye. Rotate the upper half into
 // the lower half so a concealed card never gives away its orientation.
 for(let y=33;y<88;y++)for(let x=6;x<106;x++){
   const a=x-55.5,b=y-87.5,r=Math.hypot(a,b),t=Math.atan2(b,a)
   const ray=Math.abs(Math.cos(t*8))
   if(r<=32+Math.pow(ray,16)*(Math.abs(a)<3?21:10))p.put(x,y,s[ray>.99?6:5])
   if(r<=35)p.put(x,y,s[0])
   if(r>=32&&r<=33.5)p.put(x,y,s[5])
   if(r>=28&&r<=30&&Math.cos(t*32)>.25)p.put(x,y,s[4])
   if(r<26.5)p.put(x,y,s[5])
   if(r<25)p.put(x,y,s[3])
   if(r<21)p.put(x,y,s[6])
   if(r<19)p.put(x,y,s[5])
   if(r<17)p.put(x,y,s[6])
   const lid=11*(1-(Math.abs(a)/22)**1.65)
   if(-b<=lid+2)p.put(x,y,s[0])
   if(-b<=lid-1)p.put(x,y,ivory)
   if(r<=11)p.put(x,y,s[0])
   if(r<=9)p.put(x,y,s[4])
   if(r<=7)p.put(x,y,s[2])
   if(r<=5)p.put(x,y,ink)
   if(Math.abs(a)+Math.abs(b)<4)p.put(x,y,ivory)
 }
 for(let y=0;y<88;y++)for(let x=0;x<W;x++)p.put(W-x-1,H-y-1,p.get(x,y))
 return p
}
function lettering(p,text,x,y,c,scale=1){
 const shapes=[...text].map(ch=>sprite(font[ch],{'#':c}))
 const width=shapes.reduce((n,g)=>n+g.w+1,0)*scale-scale
 x-=Math.floor(width/2)
 for(const img of shapes){p.stamp(img,x,y,scale);x+=(img.w+1)*scale}
}
const keys=['staves','cups','swords','pentacles','major']
const art={back:back()},frames={}
const atlas=new Pixels(W*3,H*2)
for(const key of keys){
 const base=face(schemes[key]), p=copy(base)
 if(key!=='major'){
   save('blank/'+key,base)
   p.stamp(tile('suits/'+key),75,4)
 }
 const rim=copy(p)
 rim.bevel(16,40,80,96,7,null)
 save('overlays/'+key,rim)
 art[key]=p
}
for(const [i,[name,img]] of Object.entries(art).entries()){
 save(name,img)
 save('large/'+name,new Pixels(W*4,H*4).stamp(img,0,0,4))
 const x=i%3*W,y=Math.floor(i/3)*H
 atlas.stamp(img,x,y);frames[name]={x,y,w:W,h:H}
}
save('surfaces',atlas)
const manifest={image:'surfaces.png',frames,states:{
 back:{frame:'back',content:null},value:{frame:'face',content:'number'},
 illustration:{frame:'face',content:'portrait'},description:{frame:'face',content:'text'}},
 suitOrFlourish:{x:75,y:4,w:32,h:32},window:{x:16,y:40,w:80,h:96,cornerCut:7},
 textSafe:{x:21,y:48,w:70,h:80},number:{x:24,y:56,scale:2},signed:{minusX:28,valueX:52,y:72,scale:1},
 rotationCenter:[56,88]}
fs.writeFileSync(path.join(dir,'surfaces.json'),JSON.stringify(manifest,null,2)+'\n')
function numbered(key,value){return copy(art[key]).stamp(tile('numbers/'+value),24,56,2)}
const demo=copy(art.staves)
;['SCORE','1 + THE','NUMBER OF','STAVES','IN THE','ROW.'].forEach((v,i)=>lettering(demo,v,56,54+12*i,ivory))
const sheet=new Pixels(520,415).rect(0,0,520,415,0x0e091e)
function show(i,name,p){
 const x=12+(i%4)*128,y=24+Math.floor(i/4)*204
 sheet.stamp(p,x,y);lettering(sheet,name,x+56,y-15,0xffdf99)
}
keys.slice(0,4).forEach((key,i)=>show(i,key.toUpperCase(),numbered(key,[6,10,4,9][i])))
show(4,'BACK',art.back);show(5,'PORTRAIT SLOT',art.cups)
show(6,'MAJOR',art.major);show(7,'DESCRIPTION',demo)
save('preview',new Pixels(sheet.w*2,sheet.h*2).stamp(sheet,0,0,2))
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 assert.equal(art.back.get(x,y),art.back.get(W-x-1,H-y-1))
 if(x>=21&&x<91&&y>=48&&y<128)for(const k of keys)assert.equal(art[k].get(x,y),schemes[k][3])
}
console.log('Back symmetry and shared text area verified.')
