// Przykłady na karcie wzorów. Kolorom towarzyszą pozycje i obliczenia.
let refGroup=-1
function formulas(){
 const ink=(color,x)=>`<strong class="ink-${color}">${x}</strong>`
 const a=x=>ink('a',x),b=x=>ink('b',x),c=x=>ink('c',x)
 const sub=n=>String(n).replace(/[0-9]/g,k=>'₀₁₂₃₄₅₆₇₈₉'[k])
 const plain=x=>String(x).replaceAll('-','−')
 const m=(rows,mask='',cut=0,mode='')=>mat(rows.map((row,i)=>row.map((v,j)=>{
    const tone=(mask[i]?.[j]||'').replace('.','')
    return mode?`<button type="button" class="pick ${tone}" data-grid="${mode}" data-i="${i}" data-j="${j}" aria-label="Wiersz ${i+1}, kolumna ${j+1}, wartość ${v}" aria-pressed="${tone==='c'}">${plain(v)}</button>`:`<span class="tile ${tone}">${plain(v)}</span>`
 })),[],cut)
 const row=(...terms)=>'<div class="ex-row">'+terms.map(x=>'<span>'+x+'</span>').join('')+'</div>'
 const col=(x,y)=>[[x],[y]]
 const result=t=>'<div class="ex-result" aria-live="polite">'+t+'</div>'
 const dyn=(id,s)=>`<div id="${id}" class="ex-live">${s}</div>`
 const svg=(vb,title,shapes)=>`<svg role="img" aria-label="${title}" class="f-art" viewBox="0 0 ${vb}" xmlns="http://www.w3.org/2000/svg">${shapes}</svg>`
 function indexExample(i,j){
   const A=[[2,0,5],[4,7,1]],mask=A.map((r,y)=>r.map((_,x)=>y===i&&x===j?'c':y===i?'a':x===j?'b':'').map(v=>v||'.').join(''))
   return row(m(A,mask,0,'index'),`<span class="key">${a('Wiersz '+(i+1))}<br>${b('Kolumna '+(j+1))}</span>`)+
    result('a'+sub(i+1)+sub(j+1)+' = '+c(A[i][j])+' &nbsp;·&nbsp; rozmiar '+a(2)+' × '+b(3))
 }
 function product(i,j){
   const A=[[1,2],[3,4]],B=[[2,1],[1,3]]
   const C=A.map(r=>B[0].map((_,k)=>r[0]*B[0][k]+r[1]*B[1][k]))
   const mask=i=>i?['..','aa']:['aa','..']
   return row(m(A,mask(i)),'·',m(B,j?['.b','.b']:['b.','b.']),'=',m(C,C.map((r,y)=>r.map((_,x)=>y===i&&x===j?'c':'.').join('')),0,'product'))+
    result('c'+sub(i+1)+sub(j+1)+' = '+A[i].map((v,k)=>a(v)+' · '+b(B[k][j])).join(' + ')+' = '+c(C[i][j]))
 }
 function sarrus(up){
   const vals=[[2,0,1,2,0],[1,1,2,1,1],[0,1,1,0,1]]
   let d='<rect x="102" y="2" width="68" height="90" rx="6" fill="var(--muted)" opacity=".09"/><path d="M101 4v86" stroke="var(--muted)" stroke-dasharray="3 4"/>'
   const x=j=>17+34*j,y=i=>17+30*i
   for(let j=0;j<3;j++){
    const color='var(--f'+'abc'[j]+')'
    const factors=[0,1,2].map(k=>vals[up?2-k:k][j+k])
    d+=`<path d="M${x(j)} ${y(up?2:0)} l68 ${up?-60:60}" stroke="${color}" stroke-width="14" stroke-linecap="round" opacity=".27"/><text x="202" y="${y(j)+5}" font-size="15" font-weight="650" fill="${color}">${factors.join(' · ')} = ${factors.reduce((a,b)=>a*b)}</text>`
   }
   vals.forEach((r,i)=>r.forEach((v,j)=>d+=`<text x="${x(j)}" y="${y(i)+5}" font-size="16" font-weight="700" fill="var(--text)" text-anchor="middle">${v}</text>`))
   return svg('322 94','Iloczyny przekątnych '+(up?'w górę, 0 + 4 + 0 = 4':'w dół, 2 + 0 + 1 = 3'),d)
 }
 const directions=`<div class="sarrus-controls"><button data-dir="0" aria-pressed="true">↘ Dodaj</button><button data-dir="1" aria-pressed="false">↗ Odejmij</button></div><div class="stripes">${sarrus(false)}</div><div hidden class="stripes">${sarrus(true)}</div>`
 const A=[[2,1],[1,1]],I=[[1,0],[0,1]]
 const U=[[1,2],[0,1]]
 const extras=[
  ['Dodaj',row(m(A,['.a']),'+',m([[3,4],[1,0]],['.b']),'=',m([[5,5],[2,1]],['.c'])),a(1)+' + '+b(4)+' = '+c(5)],
  ['Odejmij',row(m(A,['.a']),'−',m([[3,4],[1,0]],['.b']),'=',m([[-1,-3],[0,1]],['.c'])),a(1)+' − '+b(4)+' = '+c('−3')],
  ['Pomnóż',row('2 ·',m(A,['.a']),'=',m([[4,2],[2,2]],['.c'])),'2 · '+a(1)+' = '+c(2)]
 ]
 const operations='<div class="sarrus-controls ops">'+extras.map(([name],k)=>`<button data-op="${k}" aria-pressed="${!k}">${name}</button>`).join('')+'</div>'+
 extras.map(([,visual,note],k)=>`<div class="example-op" ${k?'hidden':''}>${visual}${result(note)}</div>`).join('')
 const data=[
 [
 ['Wymiary i indeksy','Wybierz liczbę w macierzy. Najpierw odczytaj numer wiersza, a potem numer kolumny.',dyn('index',indexExample(1,1))],
 ['Dodawanie, odejmowanie i skalar','Łącz liczby z tej samej pozycji. Przy mnożeniu przez skalar zmieniasz każde pole.',operations],
 ['Mnożenie macierzy','Wybierz pole wyniku. Pomnóż parami liczby z wyróżnionego wiersza i kolumny, a potem je dodaj.',dyn('product',product(0,1))],
 ['Macierz jednostkowa','Jedynki na przekątnej i zera poza nią sprawiają, że macierz I działa jak liczba 1.',
 row(m(A),'·',m(I,['a.','.a']),'=',m(A))+result('A · I = '+c('A'))],
 ['Transpozycja','Pierwszy wiersz staje się pierwszą kolumną. Drugi wiersz staje się drugą.',
 row(m([[1,2,3],[4,5,6]],['aaa','bbb']),'→',m([[1,4],[2,5],[3,6]],['ab','ab','ab']))+result('A &nbsp; '+a('2 × 3')+' &nbsp; → &nbsp; Aᵀ &nbsp; '+b('3 × 2'))],
 ['Potęga macierzy','Pomnóż macierz przez nią samą. W prawym górnym rogu otrzymasz 4.',
 row(m(U,['aa']),'·',m(U,['.b','.b']),'=',m([[1,4],[0,1]],['.c']))+result('A² = A · A &nbsp; <br>'+a(1)+' · '+b(2)+' + '+a(2)+' · '+b(1)+' = '+c(4))]
 ],
 [
 ['Wyznacznik 2 × 2','Pomnóż liczby na każdej przekątnej. Od pierwszego iloczynu odejmij drugi.',
 row('det',m([[3,2],[1,4]],['ab','ba']),'=',a('3 · 4')+' − '+b('2 · 1'))+result(a(12)+' − '+b(2)+' = '+c(10))],
 ['Reguła Sarrusa','Dopisz dwie pierwsze kolumny z prawej. Porównaj obie grupy przekątnych.',
 directions+result('det A = ↘ 3 − ↗ 4 = '+c('−1'))],
 ['Rozwinięcie Laplace’a','W pierwszym wierszu tylko 3 jest niezerowe. Skreśl jego wiersz i kolumnę. Znak w pozycji (1, 2) to minus.',
 row(m([[0,3,0],[2,1,1],[1,4,2]],['xbx','axa','axa']),'→','−3 · det',m([[2,1],[1,2]],['aa','aa']))+result('−3 · (2 · 2 − 1 · 1) = '+c('−9'))],
 ['Macierz trójkątna','Pod przekątną są same zera. Wystarczy pomnożyć trzy liczby na przekątnej.',
 row('det',m([[2,7,4],[0,3,6],[0,0,-1]],['a..','.a.','..a']))+result(a(2)+' · '+a(3)+' · '+a('(−1)')+' = '+c('−6'))],
 ['Zamiana wierszy','Zamień wiersze miejscami. Wyznacznik zachowa wartość bezwzględną i zmieni znak.',
 row(m(A,['aa','bb']),'↔',m([[1,1],[2,1]],['bb','aa']))+result('det A = '+a(1)+' &nbsp; → &nbsp; det B = '+b('−1'))],
 ['Objętość w 3D','Podwój długość wzdłuż osi X i odwróć kierunek osi Z. Znak wskazuje zmianę orientacji.',
 volumeArt()+result('det A = 2 · 1 · (−1) = −2 &nbsp; '+c('V = |−2| = 2'))]
 ],
 [
 ['Odwrotność 2 × 2','Zamień miejscami elementy przekątnej i odwróć znaki dwóch pozostałych liczb. Podziel przez det A = 2.',
 row(m([[3,1],[1,1]],['ab','ba']),'→','½ ·',m([[1,-1],[-1,3]],['ab','ba']))+row('A⁻¹ =',m([['1/2','−1/2'],['−1/2','3/2']],['cc','cc']))],
 ['Macierz dołączona','Zbuduj macierz dopełnień C. Zamień jej wiersze na kolumny i podziel wynik przez det A = −1.',
 row('A =',m([[1,2],[3,5]]),'det A = 5 − 6 = −1')+row('C =',m([[5,-3],[-2,1]],['aa','bb']),'→',m([[5,-2],[-3,1]],['ab','ab']))+row('A⁻¹ = −Cᵀ =',m([[-5,2],[3,-1]],['cc','cc']))],
 ['Gauss–Jordan','Od pierwszego wiersza odejmij dwa razy drugi wiersz. Zmień obie strony kreski.',
 row(m([[1,2,1,0],[0,1,0,1]],['.b..','aaaa'],2),'→',m([[1,0,1,-2],[0,1,0,1]],['..cc','..cc'],2))+result('[ A | I ] → [ I | '+c('A⁻¹')+' ]')],
 ['Równania macierzowe','Porównaj AX = B i XA = B dla tych samych macierzy. Miejsce odwrotności zmienia wynik.',
 row('A =',m(U),'B =',m([[2,0],[0,1]]))+row(a('A⁻¹B'),'=',m([[2,-2],[0,1]],['.a']),b('BA⁻¹'),'=',m([[2,-4],[0,1]],['.b']))]
 ],
 [
 ['Eliminacja Gaussa','Dla x + y = 5 i 2x + 3y = 12 odejmij od drugiego wiersza podwojony pierwszy.',
 row(m([[1,1,5],[2,3,12]],['aaa','bbb'],2),'→',m([[1,1,5],[0,1,2]],['...','ccc'],2))+result(b(12)+' − 2 · '+a(5)+' = '+c(2)+' &nbsp; → &nbsp; y = 2, x = 5 − 2 = 3')],
 ['Rząd macierzy','Drugi wiersz to dwukrotność pierwszego. Po odjęciu zostaje jeden wiersz niezerowy.',
 row(m([[1,2,3],[2,4,6]]),'→',m([[1,2,3],[0,0,0]],['aaa','...']))+result('W₂ ← W₂ − 2W₁ &nbsp; → &nbsp; '+c('r(A) = 1'))],
 ['Liczba rozwiązań','Szukaj wspólnych punktów dwóch prostych. W ostatnim przypadku obie leżą dokładnie na sobie.',
 systemsArt()+result('Rzędy A i [A | b] to r i s. Od lewej<br>'+a('r = s = 2')+' &nbsp; · &nbsp; '+b('r < s')+' &nbsp; · &nbsp; '+c('r = s = 1'))],
 ['Reguła Cramera','W układzie x + y = 5, 2x + 3y = 12 podmień kolumnę x, potem kolumnę y, na wyrazy wolne.',
 row(...[[[[1,1],[2,3]],[],'D'],[[[5,1],[12,3]],['a','a'],a('Dₓ')],[[[1,5],[2,12]],['.b','.b'],b('Dᵧ')]].map(([r,mask,label])=>'<span class="labeled">'+label+m(r,mask)+'</span>'))+result('D = 3 − 2 = 1<br>'+a('Dₓ = 15 − 12 = 3')+' &nbsp; '+b('Dᵧ = 12 − 10 = 2')+'<br>x = 3 / 1 = '+c(3)+' &nbsp; y = 2 / 1 = '+c(2))]
 ],
 [
 ['Jądro macierzy','Szukasz wektorów, które A przekształca w zero. Gdy x + 2y = 0, możesz wybrać dowolne y = t.',
 row(m([[1,2],[2,4]]),'·',m(col('−2t','t'),['a','a']),'=',m(col(0,0)))+result('x = −2t, y = t &nbsp; → &nbsp; '+c('dim ker A = 1'))],
 ['Baza obrazu','Trzecia kolumna jest sumą dwóch pierwszych. Wystarczą dwie niezależne kolumny.',
 row(m([[1,0,1],[0,1,1]],['abc','abc']),'→',m(col(1,0),['a','a']),'+',m(col(0,1),['b','b']),'=',m(col(1,1),['c','c']))+result(c('dim Im A = 2'))],
 ['Zmiana bazy','Weź dwa razy pierwszy wektor bazy i raz drugi. Otrzymasz wektor (3, 1) w standardowych współrzędnych.',
 row(m([[1,1],[0,1]],['ab','ab']),'·',m(col(2,1),['a','b']),'=',m(col(3,1),['c','c']))+result(a('2 · (1, 0)')+' + '+b('1 · (1, 1)')+' = '+c('(3, 1)'))],
 ['Wektor własny','Wektor v i jego obraz Av leżą na tej samej prostej. Tutaj obraz jest trzy razy dłuższy.',
 eigenArt()+result('A · '+a('(1, 1)ᵀ')+' = '+b('(3, 3)ᵀ')+' &nbsp; → &nbsp; λ = 3')],
 ['Diagonalizacja','Kolumny P to wektory własne A. W macierzy D podnieś do kwadratu liczby z przekątnej.',
 row('A =',m([[2,1],[1,2]]),'P =',m([[1,1],[1,-1]],['ab','ab']))+row('D =',m([[3,0],[0,1]],['a.','.b']),'→',m([[9,0],[0,1]],['a.','.b']))+row('A² = '+c('PD²P⁻¹')+' =',m([[5,4],[4,5]]))]
 ]]

 const categories=['Działania','Wyznaczniki','Odwrotność','Układy równań','Bazy i wektory']
 const cards=sheet.map(([title,items],g)=>`<section class="ref-set" data-set="${g}"><h2><span>${fmt(g+1)}</span> ${title}</h2><div class="ref-grid">${items.map(([id,rule],j)=>{
   const [label,action,example]=data[g][j]
   return `<article class="ref-card">
     <h3>${label}</h3>
     <p class="instruction">${action}</p>
     <div class="ex-visual">${example}</div>
     <div class="ex-foot"><details><summary>Wzór ogólny</summary><p>${rule}</p></details><a href="#${id}" aria-label="Lekcja · ${label}">Lekcja ${icon('right',16)}</a></div>
     <div class="print-rule">${rule}</div>
   </article>`
 }).join('')}</div></section>`).join('')
 const compact=sheet.map(([title,items])=>`<section class="panel"><h2>${title}</h2>${items.map(([id,text])=>`<div><a href="#${id}">${findLesson(id).name}</a><p>${text}</p></div>`).join('')}</section>`).join('')
 main.innerHTML=`<div class="flex between tools"><h1>Karta wzorów</h1><div class="flex print-options"><button id="short">Skrót na 1 stronę</button><button id="print" class="primary">${icon('print')}Drukuj / PDF</button></div></div>
 <p class="intro">Śledź kolory w rachunkach. Pod każdym przykładem znajdziesz wzór i link do lekcji.</p>
 <div role="group" aria-label="Filtr tematów" class="ref-filters">${['Wszystkie',...categories].map((s,i)=>`<button data-cat="${i-1}">${s}</button>`).join('')}</div>
 <div class="references">${cards}</div><div class="sheet compact">${compact}</div>`
 function filter(n){
   refGroup=n
   main.querySelectorAll('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.cat===n))
   main.querySelectorAll('.ref-set').forEach(section=>section.hidden=n!==-1&&+section.dataset.set!==n)
   $('#print').title=n===-1?'Drukuj wszystkie działy':'Drukuj dział „'+categories[n]+'”'
 }
 filter(refGroup)
 main.querySelectorAll('[data-cat]').forEach(btn=>btn.onclick=()=>filter(+btn.dataset.cat))
 for(const [id,render] of [['index',indexExample],['product',product]]){
   const el=$('#'+id)
   el.onclick=e=>{
     const node=e.target.closest('button')
     if(!node)return
     const {i,j}=node.dataset
     el.innerHTML=render(+i,+j)
     el.querySelector(`[data-i="${i}"][data-j="${j}"]`).focus({preventScroll:true})
   }
 }
 main.querySelectorAll('[data-op]').forEach(btn=>btn.onclick=()=>{
   main.querySelectorAll('[data-op]').forEach(k=>k.setAttribute('aria-pressed',k===btn))
   main.querySelectorAll('.example-op').forEach((el,k)=>el.hidden=k!==+btn.dataset.op)
 })
 main.querySelectorAll('[data-dir]').forEach(btn=>btn.onclick=()=>{
   main.querySelectorAll('[data-dir]').forEach(k=>k.setAttribute('aria-pressed',k===btn))
   main.querySelectorAll('.stripes').forEach((el,k)=>el.hidden=k!==+btn.dataset.dir)
 })
 $('#print').onclick=()=>{main.classList.remove('brief');window.print()}
 $('#short').onclick=()=>{
    main.classList.add('brief')
    window.print()
 }
}
window.addEventListener('afterprint',()=>main.classList.remove('brief'))
