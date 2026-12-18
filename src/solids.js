// Wyznaczniki i odwrotność. Rzut ortogonalny, współrzędne w jednostkach modelu.
const renderSolids=(host,id)=>{
  const mint='#65ecd1',gold='#ffd07e',lilac='#bba4ff',ink='#e7f2ff'
  const A=[[2,0,1],[1,1,2],[0,1,1]]
  const neg=x=>String(x).replace('-','−'), sub=n=>'₁₂₃'[n]
  const num=x=>neg(+x.toFixed(3)).replace('.',',')
  const factor=v=>v<0?'('+num(v)+')':num(v)
  const minus=(a,b)=>a.map((x,j)=>x-b[j])
  const minor=(i,j)=>{
    const [[a,b],[c,d]]=A.filter((_,r)=>r!==i).map(row=>row.filter((_,k)=>k!==j))
    return {M:a*d-b*c,exp:a+' · '+d+' − '+b+' · '+c}
  }
  const C=A.map((row,i)=>row.map((_,j)=>(-1)**(i+j)*minor(i,j).M))
  const inverse=C.map((row,i)=>row.map((_,j)=>-C[j][i]))
  const R=[[1,1,0,1,0,0],[1,2,1,0,1,0],[0,1,2,0,0,1]]
  const ops=[[1,0],[2,1],[1,2],[0,1]]
  const opts={
    det2:['Pole równoległoboku','Zmień drugą współrzędną wektora v. Sprawdź, kiedy oba wektory leżą na jednej prostej.'],
    sarrus:['Sześć przekątnych','Wybierz przekątną. Dwie kolumny za kreską są kopią pierwszych dwóch.'],
    laplace:['Wytnij minor','Wybierz pole. Z czterech turkusowych liczb pozostałych po usunięciu wiersza i kolumny oblicz wyznacznik.'],
    wlasnosci:['Objętość po operacji','Zacznij od macierzy jednostkowej I. Każdy przycisk zmienia ją na inny sposób.'],
    dolaczona:['Dokąd trafia dopełnienie?','Wybierz element C. Po transpozycji wiersz i kolumna zamienią się rolami.'],
    odwrotna:['Droga powrotna','Przekształć kwadrat jednostkowy przez A, a następnie przez A⁻¹. Przerywany kontur ułatwia porównanie pól.'],
    jordan:['Dwie połowy, jedna operacja','Śledź wszystkie sześć pól wiersza. Turkus oznacza zmieniony wiersz, a złoto ten, który odejmujesz.']
  }
  const [title,description]=opts[id]
  const block=['laplace','sarrus','dolaczona','jordan'].includes(id)
  const volume=id==='wlasnosci'
  const start=block?[.19,1.16]:volume?[.65,.51]:[.30,.98]
  let [yaw,elevation]=start,drag=null,step=0,cell=id==='dolaczona'?7:0,height=3
  host.innerHTML='<div class="solids"><div class="solid-stage"><canvas width="680" height="428" tabindex="0" aria-label="'+title+'. Obracaj strzałkami."></canvas><div><span>Przeciągnij lub użyj strzałek</span><button type="button" class="light">Przywróć widok</button></div></div><div class="solid-side"><h3>'+title+'</h3><p>'+description+'</p><div class="solid-controls"></div><div class="solid-reading" aria-live="polite"></div></div></div>'
  const one=s=>host.querySelector(s),canvas=one('canvas'),g=canvas.getContext('2d')
  const controls=one('.solid-controls'),reading=one('.solid-reading')
  const W=680,H=428
  const proj=([x,y,z=0])=>[x*Math.cos(yaw)+y*Math.sin(yaw),(x*Math.sin(yaw)-y*Math.cos(yaw))*Math.sin(elevation)-z*Math.cos(elevation)]
  let project=proj,scale=1
  function fit(points,maxScale=125){
    const P=points.map(proj),X=P.map(p=>p[0]),Y=P.map(p=>p[1])
    const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y)
    scale=Math.min(maxScale,(W-92)/(x1-x0),(H-79)/(y1-y0))
    project=p=>{
      const [x,y]=proj(p)
      return [W/2+(x-(x0+x1)/2)*scale,H/2+(y-(y0+y1)/2)*scale]
    }
  }
  function path(points,color,width=2,fill=null){
    g.beginPath()
    for(const p of points)g.lineTo(...project(p))
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(color){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
  }
  function text(s,p,color,size=25,offX=0,offY=0){
    const [x,y]=project(p)
    g.font='bold '+size+'px system-ui, sans-serif'
    g.textBaseline='middle';g.textAlign='center'
    g.lineWidth=4;g.strokeStyle='#091929';g.strokeText(s,x+offX,y+offY)
    g.fillStyle=color;g.fillText(s,x+offX,y+offY)
  }
  function arrow(p,q,color,label){
    path([p,q],color,5)
    const [x,y]=project(q),[sx,sy]=project(p)
    g.save();g.translate(x,y);g.rotate(Math.atan2(y-sy,x-sx))
    g.fillStyle=color;g.beginPath();g.moveTo(4,0);g.lineTo(-16,-9);g.lineTo(-16,9);g.fill();g.restore()
    text(label,q,color,27,0,-22)
  }
  function tiles(B,tint,cut=0){
    const point=(i,j)=>[j+(cut&&j>=cut?.20:0),-i,0]
    const boxes=[]
    B.forEach((r,i)=>r.forEach((v,j)=>{
      const [x,y]=point(i,j),role=tint(i,j)
      const z=role==='low'?-.13:role?.21:0
      const top=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,w])=>[x+u*.44,y+w*.44,z])
      boxes.push({v,x,y,z,role,top})
    }))
    fit(boxes.flatMap(box=>box.top.flatMap(([x,y])=>[[x,y,.21],[x,y,-.33]])),101)
    if(cut)path([[cut-.4,.46,-.08],[cut-.4,-2.46,-.08]],'#88aac9',3)
    const depth=box=>box.x*Math.sin(yaw)-box.y*Math.cos(yaw)
    for(const box of boxes.sort((a,b)=>depth(a)-depth(b))){
      const {x,y,z,v,role,top}=box,low=role==='low'
      const edge=low?'#253c52':role||'#4b6685'
      const fill=low?'#102134':role===mint?'#164d4c':role===gold?'#59452d':role===lilac?'#41375e':'#192e48'
      const base=top.map(([u,w])=>[u,w,-.33])
      for(const [a,b] of [[0,1],yaw>0?[1,2]:[0,3]])path([top[a],top[b],base[b],base[a]],edge,1.3,'#0e2032')
      path(top,edge,role&&!low?3:1.6,fill)
      text(neg(v),[x,y,z],low?'#8092aa':role||ink,Math.min(42,scale*.46))
    }
  }
  function plane(d,phase){
    const O=[0,0],u=[2,1],v=[-1,d],corners=[O,u,[1,1+d],v],unit=[O,[1,0],[1,1],[0,1]]
    const moved=phase===1
    const ymin=id==='det2'?-3:-1
    fit([[-2,ymin],[-2,4.6],[3,ymin],[3,4.6]])
    for(let i=-2;i<=3;i++)path([[i,ymin],[i,4.6]],i?'#213a54':'#7791a8',i?1.5:2)
    for(let i=ymin;i<=4;i++)path([[-2,i],[3,i]],i?'#213a54':'#7791a8',i?1.5:2)
    text('x',[3,0],ink,22,18,0);text('y',[0,4.6],ink,22,0,-14)
    const Q=moved?corners:unit
    if(id==='odwrotna'){
      g.setLineDash([6,6])
      path(moved?unit:corners,'#95abc1',2,'#31476716')
      g.setLineDash([])
    }
    path(Q,lilac,3,'#a793ff35')
    arrow(O,Q[1],mint,'u');arrow(O,Q[3],gold,'v')
    text('0',O,ink,20,-13,15)
  }
  function solid(B){
    const points=Array.from({length:8},(_,k)=>B.map(row=>row.reduce((sum,v,j)=>sum+v*((k>>j)&1),0)))
    fit([[-1,-1,0],[2,-1,0],[2,2,0],[-1,2,0],[0,0,2],[2,2,2]])
    for(let i=-1;i<=2;i++){path([[i,-1],[i,2]],'#244059');path([[-1,i],[2,i]],'#244059')}
    const color=[mint,gold,lilac]
    for(const k of [1,2,4]){
      const other=[1,2,4].filter(i=>i!==k)
      for(const a of [0,k])path([a,a+other[0],a+other[0]+other[1],a+other[1]].map(j=>points[j]),null,1,color[Math.log2(k)]+'25')
    }
    for(let i=1;i<8;i++)for(const j of [1,2,4])if(!(i&j))path([points[i],points[i+j]],'#aac6de',2.4)
    for(let j=0;j<3;j++)arrow(points[0],points[1<<j],color[j],'k'+sub(j))
  }
  const label=(title,body,note)=>[title,body,note]
  function draw(){
    g.clearRect(0,0,W,H);g.lineJoin='round'
    if(id==='det2'){
      const d=2*height+1
      plane(height,1)
      return label('u = (2, 1)   v = (−1, '+num(height)+')','det A = 2 · '+factor(height)+' + 1 = '+num(d),
        d===0?'Pole wynosi 0. Oba wektory leżą na jednej prostej.':'Pole wynosi '+num(Math.abs(d))+'. '+(d<0?'Orientacja jest odwrócona.':'Orientacja jest dodatnia.'))
    }
    if(id==='odwrotna'){
      plane(3,step)
      return label(['Kwadrat jednostkowy','Obraz przez A','Po zastosowaniu A⁻¹'][step],step===1?'u = (2, 1)   v = (−1, 3)':'u = (1, 0)   v = (0, 1)',[
        'Pole wynosi 1. Przerywany obrys zapowiada wynik mnożenia przez A.',
        'Pole rośnie do 7. Boki u i v to kolumny A.',
        'Pole znów wynosi 1. A⁻¹A = I, więc każdy punkt wrócił na swoje miejsce.'
      ][step])
    }
    if(id==='wlasnosci'){
      const B=[[1,0,0],[0,1,0],[0,0,1]]
      if(step===1)B[0][1]=1
      if(step===2)B[2][2]=2
      if(step===3)for(let i=0;i<3;i++)B[i][i]=2
      if(step===4)[B[0],B[1]]=[B[1],B[0]]
      solid(B)
      const d=[1,1,2,8,-1][step]
      return label(['Macierz I','W₁ ← W₁ + W₂','W₃ ← 2W₃','2I','W₁ ↔ W₂'][step],'det = '+neg(d)+'   |   V = '+Math.abs(d),
        ['Wektory k₁, k₂ i k₃ to kolumny macierzy. Tworzą sześcian jednostkowy.','Ścinanie zachowuje pole podstawy i wysokość.','Podwajasz wysokość. Objętość też się podwaja.','Dwa razy dłuższe krawędzie dają 2³ = 8 razy większą objętość.','Wektory k₁ i k₂ zamieniły się miejscami. Zmienił się znak wyznacznika.'][step])
    }
    if(id==='sarrus'){
      const E=A.map(r=>r.concat(r.slice(0,2))),up=step>=3,j=step%3
      tiles(E,(r,k)=>k===j+(up?2-r:r)?up?gold:mint:null,3)
      const f=[0,1,2].map(n=>E[up?2-n:n][j+n])
      return label((up?'↗ Odejmij':'↘ Dodaj')+' iloczyn '+(j+1),f.join(' · ')+' = '+f.reduce((x,y)=>x*y),
        'det A = (2 + 0 + 1) − (0 + 4 + 0) = −1')
    }
    if(id==='laplace'){
      const i=Math.floor(cell/3),j=cell%3
      tiles(A,(r,k)=>i===r&&j===k?gold:i===r||j===k?'low':mint)
      const {M,exp}=minor(i,j),ij=sub(i)+sub(j)
      return label('M'+ij+' = '+exp+' = '+neg(M),'C'+ij+' = '+((i+j)%2?'−':'')+factor(M)+' = '+neg(C[i][j]),
        'Składnik rozwinięcia to '+A[i][j]+' · '+factor(C[i][j])+' = '+neg(A[i][j]*C[i][j])+'.')
    }
    if(id==='dolaczona'){
      const i=Math.floor(cell/3),j=cell%3,src=sub(i)+sub(j),dst=sub(j)+sub(i)
      const B=step===0?C:step===1?C.map((row,r)=>row.map((_,k)=>C[k][r])):inverse
      tiles(B,(r,k)=>r===(step?j:i)&&k===(step?i:j)?step===0?gold:mint:null)
      return label(['Macierz dopełnień C','Macierz dołączona Cᵀ','Macierz odwrotna A⁻¹'][step],
        'C'+src+' = '+neg(C[i][j])+'   →   (A⁻¹)'+dst+' = '+neg(inverse[j][i]),
        'Element ('+(i+1)+', '+(j+1)+') trafia na pozycję ('+(j+1)+', '+(i+1)+'). Dzielenie przez det A = −1 zmienia jego znak.')
    }
    const B=R.map(r=>r.slice())
    for(const [i,j] of ops.slice(0,step))B[i]=minus(B[i],B[j])
    const [i,j]=ops[step-1]||[]
    tiles(B,(r,k)=>step===0?k>2?lilac:null:r===i?mint:r===j?gold:null,3)
    return step===0?label('Start','[ A | I ]','Wyzeruj po kolei pola pod przekątną, a potem nad nią.'):
      label('Krok '+step+' z 4','W'+sub(i)+' ← W'+sub(i)+' − W'+sub(j),step===4?'Lewa strona to teraz I. Po prawej odczytasz A⁻¹.':'Wynik wiersza '+(i+1)+' po prawej to ('+B[i].slice(3).map(neg).join(', ')+').')
  }
  function update(){
    const [a,b,c]=draw()
    reading.innerHTML='<span>'+a+'</span><b>'+b+'</b><p>'+c+'</p>'
    controls.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',+button.value===(button.dataset.kind==='step'?step:cell)))
  }
  function choices(labels,kind='step'){
    const group=document.createElement('div')
    labels.forEach((name,n)=>{
      const btn=document.createElement('button')
      btn.type='button';btn.value=n;btn.textContent=name;btn.dataset.kind=kind
      btn.onclick=()=>{if(kind==='step')step=n;else cell=n;update()}
      group.append(btn)
    })
    controls.append(group)
  }
  if(id==='det2'){
    controls.innerHTML='<label>Wysokość końca v na osi Y <output>3</output><input type="range" min="-3" max="3" value="3" step="0.5"></label>'
    one('input').oninput=e=>{height=+e.target.value;one('output').textContent=num(height);update()}
  }
  if(id==='odwrotna')choices(['Start','Zastosuj A','Cofnij przez A⁻¹'])
  if(id==='wlasnosci')choices(['Start','Dodaj wiersz','Podwój wiersz','Podwój całość','Zamień wiersze'])
  if(id==='sarrus')choices(['↘ 1','↘ 2','↘ 3','↗ 1','↗ 2','↗ 3'])
  if(id==='laplace'||id==='dolaczona')choices(A.flatMap((r,i)=>r.map((_,j)=>(id==='laplace'?'a':'C')+sub(i)+sub(j))),'cell')
  if(id==='dolaczona')choices(['C','Cᵀ','A⁻¹'])
  if(id==='jordan')choices(['Start','1','2','3','4'])
  function rotate(x,y){
    yaw=block?Math.min(.5,Math.max(-.5,x)):x
    elevation=Math.max(block?.92:volume?.22:.48,Math.min(1.47,y))
    draw()
  }
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,elevation];canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{if(drag)rotate(drag[2]+(e.clientX-drag[0])*.009,drag[3]+(e.clientY-drag[1])*.007)}
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    rotate(yaw+.09*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),elevation+.09*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
  }
  one('.solid-stage button').onclick=()=>rotate(...start)
  function resize(){
    const k=Math.max(1,Math.min(3,canvas.clientWidth*(window.devicePixelRatio||1)/W))
    canvas.width=Math.round(k*W);canvas.height=Math.round(k*H)
    g.scale(k,k);update()
  }
  resize()
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resize)
  observer?.observe(canvas)
  return ()=>{observer?.disconnect();drag=null}
}
