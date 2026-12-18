// Interaktywny model 27 komórek w układzie współrzędnych.
function initCube(c){
 const g=c.getContext('2d')
 let a=.65,b=.46,drag
 const render=()=>{
  const k=Math.min(3,Math.max(1,c.clientWidth*devicePixelRatio/600))
  c.width=600*k;c.height=380*k;g.scale(k,k)
  let sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b)
  const proj=([x,y,z])=>[300+57*(x*ca+y*sa),183+57*((x*sa-y*ca)*sb-z*cb)]
  const path=(p,col,w=1,fill='')=>{
   g.beginPath();p.forEach(v=>g.lineTo(...v))
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(col){g.lineWidth=w;g.strokeStyle=col;g.stroke()}
  }
  g.lineJoin='round'
  const grad=g.createRadialGradient(300,238,58,300,238,302)
  grad.addColorStop(0,'#5278a684');grad.addColorStop(1,'#33577900')
  for(let i=-16;i<=16;i++){
   path([proj([i/2,-8,-1.5]),proj([i/2,8,-1.5])],grad,.7)
   path([proj([-8,i/2,-1.5]),proj([8,i/2,-1.5])],grad,.7)
  }
  function dot([x,y],r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)dot(proj([i,j,-1.5]),1.45,grad)
  const axes=['#ffac80','#71f6d2','#9cb0ff']
  function axis(j,d){return proj([j===0?d:0,j===1?d:0,j===2?d:0])}
  axes.forEach((col,j)=>{
   const end=axis(j,j===2?3.05:4.15),start=axis(j,-4.5)
   g.setLineDash([5,6]);path([start,axis(j,0)],col+'85',1);g.setLineDash([])
   path([axis(j,0),end],col,1.55)
   g.save();g.translate(...end)
   const theta=Math.atan2(end[1]-183,end[0]-300)
   g.rotate(theta);path([[2,0],[-10,4],[-8,0],[-10,-4]],null,1,col)
   g.restore();g.font='italic 600 21px Georgia';g.textAlign='center';g.fillStyle=col;g.fillText('xyz'[j],end[0]+(j===2?16:16*Math.cos(theta)),end[1]+(j===2?6:16*Math.sin(theta)+6))
  })
  const depth=[sa*cb,-ca*cb,sb],cells=[]
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)cells.push([x,y,z])
  const distance=p=>p.reduce((s,n,i)=>s+n*depth[i],0)
  cells.sort((p,q)=>distance(p)-distance(q))
  for(let p of cells){
   for(let j=0;j<3;j++){
    const face=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>{
     const h=p.slice();h[j]+=Math.sign(depth[j])*.464
     h[(j+1)%3]+=u*.464;h[(j+2)%3]+=v*.464
     return proj(h)
    })
    let hue=193-8*p[2]+10*p[0]+7*p[1]+[4,14,-10][j]
    let light=[36,38,57][j]+p[2]*5-p[0]*2
    const paint=g.createLinearGradient(...face[2],...face[0])
    paint.addColorStop(0,'hsla('+hue+',90%,'+(light-13)+'%,0.85)')
    paint.addColorStop(.9,'hsla('+hue+',87%,'+(light+2)+'%,0.91)')
    paint.addColorStop(1,'hsla('+hue+',87%,'+(light+8)+'%,0.92)')
    path(face,'hsla('+hue+',100%,82%,0.9)',1.15,paint)
    path([face[3],face[0],face[1]],'#e4ffff68',1.25)
   }
  }
 }
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY,a,b];c.setPointerCapture(e.pointerId)}
 c.onlostpointercapture=()=>drag=null
 function turn(x,y){a=x;b=Math.min(.99,Math.max(.15,y));render()}
 c.onpointermove=e=>{if(drag)turn(drag[2]+(e.clientX-drag[0])*.009,drag[3]+(e.clientY-drag[1])*.007)}
 c.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();turn(a+.15*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),b+.1*((e.key==='ArrowUp')-(e.key==='ArrowDown')))}}
 c.ondblclick=()=>turn(.65,.46)
 render()
}
