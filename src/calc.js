function createCalculator(manual=false) {
  // Każda liczba to nieskracalny ułamek o dodatnim mianowniku.
  function q(n,d=1n) {
    if (!d) throw new Error('Mianownik nie może być zerem.')
    if (d<0n) { n=-n; d=-d }
    let a=n<0n?-n:n, b=d
    while (b) [a,b]=[b,a%b]
    return [n/a,d/a]
  }
  const zero=q(0n), one=q(1n), nz=a=>a[0]!==0n
  const add=([a,b],[c,d])=>q(a*d+c*b,b*d), mul=([a,b],[c,d])=>q(a*c,b*d)
  const neg=([a,b])=>[-a,b], sub=(x,y)=>add(x,neg(y)), div=([a,b],[c,d])=>q(a*d,b*c)
  const fmt=([a,b])=>(b===1n?String(a):a+'/'+b).replace('-','−')
  const factor=v=>v[0]<0n?'('+fmt(v)+')':fmt(v)
  function read(s,hint=false) {
    s=s.trim().replace(/−/g,'-').replace(',','.')
    if (!hint&&s.length>14) throw new Error('Wpisz maksymalnie 14 znaków.')
    if (/^[+-]?\d+\/[+-]?\d+$/.test(s)) return q(...s.split('/').map(BigInt))
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) {
      return q(BigInt(s.replace('.','')),10n**BigInt((s.split('.')[1]||'').length))
    }
    throw new Error('Wpisz liczbę, np. −3, 0,5 lub 2/3.')
  }
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
  const grid=(m,n,fn)=>seq(m,i=>seq(n,j=>fn(i,j)))
  const map=(A,fn)=>A.map((row,i)=>row.map((v,j)=>fn(v,i,j)))
  const view=(A,hl=[],split)=>mat(map(A,fmt),hl,split)
  const eye=n=>grid(n,n,(i,j)=>i===j?one:zero)
  const col=(A,j)=>A.map(r=>r[j])
  const transpose=A=>A[0].map((_,j)=>col(A,j))
  const product=(a,b)=>a.map((v,i)=>mul(v,b[i])).reduce(add,zero)
  const times=(A,B)=>grid(A.length,B[0].length,(i,j)=>product(A[i],col(B,j)))
  const wi=i=>'W<sub>'+(i+1)+'</sub>', xi=i=>'x<sub>'+(i+1)+'</sub>'
  const ij=(i,j)=>'<sub>'+(i+1)+(j+1)+'</sub>'
  // Wybieramy pivot wyłącznie w bloku współczynników, nawet dla [A | I].
  function eliminate(A,n,back=false,record=()=>{}) {
    const M=A.map(r=>r.slice()), piv=[]
    let swaps=0
    const emit=(msg,r)=>record(msg,view(M,M[r].map((_,j)=>[r,j]),M[0].length>n?n:undefined))
    function clear(i,k,j) {
      if (!nz(M[i][j])) return
      const f=div(M[i][j],M[k][j])
      M[i]=M[i].map((v,l)=>sub(v,mul(f,M[k][l])))
      emit(wi(i)+' ← '+wi(i)+' − '+factor(f)+' · '+wi(k),i)
    }
    for (let j=0;j<n && piv.length<M.length;j++) {
      const k=piv.length
      let i=k
      while(i<M.length&&!nz(M[i][j])) i++
      if(i===M.length) continue
      if(i!==k) {
        ;[M[k],M[i]]=[M[i],M[k]]
        swaps++
        emit(wi(k)+' ↔ '+wi(i)+' · zamiana wierszy',k)
      }
      piv.push(j)
      for (let r=k+1;r<M.length;r++) clear(r,k,j)
    }
    if (back) for (let k=piv.length-1;k>=0;k--) {
      const j=piv[k], p=M[k][j]
      if(p[0]!==p[1]) {
        M[k]=M[k].map(v=>div(v,p))
        emit(wi(k)+' ← '+wi(k)+' / '+factor(p),k)
      }
      for(let r=0;r<k;r++) clear(r,k,j)
    }
    return {M,piv,swaps}
  }
  function det(A,record=()=>{}) {
    const {M,swaps}=eliminate(A,A.length,false,record)
    const diagonal=M.map((r,i)=>r[i])
    const d=diagonal.reduce(mul,swaps%2?neg(one):one)
    record('Pomnóż elementy na przekątnej. Każda zamiana wierszy zmienia znak wyznacznika.',
      eq(swaps?'(−1)<sup>'+swaps+'</sup> · '+diagonal.map(factor).join(' · '):diagonal.map(factor).join(' · '),'=',fmt(d)))
    return d
  }
  function solve(op,A,B,power=2) {
    const m=A.length, n=A[0].length, steps=[]
    const step=(title,body)=>steps.push({title,body})
    const done=(title,body)=>({title,body,steps})
    if (op==='add'||op==='sub'||op==='mul') {
      const C=op==='mul'?times(A,B):map(A,(v,i,j)=>(op==='add'?add:sub)(v,B[i][j]))
      map(C,(v,i,j)=>{
        const exp=op==='mul'?A[i].map((x,k)=>factor(x)+' · '+factor(B[k][j])).join(' + '):
          fmt(A[i][j])+(op==='add'?' + ':' − ')+factor(B[i][j])
        step('Wiersz '+(i+1)+', kolumna '+(j+1),eq('c'+ij(i,j),'=',exp,'=',fmt(v)))
      })
      return done('A '+({add:'+',sub:'−',mul:'·'})[op]+' B',eq(view(C)))
    }
    if (op==='tr') {
      const C=transpose(A)
      A.forEach((row,i)=>step('Wiersz '+(i+1)+' przechodzi w kolumnę '+(i+1)+'.',
        eq(view(A,row.map((_,j)=>[i,j])),'→',view(C,row.map((_,j)=>[j,i])))))
      return done('Aᵀ',eq(view(C)))
    }
    if (op==='pow') {
      let C=eye(n)
      step('Zaczynamy od macierzy jednostkowej.',eq('A⁰','=',view(C)))
      for(let i=1;i<=power;i++){
        const prev=C
        C=times(C,A)
        step('A<sup>'+i+'</sup> = A<sup>'+(i-1)+'</sup> · A',eq(view(prev),'·',view(A),'=',view(C)))
      }
      return done('A<sup>'+power+'</sup>',eq(view(C)))
    }
    if(op==='det') {
      step('Doprowadź macierz do postaci górnej trójkątnej.',eq(view(A)))
      const d=det(A,step)
      return done('Wyznacznik',eq('det A','=',fmt(d)))
    }
    if(op==='rank') {
      step('Sprowadź macierz do postaci schodkowej.',eq(view(A)))
      const {M,piv}=eliminate(A,n,false,step)
      step('Policz niezerowe wiersze. W każdym zaznaczono pierwszy niezerowy element.',eq(view(M,piv.map((j,i)=>[i,j]))))
      return done('Rząd macierzy',eq('r(A)','=',String(piv.length)))
    }
    if(op==='cramer') {
      step('Oblicz wyznacznik macierzy współczynników.',eq(view(A)))
      const d=det(A,step)
      if(!nz(d)) return done('det A = 0','Reguła Cramera nie pozwala rozwiązać tego układu. Wybierz metodę Gaussa, żeby sprawdzić liczbę rozwiązań.')
      const X=seq(n,j=>{
        const C=map(A,(v,i,k)=>k===j?B[i][0]:v)
        const dj=det(C)
        step('Wstaw b do kolumny '+(j+1)+'. Oblicz wyznacznik nowej macierzy.',eq('A<sub>'+(j+1)+'</sub>','=',view(C,A.map((_,i)=>[i,j])),'→','det = '+fmt(dj)))
        const v=div(dj,d)
        step('Podziel przez det A.',eq(xi(j),'=',factor(dj)+' / '+factor(d),'=',fmt(v)))
        return [v]
      })
      return done('Jedno rozwiązanie',eq('x','=',view(X)))
    }
    const inv=op==='inv', R=inv?eye(n):B, ext=A.map((row,i)=>row.concat(R[i]))
    step(inv?'Dopisz macierz jednostkową po prawej stronie.':'Zapisz układ w postaci macierzy rozszerzonej.',eq(view(ext,[],n)))
    const {M,piv}=eliminate(ext,n,true,step)
    const r=piv.length
    if(inv) {
      if (r<n) return done('Brak macierzy odwrotnej','Rząd macierzy wynosi '+r+' i jest mniejszy od '+n+'. Wyznacznik jest równy zero.')
      const C=M.map(row=>row.slice(n))
      step('Lewy blok jest już macierzą jednostkową. Odczytaj prawy blok.',eq(view(M,[],n)))
      step('Sprawdź mnożeniem.',eq('A · A⁻¹','=',view(times(A,C))))
      return done('A⁻¹',eq(view(C)))
    }
    const bad=M.findIndex(row=>!row.slice(0,n).some(nz)&&nz(row[n]))
    step('Porównaj rzędy obu macierzy z liczbą niewiadomych.',eq('r(A) = '+r,'r([A | b]) = '+(r+Number(bad>=0)),'n = '+n))
    if(bad>=0) return done('Układ sprzeczny','Wiersz '+(bad+1)+' oznacza 0 = '+fmt(M[bad][n])+'. Żaden wektor nie spełnia tego równania.')
    if(r===n) {
      const X=M.slice(0,n).map(row=>[row[n]])
      step('Sprawdź, czy po podstawieniu otrzymasz b.',eq('A · x','=',view(times(A,X)),'=',view(B)))
      return done('Jedno rozwiązanie',eq('x','=',view(X)))
    }
    const free=seq(n,j=>j).filter(j=>!piv.includes(j))
    const rowExpr=seq(n,j=>{
      const i=piv.indexOf(j)
      if(i===-1) return eq(xi(j)+' ∈ ℝ')
      let expr=fmt(M[i][n])
      for(const k of free) {
        const c=M[i][k]
        if(nz(c)) expr+=(c[0]>0n?' − ':' + ')+fmt(c[0]>0n?c:neg(c))+' · '+xi(k)
      }
      return eq(xi(j)+' = '+expr)
    })
    step('Wybierz dowolne wartości zmiennych swobodnych. Pozostałe wartości wynikają z wierszy macierzy.',eq(free.map(xi).join(', ')+' ∈ ℝ'))
    return done('Nieskończenie wiele rozwiązań',rowExpr.join(''))
  }
  // Tablica do samodzielnej eliminacji. Nie zmieniamy macierzy wejściowej.
  function board(host,history){
    const current=history.at(-1),T=current.T
    const l=T.length,n=T[0].length-1
    function suggest(){
      const pivots=[]
      for(let j=0;j<n&&pivots.length<l;j++){
        const i=pivots.length
        if(!nz(T[i][j])){
          const target=T.findIndex((r,k)=>k>i&&nz(r[j]))
          if(target>=0)return ['swap',i,target,one,'Zamień wiersze, żeby na miejscu pivota znalazła się liczba różna od zera.']
          continue
        }
        pivots.push(j)
        for(let r=i+1;r<l;r++)if(nz(T[r][j]))return ['add',r,i,neg(div(T[r][j],T[i][j])),'Wyzeruj element w kolumnie '+(j+1)+' pod pivotem.']
      }
      for(let i=pivots.length-1;i>=0;i--){
        const j=pivots[i],v=T[i][j]
        if(v[0]!==v[1])return ['scale',i,0,div(one,v),'Podziel cały wiersz przez pivot, żeby otrzymać jedynkę.']
        for(let r=0;r<i;r++)if(nz(T[r][j]))return ['add',r,i,neg(T[r][j]),'Wyzeruj element nad jedynką w kolumnie '+(j+1)+'.']
      }
    }
    const next=suggest()
    const rows=Object.fromEntries(seq(l,i=>[i,'W'+(i+1)]))
    const actions=l>1?{add:'Dodaj wielokrotność',scale:'Pomnóż wiersz',swap:'Zamień wiersze'}:{scale:'Pomnóż wiersz'}
    const highlight=current.changed===undefined?[]:T[current.changed].map((_,j)=>[current.changed,j])
    const plan=(kind,i,j,f)=>wi(i)+(kind==='swap'?' ↔ '+wi(j):' ← '+(kind==='scale'?factor(f)+' · '+wi(i):wi(i)+(f[0]<0n?' − '+factor(neg(f)):' + '+factor(f))+' · '+wi(j)))
    host.innerHTML='<div class="panel board"><span class="label">Tablica · Krok '+(history.length-1)+'</span><h2>'+current.label+'</h2>'+
      '<div class="calc-sum">'+eq(view(T,highlight,n))+'</div>'+
      (next?'<form><div class="calc-pickers">'+picker('act','Operacja',actions,l>1?'add':'scale')+
      picker('to','Zmień',rows,Math.min(1,l-1))+'<label>Mnożnik<input type="text" maxlength="14" value="−1" aria-label="Mnożnik"></label>'+
      picker('from','Użyj',rows,0)+'</div><div class="board-preview"></div><div class="calc-actions"><button type="submit" class="primary">Wykonaj krok</button><button type="button" class="suggest">Podpowiedz krok</button></div><p role="status"></p></form>':'<b>Gotowe! Wszystkie kolumny z pivotami są uporządkowane.</b><div class="final"></div>')+
      '<div class="calc-actions"><button class="undo" '+(history.length<2?'disabled':'')+'>Cofnij</button><button class="again">Od początku</button></div>'+
      (history.length>1?'<details><summary>Historia działań</summary><ol>'+history.slice(1).map(s=>'<li>'+s.label+'</li>').join('')+'</ol></details>':'')+'</div>'
    const find=s=>host.querySelector(s)
    const update=()=>{board(host,history);host.scrollIntoView({block:'start'})}
    find('.undo').onclick=()=>{if(history.length>1)history.pop();update()}
    find('.again').onclick=()=>{history.splice(1);update()}
    if(!next){
      const sol=solve('gauss',T.map(r=>r.slice(0,n)),T.map(r=>[r[n]]))
      find('.final').innerHTML='<h3>'+sol.title+'</h3>'+sol.body
      return
    }
    const [act,to,from]=host.querySelectorAll('select'),coeff=find('input'),note=find('[role=status]'),preview=find('.board-preview')
    function values(){
      const kind=act.value,i=+to.value,j=+from.value,f=kind==='swap'?one:read(coeff.value,coeff.value===fmt(next[3]))
      if(kind!=='scale'&&i===j)throw new Error('Wybierz dwa różne wiersze.')
      if(kind!=='swap'&&!nz(f))throw new Error('Użyj mnożnika różnego od zera.')
      return [kind,i,j,f]
    }
    function refresh(){
      note.textContent=''
      coeff.parentElement.hidden=act.value==='swap'
      from.parentElement.hidden=act.value==='scale'
      try{preview.innerHTML=plan(...values())}catch(e){preview.textContent=e.message}
    }
    find('form').oninput=refresh
    find('.suggest').onclick=()=>{
      const [kind,i,j,f,why]=next
      act.value=kind;to.value=i;from.value=j;coeff.value=fmt(f)
      refresh();note.textContent=why+' Sprawdź propozycję i wybierz „Wykonaj krok”.'
    }
    find('form').onsubmit=e=>{
      e.preventDefault()
      try{
        const [kind,i,j,f]=values()
        const N=T.slice()
        if(kind==='swap')[N[i],N[j]]=[N[j],N[i]]
        else N[i]=T[i].map((v,k)=>kind==='scale'?mul(v,f):add(v,mul(f,T[j][k])))
        if(N.some(r=>r.some(x=>fmt(x).length>120)))throw new Error('Liczby stały się zbyt długie. Cofnij krok lub wybierz prostszy mnożnik.')
        if(N.every((r,a)=>r.every((v,b)=>!nz(sub(v,T[a][b])))))throw new Error('Ten krok niczego nie zmienia. Wybierz inny.')
        history.push({T:N,label:plan(kind,i,j,f),changed:i})
        update()
      }catch(error){note.textContent=error.message}
    }
    refresh()
  }
  const ops={
    mul:'Mnożenie A · B',add:'Dodawanie A + B',sub:'Odejmowanie A − B',
    tr:'Transpozycja Aᵀ',pow:'Potęgowanie Aⁿ',det:'Wyznacznik det A',rank:'Rząd macierzy',
    inv:'Macierz odwrotna A⁻¹',gauss:'Układ Ax = b · Gauss',cramer:'Układ Ax = b · Cramer'
  }
  const sample=()=>manual?{
    A:[[1,1,1,0],[2,3,1,1],[1,-1,2,0],[0,2,1,-1]].map(row=>row.map(String)),
    b:[['6'],['11'],['5'],['3']]
  }:({
    A:[[2,1,-1,0],[-3,-1,2,1],[-2,1,2,0],[1,2,0,1]].map(row=>row.map(String)),
    B:[[1,0,2,1],[0,2,-1,0],[-1,1,1,1],[0,1,2,3]].map(row=>row.map(String)),
    b:[['8'],['-11'],['-3'],['2']]
  })
  let data=sample(),op='mul',m=2,n=2,p=2,power=2,answer=null
  let initial=data
  if(manual){op='gauss';m=n=3}
  const picker=(id,label,options,selected)=>'<label>'+label+'<select data-calc="'+id+'">'+
    Object.entries(options).map(([v,s])=>'<option value="'+v+'"'+(String(selected)===v?' selected':'')+'>'+s+'</option>').join('')+'</select></label>'
  const dims={1:1,2:2,3:3,4:4}
  return function renderCalc(root) {
    const find=s=>root.querySelector(s)
    const square=['det','inv','pow','cramer'].includes(op)
    const cols=square?m:n
    const arrays=[['A',m,cols]]
    if (['add','sub','mul'].includes(op)) arrays.push(op==='mul'?['B',cols,p]:['B',m,cols])
    if (['gauss','cramer'].includes(op)) arrays.push(['b',m,1])
    function editor([name,r,c]) {
      return '<div class="calc-editor"><b>'+name+'</b> '+r+' × '+c+
      '<div class="calc-grid" style="--cols:'+c+'">'+grid(r,c,(i,j)=>
        '<input type="text" autocomplete="off" spellcheck="false" aria-label="'+name+', wiersz '+(i+1)+', kolumna '+(j+1)+'" data-k="'+name+'" data-i="'+i+'" data-j="'+j+'">').flat().join('')+'</div></div>'
    }
    function output(){
      const result=find('.calc-out')
      result.hidden=!answer
      if(manual&&answer){board(result,answer);return}
      result.innerHTML=answer?
        '<div class="panel calc-answer"><h2>'+answer.title+'</h2><div>'+answer.body+'</div></div>'+
        '<div class="panel calc-work"><h2>Obliczenia krok po kroku</h2><ol>'+
        answer.steps.map(s=>'<li><div>'+s.title+'</div><div class="calc-sum">'+s.body+'</div></li>').join('')+'</ol></div>':''
    }
    root.innerHTML='<div class="calc-app"><form class="panel">'+
      '<div class="calc-pickers">'+(manual?'':picker('op','Działanie',ops,op))+picker('m',square?'Stopień A':'Wiersze A',dims,m)+
      (square?'':picker('n','Kolumny A',dims,n))+(op==='mul'?picker('p','Kolumny B',dims,p):'')+
      (op==='pow'?picker('power','Wykładnik',{0:0,...dims,5:5,6:6},power):'')+'</div>'+
      '<div class="calc-editors">'+arrays.map(editor).join('')+'</div>'+
      '<p>Wpisz liczbę całkowitą, dziesiętną lub ułamek, np. −2, 0,5 lub 3/4.</p>'+
      '<div class="calc-msg" role="alert"></div><div class="calc-actions">'+
      '<button class="primary" type="submit">'+(manual?'Zacznij od tych liczb':'Oblicz')+'</button><button type="button" class="calc-random">Losuj liczby</button><button type="button" class="calc-sample">Przykład</button></div>'+
      '</form><div class="calc-out" aria-live="polite"></div></div>'
    const form=find('.calc-app form')
    const inputs=[...form.querySelectorAll('input')]
    const msg=find('.calc-msg')
    for(const input of inputs){
      const {k,i,j}=input.dataset
      input.value=data[k][i][j]
      input.onfocus=()=>input.select()
      input.oninput=()=>{
        initial=null
        data[k][i][j]=input.value
        input.removeAttribute('aria-invalid')
        msg.textContent=''
        if(answer){answer=null;output()}
      }
    }
    for(const select of form.querySelectorAll('select')) select.onchange=()=>{
      const key=select.dataset.calc,v=select.value
      if(key==='op'){
        if(square) n=m
        op=v
      }
      if(key==='m') m=+v
      if(key==='n') n=+v
      if(key==='p') p=+v
      if(key==='power') power=+v
      answer=null
      renderCalc(root)
      find('[data-calc="'+key+'"]').focus({preventScroll:true})
    }
    find('.calc-sample').onclick=()=>{
      data=sample(); initial=data; m=n=p=3; power=2; answer=null
      renderCalc(root)
    }
    find('.calc-random').onclick=()=>{
      initial=null
      for(const field of inputs){
        const {k,i,j}=field.dataset
        data[k][i][j]=String(Math.floor(Math.random()*11)-5)
      }
      answer=null
      renderCalc(root)
    }
    form.onsubmit=e=>{
      e.preventDefault()
      msg.textContent=''
      for(const input of inputs){
        try{read(input.value)}
        catch(error){
          input.setAttribute('aria-invalid','true')
          msg.textContent=input.getAttribute('aria-label')+'. '+error.message
          input.focus()
          return
        }
      }
      const values=arrays.map(([k,r,c])=>grid(r,c,(i,j)=>read(data[k][i][j])))
      answer=manual?[{T:values[0].map((r,i)=>r.concat(values[1][i])),label:'Macierz rozszerzona'}]:solve(op,values[0],values[1],power)
      output()
      find('.calc-out').scrollIntoView({block:'start'})
    }
    if(manual&&!answer&&data===initial&&m===3&&n===3){
      answer=[{T:data.A.slice(0,3).map((r,i)=>r.slice(0,3).concat(data.b[i]).map(x=>read(x))),label:'Macierz rozszerzona'}]
      output()
    }
    else output()
  }
}
const renderCalc=createCalculator(),renderBoard=createCalculator(true)
