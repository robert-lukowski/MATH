// Jedna kolumna bryły reprezentuje jedną liczbę. Obrót zmienia tylko kamerę.
const renderBlocks = (host,id) => {
  const product=id==='mnozenie', ops=id==='dzialania', transpose=id==='transpozycja',
        types=id==='rodzaje', powers=id==='potegi', basic=id==='podstawy'
  const source=[[2,-1,3],[0,4,1]], other=product?[[1,2],[-2,1],[0,3]]:[[1,2,0],[3,-2,1]]
  const copy=M=>M.map(r=>r.slice()), plain=n=>String(n).replace('-','−'), signed=n=>n<0?'('+plain(n)+')':String(n)
  const sub=n=>'₀₁₂₃'[n+1], sup=n=>'⁰¹²³⁴⁵'[n]
  const variants=[
    ['Zerowa',[[0,0],[0,0]],'Wszystkie elementy są zerami. Widzisz same podstawy.'],
    ['Diagonalna',[[2,0],[0,3]],'Poza główną przekątną są tylko zera.'],
    ['Jednostkowa',[[1,0],[0,1]],'Obie jedynki stoją na głównej przekątnej.'],
    ['Górnotrójkątna',[[1,2],[0,1]],'Pod główną przekątną jest zero.'],
    ['Dolnotrójkątna',[[1,0],[2,1]],'Nad główną przekątną jest zero.'],
    ['Symetryczna',[[1,2],[2,1]],'Po obu stronach przekątnej odpowiadające sobie słupki są równe.']
  ]
  const actions=['A + B','A − B','2A','2A − B']
  let A=copy(source), B=copy(other), mode=types?1:powers?2:0,
      i=powers?0:1, j=transpose?2:1, yaw=.4, pitch=.88, drag, raf, disposed=false
  const titles={
    podstawy:['Odszukaj liczbę','Wybierz pole macierzy. Słupek rośnie w górę dla liczb dodatnich i w dół dla ujemnych. Zero leży na siatce.'],
    rodzaje:['Które pola są zerami?','Porównaj układ słupków dla różnych rodzajów macierzy.'],
    dzialania:['Działanie w każdym polu','Zmień działanie i wybierz liczbę w wyniku. Śledź tę samą pozycję w macierzach.'],
    transpozycja:['Zamień wiersze z kolumnami','Wybierz pole i przełącz widok. Ten sam słupek zmieni pozycję, zachowując wartość.'],
    mnozenie:['Skąd bierze się wynik?','Wybierz pole iloczynu. Pomnóż liczby z zaznaczonego wiersza i kolumny parami, a potem dodaj wyniki.'],
    potegi:['Co zmienia kolejna potęga?','Zmieniaj wykładnik i obserwuj prawy górny róg. Każde mnożenie przez A dodaje tam 2.']
  }
  const opts=types?variants.map(r=>r[0]):ops?actions:transpose?['Macierz A','Transpozycja Aᵀ']:[]
  const inputGrid=(M,k)=>'<div class="bl-editor">'+k+'<span style="--cols:'+M[0].length+'">'+M.map((r,y)=>r.map((v,x)=>
    '<input aria-label="'+k+', wiersz '+(y+1)+', kolumna '+(x+1)+'" type="number" step="1" min="-9" max="9" value="'+v+'" required>').join('')).join('')+'</span></div>'
  const row=!!(product||ops)
  host.innerHTML='<div class="blocks"><div class="bl-view"><canvas tabindex="0" aria-label="Model słupków 3D. Obracaj przeciągając lub używając strzałek."></canvas>'+
    '<div class="bl-bar"><span>Przeciągnij, aby obrócić</span><button type="button" class="light">Przywróć widok</button></div></div>'+
    '<div class="bl-controls"><h3>'+titles[id][0]+'</h3><p>'+titles[id][1]+'</p>'+
    (types?'<label>Rodzaj <select>'+opts.map((k,x)=>'<option value="'+x+'" '+(x===mode?'selected':'')+'>'+k+'</option>').join('')+'</select></label>':
     powers?'<label>Wykładnik <output>n = 2</output><input type="range" min="0" max="5" step="1" value="2"></label>':
     '<div class="bl-actions">'+opts.map((v,x)=>'<button type="button" data-mode="'+x+'">'+v+'</button>').join('')+'</div>')+
    '<div class="bl-maths"></div><div class="bl-answer" aria-live="polite"></div>'+
    (types||powers?'':'<details><summary>Własne liczby</summary><form><p>Wpisz liczby całkowite od −9 do 9.</p><div class="bl-inputs">'+inputGrid(A,'A')+(row?inputGrid(B,'B'):'')+
     '</div><div class="bl-actions"><button class="primary" type="submit">Zastosuj</button><button type="reset">Przykład</button></div></form></details>')+
    '</div></div>'
  const find=s=>host.querySelector(s), canvas=find('canvas'), ctx=canvas.getContext('2d')
  const each=(s,f)=>host.querySelectorAll(s).forEach(f)
  function values(){
    if(types)return variants[mode][1]
    if(powers)return [[1,2*mode],[0,1]]
    if(basic)return A
    if(transpose)return mode?A[0].map((_,x)=>A.map(r=>r[x])):A
    if(product)return A.map(r=>B[0].map((_,x)=>r.reduce((s,v,t)=>s+v*B[t][x],0)))
    return A.map((r,y)=>r.map((v,x)=>[v+B[y][x],v-B[y][x],2*v,2*v-B[y][x]][mode]))
  }
  let M=values()
  function tone(y,x){
    if(types)return (mode===5?y!==x:y===x)?'mint':'blue'
    if(powers)return y===0&&x===1?'violet':'blue'
    if(y===i&&x===j)return 'violet'
    if(basic&&y===i)return 'mint'
    if(basic&&x===j)return 'amber'
    return 'blue'
  }
  function matrix(m,k,select=false){
    return '<span class="bl-matrix" style="--cols:'+m[0].length+'">'+m.map((r,y)=>r.map((v,x)=>{
      const label='Wiersz '+(y+1)+', kolumna '+(x+1)+', wartość '+v
      if(select&&!types&&!powers)return '<button type="button" data-row="'+y+'" data-col="'+x+'" aria-label="'+label+'" aria-pressed="'+(i===y&&j===x)+'" class="bl-'+tone(y,x)+'">'+plain(v)+'</button>'
      const color=select?tone(y,x):powers?'blue':(product?(k==='A'?y===i:x===j):y===i&&x===j)?(k==='A'?'mint':'amber'):'blue'
      return '<span class="bl-'+color+'">'+plain(v)+'</span>'
    }).join('')).join('')+'</span>'
  }
  function refresh(){
    M=values()
    const out=matrix(M,'R',true)
    let equation,detail
    if(types){
      equation=out
      detail=variants[mode][2]
    }else if(powers){
      find('output').textContent='n = '+mode
      equation='A = '+matrix([[1,2],[0,1]],'A')+' &nbsp; A'+sup(mode)+' = '+out
      detail=mode?'Pole (1, 2) w A'+sup(mode)+' ma wartość 2 · '+mode+' = <b>'+M[0][1]+'</b>.':'A⁰ = I₂. Zaczynasz od macierzy jednostkowej.'
    }else if(basic){
      equation='A = '+out
      detail='Wiersz '+(i+1)+', kolumna '+(j+1)+' &nbsp; → &nbsp; a'+sub(i)+sub(j)+' = <b>'+plain(M[i][j])+'</b>'
    }else if(transpose){
      equation=(mode?'Aᵀ':'A')+' = '+out
      const u=mode?j:i,v=mode?i:j
      detail='A ('+(u+1)+', '+(v+1)+') → Aᵀ ('+(v+1)+', '+(u+1)+')<br>W obu polach jest <b>'+plain(M[i][j])+'</b>.'
    }else{
      const a=matrix(A,'A'),b=matrix(B,'B')
      equation=(product?a+' · '+b:[a+' + '+b,a+' − '+b,'2 · '+a,'2 · '+a+' − '+b][mode])+' = '+out
      const v=plain(A[i][j]), w=signed(B[i][j])
      const line=product?A[i].map((x,z)=>signed(x)+' · '+signed(B[z][j])).join(' + '):[v+' + '+w,v+' − '+w,'2 · '+signed(A[i][j]),'2 · '+signed(A[i][j])+' − '+w][mode]
      detail='Pole ('+(i+1)+', '+(j+1)+') w '+(product?'AB':actions[mode])+'<br>'+line+' = <b>'+plain(M[i][j])+'</b>'
    }
    each('[data-mode]',btn=>btn.setAttribute('aria-pressed',+btn.dataset.mode===mode))
    find('.bl-maths').innerHTML=equation
    find('.bl-answer').innerHTML=detail
  }

  // Rzut ortograficzny. Współrzędne x, y to numery kolumny i wiersza względem środka,
  // a znak wysokości z rozróżnia słupki nad płaszczyzną zera i pod nią.
  const palette={
    blue:['#83bbff','#275d9f','#153e74'],
    violet:['#e2cbff','#956dd8','#6447a7'],
    mint:['#71ecd4','#189c94','#17615f'],
    amber:['#ffda87','#d79041','#8e5532']
  }
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  const maxHeight=m=>Math.max(1,...m.flat().map(Math.abs))
  function draw(from=M,f=1,moving=false){
    const W=500,H=320,k=clamp((canvas.clientWidth||500)*(window.devicePixelRatio||1)/W,1,3)
    const w=Math.round(W*k),h=Math.round(H*k)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.setTransform(w/W,0,0,h/H,0,0)
    ctx.clearRect(0,0,W,H)
    const sn=Math.sin(yaw),cs=Math.cos(yaw),s=Math.sin(pitch),c=Math.cos(pitch)
    const project=(x,y,z)=>[x*cs-y*sn,(x*sn+y*cs)*s-z*c]
    const mix=(p,q)=>p+(q-p)*f
    const scale=types?3:powers?10:ops?Math.max(1,...A.flatMap((r,y)=>r.flatMap((u,x)=>{
      const v=B[y][x]
      return [u+v,u-v,2*u,2*u-v].map(Math.abs)
    }))):maxHeight(M)
    const height=1.65/scale
    const n=mix(from.length,M.length),p=mix(from[0].length,M[0].length)
    const columns=M.flatMap((r,y)=>r.map((v,x)=>{
      const y0=moving?x:y,x0=moving?y:x
      const X=mix(x0-(from[0].length-1)/2,x-(M[0].length-1)/2)
      const Y=mix(y0-(from.length-1)/2,y-(M.length-1)/2)
      const z=height*mix(from[y0][x0],v)
      return {x:X,y:Y,z,depth:X*sn+Y*cs,color:tone(y,x),value:v,selected:tone(y,x)==='violet'}
    })).sort((a,b)=>a.depth-b.depth)
    const bounds=[]
    for(const {x,y,z} of columns)for(const h of [0,z])for(const dx of [-.5,.5])for(const dy of [-.5,.5])bounds.push(project(x+dx,y+dy,h))
    const limits=d=>[Math.min(...bounds.map(q=>q[d])),Math.max(...bounds.map(q=>q[d]))]
    const [left,right]=limits(0),[top,bottom]=limits(1)
    const size=Math.min(116,(W-78)/(right-left),(H-80)/(bottom-top))
    const pos=(...v)=>{const [u,h]=project(...v);return [W/2+(u-(left+right)/2)*size,H/2+(h-(top+bottom)/2)*size]}
    function path(points,stroke,fill,line=1){
      ctx.beginPath();points.forEach(v=>ctx.lineTo(...v))
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()
    }
    const labels=[]
    function paint({x,y,z,color,value,selected}){
      const [bright,side,front]=palette[color]
      const dx=Math.sign(sn)*.35,dy=Math.sign(cs)*.35
      const base=[[x-.35,y-.35],[x+.35,y-.35],[x+.35,y+.35],[x-.35,y+.35]]
      const face=h=>base.map(([a,b])=>pos(a,b,h))
      if(z<0)path(face(z),bright,side)
      if(Math.abs(z)>.001){
        path([pos(x+dx,y-.35,0),pos(x+dx,y+.35,0),pos(x+dx,y+.35,z),pos(x+dx,y-.35,z)],bright,side,1.3)
        path([pos(x-.35,y+dy,0),pos(x+.35,y+dy,0),pos(x+.35,y+dy,z),pos(x-.35,y+dy,z)],bright,front,1.3)
        if(z<0)ctx.setLineDash([5,4])
        path(face(Math.max(0,z)),bright,z<0?bright+'30':bright+'dd',1.8)
        ctx.setLineDash([])
      }else path(face(0),bright,bright+'30',1.4)
      if(f===1)labels.push({point:pos(x,y,z),value,bright,selected})
    }
    ctx.lineJoin='round'
    for(let i=-6;i<=6;i++){
      path([pos(i,-6,0),pos(i,6,0)],'#142e44')
      path([pos(-6,i,0),pos(6,i,0)],'#142e44')
    }
    columns.filter(v=>v.z<0).forEach(paint)
    path([pos(-p/2,-n/2,0),pos(p/2,-n/2,0),pos(p/2,n/2,0),pos(-p/2,n/2,0)],'#608ba3','#41769924',1.8)
    if(!moving||f===1){
      for(let x=1;x<p;x++)path([pos(x-p/2,-n/2,0),pos(x-p/2,n/2,0)],'#527390')
      for(let y=1;y<n;y++)path([pos(-p/2,y-n/2,0),pos(p/2,y-n/2,0)],'#527390')
    }
    columns.filter(v=>v.z>=0).forEach(paint)
    // Umieszczamy etykiety ponad wszystkimi ścianami, aby pokazać również wartości ujemne.
    ctx.font='bold 20px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    const used=[]
    labels.sort((a,b)=>+b.selected-+a.selected)
    for(const {point,value,bright} of labels){
      const text=plain(value),width=Math.max(32,ctx.measureText(text).width+14)
      const [x,y]=point
      let py=y
      for(const delta of [0,-35,35,-70,70,-105,105]){
        const v=clamp(y+delta,19,H-19)
        if(!used.some(([u,t,d])=>Math.abs(u-x)<(d+width)/2+4&&Math.abs(v-t)<33)){py=v;break}
      }
      used.push([x,py,width])
      if(py!==y)path([point,[x,py]],bright,null,2)
      ctx.fillStyle='#061728';ctx.strokeStyle=bright;ctx.lineWidth=1.6
      ctx.beginPath();ctx.roundRect(x-width/2,py-14,width,28,8);ctx.fill();ctx.stroke()
      ctx.fillStyle=bright;ctx.fillText(text,x,py+1)
    }
  }
  function redraw(){cancelAnimationFrame(raf);draw()}
  function update(nextMode=mode){
    cancelAnimationFrame(raf)
    const before=M,moving=transpose&&nextMode!==mode
    if(moving)[i,j]=[j,i]
    mode=nextMode;refresh()
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){draw();return}
    const start=performance.now()
    const tick=t=>{
      if(disposed)return
      const u=clamp((t-start)/540,0,1)
      draw(before,u*u*(3-2*u),moving)
      if(u<1)raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
  }
  find('.bl-maths').onclick=e=>{
    const button=e.target.closest('button[data-row]')
    if(!button)return
    i=+button.dataset.row;j=+button.dataset.col
    refresh();redraw()
    find('[data-row="'+i+'"][data-col="'+j+'"]').focus({preventScroll:true})
  }
  each('[data-mode]',btn=>btn.onclick=()=>update(+btn.dataset.mode))
  if(types)find('select').onchange=e=>update(+e.target.value)
  if(powers)find('[type=range]').oninput=e=>update(+e.target.value)
  const form=find('form')
  if(form){
    form.onsubmit=e=>{
      e.preventDefault()
      const inputs=Array.from(form.querySelectorAll('input'),el=>el.valueAsNumber)
      if(!inputs.every(n=>Number.isInteger(n)&&Math.abs(n)<=9))return
      let k=0
      const read=m=>m.map(r=>r.map(()=>inputs[k++]))
      A=read(A);if(row)B=read(B)
      update()
    }
    form.onreset=()=>{A=copy(source);B=copy(other);update()}
  }
  find('.bl-bar button').onclick=()=>{yaw=.4;pitch=.88;redraw()}
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=clamp(drag[3]+(e.clientY-drag[1])*.009,.3,1.42);redraw()}}
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    yaw+=.13*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
    pitch=clamp(pitch+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')),.3,1.42);redraw()
  }
  refresh();draw()
  const watcher=typeof ResizeObserver==='function'?new ResizeObserver(()=>redraw()):null
  watcher?.observe(canvas)
  return ()=>{disposed=true;watcher?.disconnect();cancelAnimationFrame(raf);host.replaceChildren()}
}
