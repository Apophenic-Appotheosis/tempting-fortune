// Standalone numeric layers for the 32 px Tempting Fortune suit art.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {inflateSync}=require('node:zlib')
const {Pixels,sprite}=require('./pixels.cjs'), letters=require('./font.cjs')
const dir=path.join(__dirname,'../assets/numbers')
fs.mkdirSync(path.join(dir,'large'),{recursive:true})
// Ten rows of six bits. All figures have a shared baseline.
const shapes={
  0:[30,63,51,51,51,51,51,51,63,30],
  1:[12,28,60,12,12,12,12,12,63,63],
  2:[30,63,51,3,7,14,28,56,63,63],
  3:[30,63,51,3,14,15,3,51,63,30],
  4:[6,14,30,54,54,63,63,6,6,6],
  5:[63,63,48,48,62,63,3,51,63,30],
  6:[15,31,56,48,62,63,51,51,63,30],
  7:[63,63,3,7,14,28,24,24,24,24],
  8:[30,63,51,51,30,63,51,51,63,30],
  9:[30,63,51,51,63,31,3,7,62,60],
  minus:[0,0,0,0,63,63,0,0,0,0]
}
function draw(value){
  const mask=new Pixels(32,32), out=new Pixels(32,32)
  const parts=value==='10'?['1','0']:[value]
  parts.forEach((key,i)=>{
    const left=parts.length===1?10:2+16*i
    shapes[key].forEach((bits,row)=>{
      for(let x=0;x<6;x++)if(bits&(32>>x))mask.rect(left+x*2,5+row*2,2,2,1)
    })
    if(key==='6'||key==='9')mask.rect(left,28,12,2,1)
  })
  // A continuous two-pixel black stroke follows both outer and inner contours.
  for(let y=2;y<30;y++)for(let x=2;x<30;x++)if(mask.get(x,y)){
    out.bevel(x-2,y-2,5,5,1,0)
  }
  for(let y=2;y<30;y++)for(let x=2;x<30;x++)if(mask.get(x,y)){
    const c=y>=28?0xffea83:!mask.get(x,y-1)?0xfffee0:
      !mask.get(x,y+1)?0xe57c22:!mask.get(x+1,y)?0xffac31:
      !mask.get(x-1,y)?0xfff7bc:y<14?0xffed98:0xffcf59
    out.put(x,y,c)
  }
  return out
}
function flip(p){
  const q=new Pixels(32,32)
  for(let y=0;y<32;y++)for(let x=0;x<32;x++)q.put(31-x,31-y,p.get(x,y))
  return q
}
function save(name,img){fs.writeFileSync(path.join(dir,name+'.png'),img.png())}
const keys=['1','2','3','4','5','6','7','8','9','10','minus','0']
const atlas=new Pixels(384,64), frames={}, art={}
keys.forEach((key,i)=>{
  const normal=draw(key),rev=flip(normal)
  assert(flip(rev).png().equals(normal.png()))
  ;[normal,rev].forEach((p,j)=>{
    const name=key+(j?'-inverted':'')
    art[name]=p
    save(name,p);save('large/'+name,new Pixels(256,256).stamp(p,0,0,8))
    atlas.stamp(p,i*32,j*32)
    frames[name]={x:i*32,y:j*32,w:32,h:32}
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
      if(!p.get(x,y))continue
      for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])
        assert.notEqual(p.get(x+dx,y+dy),null,'Unoutlined pixel')
    }
  })
})
for(const [a,b] of [['6','9-inverted'],['9','6-inverted']]){
  assert(art[a].get(15,29));assert.equal(art[b].get(15,29),null)
  assert(art[b].get(15,2));assert.equal(art[a].get(15,2),null)
}
save('numbers',atlas)
const meta={image:'numbers.png',frames,anchor:[16,16],signOffsetX:-24,invertedSignOffsetX:24}
fs.writeFileSync(path.join(dir,'numbers.json'),JSON.stringify(meta,null,2)+'\n')
// Proof uses only sprites exported by our own zero-filter pixel writer.
function suit(key){
  const png=fs.readFileSync(path.join(dir,'../suits',key+'.png'))
  const p=new Pixels(32,32)
  assert.equal(png.readUInt32BE(16),32)
  p.data=inflateSync(png.subarray(41,41+png.readUInt32BE(33)))
  return p
}
const proof=new Pixels(472,200).rect(0,0,472,200,0x180d2e)
function label(message,x,y){
  for(const ch of message){
    const glyph=sprite(letters[ch],{'#':0xffe3a0})
    proof.stamp(glyph,x,y);x+=glyph.w+1
  }
}
label('UPRIGHT',14,9)
label('INVERTED',14,66)
for(let j=0;j<2;j++){
  if(j)proof.rect(0,79,472,42,0xe1cba5)
  keys.forEach((key,i)=>proof.stamp(art[key+(j?'-inverted':'')],11+i*38,27+57*j))
}
label('SUIT PAIRINGS',14,133)
;[['6','staves'],['9','cups'],['10','swords'],['7','pentacles']].forEach(([key,s],i)=>{
  const x=32+113*i
  if(i===1||i===3)proof.stamp(art.minus,x-24,153)
  proof.stamp(art[key],x,153).stamp(suit(s),x+32,153)
})
save('preview',new Pixels(1416,600).stamp(proof,0,0,3))
