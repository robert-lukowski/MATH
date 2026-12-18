// Nawigacja kursu i stan lokalny.
const pages={
 kurs:['Kurs','book'],kalkulator:['Kalkulator','calc'],trening:['Trening','target'],egzamin:['Egzamin','exam'],wzory:['Wzory','notes']
}
const models=[
 ['macierze','Mnożenie macierzy w 3D','Zmień kolejność obrotu i skalowania. Porównaj położenie punktu P.','mnozenie'],
 ['gauss','Gauss w 3D','Zobacz, dlaczego podczas eliminacji wspólny punkt płaszczyzn pozostaje na miejscu.','eliminacja'],
 ['wyznacznik','Wyznacznik w 3D','Obserwuj, jak zmienia się objętość sześcianu po przekształceniu.','det2']
]
models.forEach(([id,name,intro,pair],video)=>lessons.push({id,name,intro,pair,video,steps:steps[video],questions:quiz[video]}))
const groups=[
 ['Podstawy i działania','grid','podstawy rodzaje dzialania transpozycja mnozenie potegi','#62edcf'],
 ['Wyznaczniki i odwrotność','det','det2 sarrus wlasnosci laplace odwrotna dolaczona','#a4baff'],
 ['Układy równań','rows','eliminacja rzad kronecker cramer jordan rownania','#ffb883'],
 ['Bazy i wartości własne','chart','jednorodne baza zmiana wlasne diagonalizacja','#cfabff'],
 ['Modele 3D','cube','macierze gauss wyznacznik','#6bd6ff']
].map(([name,sym,ids,col],i)=>({name,sym,col,ids:ids.split(' '),url:'modul-'+(i+1)}))
const findLesson=id=>lessons.find(l=>l.id===id)
const all=groups.flatMap(g=>g.ids)
const total=all.length
const storageKey='algebra3d-progress-1'
let disposeLab=()=>{},signedIn=false
let progress={},local=true,last='',activeGroup=0,stopScene=()=>{}
try {
 const data=JSON.parse(localStorage.getItem(storageKey)||'{}')
 for(const id of all)if(Number.isInteger(data[id])&&data[id]>0&&data[id]<=3)progress[id]=data[id]
 if(all.includes(data.last))last=data.last
} catch {local=false}
const count=(ids=all)=>ids.filter(id=>progress[id]===3).length
const resume=()=>last&&progress[last]!==3?last:all.find(id=>progress[id]!==3)||all[0]
const fmt=n=>String(n).padStart(2,'0')
function updateProgress(){
 $('#progress').innerHTML=`<span class="ring" style="--pct:${count()/total*360}deg"></span><span>${count()} <span class="faint">/ ${total} lekcji</span></span>`
 $('#progress').ariaLabel='Twój postęp, ukończone lekcje '+count()+' z '+total
}
function save(){
 if(!Cloud.hasSession()){
  try{
   const stored=JSON.parse(localStorage.getItem(storageKey)||'{}')
   for(const id of all)if(Number.isInteger(stored?.[id])&&stored[id]<=3&&stored[id]>(progress[id]||0))progress[id]=stored[id]
   localStorage.setItem(storageKey,JSON.stringify({...progress,last}))
  }catch{local=false}
 }
 Cloud.changed()
 updateProgress()
}
$('nav').innerHTML=Object.entries(pages).map(([id,[label,sym]])=>`<a href="#${id}">${icon(sym)}${label}</a>`).join('')
$('#progress').onclick=()=>{
 const box=$('#stats')
 box.innerHTML=`<div class="flex between"><h2 id="statsTitle">Twój postęp</h2><button class="light" aria-label="Zamknij" id="dismiss">${icon('close')}</button></div>
 <p>${count()} z ${total} lekcji ukończonych. Odpowiedz poprawnie na trzy pytania po lekcji, aby ją zaliczyć.</p>`+
 groups.map(g=>`<a href="#${g.url}">${g.name}<b>${count(g.ids)} / ${g.ids.length}</b></a>`).join('')+
 `<a href="#postepy" class="mf-summary">Moje postępy i wyniki ${icon('right')}</a>
 <p class="hint">${Cloud.hasSession()?'Wyniki quizów zapisują się na koncie.':local?'Wyniki quizów zapisują się tylko w tej przeglądarce.':'Zapis w przeglądarce jest niedostępny. Wyniki pozostaną do odświeżenia strony.'}</p>`+Cloud.menu()
 Cloud.bind(box)
 $('#dismiss').onclick=()=>box.close()
 box.querySelectorAll('a').forEach(a=>a.onclick=()=>box.close())
 if(!box.open)box.showModal()
}
updateProgress()
const normalize=s=>s.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[ ×x]/g,'')
function home(selected){
 if(selected>=0)activeGroup=selected
 const id=resume()
 main.innerHTML=`<section class="hero">
  <div class="copy">
   <div class="eyebrow">Matematyka I · Algebra liniowa</div>
   <h1>Macierze<span>.</span></h1>
   <p>Od pierwszego wiersza do eliminacji Gaussa. W każdej z 26 lekcji znajdziesz przykład krok po kroku, model 3D i krótki quiz.</p>
   <div class="flex"><a class="btn primary" href="#${id}">${count()===total?'Powtórz kurs':last?'Kontynuuj naukę':'Zacznij kurs'} ${icon('right')}</a>
   <a class="btn" href="#modul-5">${icon('cube')}Modele 3D</a></div>
  </div>
  <div class="scene"><canvas id="cube" tabindex="0" aria-label="Model z 27 sześcianów. Obróć go strzałkami lub przeciągnij."></canvas><div>${icon('rotate',20)} Przeciągnij, aby obrócić</div></div>
 </section>
 <div class="mf-quick"><a href="#trening" data-daily>${icon('target')}${Study.dailyLabel()}</a><a href="#postepy">${icon('chart')}Moje postępy ${icon('right',16)}</a></div>
 <section id="plan"><div class="flex between planhead"><h2>Plan kursu</h2>
 <label class="search">${icon('search')}<input id="filter" type="search" placeholder="Szukaj lekcji…" aria-label="Szukaj lekcji"></label></div>
 <div class="course"><aside id="groups"></aside><div id="list"></div></div>
 </section>${futureCourses()}`
 initFuture()
 initCube($('#cube'))
 const input=$('#filter')
 function refresh(){
  const q=normalize(input.value.trim())
  $('#groups').innerHTML=groups.map((g,i)=>`<a href="#${g.url}" style="--co:${g.col}" aria-current="${!q&&i===activeGroup}">${icon(g.sym,21)}<span>${g.name}</span><small>${g.ids.length}</small></a>`).join('')
  const ids=q?all.filter(id=>{const l=findLesson(id);return normalize([l.name,l.intro,l.rule||'',l.tip||'',l.id,...l.steps.map(s=>Array.isArray(s)?s[0]:s),l.video!==undefined?'3D':''].join(' ')).includes(q)}):groups[activeGroup].ids
  $('#list').innerHTML=ids.map(id=>{
   const l=findLesson(id)
   return `<a class="item" href="#${id}"><span class="num ${progress[id]===3?'passed':''}">${progress[id]===3?icon('check'):fmt(all.indexOf(id)+1)}</span>
    <div><h3>${l.name}</h3><span>${l.steps.length} ${l.steps.length<5?'kroki':'kroków'} <i>·</i> ${progress[id]===3?'Ukończono':progress[id]?'Quiz '+progress[id]+'/3':'3 pytania'}</span></div>${icon('next')}</a>`
  }).join('')||'<p class="empty">Nie ma takiej lekcji. Spróbuj wpisać „Gauss”, „rząd” lub „baza”.</p>'
 }
 input.oninput=refresh
 refresh()
 if(selected>=0)$('#plan').scrollIntoView()
}
function mountQuiz(l,idx=0){
 const box=$('#quick'),[q,answers,correct,why]=l.questions[idx]
 box.innerHTML=`<div class="flex between"><span class="label">Sprawdź się &nbsp; / &nbsp; ${idx+1} z 3</span>${progress[l.id]===3?'<span class="success">✓ Lekcja zaliczona</span>':''}</div>
 <div class="question">${q}</div>
 <div class="options">${answers.map((answer,i)=>`<button><small>${'ABC'[i]}</small>${answer}</button>`).join('')}</div>
 <div id="feedback" role="status"></div><div id="continue"></div>`
 const buttons=box.querySelectorAll('.options button')
 buttons.forEach((b,i)=>b.onclick=()=>{
  stopScene()
  const ok=i===correct
  b.disabled=true;b.classList.add(ok?'good':'wrong')
  $('#feedback').innerHTML=`<span class="${ok?'success':'caution'}">${ok?'Dobrze!':'Spróbuj jeszcze raz.'}</span> ${why}`
  if(!ok)return
  buttons.forEach(btn=>btn.disabled=true)
  if(idx===2&&progress[l.id]!==3)Cloud.event('complete',{lesson:l.id})
  Study.mark()
  progress[l.id]=Math.max(progress[l.id]||0,idx+1)
  save()
  $('#continue').innerHTML=idx===2?' <b>✓ Wszystkie odpowiedzi poprawne</b> <button>Powtórz quiz</button>':'<button class="primary">Kolejne pytanie '+icon('right')+'</button>'
  $('#continue button').onclick=()=>{mountQuiz(l,(idx+1)%3);box.scrollIntoView({block:'nearest'});box.querySelector('button').focus({preventScroll:true})}
 })
}
function showLesson(l){
 const {id}=l
 const i=all.indexOf(id),next=all[i+1]
 activeGroup=groups.findIndex(g=>g.ids.includes(id))
 const g=groups[activeGroup]
 last=id;save()
 Cloud.event('open',{lesson:id})
 const partner=l.pair||models.find(m=>m[3]===id)?.[0]
 main.innerHTML=`<div class="flex between crumbs"><a href="#${g.url}">${icon('left')}Plan kursu</a><button class="light" id="share">${icon('link')}Kopiuj link do lekcji</button></div>
 <div class="label">${g.name} &nbsp; / &nbsp; Lekcja ${fmt(i+1)}</div>
 <h1>${l.name}</h1><p class="intro">${l.intro}</p>
 ${l.video===undefined?`<div class="flex mf-jump"><button id="toLab">${icon('cube')}Model 3D ↓</button><button class="light" id="skipDemo">Quiz ↓</button></div>`:''}
 <section id="example"></section>
 ${l.video===undefined?'<section id="lab" tabindex="-1"><h2>Eksperyment 3D</h2><div id="playground"></div></section>':''}
 <div class="flex links">${['gauss','eliminacja','rzad','kronecker','jordan'].includes(id)?'<a class="btn" href="#tablica">Tablica Gaussa</a>':''}${partner?`<a class="btn" href="#${partner}">${icon(l.pair?'book':'cube')}${findLesson(partner).name}</a>`:''}<a class="btn" data-topic="${trainingIds[id]??''}" href="#trening">${icon('target')}Trening</a><button id="toQuiz" class="light">Przejdź do quizu ↓</button></div>
 <section id="quick" class="panel"></section>
 <div class="flex between lessonfoot"><a class="back" href="#${all[i-1]||'kurs'}">${icon('left')}${i?'Poprzednia lekcja':'Plan kursu'}</a><a class="btn primary" href="#${next||'egzamin'}">${next?findLesson(next).name:'Próbny egzamin'} ${icon('right')}</a></div>`
 const btn=$('#share')
 if(location.protocol==='file:')btn.hidden=true
 btn.onclick=async()=>{
  const url=location.origin+location.pathname+'#'+id
  try{await navigator.clipboard.writeText(url);btn.innerHTML=icon('check')+'Skopiowano';setTimeout(()=>btn.innerHTML=icon('link')+'Kopiuj link do lekcji',1800)}
  catch{prompt('Skopiuj adres lekcji',url)}
 }
 $('#toQuiz').onclick=()=>{stopScene();$('#quick').scrollIntoView()}
 if(l.video!==undefined)stopScene=mountVideo($('#example'),l.video)
 else{
  $('#example').innerHTML=`<div class="rule">${l.rule}</div><div class="demo"><aside id="stages">${l.steps.map(([name],j)=>`<button><small>${j+1}</small>${name}</button>`).join('')}</aside><article class="panel"></article></div>
  <div class="tip">${icon('tip',22)}<span>${l.tip}</span></div>`
  const select=j=>{
   const [heading,text,visual]=l.steps[j],end=j===l.steps.length-1
   $('#example article').innerHTML=`<div aria-live="polite"><div class="label">Krok ${j+1} z ${l.steps.length}</div><h2>${heading}</h2><p>${text}</p><div class="visual">${visual}</div></div>
   <div class="flex between flow"><button ${!j?'disabled':''} id="prev" aria-label="Poprzedni krok">${icon('left')}</button>
   <button id="forward" class="primary">${end?'Sprawdź się':'Następny krok'} ${icon('right')}</button></div>`
   const move=k=>{select(k);$('article').scrollIntoView({block:'nearest'});$('#forward').focus({preventScroll:true})}
   $('#prev').onclick=()=>move(j-1)
   $('#forward').onclick=()=>end?$('#toQuiz').click():move(j+1)
   document.querySelectorAll('#stages button').forEach((b,n)=>{b.setAttribute('aria-current',n===j);b.onclick=()=>select(n)})
  }
  select(0)
  const lab=groups[0].ids.includes(id)?renderBlocks:groups[1].ids.includes(id)||id==='jordan'?renderSolids:renderGeometry
  disposeLab=lab($('#playground'),id)||(()=>{})
  $('#toLab').onclick=()=>{$('#lab').focus({preventScroll:true});$('#lab').scrollIntoView()}
  $('#skipDemo').onclick=()=>$('#toQuiz').click()
 }
 mountQuiz(l,(progress[id]||0)%3)
}

// Karta powtórkowa do wydruku.
const sheet=[
 ['Działania',[
  ['podstawy','Macierz m × n ma m wierszy i n kolumn. aᵢⱼ leży w wierszu i oraz kolumnie j.'],
  ['dzialania','(A ± B)ᵢⱼ = aᵢⱼ ± bᵢⱼ przy zgodnych wymiarach. (kA)ᵢⱼ = k · aᵢⱼ.'],
  ['mnozenie','A (m × n) · B (n × p) → C (m × p). cᵢⱼ = ∑<sub>k=1</sub><sup>n</sup> aᵢₖ bₖⱼ. Na ogół AB ≠ BA.'],
  ['rodzaje','AI = IA = A dla zgodnych rozmiarów I. Dla A symetrycznej Aᵀ = A.'],
  ['transpozycja','(Aᵀ)ᵀ = A, (A + B)ᵀ = Aᵀ + Bᵀ, (AB)ᵀ = BᵀAᵀ.'],
  ['potegi','Dla A kwadratowej A⁰ = I, A² = AA, AⁿAᵐ = Aⁿ⁺ᵐ dla n, m ≥ 0 całkowitych.']
 ]],
 ['Wyznaczniki',[
  ['det2','Wiersze (a, b), (c, d) dają det A = ad − bc.'],
  ['sarrus','Tylko dla 3 × 3. Dopisz pierwsze dwie kolumny. Dodaj trzy iloczyny ↘ i odejmij trzy iloczyny ↗.'],
  ['laplace','Mᵢⱼ to wyznacznik po skreśleniu wiersza i oraz kolumny j. Cᵢⱼ = (−1)<sup>i+j</sup>Mᵢⱼ. W ustalonym wierszu i mamy det A = ∑ⱼ aᵢⱼCᵢⱼ.'],
  ['wlasnosci','det Aᵀ = det A, det(AB) = det A · det B, det(kA) = kⁿdet A dla n × n. Dla macierzy trójkątnej pomnóż elementy przekątnej.'],
  ['wlasnosci','Zamiana wierszy zmienia znak. Pomnożenie wiersza przez k mnoży det przez k. Dodanie wielokrotności innego wiersza zachowuje det.'],
  ['wyznacznik','Przekształcenie mnoży objętość przez |det A|. Gdy det A < 0, odwraca orientację.']
 ]],
 ['Macierz odwrotna',[
  ['odwrotna','Kwadratowa A ma odwrotność ⇔ det A ≠ 0 ⇔ r(A) = n. Dla wierszy (a, b), (c, d) zapisz (d, −b), (−c, a) i podziel przez ad − bc.'],
  ['dolaczona','A⁻¹ = Cᵀ / det A, gdzie C to macierz dopełnień algebraicznych. det(A⁻¹) = 1 / det A.'],
  ['jordan','Wykonuj te same operacje na całych wierszach [A | I] aż do [I | A⁻¹]. Sprawdź AA⁻¹ = I.'],
  ['rownania','AX = B ⇒ X = A⁻¹B. XA = B ⇒ X = BA⁻¹. Pamiętaj, że (AB)⁻¹ = B⁻¹A⁻¹ dla odwracalnych A oraz B.']
 ]],
 ['Układy równań',[
  ['eliminacja','Dla [A | b] zamień wiersze, jeśli na miejscu pivota jest zero i niżej jest niezerowy element. Wyzeruj liczby pod pivotem. Podstawiaj od końca.'],
  ['rzad','Rząd to liczba niezerowych wierszy po sprowadzeniu do postaci schodkowej.'],
  ['kronecker','Niech r = r(A), s = r([A | b]), n = liczba niewiadomych. r < s ⇒ brak rozwiązań. r = s = n ⇒ jedno. r = s < n ⇒ nieskończenie wiele, n − r parametrów.'],
  ['cramer','Dla kwadratowej A o det A ≠ 0 mamy xᵢ = det Aᵢ / det A. W Aᵢ zastąp i-tą kolumnę macierzy A wektorem b.']
 ]],
 ['Bazy i wartości własne',[
  ['jednorodne','ker A = {x ∶ Ax = 0}. dim ker A = n − r(A), gdzie n to liczba kolumn.'],
  ['baza','dim Im A = r(A). Weź kolumny oryginalnej macierzy odpowiadające pivotom.'],
  ['zmiana','Dla bazy B zapisanej w kolumnach P mamy v = P[v]ᴮ oraz [v]ᴮ = P⁻¹v.'],
  ['wlasne','Rozwiąż det(A − λI) = 0, następnie (A − λI)v = 0 przy v ≠ 0.'],
  ['diagonalizacja','Jeśli kolumny P to baza wektorów własnych, D ma odpowiednie wartości własne na przekątnej. A = PDP⁻¹ i Aⁿ = PDⁿP⁻¹.']
 ]]
]
const trainingIds={podstawy:0,dzialania:1,transpozycja:4,mnozenie:5,macierze:5,potegi:6,det2:7,sarrus:8,odwrotna:9,rzad:10,cramer:11,eliminacja:12,gauss:12}
function route(){
 if(location.hash==='#content'){main.focus();return}
 stopScene();stopScene=()=>{};disposeLab();disposeLab=()=>{}
 const id=location.hash.slice(1),group=groups.findIndex(g=>g.url===id)
 const l=findLesson(id)
 const page=id==='postepy'?id:id==='tablica'?'kalkulator':Object.hasOwn(pages,id)?id:'kurs'
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+page?'page':'false'))
 document.title=(id==='postepy'?'Moje postępy':id==='tablica'?'Tablica Gaussa':l?l.name:page==='kurs'?'Macierze':pages[page][0])+' · Math Foundations'
 main.className='wrap '+(l?'lesson':page)
 main.replaceChildren()
 main.focus({preventScroll:true})
 if(l)showLesson(l)
 else if(page==='postepy')Study.dashboard()
 else if(page==='kurs')home(group)
 else if(page==='wzory')formulas()
 else{
  const desc={tablica:'Rozwiąż układ z animacji lub wpisz własny. Na tablicy wybierasz działanie na wierszach. Możesz je cofnąć albo poprosić o podpowiedź.',kalkulator:'Wybierz działanie i wpisz własne liczby. Możesz użyć ułamków, np. 2/3, oraz przecinka dziesiętnego.',trening:'Wybierz temat, oblicz wynik i porównaj swoje rozwiązanie z objaśnieniem.',egzamin:'10 zadań. Po ostatnim zobaczysz wynik i rozwiązania. Link do zestawu otworzy te same zadania bez Twoich odpowiedzi.'}
  main.innerHTML=`<h1 class="tools">${id==='tablica'?'Tablica Gaussa':page==='egzamin'?'Próbny egzamin':page==='kalkulator'?'Kalkulator macierzy':'Trening'}</h1><p class="intro">${desc[id]}</p>${page==='kalkulator'?'<div class="flex switch"><a class="btn" aria-current="'+(id==='kalkulator')+'" href="#kalkulator">Kalkulator</a><a class="btn" aria-current="'+(id==='tablica')+'" href="#tablica">Tablica Gaussa</a></div>':''}<section id="workspace"></section>`
  if(id==='tablica')renderBoard($('#workspace'))
  else if(page==='kalkulator')renderCalc($('#workspace'))
  else renderPractice($('#workspace'),page)
 }
 if(group<0)scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!a.getAttribute('href')?.startsWith('#'))return
 if(a.hasAttribute('data-daily'))renderPractice.daily()
 if(a.dataset.topic)renderPractice.choose(a.dataset.topic)
 if(a.hash===location.hash){e.preventDefault();route()}
})
window.addEventListener('hashchange',route)
history.scrollRestoration='manual'
route()

Cloud.init({
 ids:all,
 get:()=>({progress:{...progress},last}),
 set:value=>{
  const switched=signedIn!==Cloud.hasSession()
  signedIn=Cloud.hasSession()
  if(switched){Study.resetSession();renderPractice.reset()}
  progress=value.progress;last=value.last
  updateProgress()
  const id=location.hash.slice(1),l=findLesson(id)
  if(l&&switched)mountQuiz(l,(progress[id]||0)%3)
  if(id==='postepy')Study.dashboard()
  else if($('#cube'))home(-1)
  else if(switched&&(id==='trening'||id==='egzamin'))renderPractice($('#workspace'),id)
  if($('#stats').open)$('#progress').click()
 }
})
if(findLesson(location.hash.slice(1)))Cloud.event('open',{lesson:location.hash.slice(1)})
