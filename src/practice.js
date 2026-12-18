const renderPractice=(()=>{
  let random=Math.random
  const pick=a=>a[Math.floor(random()*a.length)], r=()=>pick([-3,-2,-1,0,1,2,3,4]),
    nonzero=()=>pick([-2,-1,1,2]), grid=(m,n,f=r)=>Array.from({length:m},(_,i)=>Array.from({length:n},(_,j)=>f(i,j))),
    par=n=>n<0?'('+n+')':String(n), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), det=([[a,b],[c,d]])=>a*d-b*c,
    frac=(a,b)=>{if(b<0){a=-a;b=-b}let u=Math.abs(a),v=b;while(v)[u,v]=[v,u%v];return b===u?String(a/u):a/u+'/'+(b/u)},
    detText=([[a,b],[c,d]])=>par(a)+' · '+par(d)+' − '+par(b)+' · '+par(c),
    topics=['Wymiary','Dodawanie','Odejmowanie','Mnożenie przez liczbę','Transpozycja','Iloczyn macierzy','Potęgowanie','Wyznacznik 2 × 2','Reguła Sarrusa','Macierz odwrotna','Rząd macierzy','Metoda Cramera','Eliminacja Gaussa']
  // Exact equality for rational answers, including terminating decimal input.
  function read(s){
    const t=s.trim().replaceAll('−','-').replace(',','.')
    if(/^[+-]?\d+\s*\/\s*[+-]?\d+$/.test(t)){
      const [n,d]=t.split('/').map(x=>BigInt(x.trim()))
      return d?[n,d]:null
    }
    if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t))return null
    return [BigInt(t.replace('.','')),10n**BigInt((t.split('.')[1]||'').length)]
  }
  function same(x,y){
    let a=read(x),b=read(String(y))
    return !!a && !!b && a[0]*b[1]===b[0]*a[1]
  }
  function make(k){
    const m=pick([2,3]),n=pick([2,3])
    if(k===0){
      const h=pick([1,2,3]),w=pick([2,3,4])
      return ['Podaj wymiary macierzy A.',eq('A =',mat(grid(h,w))),[[h,w]],'Najpierw policz poziome wiersze, potem pionowe kolumny.',['Liczba wierszy to '+h+', a liczba kolumn to '+w+'. Wymiary zapisujemy w kolejności '+h+' × '+w+'.'],['Wiersze','Kolumny']]
    }
    if(k<=3){
      const A=grid(m,n),B=grid(m,n),f=pick([-3,-2,2,3]),op=['','+','−','·'][k]
      const C=grid(m,n,(i,j)=>k===1?A[i][j]+B[i][j]:k===2?A[i][j]-B[i][j]:f*A[i][j])
      const T=grid(m,n,(i,j)=>k===3?f+' · '+par(A[i][j]):A[i][j]+' '+op+' '+par(B[i][j]))
      return ['Oblicz wynik działania.',k===3?eq(f,'·',mat(A)):eq(mat(A),op,mat(B)),C,
        k===3?'Pomnóż każdy element przez tę samą liczbę.':'Połącz elementy o tych samych indeksach.',
        ['Rozpisz działanie osobno dla każdego pola.'+eq(mat(T)), 'Wykonaj rachunki z uwzględnieniem znaków.'+eq(mat(C))]]
    }
    if(k===4){
      const A=grid(m,n),C=grid(n,m,(i,j)=>A[j][i])
      return ['Wyznacz Aᵀ.',eq('A =',mat(A)),C,'Zamień wiersze na kolumny bez odwracania kolejności liczb.',
        ['Zapisz pierwszy wiersz jako pierwszą kolumnę.'+eq(mat(A,A[0].map((x,i)=>[0,i])),'→',mat(C,C.map((x,i)=>[i,0]))),'Tak samo przepisz pozostałe wiersze. Wynik ma wymiary '+n+' × '+m+'.']]
    }
    if(k<=6){
      const d=k===5?n:2,A=grid(2,d),B=k===6?A:grid(d,2)
      const C=grid(2,2,(i,j)=>dot(A[i],B.map(row=>row[j])))
      const explain=C.flatMap((row,i)=>row.map((v,j)=>'C<sub>'+(i+1)+(j+1)+'</sub> = '+A[i].map((a,l)=>par(a)+' · '+par(B[l][j])).join(' + ')+' = <b>'+v+'</b>'))
      return [k===6?'Oblicz C = A².':'Oblicz C = A · B.',k===6?eq('A =',mat(A)):eq(mat(A),'·',mat(B)),C,'Mnożysz wiersz z lewej przez kolumnę z prawej, potem dodajesz iloczyny.',
        [k===6?'A² to A · A.'+eq(mat(A),'·',mat(A)):'Dwa wiersze A i dwie kolumny B dają wynik 2 × 2.',...explain]]
    }
    if(k===7){
      const A=grid(2,2)
      return ['Oblicz det A.',eq('A =',mat(A)),[[det(A)]],'Od iloczynu na głównej przekątnej odejmij iloczyn na drugiej.',
        ['Dla wierszy (a, b) i (c, d) stosujemy ad − bc.','det A = '+detText(A)+' = <b>'+det(A)+'</b>']]
    }
    if(k===8){
      const A=grid(3,3),diag=dir=>[0,1,2].map(j=>A.map((row,i)=>row[(3+j+dir*i)%3])),
        sum=ds=>ds.reduce((s,[x,y,z])=>s+x*y*z,0),P=sum(diag(1)),N=sum(diag(-1))
      const terms=dir=>diag(dir).map(d=>d.map(par).join(' · ')).join(' + ')
      return ['Oblicz det A metodą Sarrusa.',eq('A =',mat(A)),[[P-N]],'Dopisz dwie pierwsze kolumny z prawej. Zsumuj po trzy iloczyny w obu kierunkach.',
        ['Po dopisaniu kolumn otrzymasz'+eq(mat(A.map(row=>row.concat(row.slice(0,2))),[],3)),
          '↘ '+terms(1)+' = '+P,'↙ '+terms(-1)+' = '+N,'det A = '+P+' − '+par(N)+' = <b>'+(P-N)+'</b>']]
    }
    if(k===9||k===11){
      let A;do{A=grid(2,2)}while(!det(A))
      const [[a,b],[c,d]]=A,D=det(A)
      if(k===9){
        const J=[[d,-b],[-c,a]],C=J.map(row=>row.map(v=>frac(v,D)))
        return ['Wyznacz A⁻¹.',eq('A =',mat(A)),C,'Najpierw oblicz wyznacznik. W odpowiedzi możesz użyć ułamków zwykłych.',
          ['det A = '+detText(A)+' = '+D+'. Istnieje macierz odwrotna.',
           'Zamień miejscami a i d, zmień znaki b oraz c.'+eq(mat(J)),
           'Podziel każdy element przez '+D+'.'+eq('A⁻¹ =',mat(C))]]
      }
      const x=r(),y=r(),u=a*x+b*y,v=c*x+d*y,X=[[u,b],[v,d]],Y=[[a,u],[c,v]]
      return ['Rozwiąż układ metodą Cramera.',eq(mat(A),'·',mat([['x'],['y']]),'=',mat([[u],[v]])),[[x,y]],
        'Podstaw kolumnę wyrazów wolnych w miejsce odpowiedniej kolumny macierzy współczynników.',
        ['D = '+detText(A)+' = '+D,'Zastąp pierwszą kolumnę, a potem drugą.'+eq('Dₓ = det',mat(X),'= '+det(X))+eq('Dᵧ = det',mat(Y),'= '+det(Y)),
          'x = '+det(X)+' / '+par(D)+' = '+x+', y = '+det(Y)+' / '+par(D)+' = '+y+'.'],['x','y']]
    }
    if(k===10){
      const rank=pick([0,1,1,2,2,2,3,3]),a=nonzero(),b=nonzero(),c=nonzero()
      const U=grid(3,3,(i,j)=>i>=rank||j<i?0:j===i?nonzero():r())
      const A=grid(3,3,(i,j)=>U[i][j]+(i===1?a*U[0][j]:i===2?b*U[0][j]+c*U[1][j]:0))
      return ['Wyznacz rząd macierzy A.',eq('A =',mat(A)),[[rank]],'Sprowadź macierz do postaci schodkowej. Policz wiersze niezerowe.',
        rank?['W₂ ← W₂ − '+par(a)+' · W₁, następnie W₃ ← W₃ − '+par(b)+' · W₁.',
          'Z nowym W₂ wykonaj W₃ ← W₃ − '+par(c)+' · W₂.'+eq(mat(U)),'Liczba niezerowych wierszy w postaci schodkowej wynosi '+rank+'.']:['Wszystkie wiersze są zerowe, więc rząd wynosi 0.']]
    }
    const a=nonzero(),b=nonzero(),c=nonzero(),p=nonzero(),q=nonzero(),s=nonzero(),x=r(),y=r(),z=r(),u=x+a*y+b*z,v=y+c*z
    const U=[[1,a,b,u],[0,1,c,v],[0,0,1,z]],V=grid(3,4,(i,j)=>U[i][j]+(i===2?s*U[1][j]:0)),
      A=grid(3,4,(i,j)=>V[i][j]+(i===1?p*U[0][j]:i===2?q*U[0][j]:0))
    return ['Rozwiąż układ metodą Gaussa. Kolumny odpowiadają x, y, z i wyrazom wolnym.',eq(mat(A,[],3)),[[x,y,z]],
      'Wyzeruj liczby pod główną przekątną. Zacznij podstawianie od ostatniego wiersza.',
      ['W₂ ← W₂ − '+par(p)+' · W₁ oraz W₃ ← W₃ − '+par(q)+' · W₁.'+eq(mat(V,[],3)),
       'W₃ ← W₃ − '+par(s)+' · W₂.'+eq(mat(U,[],3)),
       'z = '+z+', więc y = '+v+' − '+par(c)+' · '+par(z)+' = '+y+'.',
       'x = '+u+' − '+par(a)+' · '+par(y)+' − '+par(b)+' · '+par(z)+' = '+x+'.'],['x','y','z']]
  }
  function task(k){
    const [prompt,illustration,answer,hint,steps,labels]=make(k)
    return {k,prompt,illustration,answer,hint,steps,labels,values:answer.flat().map(()=>''),checked:false,reveal:false}
  }
  const matches=t=>t.answer.flat().map((x,i)=>same(t.values[i],x)),passed=t=>matches(t).every(Boolean)
  // Park–Miller sequence for shared exams and daily tasks. The shared URL contains just the starting number.
  function examSet(start){
    let state=start
    random=()=>((state=state*48271%2147483647)/2147483647)
    try{return [0,pick([1,2,3]),4,5,pick([6,7]),8,9,10,11,12].map(task)}
    finally{random=Math.random}
  }
  const online=location.protocol==='https:'||location.protocol==='http:'
  const keys=new URLSearchParams(location.search).getAll('zestaw')
  const shared=keys.length===1&&/^[1-9]\d{0,7}$/.test(keys[0])
  const newKey=()=>1+Math.floor(Math.random()*99999999)
  let key=shared?Number(keys[0]):newKey(),revision=false
  let topic='mix',practice=task(5),test=examSet(key),pos=0,done=false
  const link=()=>location.origin+location.pathname+'?zestaw='+key+'#egzamin'
  function resetExam(){
    const next=newKey()
    key=next===key?key%99999999+1:next
    if(online&&keys.length){
      const url=new URL(location.href)
      url.searchParams.set('zestaw',key)
      history.replaceState(history.state,'',url)
    }
    test=examSet(key);pos=0;done=false;revision=false
  }
  const solution=t=>'<ol>'+t.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'
  const actions=(a,s,primary=false)=>'<button type="button" data-do="'+a+'" class="'+(primary?'primary':'')+'">'+s+'</button>'
  const result=t=>t.labels?t.labels.map((x,i)=>x+' = '+t.answer[0][i]).join(', '):t.values.length===1?t.answer[0][0]:mat(t.answer)
  function view(root,mode){
    const exam=mode==='egzamin',t=exam?test[pos]:practice
    const node=document.createElement('div')
    node.className='pr'
    root.replaceChildren(node)
    const refresh=()=>view(root,mode)
    const get=s=>node.querySelector(s)
    function reroll(){
      let next
      do{next=task(topic==='mix'?Math.floor(Math.random()*topics.length):Number(topic))}
      while(next.k===practice.k&&next.illustration===practice.illustration)
      practice=next;refresh()
    }
    const share=exam&&online?actions('share','Kopiuj link do zestawu'):''
    function control(fn){
      node.onclick=async e=>{
        const b=e.target.closest('[data-do]')
        if(!b)return
        const action=b.dataset.do
        if(action==='share'){
          const url=link()
          try{
            await navigator.clipboard.writeText(url)
            b.textContent='Skopiowano!'
            setTimeout(()=>b.textContent='Kopiuj link do zestawu',1800)
          }catch{window.prompt('Skopiuj link do pełnego zestawu 10 zadań',url)}
        }else if(action==='reset'){
          if(!done&&test.some(q=>q.values.some(Boolean))&&!window.confirm('Nowy egzamin usunie wpisane odpowiedzi. Wylosować nowy zestaw?'))return
          resetExam();refresh()
        }else fn(action)
      }
    }
    if(exam&&done){
      const fail=test.filter(q=>!passed(q))
      node.innerHTML='<div class="panel"><div class="pr-top"><h2>Wynik '+(test.length-fail.length)+' / '+test.length+'</h2><div class="pr-tools">'+(fail.length?actions('retry','Popraw błędy',true):'')+actions('reset','Nowy egzamin')+share+'</div></div><p>'+(fail.length?'Rozwiń zadanie, by prześledzić rachunki.':'Wszystkie odpowiedzi są poprawne. Brawo!')+'</p>'+
        test.map((q,i)=>'<details><summary>'+(i+1)+'. '+topics[q.k]+' <span class="'+(passed(q)?'pr-good':'pr-warn')+'">'+(passed(q)?'✓ Dobrze':'Do poprawy')+'</span></summary>'+q.prompt+q.illustration+
          '<p>Twoja odpowiedź</p>'+eq(q.labels?q.labels.map((s,j)=>s+' = '+q.values[j]).join(', '):mat(q.answer.map((row,h)=>row.map((_,j)=>q.values[h*row.length+j]))))+
          solution(q)+eq('Wynik',result(q))+'</details>').join('')+'</div>'
      control(a=>{if(a==='retry'){test=fail.map(q=>({...q,values:q.values.map(()=>'')}));pos=0;done=false;revision=true;refresh()}})
      return
    }
    const n=t.answer[0].length
    const fields=t.values.map((_,i)=>{
      const label=t.labels?t.labels[i]:t.values.length===1?'Wynik':'Wiersz '+(Math.floor(i/n)+1)+', kolumna '+(i%n+1)
      return '<label>'+(t.labels?label:'')+'<input autocomplete="off" spellcheck="false" maxlength="24" aria-label="'+label+'" type="text"></label>'
    }).join('')
    const toolbar=exam?'<div class="pr-count"><b>'+(revision?'Poprawa':'Egzamin')+' · '+(pos+1)+' z '+test.length+'</b><progress aria-label="Ukończone zadania" value="'+pos+'" max="'+test.length+'"></progress></div><div class="pr-tools">'+share+actions('reset','Nowy egzamin')+'</div>':
      '<label>Temat <select><option value="mix">Wszystkie tematy</option>'+topics.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label>'+actions('new','Losuj nowe')
    node.innerHTML='<div class="panel"><div class="pr-top">'+toolbar+'</div><form><div class="pr-body"><div><small>'+(t.daily?'Zadanie dnia · ':'')+topics[t.k]+'</small><h2>'+t.prompt+'</h2>'+t.illustration+'</div>'+
      '<div class="pr-answer"><b>Twoja odpowiedź</b><div style="--n:'+n+'" class="pr-grid '+(t.labels||t.values.length===1?'':'pr-matrix')+'">'+fields+'</div><p>Wpisz liczbę lub ułamek, np. −2, 0,5 lub 1/3.</p></div></div>'+
      '<div class="pr-tools"><button class="primary" type="submit">'+(exam?(pos===test.length-1?'Zakończ i sprawdź':'Zapisz i przejdź dalej'):'Sprawdź')+'</button>'+
      (exam?(pos?actions('back','Wróć do poprzedniego'):''):actions('hint','Wskazówka')+actions('show','Rozwiązanie'))+'</div>'+
      '<div class="pr-msg" role="status"></div><div class="pr-steps"></div></form></div>'
    const inputs=[...node.querySelectorAll('input')],msg=get('.pr-msg')
    function feedback(){
      msg.innerHTML=''
      inputs.forEach(x=>x.removeAttribute('aria-invalid'))
      if(exam)return
      const ok=matches(t)
      if(t.checked){
        inputs.forEach((x,i)=>x.setAttribute('aria-invalid',!ok[i]))
        msg.innerHTML=passed(t)?'<b class="pr-good">Brawo! Wynik jest poprawny.</b> '+actions('new','Kolejne zadanie'):'<b class="pr-warn">Sprawdź zaznaczone pola. Poprawne odpowiedzi '+ok.filter(Boolean).length+' z '+ok.length+'.</b>'
      }
      get('.pr-steps').innerHTML=t.reveal?'<h3>Rozwiązanie krok po kroku</h3>'+solution(t)+eq('Wynik',result(t)):t.hintOpen?'<p>'+t.hint+'</p>':''
      get('[data-do="show"]').textContent=t.reveal?'Ukryj rozwiązanie':'Rozwiązanie'
    }
    inputs.forEach((x,i)=>{
      x.value=t.values[i]
      x.oninput=()=>{t.values[i]=x.value;t.checked=false;feedback()}
    })
    if(!exam){get('select').value=topic;get('select').onchange=e=>{topic=e.target.value;reroll()}}
    get('form').onsubmit=e=>{
      e.preventDefault()
      // Only validated numeric strings can reach the review page.
      t.values=inputs.map(x=>x.value)
      const bad=t.values.findIndex(x=>!read(x))
      if(bad!==-1){
        msg.textContent='Uzupełnij wszystkie pola. Użyj liczby lub ułamka z mianownikiem różnym od zera.'
        inputs[bad].setAttribute('aria-invalid','true');inputs[bad].focus();return
      }
      if(exam){
        if(pos<test.length-1)pos++
        else {
          done=true
          if(!revision)Study.exam(test,key,passed)
        }
        refresh()
      }else{
        Study.training(t,passed(t))
        t.checked=true
        if(passed(t))t.reveal=true
        feedback()
      }
    }
    control(a=>{
      if(a==='new')reroll()
      else if(a==='back'){pos--;refresh()}
      else if(a==='hint'){t.hintOpen=!t.hintOpen;t.reveal=false;feedback()}
      else if(a==='show'){t.reveal=!t.reveal;t.hintOpen=false;feedback()}
    })
    feedback()
  }
  view.choose=id=>{if(topics[id]&&topic!==id){topic=id;practice=task(+id)}}
  view.topics=topics.slice()
  view.daily=()=>{
    const day=Study.day()
    if(practice.daily===day)return
    let seed=Number(day.replaceAll('-',''))
    random=()=>((seed=seed*48271%2147483647)/2147483647)
    try{
      const k=seed%topics.length
      topic=String(k); practice=task(k); practice.daily=day
    }finally{random=Math.random}
  }
  view.replay=seed=>{
    if(!done&&test.some(q=>q.values.some(Boolean))&&!confirm('Otworzyć zapisany zestaw i usunąć bieżące odpowiedzi?'))return false
    key=seed;test=examSet(key);pos=0;done=false;revision=false
    if(online)history.replaceState(null,'',location.pathname+'?zestaw='+seed+location.hash)
    return true
  }
  view.reset=()=>{
    key=shared?Number(keys[0]):newKey();test=examSet(key);pos=0;done=false;revision=false
    topic='mix';practice=task(5)
  }
  return view
})()
