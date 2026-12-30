const { Pixels, sprite } = require('./pixels.cjs')
const icons = require('./icons.cjs')
const colors = {
  '#':0x140d25,p:0x503367,v:0x9662d1,l:0xdfbaff,b:0x8d3943,r:0xf16059,
  o:0xd97836,g:0xffb943,y:0xffe590,w:0xfff9d4,t:0x31788c,a:0x82ecde,s:0xa4c9ff
}
// Shadow, bronze, brass, amber, pale gold and lamplight.
const ink=0x120820, gold=[0x3c172a,0x893837,0xc35f24,0xf89f31,0xffd66a,0xfff3ac,0xfffce1]
const amethyst=[0x1f0c36,0x461666,0x702194,0xa536dd,0xe172ff,0xffbaff,0xfff7ff]
const slate=[0x1c112b,0x302042,0x48355b,0x67517a,0x897497,0xb3a0bc,0xe5d3e1]
const enamel=[0x17082e,0x351053,0x5c2382,0x7d35a1,0x9e4cbe,0xd887f6,0xffdcff]
const mint=[0x0b2532,0x153b52,0x176675,0x28a1a3,0x59d9c6,0xaffbe3,0xfaffde]

function spark(p,x,y,r=3,metal=gold) {
  for(let n=-r;n<=r;n++){
    const d=Math.abs(n)
    const c=metal[d===0?6:d===r?3:d===r-1?4:5]
    p.put(x+n,y,c);p.put(x,y+n,c)
    if(r>3&&d===1){p.put(x+n,y-1,metal[4]);p.put(x+n,y+1,metal[4])}
  }
}
function gem(p,x,y,r,fill=amethyst,metal=gold) {
  for(let j=-r;j<=r;j++) for(let i=-r;i<=r;i++){
    const d=Math.abs(i)+Math.abs(j)
    if(d>r)continue
    const top=j<0||(!j&&i<0)
    const light=i+j<=0
    let c=fill[top?(i<0?5:4):(i>0?2:3)]
    if(i===0||j===0)c=fill[d<=1?6:top?5:4]
    if(d===r-2)c=fill[top?3:1]
    if(d===r-1)c=metal[light?5:3]
    if(d===r)c=metal[light?1:0]
    p.put(x+i,y+j,c)
  }
}
function badge(){
  const p=new Pixels(45,43)
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const x=22+side*(12+i),y=20-(i>>2)
      p.rect(x,y,1,3,gold[1]);p.put(x,y,gold[4])
      if(i<5){p.put(x,25-(i>>1),gold[3]);p.put(x,26-(i>>1),gold[1])}
    }
    spark(p,22+side*14,7,3);spark(p,22+side*13,35,2)
  }
  gem(p,22,21,16)
  gem(p,22,21,13)
  spark(p,22,21,7,amethyst)
  for(const y of [5,37])spark(p,22,y,4)
  return p
}
// A pressed face travels two pixels toward the lower lip of the housing.
function key(w,h,primary,state,square=false) {
  const p=new Pixels(w,h), disabled=state==='disabled', pressed=state==='pressed'
  const focus=state==='focused', m=disabled?slate:gold
  const a=disabled?slate:primary?gold:enamel
  const dy=pressed?2:0
  const edge=(i,j)=>m[i===0?5:i===j-1?1:i<j/2?4:3]
  const depth=(i,j)=>i<1?a[5]:i>j-3?a[1]:i>j-5?a[2]:i<j/2?a[4]:a[3]
  const face=(i,j)=>pressed?(i<2?a[1]:i<j/2?a[2]:a[3]):
    disabled?(i===0?a[3]:a[2]):primary?(i<j/2?a[4]:i<j-2?0xffbd49:a[3]):
    (i<j/2?0x57207c:i<j-2?0x481a70:0x391458)
  const layer=(s,y,b,c)=>p.bevel(s,y,w-s*2,h-y-b,Math.max(1,7-Math.floor(s*.7)),c)
  layer(0,0,0,focus?0xfff9cc:ink)
  layer(1,1,1,focus?0xffbc42:m[0])
  layer(2,2,2,m[1]);layer(3,3,3,m[2])
  layer(2,1+dy,4-dy,ink);layer(3,2+dy,5-dy,edge)
  layer(4,3+dy,6-dy,m[2]);layer(5,4+dy,7-dy,a[0])
  layer(6,5+dy,8-dy,depth);layer(7,7+dy,10-dy,face)
  p.rect(10,3+dy,w-20,1,m[4])
  p.rect(11,2+dy,Math.min(11,w-22),1,m[6])
  p.rect(w-15,h-6+dy,5,1,m[4])
  for(let side of [0,1]){
    const xx=x=>side?w-1-x:x
    const cy=Math.floor((h-4)/2)+dy
    for(let i=0;i<5;i++){
      p.put(xx(3+i),7+dy-i,m[5]);p.put(xx(3+i),h-11+dy+i,m[3])
    }
    if(square)continue
    // A pair of small inset gems marks the label's protected end caps.
    for(let i=-4;i<=4;i++)p.put(xx(13-Math.abs(i)),cy+i,a[primary?2:4])
    gem(p,xx(8),cy,5,disabled?slate:primary?amethyst:gold,m)
    p.put(xx(8),cy-1,disabled?m[4]:0xfffdd5)
    p.put(xx(16),cy,a[primary?2:5])
    if(focus)spark(p,xx(8),side?h-6:5,4)
  }
  return p
}
function frame(w,h,hollow=false){
  const p=new Pixels(w,h)
  const layer=(d,c)=>p.bevel(d,d,w-2*d,h-2*d,Math.max(1,9-d),c)
  layer(0,ink);layer(1,gold[1]);layer(2,(y,n)=>gold[y<1?5:y>n-2?2:3])
  layer(3,gold[0]);layer(4,0x441549);layer(5,0x2b103f);layer(7,0x8c4350)
  layer(8,hollow?null:0x1d0c36)
  // Mirrored corner scrolls. Keep the center of every rail free to stretch.
  for(const top of [true,false])for(const left of [true,false]){
    const put=(x,y,c)=>p.put(left?x:w-x-1,top?y:h-1-y,c)
    for(let j=0;j<=1;j++){
      const q=(x,y,c)=>j?put(y,x,c):put(x,y,c)
      for(let i=0;i<9;i++)q(i+9,5,gold[i<5?4:3])
      for(let i=0;i<6;i++)q(i+9,6,gold[1])
      for(let i=0;i<5;i++)q(i+10,12-i,gold[2])
      for(let i=0;i<4;i++)q(i+10,11-i,gold[4])
      q(17,6,gold[1]);q(18,5,gold[1]);q(20,5,gold[4])
      q(13,4,gold[5]);q(12,4,gold[3]);q(10,9,gold[1])
    }
    gem(p,left?7:w-8,top?7:h-8,5)
    put(7,6,gold[6])
  }
  return p
}
function flourish() {
  const p=new Pixels(125,19)
  for(const s of [-1,1]){
    const q=(x,y,c)=>p.put(62+s*x,y,c)
    for(let i=8;i<58;i++){
      q(i,9,gold[i<32?4:i<48?3:2])
      if(i<50)q(i,10,gold[1])
    }
    for(let i=0;i<26;i++){
      const j=Math.round(3.9*Math.sin((i+1)*Math.PI/26))
      q(i+8,10+j,gold[1]);q(i+8,9+j,gold[3])
      if(i<14)q(i+8,8+j,gold[5])
      if(i<11)q(i+7,8-(j>>1),gold[4])
    }
    for(let [x,y] of [[28,12],[27,12],[27,13],[28,14],[29,14],[30,13]])q(x,y,gold[4])
    spark(p,62+s*15,6,3);spark(p,62+s*51,9,2)
    q(60,9,gold[3])
  }
  gem(p,62,9,9);spark(p,62,9,3,amethyst)
  return p
}
function pendant(length) {
  const p=new Pixels(17,length+17)
  for(let i=0;i<length;i++){
    p.put(8,i,gold[i%4?3:5]);p.put(9,i,gold[1])
    if(i%9===4) p.rect(7,i,3,1,gold[4])
  }
  const y=length+8
  for(let j=-8;j<=8;j++){
    const span=[7,4,2,1,1,0,0,0,0][Math.abs(j)]
    for(let i=-span;i<=span;i++)
      p.put(i+8,j+y,gold[i===0||j===0?5:j*i>0?4:2])
  }
  spark(p,8,y,4)
  return p
}
function rail() {
  const p=new Pixels(125,15)
  p.bevel(0,1,125,13,5,ink).bevel(1,2,123,11,4,gold[1])
    .bevel(2,3,121,8,3,gold[4]).bevel(3,4,119,7,2,gold[2]).rect(5,5,115,5,ink)
  p.rect(10,6,105,3,0x381348)
  for(let x of [6,118])gem(p,x,7,6)
  return p
}
function light(i){
  const p=new Pixels(9,9),m=i?gold:slate
  p.bevel(0,0,9,9,3,ink).bevel(1,1,7,7,2,m[2]).bevel(2,2,5,5,1,m[i?4:1])
    .rect(3,2,2,1,m[5]).rect(2,3,2,1,m[4])
  if(i)p.rect(3,3,3,3,m[6])
  return p
}
function stack() {
  const p=new Pixels(41,32)
  function pile(x,y,count){
    for(let i=0;i<count;i++){
      const yy=y-i*4
      p.bevel(x,yy,20,9,3,ink).bevel(x+1,yy+1,18,7,2,gold[1])
        .bevel(x+1,yy+1,18,5,2,gold[4]).bevel(x+3,yy+2,14,3,1,gold[3])
      for(let k=3;k<=16;k+=3)p.rect(x+k,yy+6,2,1,gold[k<10?3:2])
      p.rect(x+4,yy+4,5,1,gold[5])
    }
  }
  pile(3,19,5);pile(0,23,2)
  p.stamp(sprite(icons.coin,colors),15,12)
  spark(p,27,6,4);spark(p,38,16,2)
  return p
}
function makeSprites(){
  const data={}
  function add(name,img,stretch,padding){
    data[name]={img,stretch,padding}
  }
  for(const [k,v] of Object.entries(icons)) add('icons/'+k,sprite(v,colors))
  add('currency/coin-stack',stack())
  add('ornaments/crest',badge())
  add('ornaments/divider',flourish())
  add('ornaments/star-short',pendant(19));add('ornaments/star-long',pendant(47))
  add('ornaments/bulb-lit',light(true));add('ornaments/bulb-dark',light(false))
  for(const state of ['idle','pressed','focused','disabled']){
    for(const style of ['brass','violet']){
      add('buttons/'+style+'-'+state,key(126,36,style==='brass',state),[36,10,90,11],[20,8,20,10])
    }
    add('buttons/socket-'+state,key(36,36,false,state,true))
  }
  add('frames/panel',frame(126,74),[30,28,96,46],[16,16,16,16])
  add('frames/rim',frame(126,74,true),[30,28,96,46],[16,16,16,16])
  add('loading/track',rail(),[20,7,105,8],[13,5,13,5])
  for(const [name,palette] of [['brass',gold],['jade',mint]]){
    const p=new Pixels(99,5)
    ;[3,5,4,3,2].forEach((index,y)=>p.rect(0,y,99,1,palette[index]))
    add('loading/fill-'+name,p,[1,2,98,3],[0,0,0,0])
  }
  const seq=new Pixels(17*8,17)
  ;[1,3,5,7,6,4,2,0].forEach((r,i)=>{if(r)spark(seq,i*17+8,8,r)})
  add('loading/spark-strip',seq)
  // Append both faces after the original sprites to keep earlier atlas offsets stable.
  for(const [face,rows] of Object.entries(require('./lunar-token.cjs')))
    add('icons/token-'+face,sprite(rows,colors))
  return data
}
module.exports={makeSprites,colors,gold,amethyst,mint}
