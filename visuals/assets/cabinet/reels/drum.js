// Collapse only the vertical axis. Cache three averaged rows per card so the
// fast phase costs one texture read per lane, even on a low-end phone.
function streakTexture(cards,makeCanvas){
 let source=makeCanvas(176,276*cards.length)
 const ctx=source.getContext('2d')
 ctx.fillStyle='#261526'
 ctx.fillRect(0,0,source.width,source.height)
 cards.forEach((tile,i)=>ctx.drawImage(tile,0,276*i))
 for(const rows of [138,69,35,18,9,5,3]){
  const next=makeCanvas(176,rows*cards.length)
  next.getContext('2d').drawImage(source,0,0,next.width,next.height)
  source=next
 }
 const loop=makeCanvas(176,source.height*2)
 const g=loop.getContext('2d')
 g.drawImage(source,0,0)
 g.drawImage(source,0,source.height)
 return loop
}

function spinFrame(canvas,strip,lane,ms,streak){
 const elapsed=ms-500,duration=1400+260*lane
 const t=Math.min(1,Math.max(0,elapsed/duration))
 // The opaque streak covers the handoff to any landing index. No need to
 // traverse the intervening cards. Index zero is the requested result.
 const u=Math.min(1,Math.max(0,elapsed/245))
 const opacity=1-u*u*(3-2*u)
 const remaining=6*(1-t)**2.2
 if(opacity<1)paintDrum(canvas,strip,remaining)
 if(opacity>0){
  const ctx=canvas.getContext('2d')
  if(opacity===1)ctx.clearRect(0,0,200,620)
  const travel=elapsed<0?elapsed*.019:6-remaining
  const period=streak.height/2
  const offset=((lane*4.3-travel*3)%period+period)%period
  ctx.save()
  ctx.globalAlpha=opacity
  ctx.imageSmoothingEnabled=true
  // Interpolate across the internal repeat, away from the outer texture edges.
  ctx.drawImage(streak,12,-(offset+1)*80,176,streak.height*80)
  ctx.restore()
 }
 return t<1
}

// One drum. Each tile is a complete upright or reversed card, including its value.
// The draw occupies y=172..448. The adjacent faces roll out of view at y=20 and 600.
function paintDrum(canvas, tiles, position) {
 const ctx=canvas.getContext('2d')
 ctx.clearRect(0,0,200,620)
 ctx.imageSmoothingEnabled=true
 const tileAt=n=>tiles[(n%tiles.length+tiles.length)%tiles.length]
 const pitch=284
 // Project distance along the drum onto the front plane, keeping the draw flat.
 function project(s){
  const a=Math.abs(s)
  return 310+Math.sign(s)*(a<=142?a:142+148*Math.sin(Math.min(1,(a-142)/pitch)*Math.PI/2))
 }
 const base=Math.round(position)
 for(let i=base-2;i<=base+2;i++){
  const tile=tileAt(i)
  if(!tile)continue
  const start=(i-position)*pitch-138
  if(start>=426||start+276<=-426)continue
  if(Math.abs(start+138)<.001){
   ctx.drawImage(tile,12,172,176,276)
   continue
  }
  // Shared integer boundaries keep adjacent strips seamless at fractional scroll offsets.
  for(let y=0;y<276;y+=4){
   const a=Math.round(project(start+y)),b=Math.round(project(start+y+4))
   if(b<=a)continue
   const edge=Math.max(0,(Math.abs(a-310)-142)/148)
   const x=12+Math.round(7*edge*edge)
   ctx.drawImage(tile,0,y,tile.width,4,x,a,200-2*x,b-a)
  }
 }
}
