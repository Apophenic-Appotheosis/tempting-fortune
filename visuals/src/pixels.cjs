// Transparent pixel canvas. Coordinates are native pixels. No npm dependencies.
const { crc32, deflateSync } = require('node:zlib')
const u32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b }
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  return Buffer.concat([u32(data.length),body,u32(crc32(body))])
}
class Pixels {
  constructor(w,h) {
    this.w=w; this.h=h
    this.data=Buffer.alloc((4*w+1)*h) // PNG rows use the None filter.
  }
  put(x,y,c) {
    if (x<0 || y<0 || x>=this.w || y>=this.h) throw Error('Outside sprite: '+x+','+y)
    this.data.writeUInt32BE(c == null ? 0 : c*256+255, y*(4*this.w+1)+1+4*x)
  }
  get(x,y) {
    const n=this.data.readUInt32BE(y*(4*this.w+1)+1+x*4)
    return n ? n>>>8 : null
  }
  rect(x,y,w,h,c) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.put(x+i,y+j,c)
    return this
  }
  stamp(img,x,y,scale=1) {
    for(let j=0;j<img.h;j++) for(let i=0;i<img.w;i++) {
      const c=img.get(i,j)
      if (c!=null) this.rect(x+i*scale,y+j*scale,scale,scale,c)
    }
    return this
  }
  // Cut corners. A vertical band can be painted with a per-row function.
  bevel(x,y,w,h,cut,c) {
    for(let j=0;j<h;j++){
      const skip=Math.max(0,cut-Math.min(j,h-1-j))
      this.rect(x+skip,y+j,w-2*skip,1,typeof c==='function'?c(j,h):c)
    }
    return this
  }
  png() {
    const ihdr=Buffer.concat([u32(this.w),u32(this.h),Buffer.from([8,6,0,0,0])])
    return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),
      chunk('IDAT',deflateSync(this.data,{level:9})),chunk('IEND',Buffer.alloc(0))])
  }
}
function sprite(rows,palette) {
  const out=new Pixels(rows[0].length,rows.length)
  rows.forEach((row,y)=>{
    if(row.length!==out.w) throw Error('Invalid sprite row '+row)
    ;[...row].forEach((ch,x)=>{
      if (ch==='.') return
      if(!(ch in palette)) throw Error('No color for '+ch)
      out.put(x,y,palette[ch])
    })
  })
  return out
}
// Android source nine-patch. Stretch intervals and content rect use exclusive ends.
function nine(img,[x1,y1,x2,y2],[left,top,right,bottom]) {
  const {w,h}=img
  if(x1<0||x2>w||x1>=x2||y1<0||y2>h||y1>=y2||w<=left+right||h<=top+bottom)
    throw Error('Bad stretch or content area')
  return new Pixels(w+2,h+2).stamp(img,1,1)
    .rect(x1+1,0,x2-x1,1,0).rect(0,y1+1,1,y2-y1,0)
    .rect(left+1,h+1,w-left-right,1,0).rect(w+1,top+1,1,h-top-bottom,0)
}
module.exports={Pixels,sprite,nine}
