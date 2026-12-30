// Tempting Fortune • independent suit art. Run with node visuals/src/suits.cjs.
const {Pixels,sprite}=require('./pixels.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const font=require('./font.cjs')
const dir=path.join(__dirname,'../assets/suits')
const ink=0x100a25
// Each column pair is built from the axis outwards. Lit side / shaded side.
const palette={
 k:[ink,ink],w:[0xffffef,0xfff6bd],y:[0xffef9b,0xffce48],g:[0xffb437,0xe37923],
 b:[0xa34831,0x74253c],r:[0xff6250,0xc63348],d:[0x56152f,0x461331],
 l:[0xffc2ff,0xdc7dff],v:[0xc163ff,0x8c37d9],p:[0x7130bc,0x481879],
 a:[0xbaffee,0x52edce],t:[0x42d9b5,0x1ba098],h:[0x127783,0x11445c],
 i:[0xeeffff,0x96e3ff],s:[0x95daff,0x5592ef],n:[0x497ecb,0x25387a]
}
function carve(lines){
  const p=new Pixels(32,32)
  lines.forEach((row,y)=>{
    const [lit,shade=lit]=row.split('/')
    assert.equal(lit.length,shade.length,row)
    for(const [side,half] of [lit,shade].entries()) [...half].forEach((ch,x)=>{
      if(ch!=='.')p.put(side?16+x:15-x,y+1,palette[ch][side])
    })
  })
  return p
}
const staves=carve([
 'l','wlv','wllv','wllvp','wllvvp','wlvvvp','llvvp.p','lvvpp.gg',
 'vpp.ggy','pp.ggy','byygb','wwyg','ggb','kbg','yyyg',
 'gyp','gyp','gyp','gyp','gyp','gyp','gyp','gyp','gyp','gyp','gyp',
 'byg','wyg','ggb','yb'
])
const cups=carve([
 'yyyyyyyyyyyyy','wwwwwwwwwwwwyy','gggggggggggggb','hhhhhhhhhhhhh',
 'ttttttttaaawt','tttttttaaaawt','ttttttaaaawt','ttttttaaaawt',
 'tttttaaaawt','tttttaaaawh','ttttaaaawh','tttaaawwh','ttaaawwh',
 'htaawgh','hwwggh','yygb','ggb','wwyg','bygb','haa','hat','hat','hat',
 'hag','wyg','gyygg','ggawyyg','hhaaayyg','wwwwwwwyy','ggggggggb'
])
const swords=carve([
 'w','wi','wi','wii','wii','wiii','wiii','wiii','wiii','wiii','wiii','wiii',
 'wiii','wiii','wiii','wiii','wiii','wiis','wiss','ssnn',
 'yyggggggyy','rwyyyyyyyyyg','rrbgggbb..gg','bdkk.......b',
 'yy','bb','yy','bb','ryg','rb'
])
// Five crossing strokes, with a single point at twelve o'clock.
function pentagram(){
  const p=new Pixels(32,32)
  const tips=Array.from({length:5},(_,i)=>{
    const a=i*2*Math.PI/5
    return [13*Math.sin(a),-13*Math.cos(a)]
  })
  for(let y=1;y<31;y++)for(let x=1;x<31;x++){
    const u=x-15.5,v=y-15.5,r=Math.hypot(u,v)
    if(r>15)continue
    if(r>=12.8){
      p.put(x,y,r>14.2?(u+v<0?0xff8a79:0xb61734):0xf83340)
    }
    for(let i=0;i<5;i++){
      const [a,b]=tips[i],[c,d]=tips[(i+2)%5],dx=c-a,dy=d-b
      const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy)))
      const dist=Math.hypot(u-a-t*dx,v-b-t*dy)
      if(dist<=1.25){
        const edge=((u-a)*dy-(v-b)*dx)/Math.hypot(dx,dy)
        p.put(x,y,edge<-.55?0xff8571:edge>.65?0xcd1631:0xff3742)
      }
    }
  }
  return p
}
const pentacles=pentagram()
function details(key,p){
  const put=(x,y,c)=>p.put(x,y,c)
  if(key==='staves'){
    // Crystal facets, shaft fluting and brass ferrule.
    p.rect(15,5,2,2,0xfffaff).rect(13,5,6,1,0xffd5ff)
    p.rect(15,4,1,4,0xfffaff)
    for(let i=0;i<3;i++)p.rect(14,17+i*4,2,1,0xffdf79).rect(16,16+i*4,2,1,0xba622f)
  }
  if(key==='cups'){
    for(let y=0;y<=4;y++)for(let x=-2;x<=2;x++){
      const d=Math.abs(y-2)+Math.abs(x)
      if(d<=2)put(15+x,9+y,d===2?0x105265:d===1?0xffce49:0xfffee4)
    }
    p.rect(5,2,5,1,0xffffff).rect(8,6,2,2,0xebfffe)
  }
  if(key==='swords'){
    p.rect(15,7,1,12,0x5892e1).rect(16,7,1,12,0x3458b2)
    for(let i=0;i<3;i++)p.rect(12+i,13-i,1,2,0xffffff)
    p.rect(15,22,1,1,0xfffdea)
  }
  // Outline follows the actual silhouette, including holes.
  const out=new Pixels(32,32)
  for(let y=1;y<31;y++)for(let x=1;x<31;x++)
    if(p.get(x,y)!=null)out.rect(x-1,y-1,3,3,ink)
  return out.stamp(p,0,0)
}
const flip=p=>{
  const out=new Pixels(p.w,p.h)
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)out.put(p.w-1-x,p.h-1-y,p.get(x,y))
  return out
}
const save=(name,p)=>fs.writeFileSync(path.join(dir,name+'.png'),p.png())
fs.mkdirSync(path.join(dir,'large'),{recursive:true})
const atlas=new Pixels(128,64),sheet=new Pixels(408,217).rect(0,0,408,217,0x170d2b)
function label(str,x,y,color=0xffe69f,scale=1){
  const glyphs=[...str].map(ch=>sprite(font[ch],{'#':color}))
  x-=Math.floor(glyphs.reduce((a,g)=>a+g.w+1,0)*scale/2)
  for(const glyph of glyphs){sheet.stamp(glyph,x,y,scale);x+=(glyph.w+1)*scale}
}
const frames={}
for(const [i,[key,obj]] of Object.entries({staves,cups,swords,pentacles}).entries()){
  const top=details(key,obj),bottom=flip(top)
  assert(top.png().equals(flip(bottom).png()))
  const x=51+i*102
  label(key.toUpperCase(),x,9)
  for(const [j,p] of [top,bottom].entries()){
    const name=key+(j?'-inverted':'')
    save(name,p)
    save("large/"+name,new Pixels(256,256).stamp(p,0,0,8))
    atlas.stamp(p,i*32,j*32)
    frames[name]={x:i*32,y:j*32,w:32,h:32}
    sheet.stamp(p,x-32,23+73*j,2)
  }
  sheet.rect(x-39,165,78,1,0x543359)
  label(['7','10','4','8'][i],x-20,185,0xfff7de,2)
  sheet.stamp(top,x-5,176)
}
save('suits',atlas)
fs.writeFileSync(path.join(dir,'suits.json'),JSON.stringify({image:'suits.png',frames},null,2)+'\n')
save('preview',new Pixels(1224,651).stamp(sheet,0,0,3))