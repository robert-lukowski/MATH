// Laboratoryjne przykłady z algebry liniowej. Płaskie układy są rysowane w płaszczyźnie z = 0.
const renderGeometry = (host,id) => {
  const options = {
    eliminacja:['Co zmienia odjęcie wiersza?', 'Od W₂ odejmuj k razy W₁. Obserwuj turkusową płaszczyznę. Przy jakim k zniknie x?', 'Mnożnik k',0,2,.25,1],
    rzad:['Ile kierunków tworzą kolumny?', 'Zmień drugą liczbę w czwartej kolumnie z lekcji. Kiedy wektor c₄ wyjdzie poza płaszczyznę kolumn c₁ i c₃?', 'Druga liczba w c₄',0,4,.5,2],
    kronecker:['Kiedy proste się pokrywają?', 'Steruj parametrem a w układzie z lekcji. Porównaj szczególne przypadki a = −1 oraz a = 1.', 'Parametr a',-2,2,1,0],
    cramer:['Jak przesuwa się rozwiązanie?', 'Zmieniaj prawą stronę pierwszego równania 2x + y = k. Drugie równanie x − y = 2 pozostaje bez zmian.', 'Liczba k',1,10,3,7],
    jednorodne:['Gdzie leży jądro?', 'Przesuwaj punkt P po prostej wspólnej dla płaszczyzn x + 2y + z = 0 i x + 2y + 2z = 0.', 'Parametr t',-2,2,.5,1],
    baza:['Która kolumna doda kierunek?', 'Odsłaniaj kolejne kolumny A. Sprawdź, kiedy ich kombinacje pozwolą dotrzeć do każdego punktu płaszczyzny.', 'Liczba kolumn',1,3,1,2],
    zmiana:['Jeden wektor, dwie bazy', 'Przełącz bazę standardową na bazę o wektorach u = (1, 1) i w = (1, 2). Obserwuj koniec wektora v.', 'Układ współrzędnych',0,1,1,1],
    wlasne:['Czy to kierunek własny?', 'Weź v = (1, t) i zmieniaj t. Sprawdź, kiedy wektor Av trafi na przerywaną prostą wyznaczoną przez v.', 'Współrzędna t',-2,2,.5,0],
    diagonalizacja:['Potęgi w bazie własnej', 'Zacznij od v = u + w = (2, 3). Macierz z lekcji mnoży u = (1, 1) przez 2, a w = (1, 2) przez 3.', 'Wykładnik n',0,3,1,1],
    rownania:['Która strona ma znaczenie?', 'Porównaj rozwiązania X obu równań z lekcji. Sprawdź, dokąd każde z nich wysyła ten sam wektor v.', 'Wektor v',0,2,1,1]
  }
  const [title,description,caption,min,max,step,start]=options[id]
  const flat=!['eliminacja','rzad','jednorodne'].includes(id)
  host.innerHTML='<div class="geo"><div><canvas width="1080" height="720" tabindex="0" role="img"></canvas><div class="geo-foot"><span>Obróć palcem, myszą lub strzałkami.</span><button type="button">Reset widoku</button></div></div><div class="geo-ui"><h3>'+title+'</h3><p>'+description+'</p><label><span>'+caption+'<output></output></span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'" aria-label="'+caption+'"></label><div aria-live="polite" aria-atomic="true"><div class="geo-value"></div><p class="geo-note"></p></div></div></div>'
  const get=s=>host.querySelector(s),canvas=get('canvas'),g=canvas.getContext('2d'),slider=get('input'),reset=get('button')
  const mint='#63eed0', blue='#99bcff', orange='#ffc979', red='#ff958a', white='#f4faff'
  const O=[0,0,0], v=(x,y)=>[x,y,0],add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,n)=>a.map(x=>n*x),mix=(a,b,f)=>add(mul(a,1-f),mul(b,f))
  const cross=([x,y,z],[p,q,r])=>[y*r-z*q,z*p-x*r,x*q-y*p]
  const unit=a=>mul(a,1/Math.hypot(...a))
  const num=n=>String(+n.toFixed(5)).replace('-', '−').replace('.',','), pt=p=>'('+p.slice(0,flat?2:3).map(num).join(' ; ')+')'
  const left=(r)=>'<b>'+r+'</b>', right=r=>'<strong>'+r+'</strong>'
  const initA=flat ? .22 : id==='rzad' ? .34 : -.62, initB=flat ? 1.12 : .45
  let a=initA,b=initB,drag=null,center=O,scale=1,boxes=[]
  function project(p){
    let [x,y,z]=add(p,mul(center,-1))
    return [270+scale*(x*Math.cos(a)+y*Math.sin(a)),180+scale*((x*Math.sin(a)-y*Math.cos(a))*Math.sin(b)-z*Math.cos(b))]
  }
  function path(points,col,width=1,fill='',dash=false){
    g.beginPath();points.forEach(p=>g.lineTo(...p))
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    g.setLineDash(dash?[7,6]:[]);g.lineWidth=width;g.strokeStyle=col;g.stroke();g.setLineDash([])
  }
  const line=(u,w,col,width,dash)=>path([project(u),project(w)],col,width,'',dash)
  function label(p,name,col){
    const [x,y]=project(p),fs=canvas.clientWidth<400?22:18
    g.font='600 '+fs+'px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle'
    const w=g.measureText(name).width/2+6,h=fs*.66
    for(const [dx,dy] of [[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[0,1],[1,0],[-1,0],[0,-2],[0,2]]){
      const X=x+(w+4)*dx,Y=y+(h+5)*dy
      if(X<w+3||X>537-w||Y<h+3||Y>357-h||boxes.some(([l,t,r,d])=>l<X+w&&r>X-w&&t<Y+h&&d>Y-h))continue
      g.fillStyle='#061421e8';g.fillRect(X-w,Y-h,w*2,h*2)
      g.fillStyle=col;g.fillText(name,X,Y);boxes.push([X-w,Y-h,X+w,Y+h]);break
    }
  }
  function dot(p,col,name){
    const [x,y]=project(p)
    for(const [r,paint] of [[14,col+'46'],[8,'#0c1826'],[6,col]]){g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=paint;g.fill()}
    if(name)label(p,name,col)
  }
  function arrow(p,q,col,width=4){
    const [x,y]=project(p),[u,w]=project(q),len=Math.hypot(u-x,w-y)
    if(len<1)return
    const theta=Math.atan2(w-y,u-x),sz=Math.min(len*.5,width*3.1)
    line(p,q,col,width)
    path([[u,w],...[.43,-.43].map(k=>[u-sz*Math.cos(theta+k),w-sz*Math.sin(theta+k)])],col,1,col)
  }
  function axes(box,spacing=1){
    const [x0,x1,y0,y1]=box
    center=v((x0+x1)/2,(y0+y1)/2)
    const w=x1-x0,h=y1-y0
    scale=Math.min(455/(w*Math.abs(Math.cos(a))+h*Math.abs(Math.sin(a))),282/((w*Math.abs(Math.sin(a))+h*Math.abs(Math.cos(a)))*Math.sin(b)))
    for(let i=Math.ceil(x0/spacing);i<=x1/spacing;i++)line(v(i*spacing,y0),v(i*spacing,y1),'#23415b',1.2)
    for(let j=Math.ceil(y0/spacing);j<=y1/spacing;j++)line(v(x0,j*spacing),v(x1,j*spacing),'#23415b',1.2)
    arrow(v(x0,0),v(x1,0),'#92aac5',2.4);arrow(v(0,y0),v(0,y1),'#92aac5',2.4)
    label(v(x1,0),'x','#a9bdd3');label(v(0,y1),'y','#a9bdd3')
  }
  function compass(){
    const base=project(center),P=p=>project(p).map((r,i)=>r-base[i]+[69,73][i])
    for(let i=0;i<3;i++){
      const end=P(add(center,O.map((_,j)=>i===j?38/scale:0)))
      path([[69,73],end],'#9fb5cd',1.6)
      g.textAlign='center';g.textBaseline='middle';g.font='600 17px system-ui';g.fillStyle='#abc3dc'
      g.fillText('xyz'[i],69+(end[0]-69)*1.36,73+(end[1]-73)*1.36)
    }
  }
  function plane(normal,radius,color){
    const u=unit(cross(normal,Math.abs(unit(normal)[2])>.94?[1,0,0]:[0,0,1])),w=unit(cross(normal,u))
    const at=(x,y)=>add(center,add(mul(u,x*radius),mul(w,y*radius)))
    path(Array.from({length:84},(_,i)=>project(at(Math.cos(i*Math.PI/42),Math.sin(i*Math.PI/42)))),color,2,color+'26')
    for(let i=-4;i<=4;i++){
      let m=i/5,n=Math.sqrt(1-m*m)
      line(at(m,-n),at(m,n),color+'52');line(at(-n,m),at(n,m),color+'52')
    }
  }
  function equation(A,B,C,[x0,x1,y0,y1],color,dash){
    const pts=[v(x0,(C-A*x0)/B),v(x1,(C-A*x1)/B),v((C-B*y0)/A,y0),v((C-B*y1)/A,y1)]
      .filter(([x,y])=>x>=x0-1e-8&&x<=x1+1e-8&&y>=y0-1e-8&&y<=y1+1e-8)
      .sort(([x],[y])=>x-y)
    if(pts.length>1)line(pts[0],pts.at(-1),color,4,dash)
  }
  function paint(t){
    g.setTransform(2,0,0,2,0,0);g.fillStyle='#081727';g.fillRect(0,0,540,360);g.lineJoin='round';g.lineCap='round'
    boxes=[]
    if(id==='eliminacja'){
      center=[1,2,3];scale=43
      plane([1,1,1],3.4,blue);plane([1,-1,2],3.4,red);plane([2-t,3-t,1-t],3.4,mint)
      const dir=unit([2,-1,-1])
      line(add(center,mul(dir,-3.65)),add(center,mul(dir,3.65)),orange,3)
      dot(center,white,'P');compass()
      const cells=[2-t,3-t,1-t,11-6*t].map(num)
      return [num(t),'W₂ ← W₂ − k · W₁<br>'+left('W₂ = ('+cells.slice(0,3).join(' ; ')+' | '+cells[3]+')'),t===2?'Zostało y − z = −1. Punkt P = (1, 2, 3) nadal spełnia wszystkie równania.':'Żółta prosta to przecięcie W₁ i W₂. Wszystkie trzy płaszczyzny przechodzą przez P = (1, 2, 3).']
    }
    if(id==='jednorodne'){
      center=O;scale=35
      plane([1,2,1],4.22,mint);plane([1,2,2],4.22,blue)
      const p=[-2*t,t,0]
      line([4.3,-2.15,0],[-4.3,2.15,0],orange,3)
      arrow(O,p,orange);dot(O,white);dot(p,orange,'P');compass()
      return [num(t),right('P = '+pt(p))+'<br>A · P = (0, 0)ᵀ','Każda wartość t daje rozwiązanie (−2t, t, 0). Jeden swobodny parametr oznacza jednowymiarowe jądro.']
    }
    if(id==='rzad'){
      center=O;scale=34
      const u=[1,2,1],q=[0,0,1],s=[1,t,3],r=[1,2,3]
      plane([2,-1,0],4.5,blue);compass()
      arrow(O,mul(u,2),blue);arrow(O,u,mint);arrow(O,q,red)
      line(r,s,orange,2,true);arrow(O,s,orange)
      for(const [p,n,col] of [[s,'c₄',orange],[u,'c₁',mint],[q,'c₃',red],[mul(u,2),'c₂',blue]])label(p,n,col)
      return [num(t),right('c₄ = '+pt(s))+'<br>'+left('r(A) = '+(t===2?2:3)),t===2?'c₂ = 2c₁ i c₄ = c₁ + 2c₃. Wystarczą dwa niezależne kierunki.':'Wszystkie punkty płaszczyzny spełniają y = 2x. Kolumna c₄ wychodzi poza nią i dodaje trzeci kierunek.']
    }
    if(id==='kronecker'){
      const box=[-1.6,4.2,-2.1,3.6];axes(box)
      equation(1,1,2,box,mint,false);equation(2,t*t+1,t+3,box,orange,true)
      let info='Proste pokrywają się. Każdy punkt (2 − t, t) jest rozwiązaniem.'
      if(t===-1)info='Proste są równoległe i rozłączne. Układ nie ma rozwiązania.'
      if(Math.abs(t)!==1){
        const y=1/(t+1),p=v(2-y,y);dot(p,white,'P')
        info='Proste przecinają się w jednym punkcie P = '+(t===2?'(5/3 ; 1/3)':pt(p))+'.'
      }
      return [num(t),left('x + y = 2')+'<br>'+right('2x + '+(t===0?'':t*t+1)+'y = '+(t+3)),info]
    }
    if(id==='cramer'){
      const box=[-1,5.5,-2,4.5],x=(t+2)/3,y=x-2
      axes(box);equation(1,-1,2,box,mint,false);equation(2,1,t,box,orange,true)
      dot(v(x,y),white,'P')
      return [num(t),right('2x + y = '+t)+' &nbsp; '+left('x − y = 2')+'<br>W = −3, Wₓ = '+num(-t-2)+', Wᵧ = '+num(4-t),'Po podzieleniu Wₓ i Wᵧ przez W dostajesz punkt P = '+pt(v(x,y))+'. Wyznacznik W pozostaje stały, bo zmieniasz tylko prawą stronę.']
    }
    if(id==='baza'){
      const u=v(1,1),s=v(2,2),w=v(1,2)
      axes([-1.5,3.5,-1.25,3.5])
      if(t===3)path([O,u,add(u,w),w].map(project),blue,2,blue+'35')
      line(v(-1.25,-1.25),v(3.5,3.5),mint,2,true)
      if(t>=2)arrow(O,s,orange)
      arrow(O,u,mint);label(u,'c₁',mint)
      if(t>=2)label(s,'c₂',orange)
      if(t===3){arrow(O,w,blue);label(w,'c₃',blue)}
      return [num(t),left('c₁ = (1, 1)')+(t>=2?' &nbsp; '+right('c₂ = (2, 2)'):'')+(t===3?'<br>c₃ = (1, 2)':'')+'<br>Wymiar obrazu = '+(t===3?2:1),['Jedna kolumna wyznacza prostą.','c₂ = 2c₁. Obie kolumny nadal wyznaczają tylko prostą.','Kolumna c₃ dodaje drugi kierunek. c₁ i c₃ tworzą bazę całej płaszczyzny.'][t-1]]
    }
    if(id==='zmiana'||id==='diagonalizacja'){
      const diag=id==='diagonalizacja',u=diag?2**t:t?1:4,w=diag?3**t:t?3:7
      const p=t||diag?v(u,u):v(4,0),q=t||diag?v(w,2*w):v(0,7),r=add(p,q)
      const h=r[1],step=h>30?10:h>10?5:1
      axes([-.18*h,Math.max(r[0]+1,h*.92),-.15*h,1.17*h],step)
      path([O,p,r,q].map(project),blue+'77',1.3,blue+'22',true)
      arrow(O,p,mint);arrow(p,r,orange);arrow(O,r,blue,3)
      label(p,diag||t?u+'u':'4e₁',mint);label(mix(p,r,.6),diag||t?w+'w':'7e₂',orange);label(r,diag?'Aⁿv':'v',blue)
      if(diag)return [num(t),'Aⁿv = '+left(u+'u')+' + '+right(w+'w')+' = '+pt(r),'Każdy krok mnoży współczynniki przez 2 i 3. Skala widoku zmienia się wraz z wynikiem.']
      return [t?'Baza B':'Standardowa',left(t?'1u':'4e₁')+' + '+right(t?'3w':'7e₂')+' = (4, 7)',t?'W bazie B zapisujesz (1, 3). Do celu prowadzą jeden krok wzdłuż u i trzy wzdłuż w.':'W bazie standardowej zapisujesz (4, 7). Niebieska strzałka przedstawia wektor v.']
    }
    if(id==='wlasne'){
      const p=v(1,t),q=v(2+t,1+2*t),same=t===-1
      axes([-2,5,-4,6])
      const r=4/Math.max(1,Math.abs(t))
      line(mul(p,-r/2),mul(p,r),white,1.7,true)
      arrow(O,q,orange,7);arrow(O,p,mint,3)
      label(p,same?'v = Av':'v',mint)
      if(!same)label(q,'Av',orange)
      return [num(t),left('v = '+pt(p))+'<br>'+right('Av = '+pt(q)),same?'Av = v. To wektor własny dla λ = 1.':t===1?'Av = 3v. To wektor własny dla λ = 3.':'Av nie jest wielokrotnością v. Spróbuj ustawić t na −1 albo 1.']
    }
    const p=[v(1,0),v(0,1),v(1,1)][t], [x,y]=p, q=v(x-3*y,x+3*y),r=v(2*x-2*y,x+2*y)
    axes([-4,3,-1.5,5])
    for(const [z,name,col] of [[p,'v',white],[q,'X₁v',mint],[r,'X₂v',orange]]){arrow(O,z,col);label(z,name,col)}
    return [pt(p),left('AX₁ = B → X₁v = '+pt(q))+'<br>'+right('X₂A = B → X₂v = '+pt(r)),'X₁ = A⁻¹B, a X₂ = BA⁻¹. Końce kolorowych strzałek w różnych miejscach pokazują, że X₁ ≠ X₂.']
  }
  const draw=()=>paint(Number(slider.value))
  function update(){
    const [val,formula,note]=draw()
    slider.setAttribute('aria-valuetext',val);get('output').textContent=val
    get('.geo-value').innerHTML=formula;get('.geo-note').textContent=note
    canvas.setAttribute('aria-label',title+' '+note)
  }
  const turn=(yaw,pitch)=>{a=yaw;b=Math.min(1.47,Math.max(.24,pitch));draw()}
  slider.oninput=update
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,a,b]}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{if(drag)turn(drag[2]+(e.clientX-drag[0])*.009,drag[3]+(e.clientY-drag[1])*.009)}
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault();turn(a+.12*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),b+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
  }
  reset.onclick=()=>turn(initA,initB)
  update()
  return ()=>{drag=null;slider.oninput=canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onkeydown=reset.onclick=null}
}
