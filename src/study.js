// Dziennik ćwiczeń pozostaje lokalny. Do chmury trafiają tylko wyniki quizów i ostatnia lekcja.
const Study=(()=>{
 const key='mf-practice-v1'
 const day=(offset=0)=>{
  const d=new Date()
  d.setDate(d.getDate()+offset)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 }
 const goodDate=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d)
 const okInt=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
 function parse(x){
  const days=Array.isArray(x?.days)?[...new Set(x.days.filter(goodDate))].sort().slice(-366):[]
  const attempts=Array.isArray(x?.attempts)?x.attempts.filter(a=>okInt(a?.k,12)&&typeof a.ok==='boolean').slice(-200).map(({k,ok})=>({k,ok})):[]
  const exams=Array.isArray(x?.exams)?x.exams.filter(e=>goodDate(e?.day)&&okInt(e.score,10)&&okInt(e.seed,99999999)&&e.seed>0).slice(-20).map(({day,score,seed})=>({day,score,seed})):[]
  return {days,attempts,exams,daily:goodDate(x?.daily)?x.daily:''}
 }
 let data=parse(),account=parse()
 try{data=parse(JSON.parse(localStorage.getItem(key)))}catch{}
 const current=()=>Cloud.hasSession()?account:data
 function mark(){
  const s=current()
  if(!s.days.includes(day()))s.days=[...s.days,day()].slice(-366)
  if(!Cloud.hasSession())try{localStorage.setItem(key,JSON.stringify(s))}catch{local=false}
 }
 function training(t,ok){
  const s=current()
  if(!t.recorded&&(!t.daily||t.daily!==s.daily)){
   s.attempts=[...s.attempts,{k:t.k,ok}].slice(-200)
   t.recorded=true
  }
  if(t.daily&&ok)s.daily=t.daily
  mark()
 }
 function exam(test,seed,passed){
  const s=current(),score=test.filter(passed).length
  s.exams=[...s.exams,{day:day(),score,seed}].slice(-20)
  for(const t of test)training(t,passed(t))
  Cloud.event('exam',{score})
 }
 function download(){
  const blob=new Blob([JSON.stringify({format:'math-foundations-1',progress,last,study:current()},null,2)],{type:'application/json'})
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='math-foundations-'+day()+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 async function upload(e){
  const f=e.target.files[0],box=$('#transfer')
  if(!f)return
  e.target.value=''
  try{
   if(f.size>150000)throw Error()
   const doc=JSON.parse(await f.text())
   if(doc?.format!=='math-foundations-1'||typeof doc.progress!=='object'||!doc.progress||Array.isArray(doc.progress)||
     !Object.entries(doc.progress).every(([k,v])=>all.includes(k)&&okInt(v,3))||Cloud.hasSession())throw Error()
   if(!box.isConnected||!confirm('Zachować wyższy wynik każdego quizu i wczytać dziennik ćwiczeń z pliku w miejsce obecnego?'))return
   for(const [k,v] of Object.entries(doc.progress))progress[k]=Math.max(v,progress[k]||0)
   if(all.includes(doc.last))last=doc.last
   data=parse(doc.study)
   try{localStorage.setItem(key,JSON.stringify(data))}catch{local=false}
   save();dashboard()
   $('#transfer').textContent=local?'Wczytano kopię postępów.':'Wczytano kopię tylko do pamięci tej strony.'
  }catch{box.textContent='Wybierz prawidłowy plik JSON wyeksportowany z Math Foundations.'}
 }
 function dashboard(){
  const {attempts,days,exams}=current()
  let streak=0,offset=days.includes(day())?0:1
  while(days.includes(day(-offset-streak)))streak++
  const best=exams.length?Math.max(...exams.map(e=>e.score)):0
  const topics=renderPractice.topics.map((name,k)=>{
   const list=attempts.filter(t=>t.k===k).slice(-5)
   return {name,k,miss:list.filter(t=>!t.ok).length,n:list.length}
  }).filter(t=>t.miss).sort((a,b)=>b.miss-a.miss).slice(0,3)
  const badges=[['Pierwsza lekcja',count()>0],['3 dni z rzędu',streak>=3],['Egzamin na 90%',best>=9],['Cały kurs',count()===total]]
  main.innerHTML=`<div class="flex between crumbs"><a href="#kurs">${icon('left')}Plan kursu</a><button class="light" id="account">Zapis i konto ${icon('next')}</button></div>
  <div class="label">Matematyka I · Macierze</div><h1>Moje postępy</h1>
  <div class="metrics">${[['Lekcje',count()+' / '+total],['Dni z rzędu',streak],['Trafność',attempts.length?Math.round(attempts.filter(a=>a.ok).length*100/attempts.length)+'%':'—'],['Najlepszy egzamin',exams.length?best+' / 10':'—']].map(([label,v])=>`<div><span>${label}</span><strong>${v}</strong></div>`).join('')}</div>
  <div class="mf-grid">
   <section class="panel"><h2>Postęp w kursie</h2>${groups.map(g=>`<a href="#${g.url}" class="module" style="--co:${g.col}"><span>${g.name}</span><strong>${count(g.ids)} / ${g.ids.length}</strong><i style="--w:${count(g.ids)*100/g.ids.length}%"></i></a>`).join('')}
   <a class="btn primary" href="#${resume()}">${last?'Kontynuuj':'Zacznij kurs'} ${icon('right')}</a></section>
   <div class="mf-stack">
    <section class="panel"><h2>Co powtórzyć?</h2>
     ${topics.length?'<p>Tematy z błędami w ostatnich pięciu zadaniach z każdego działu.</p>'+topics.map(t=>`<a class="review" data-topic="${t.k}" href="#trening">${t.name}<span>${t.n-t.miss}/${t.n} dobrze ${icon('right',16)}</span></a>`).join(''):'<p>'+(attempts.length?'W ostatnich próbach nie było błędów. Czas na trudniejsze zadania!':'Rozwiąż kilka zadań. Tu pojawią się tematy, które warto przećwiczyć.')+'</p>'}
     <a class="btn" href="#trening" data-daily>${icon('target')}${dailyLabel()}</a></section>
    <section class="panel"><h2>Osiągnięcia</h2><div class="mf-badges">${badges.map(([label,won])=>`<span class="${won?'won':''}">${won?'✓':'○'} ${label}</span>`).join('')}</div></section>
   </div>
   <section class="panel"><h2>Próbne egzaminy</h2>
    <p>${exams.length?'Wybierz datę, aby rozwiązać ten sam zestaw ponownie. Pokazujemy ostatnie 20 wyników bez poprawek.':'Po pierwszym egzaminie zobaczysz tu swój wynik i link do zestawu.'}</p>
    <div class="mf-history">${exams.slice().reverse().map(e=>`<button data-seed="${e.seed}">${e.day} <i style="--w:${e.score*10}%"></i><b>${e.score}/10</b>${icon('next',16)}</button>`).join('')}</div>
    <a class="btn" href="#egzamin">Przejdź do egzaminu ${icon('right')}</a>
   </section>
   <section class="panel"><h2>Przenieś postępy</h2>
    <p>${Cloud.hasSession()?'Konto zapisuje wyniki quizów i ostatnią lekcję. Dziennik ćwiczeń jest dostępny w tej sesji. Kopię wczytasz jako gość.':local?'Wyniki są w tej przeglądarce. Pobierz kopię przed zmianą urządzenia lub domeny.':'Zapis w przeglądarce nie działa. Pobierz kopię przed zamknięciem strony.'}</p>
    <div class="flex"><button id="backup">Pobierz kopię</button>${Cloud.hasSession()?'':'<button id="restore">Wczytaj kopię</button><input id="import" type="file" accept=".json,application/json" hidden>'}</div><div role="status" id="transfer"></div>
   </section>
  </div>
  <p class="hint">Trafność obejmuje pierwsze odpowiedzi w ostatnich 200 zadaniach treningowych i egzaminacyjnych. Do serii liczą się dni rozwiązywania zadań lub poprawnych odpowiedzi w quizach.</p>`
  $('#account').onclick=()=>$('#progress').click()
  $('#backup').onclick=download
  if($('#restore')){
   $('#restore').onclick=()=>$('#import').click()
   $('#import').onchange=upload
  }
  for(const b of main.querySelectorAll('[data-seed]'))b.onclick=()=>{
   if(renderPractice.replay(Number(b.dataset.seed)))location.hash='egzamin'
  }
 }
 const dailyLabel=()=>current().daily===day()?'Zadanie dnia ✓':'Zadanie dnia'
 return {day,mark,training,exam,dashboard,dailyLabel,resetSession:()=>{account=parse()}}
})()

function futureCourses(){
 return `<section class="mf-next"><div class="label">Kolejne kursy · w planach</div>
 <div class="mf-grid">
  <article class="panel"><h2>Matematyka II</h2>
   <p>Jak pochodna opisuje nachylenie stycznej do paraboli? Przesuń punkt na wykresie funkcji f(x) = x².</p>
   <svg viewBox="0 0 320 144" role="img" aria-label="Parabola i ruchoma styczna"><path d="M10 120H310 M160 6V137" stroke="#69819a"/>
    <path d="M40 8Q160 232 280 8" fill="none" stroke="#62edcf" stroke-width="2.5"/><path id="tangent" stroke="#ffd183" stroke-width="2"/><circle id="dot" r="5" fill="#ffd183"/></svg>
   <label><output id="slope"></output><input type="range" min="-2" max="2" step="0.25" value="1" id="point" aria-label="Współrzędna x"></label>
  </article>
  <article class="panel"><h2>Matematyka dyskretna</h2>
   <p>Ile końców mają krawędzie grafu? Dodawaj krawędzie i porównuj sumę stopni z ich liczbą.</p>
   <svg viewBox="0 0 320 144" role="img" aria-label="Graf z liczbą krawędzi przy każdym wierzchołku" id="graph"></svg>
   <label><output id="degrees"></output><input type="range" min="0" max="6" step="1" value="4" id="edges" aria-label="Liczba krawędzi"></label>
  </article>
 </div></section>`
}
function initFuture(){
 const pretty=x=>String(x).replace('.',',').replace('-','−')
 const update=()=>{
  const x=+$('#point').value, px=160+60*x,py=120-28*x*x
  $('#slope').textContent=`x = ${pretty(x)}     ·     f′(x) = 2x = ${pretty(2*x)}`
  $('#dot').setAttribute('cx',px);$('#dot').setAttribute('cy',py)
  $('#tangent').setAttribute('d',`M${px-180} ${py+168*x}l360 ${-336*x}`)
  const n=+$('#edges').value,V=[[86,30],[234,30],[234,114],[86,114]]
  const edges=[[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]].slice(0,n)
  const d=V.map((_,i)=>edges.filter(p=>p.includes(i)).length)
  $('#degrees').textContent=`${d.join(' + ')} = ${2*n} = 2 × ${n}`
  $('#graph').innerHTML=edges.map(([a,b])=>`<path d="M${V[a]}L${V[b]}" stroke="#a4baff" stroke-width="2"/>`).join('')+
   V.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="16" stroke="#a4baff" fill="#1e3759"/><text x="${x}" y="${y+5}" fill="white" text-anchor="middle" font-size="15">${d[i]}</text>`).join('')
 }
 $('#point').oninput=$('#edges').oninput=update
 update()
}
