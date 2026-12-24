// A small, deterministic pixel city. Build the skyline once and sample it in the river.
(()=>{
const screen=document.querySelector('#sky'), pause=document.querySelector('#motion'), weather=document.querySelector('#weather')
const ctx=screen.getContext('2d',{alpha:false})
if(!ctx)return
const W=screen.width,H=screen.height,shore=267
const city=document.createElement('canvas')
city.width=W;city.height=H
const c=city.getContext('2d')
let seed=3745
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x,y,X,Y,col,weight=1){
 const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
 for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,weight,weight,col)
}
const black='#09090b', ink='#110d11', ruby='#ff254b',light='#ffb098'
box(0,0,W,H,black)
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'#24071200');box(x-r,y-r,2*r,2*r,g)
}
glow(305,210,290,'#dd133b')
glow(294,145,182,'#fa2442')
// Broken bands of clouds cut across the moon.
for(let j=0;j<135;j++)box(rnd()*W,25+rnd()*160,30+Math.floor(100*rnd()),1+Math.floor(7*rnd()),'#160b1924')
for(let y=-77;y<=77;y++){
 const d=Math.floor(Math.sqrt(77*77-y*y))
 box(292-d,130+y,2*d,1,y<-26?'#ff3651':y<24?'#ff2446':'#f71d3f')
}
for(let k=0;k<34;k++){
 const x=160+rnd()*200,y=69+rnd()*118,w=8+Math.floor(95*rnd())
 for(let j=0;j<5;j++)box(x+rnd()*20,y+rnd()*4,w,1,'#4d0d2360')
}
for(let k=0;k<16000;k++)box(rnd()*W,rnd()*shore,1,1,rnd()<.5?'#ff5f7326':'#00000035')
const lamps=[]
function building(x,y,w,depth){
 const color=['#800e29','#4d1021','#280f1b','#150e15',black][depth]
 const side=Math.max(3,Math.round(w*.26))
 box(x,y,w,shore-y,color)
 box(x,y,side,shore-y,'#07081355')
 box(x,y,w,1,'#ff335244')
 if(rnd()<.6)box(x+2,y-3,Math.ceil(w*.55),3,color)
 if(rnd()<.33){const h=4+Math.floor(rnd()*18);box(x+4,y-h,1,h,color);lamps.push([x+4,y-h])}
 if(depth<1)return
 const stride=depth===4?6:4
 for(let row=y+3;row<shore;row+=stride){
  const chance=rnd()*.6
  for(let a=x+side+1;a<x+w-2;a+=depth===4?5:3){
   const col=rnd()<chance?(rnd()<.06?light:rnd()<.4?'#ff2b45':'#a71a32'):'#400f21'
   if(rnd()<.71)box(a,row,depth===4?3:2,depth===4?2:1,col)
  }
 }
 if(depth>2){box(x+w-1,y,1,shore-y,'#8a1529');box(x+side,y,1,shore-y,'#4b1223')}
}
for(let layer=0;layer<3;layer++){
 for(let x=0;x<W;){
  const w=6+Math.floor(rnd()*(10+layer*7))
  const y=150+layer*24+rnd()*55-32*Math.cos(x*.028)
  building(x,Math.floor(y),w,layer);x+=w+Math.floor(rnd()*3)
 }
}
// Steel tower, antenna and two illuminated observation decks.
const tx=319
for(let j=0;j<2;j++){
 const dir=j?1:-1
 for(let i=0;i<12;i++){
  const a=3+Math.round(.20*i*i),b=3+Math.round(.20*(i+1)**2),y=93+i*12
  line(tx+a*dir,y,tx+b*dir,y+12,ink,3)
  line(tx+(a-1)*dir,y,tx+(b-1)*dir,y+12,i%3?ruby:light)
  line(tx+(a*.5)*dir,y,tx+(b*.5)*dir,y+12,ink,2)
  line(tx+a*dir,y,tx+b*.5*dir,y+12,ink)
  line(tx+a*.5*dir,y,tx+b*dir,y+12,ink)
  line(tx+a*.45*dir,y,tx+a*dir,y,ink,2)
 }
}
for(let i=0;i<5;i++)box(tx-1,35+11*i,3,11,i%2?light:'#3b1222')
box(tx,23,1,13,ruby);lamps.push([tx,23])
for(const [y,r] of [[91,6],[155,13]]){
 box(tx-r,y,r*2+1,9,ink);box(tx-r-1,y,2*r+3,2,'#440f1b');box(tx-r,y+7,2*r+1,1,light)
 for(let i=-r+1;i<r;i+=3)box(tx+i,y+3,2,2,i%2?ruby:light)
}
for(let x=0;x<W;){const w=13+Math.floor(16*rnd());building(x,Math.floor(220+22*rnd()),w,3);x+=w}
for(const [x,y,w] of [[65,147,38],[113,168,33],[154,130,30],[177,184,35],[213,207,28],[360,184,43],[394,145,34],[430,103,37],[463,176,36],[491,117,24],[1,105,55],[90,196,44],[152,223,24],[405,203,47],[464,212,44]])building(x,y,w,4)
// Rooftop sign, hand drawn at its native pixel resolution.
box(422,115,28,34,black);box(423,116,26,32,ruby);box(424,117,24,30,'#300e16')
for(const [i,row] of ['111111111','000010000','111111111','100010001','110011001','101010101','110011001','101010101','100010011'].entries())
 for(let j=0;j<9;j++)if(row[j]==='1')box(427+j*2,123+i*2,2,2,light)
glow(436,132,30,'#ff20474d')
for(let x=0;x<W;x+=7)box(x,255,Math.ceil(rnd()*5),3,rnd()<.3?'#ff6449':'#8b1531')
box(0,259,W,9,black)
for(let x=0;x<W;x+=21)box(x,265,9,1,'#ef294e')
// Power lines.
for(const [x,y] of [[102,103],[474,49]]){
 box(x,y,4,shore-y,black)
 for(let k=0;k<2;k++)box(x-11,y+5+k*12,26,2,black)
}
for(let j=0;j<4;j++)for(let x=102;x<475;x++){
 const t=(x-102)/372
 box(x,108-54*t+j*6+Math.sin(t*Math.PI)*(33+j*3),1,1,black)
}
const drops=Array.from({length:450},()=>[rnd()*W,rnd()*H,1+rnd()*3])
let clock=0,frame,visible=true,last=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches,level=1
function draw(){
 ctx.drawImage(city,0,0)
 const t=clock*.001
 for(let y=0;y<H-shore;y++){
  const offset=Math.floor((Math.sin(y*55+t*3)+Math.cos(y*21-t*1.8))*(1+y*.16))
  ctx.drawImage(city,0,shore-2-Math.floor(y*2.5),W,1,offset,shore+y,W,1)
  ctx.fillStyle='rgba(8,7,11,'+(.22+y*.010)+')';ctx.fillRect(0,shore+y,W,1)
 }
 ctx.fillStyle=Math.sin(t*3)>.3?light:ruby
 for(const [x,y] of lamps)ctx.fillRect(Math.round(x),Math.round(y),2,2)
 // A passing train along the elevated tracks.
 for(let i=0;i<4;i++){
  const x=Math.floor((t*36+202)%850)-63*i
  ctx.fillStyle=ink;ctx.fillRect(x,247,61,11)
  ctx.fillStyle='#ef2346';ctx.fillRect(x,256,61,1)
  for(let w=3;w<58;w+=7){ctx.fillStyle=w%3?light:'#e94152';ctx.fillRect(x+w,250,5,3)}
 }
 if(level)for(let i=0;i<level*205;i++){
  const [a,b,z]=drops[i],y=(b+t*60*z)%H,x=(a+W-y*.23)%W
  ctx.fillStyle=z>3?'#ffadb25c':'#ff78854f'
  for(let j=0;j<z*1.8;j++)ctx.fillRect(Math.round(x-j*.23),Math.round(y+j),1,1)
  if(y>shore&&y%6<1)ctx.fillRect(x,y,5,1)
 }
}
function tick(now){
 if(now-last>39){clock+=Math.min(70,now-last);last=now;draw()}
 frame=requestAnimationFrame(tick)
}
function update(){
 cancelAnimationFrame(frame);draw()
 pause.textContent=paused?'▶ Play':'Ⅱ Pause'
 pause.hidden=weather.hidden=false
 if(!paused&&visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
}
pause.onclick=()=>{paused=!paused;update()}
weather.onclick=()=>{level=(level+1)%3;weather.textContent=['Clear','Rain','Downpour'][level]+' ↻';draw()}
reduced.onchange=()=>{paused=reduced.matches;update()}
document.addEventListener('visibilitychange',update)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(screen)
update()
screen.classList.add('painted')
})()
