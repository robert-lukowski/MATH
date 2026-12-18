
function mountVideo(host,lesson){
host.innerHTML='<div class="flex between"><span id="part" class="label"></span><button class="light" id="reset">'+icon('reset')+'Przywróć widok</button></div><h2 id="title"></h2><p id="subtitle"></p><div class="panes"><canvas id="figure" tabindex="0" aria-label="Model 3D. Obróć, przeciągając lub używając klawiszy strzałek."></canvas><canvas id="math" aria-label="Macierz i obliczenia dla tego kroku"></canvas></div><div class="bar"><button id="run">Odtwórz</button><input id="seek" type="range" min="0" step=".01" aria-label="Pozycja w lekcji"><time id="viewtime"></time><button id="speed" aria-label="Zmień tempo">1×</button></div><div id="steps"></div><p id="note"></p><p class="hint">Przeciągnij model lub użyj strzałek. Wybierz etap, aby zobaczyć jego wynik i naciśnij „Odtwórz”, żeby obejrzeć przebieg.</p>'
const el=s=>host.querySelector(s),stage=document.createElement('canvas'),title=el('#title'),sub=el('#subtitle'),note=el('#note'),fig=el('#figure'),math=el('#math'),seek=el('#seek'),run=el('#run')
stage.width=1440;stage.height=900
const scenes=[(()=>{
const $=s=>document.querySelector(s),c=stage,g=c.getContext('2d'),mint='#61ebcf',gold='#ffcf79',ice='#edf6ff',muted='#a3bdd5',blue='#89afff',cols=['#ff9288',mint,blue],p=[1,1,1],S=[[2,0,0],[0,1,0],[0,0,1]],R=[[0,-1,0],[1,0,0],[0,0,1]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mul=(A,v)=>A.map(a=>dot(a,v)),prod=(A,B)=>A.map(a=>B.map((_,j)=>dot(a,B.map(b=>b[j])))),rot=a=>[[Math.cos(a),-Math.sin(a),0],[Math.sin(a),Math.cos(a),0],[0,0,1]],scale=x=>[[x,0,0],[0,1,0],[0,0,1]],ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
let t=0,yaw=.58,pitch=.46,play=true,prev=0
function txt(s,x,y,size,color=ice,bold=500,align='left'){if(y===119||y===125){title.textContent=s;return}if(y===167||y===173){sub.textContent=s;return}if(y===815||y===829){note.textContent=s;return}g.font=bold+' '+size+'px "Liberation Sans", Arial';g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y)}
function box(x,y,w,h,col,r=16){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
function line(a,b,col,w=2){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function draw(T){
let k=Math.min(3,Math.floor(T/9)),u=T-9*k,f=ease((u-1)/4),h=ease((u-5)/2.3),A=[S,R,prod(R,S),prod(S,R)][k],v=mul(A,p),M=[scale(1+f),rot(f*Math.PI/2),prod(rot(h*Math.PI/2),scale(1+ease((u-1)/3))),prod(scale(1+h),rot(ease((u-1)/3)*Math.PI/2))][k]
g.fillStyle='#071321';g.fillRect(0,0,1440,900)
txt('ALGEBRA LINIOWA     /     0'+(k+1)+'   Z   04',52,56,22,mint,700)
txt(['Rozciąganie wzdłuż osi X','Obrót o 90° wokół osi Z','Najpierw skala, potem obrót','Najpierw obrót, potem skala'][k],50,125,52,ice,700)
txt(['Podwajamy tylko współrzędną x.','Dawne x staje się nowym y. Nowe x to −y.','Czytaj od prawej. S działa na punkt jako pierwsza.','Teraz S podwaja x już po obrocie.'][k],52,173,29,muted)
box(40,207,758,550,'#0c2034');box(818,207,582,550,'#102339')
g.save();g.beginPath();g.rect(40,207,758,550);g.clip()
let a=yaw,b=pitch
function pr([x,y,z]){let d=x*Math.sin(a)-y*Math.cos(a);return [418+139*(x*Math.cos(a)+y*Math.sin(a)),528+139*(d*Math.sin(b)-z*Math.cos(b))]}
let O=pr([0,0,0])
for(let i=-5;i<=5;i++){line(pr([i/2,-2.5,0]),pr([i/2,2.5,0]),'#203951',1.4);line(pr([-2.5,i/2,0]),pr([2.5,i/2,0]),'#203951',1.4)}
for(let j=0;j<3;j++){let unit=n=>p.map((_,i)=>i===j?n:0),end=pr(unit(j===2?1.95:j===1?2.12:2.55));line(pr(unit(j===2?-.4:-2.6)),end,cols[j],2.5);let q=Math.atan2(end[1]-O[1],end[0]-O[0]);for(let m of [-.4,.4])line(end,[end[0]-14*Math.cos(q+m),end[1]-14*Math.sin(q+m)],cols[j],3);txt('XYZ'[j],end[0]+10,end[1]+4,23,cols[j],700)}
function cube(B,ghost){let V=Array.from({length:8},(_,n)=>pr(mul(B,[n&1,(n>>1)&1,n>>2])))
if(!ghost)for(let F of [[0,1,3,2],[4,5,7,6],[1,3,7,5],[0,2,6,4],[0,1,5,4],[2,3,7,6]]){g.beginPath();for(let j of F)g.lineTo(...V[j]);g.closePath();g.fillStyle='#40dbc71a';g.fill()}
g.setLineDash(ghost?[7,7]:[]);V.forEach((v,n)=>{for(let j of [1,2,4])if(!(j&n))line(v,V[n+j],ghost?'#8aa5be':mint,ghost?2:3)});g.setLineDash([]);return V[7]}
cube(scale(1),true);let P=cube(M,false);line(O,P,gold,4);for(let r of [17,8]){g.fillStyle=r===8?gold:'#ffcf7940';g.beginPath();g.arc(...P,r,0,7);g.fill()}
let coords=mul(M,p).map(n=>Number(n.toFixed(1)).toLocaleString('pl')).join(' / '),lx=Math.min(540,Math.max(55,P[0]-104)),ly=Math.max(266,P[1]-31)
box(lx,ly-34,231,46,'#081622',9);txt('P  '+coords,lx+115,ly-3,23,gold,700,'center')
g.restore();box(50,699,736,48,'#0c2034');g.setLineDash([6,5]);line([66,722],[98,722],muted,3);g.setLineDash([]);line([237,722],[271,722],mint,3);txt('początek',108,730,23,muted);txt('bryła w ruchu',281,730,23,mint);txt('●  punkt P',475,730,23,gold)
txt('WYNIK KOŃCOWY',853,252,21,muted,700)
txt(['S · P','R · P','(R · S) · P','(S · R) · P'][k],853,309,42,ice,700)
let act=Math.floor((u-1)/1.8)
function mat(B,x,w,col){for(let i=0;i<3;i++){let y=371+i*53;if(i===act)box(x+4,y-34,w-8,47,'#314961',6);B[i].forEach((n,j)=>txt(String(n).replace('-','−'),x+w*(j+.5)/B[i].length,y,34,col,600,'center'))}for(let e of [0,1]){let X=x+w*e;line([X,333],[X,493],muted,3);for(let Y of [333,493])line([X,Y],[X+11*(1-2*e),Y],muted,3)}}
mat(A,860,190,ice);txt('×',1068,427,35,muted);mat(p.map(n=>[n]),1115,70,gold);txt('=',1200,427,37,muted);mat(v.map(n=>[n]),1255,89,mint)
txt('WIERSZ  ×  KOLUMNA',853,552,21,muted,700)
A.forEach((row,i)=>{let y=608+54*i;if(i===act)box(842,y-35,528,48,'#213d55',9);txt('xyz'[i]+'′',864,y,30,cols[i],700);txt('=  '+row.map(n=>(n<0?'(−'+(-n)+')':n)+'·1').join('  +  '),912,y,29);txt('=  '+v[i],1250,y,30,mint,700)})
txt(['P = (1, 1, 1)   →   (2, 1, 1)     •     Sześcian staje się prostopadłościanem.','P = (1, 1, 1)   →   (−1, 1, 1)     •     Wysokość pozostaje taka sama.','(1, 1, 1)   →   (2, 1, 1)   →   (−1, 2, 1)     •     Dłuższy bok leży wzdłuż osi Y.','(1, 1, 1)   →   (−1, 1, 1)   →   (−2, 1, 1)     •     R · S ≠ S · R'][k],50,829,32,ice,600)
for(let i=0;i<4;i++){box(48+i*340,864,325,6,'#233a51',3);box(48+i*340,864,325*Math.max(0,Math.min(1,T/9-i)),6,mint,3)}
}
;return (sec,x,y)=>{yaw=x;pitch=y;draw(sec)}})(),(()=>{
const $=s=>document.querySelector(s),c=stage,g=c.getContext('2d'),mint='#61ebcf',gold='#ffcf79',ice='#edf6ff',muted='#a3bdd5',blue='#89afff',cols=['#ff9288',mint,blue],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
let t=0,yaw=.58,pitch=.46,play=true,prev=0
function txt(s,x,y,size,color=ice,bold=500,align='left'){if(y===119||y===125){title.textContent=s;return}if(y===167||y===173){sub.textContent=s;return}if(y===815||y===829){note.textContent=s;return}g.font=bold+' '+size+'px "Liberation Sans", Arial';g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y)}
function box(x,y,w,h,col,r=16){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
function line(a,b,col,w=2){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
const A=[[1,1,1,6],[2,3,1,11],[1,-1,2,5]],P=[1,2,3],ops=[null,[1,0,-2],[2,0,-1],[2,1,2]],names=['W₂','W₃','W₃'],W=['W₁','W₂','W₃']
function state(k,f=1){let B=A.map(r=>r.slice());for(let n=1;n<=Math.min(3,k);n++){let [i,j,m]=ops[n];B[i]=B[i].map((x,z)=>x+m*(k===n?f:1)*B[j][z])}return B}
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],unit=v=>v.map(x=>x/Math.hypot(...v)),times=(v,k)=>v.map(x=>x*k),add=(v,w)=>v.map((x,i)=>x+w[i]),num=x=>String(x).replace('-','−')
function eq(r){let s='';r.slice(0,3).forEach((a,i)=>{if(a)s+=(a<0?(s?' − ':'−'):s?' + ':'')+(Math.abs(a)==1?'':Math.abs(a))+'xyz'[i]});return s+' = '+num(r[3])}
function draw(T){
let k=Math.min(6,Math.floor(T/8)),u=T-k*8,f=ease((u-1.6)/3.7),B=state(k,f),C=state(k),op=ops[k],active=op?op[0]:k>3?6-k:-1,ink=cols[active]||mint
g.fillStyle='#071321';g.fillRect(0,0,1440,900)
txt('ALGEBRA LINIOWA     /     METODA GAUSSA                                      ',48,54,22,mint,700)
txt('0'+(k+1)+'   /   07',1390,54,23,muted,700,'right')
txt(['Trzy równania, jeden wspólny punkt','Usuwamy x z drugiego równania','Usuwamy x z trzeciego równania','Usuwamy y z trzeciego równania','Zaczynamy od ostatniego równania','Podstawiamy z do drugiego równania','Podstawiamy y i z do pierwszego równania'][k],45,119,49,ice,700)
txt(['Każdy kolor oznacza jedno równanie i odpowiadającą mu płaszczyznę.','Od drugiego wiersza odejmujemy podwojony pierwszy wiersz.','Od trzeciego wiersza odejmujemy pierwszy wiersz.','Do trzeciego wiersza dodajemy podwojony drugi wiersz.','W ostatnim równaniu została tylko jedna niewiadoma.','Dwie płaszczyzny wyznaczają prostą. Znamy już y oraz z.','Pierwsza płaszczyzna przecina tę prostą w jednym punkcie.'][k],47,167,29,muted)
box(40,200,717,536,'#0c2034');box(777,200,623,536,'#102339')
let a=yaw+.22*Math.cos(Math.min(T,8)*Math.PI/8)+.20*ease((T-32)/7),b=pitch+.09*Math.sin(T*.12)
function pr([x,y,z]){return [399+67*(x*Math.cos(a)+y*Math.sin(a)),462+67*((x*Math.sin(a)-y*Math.cos(a))*Math.sin(b)-z*Math.cos(b))]}
let O=pr([0,0,0])
function path(v){g.beginPath();v.forEach(x=>g.lineTo(...pr(x)));g.closePath()}
function plane(r,i){let N=unit(r.slice(0,3)),e=unit(cross(N,[1,0,0])),d=cross(e,N),at=(x,y)=>add(times(e,x),times(d,y)),sz=3.12
let pts=Array.from({length:80},(_,n)=>at(sz*Math.cos(Math.PI*n/40),sz*Math.sin(Math.PI*n/40)))
let dim=k===4&&i!==2||k===5&&i===0
g.save();g.globalAlpha=dim?.12:1
path(pts);g.fillStyle=cols[i]+(i===active?'50':'28');g.fill();g.strokeStyle=cols[i];g.lineWidth=i===active?4:2.5;g.stroke()
for(let m=-3;m<=3;m++){let h=Math.sqrt(sz*sz-m*m);for(let edge of [q=>at(m,q),q=>at(q,m)])line(pr(edge(-h)),pr(edge(h)),cols[i]+'58',1.45)}
g.restore()}
for(let i of [0,1,2].filter(i=>i!==active))plane(B[i],i)
if(active>=0)plane(B[active],active)
if(op||k>=5){let v=unit(op?cross(B[op[0]],B[op[1]]):cross(B[1],B[2]));line(pr(times(v,-3.55)),pr(times(v,3.55)),gold,4)}
for(let rad of [21,11,6]){g.beginPath();g.arc(...O,rad,0,7);g.fillStyle=rad===21?'#ffc76350':rad===11?gold:ice;g.fill()}
line([412,450],[460,363],gold);box(445,313,k===6?208:50,52,'#081622');txt(k===6?'P = (1, 2, 3)':'P',460,350,31,gold,700)
for(let i=0;i<3;i++){let [x,y]=pr(P.map((_,j)=>i===j?.76:0)),x0=125,y0=307,dx=x-O[0],dy=y-O[1];line([x0,y0],[x0+dx,y0+dy],muted,3);txt('xyz'[i],x0+dx*1.35,y0+dy*1.35+6,23,ice,600,'center')}
txt(['P spełnia wszystkie trzy równania.','Przecięcie płaszczyzn W₁ i W₂.','Przecięcie płaszczyzn W₁ i W₃.','Przecięcie płaszczyzn W₂ i W₃.','Niebieska płaszczyzna ma wysokość 3.','Na prostej zmienia się już tylko x.','P spełnia również pierwotne równania.'][k],399,706,26,gold,600,'center')
txt(op?'MACIERZ PO KROKU':k?'POSTAĆ TRÓJKĄTNA':'MACIERZ ROZSZERZONA',813,248,22,muted,700)
let X=[990,1087,1184,1310];['x','y','z','wynik'].forEach((s,i)=>txt(s,X[i],293,24,muted,600,'center'))
for(let i=0;i<3;i++){let y=346+58*i;if(i===active)box(802,y-38,565,52,ink+'23',9)
txt(W[i],831,y,29,cols[i],700);C[i].forEach((n,j)=>{if(op&&i===active&&j===op[1])box(X[j]-29,y-37,58,48,ink,10);txt(num(n),X[j],y,34,op&&i===active&&j===op[1]?'#071321':cols[i],700,'center')})}
line([1247,309],[1247,478],muted);for(let x of [924,1355]){line([x,309],[x,478],muted,3);for(let y of [309,478])line([x,y],[x+(x<1000?14:-14),y],muted,3)}
line([810,501],[1360,501],'#34516a')
let rows=k===0?A.map(eq):op?[[null,'W₂ ← W₂ − 2W₁','W₃ ← W₃ − W₁','W₃ ← W₃ + 2W₂'][k],['','2 − 2·1 = 0','1 − 1 = 0','−2 + 2·1 = 0'][k],eq(C[active])]:[['−z = −3','z = (−3) / (−1)','z = 3'],['y − z = −1','y − 3 = −1','y = 2'],['x + y + z = 6','x + 2 + 3 = 6','x = 1']][k-4]
rows.forEach((s,i)=>{g.globalAlpha=k? .24+.76*ease((u-i*1.96)/.65):1;txt(s,833,565+i*65,i===0||i===2?38:33,k===0?cols[i]:i===1?muted:ink,600);g.globalAlpha=1})
txt(['Zerujemy liczby pod przekątną. Potem obliczymy kolejno z, y oraz x.','W₂    (2, 3, 1 | 11) − 2 · (1, 1, 1 | 6) = (0, 1, −1 | −1)','W₃    (1, −1, 2 | 5) − (1, 1, 1 | 6) = (0, −2, 1 | −1)','W₃    (0, −2, 1 | −1) + 2 · (0, 1, −1 | −1) = (0, 0, −1 | −3)','Znamy z = 3. Przechodzimy o jeden wiersz wyżej.','Znamy y = 2 oraz z = 3. Pozostało obliczyć x.','Sprawdzenie     1 + 2 + 3 = 6          2 + 6 + 3 = 11          1 − 2 + 6 = 5'][k],48,815,32,ice,600)
for(let i=0;i<7;i++){box(48+i*194,859,180,7,'#253f57',3);box(48+i*194,859,180*Math.max(0,Math.min(1,T/8-i)),7,mint,3)}
}
;return (sec,x,y)=>{yaw=x;pitch=y;draw(sec)}})()]
scenes.push((()=>{const $=s=>document.querySelector(s),c=stage,g=c.getContext('2d'),mint='#61ebcf',gold='#ffcf79',ice='#edf6ff',muted='#a3bdd5',blue='#89afff',cols=['#ff9288',mint,blue],p=[1,1,1],S=[[2,0,0],[0,1,0],[0,0,1]],R=[[0,-1,0],[1,0,0],[0,0,1]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mul=(A,v)=>A.map(a=>dot(a,v)),prod=(A,B)=>A.map(a=>B.map((_,j)=>dot(a,B.map(b=>b[j])))),rot=a=>[[Math.cos(a),-Math.sin(a),0],[Math.sin(a),Math.cos(a),0],[0,0,1]],scale=x=>[[x,0,0],[0,1,0],[0,0,1]],ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
let t=0,yaw=.58,pitch=.46,play=true,prev=0
function txt(s,x,y,size,color=ice,bold=500,align='left'){if(y===119||y===125){title.textContent=s;return}if(y===167||y===173){sub.textContent=s;return}if(y===815||y===829){note.textContent=s;return}g.font=bold+' '+size+'px "Liberation Sans", Arial';g.fillStyle=color;g.textAlign=align;g.fillText(s,x,y)}
function box(x,y,w,h,col,r=16){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()}
function line(a,b,col,w=2){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
function determinant(T,a,b){
 const k=Math.min(3,Math.floor(T/8)),f=Math.min(1,Math.max(0,(T-8*k-1)/5)),v=f*f*(3-2*f)
 const x=k?2:1+v,h=k===0?0:k===1?v:1,z=k<2?1:k===2?1-v:-v,det=x*z
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('pl').replace('-','−')
 title.textContent=['Wyznacznik i objętość','Ścinanie zachowuje objętość','Co oznacza wyznacznik równy zero?','Ujemny wyznacznik'][k]
 sub.textContent=['Startujemy od sześcianu o boku 1. Rozciągamy go wzdłuż osi X.','Górna ściana przesuwa się w bok. Pole podstawy i wysokość pozostają takie same.','Zmniejszamy wysokość do zera. Wszystkie punkty trafiają na płaszczyznę XY.','Przechodzimy na drugą stronę płaszczyzny XY. Odwraca się orientacja układu.'][k]
 note.textContent=['Dwukrotnie dłuższy bok daje dwa razy większą objętość.','Liczba nad przekątną zmienia kształt bryły. Wyznacznik nadal wynosi 2.','Gdy det A = 0, macierz nie ma odwrotności. Tracimy informację o jednym wymiarze.','Przy det A = −2 objętość wynosi 2. Znak mówi o zmianie orientacji.'][k]
 const pr=([i,j,l])=>{let X=i-1.25,Y=j-.5;return [399+146*(X*Math.cos(a)+Y*Math.sin(a)),465+146*((X*Math.sin(a)-Y*Math.cos(a))*Math.sin(b)-l*Math.cos(b))]}
 g.fillStyle='#0c2034';g.fillRect(0,0,1440,900);box(777,200,623,536,'#102339')
 g.save();g.beginPath();g.rect(40,200,717,536);g.clip()
 for(let i=-5;i<=5;i++){line(pr([1.25+i/2,-2,0]),pr([1.25+i/2,3,0]),'#254059');line(pr([-1,.5+i/2,0]),pr([4,.5+i/2,0]),'#254059')}
 function shape(X,H,Z,ghost){
 let V=Array.from({length:8},(_,i)=>pr([(i&1)*X+(i>>2)*H,(i>>1)&1,(i>>2)*Z]))
 if(!ghost)for(let F of [[0,1,3,2],[4,5,7,6],[1,3,7,5],[0,2,6,4],[0,1,5,4],[2,3,7,6]]){g.beginPath();F.forEach(i=>g.lineTo(...V[i]));g.closePath();g.fillStyle=Z<0?'#889fff30':'#61ebcf23';g.fill()}
 g.setLineDash(ghost?[8,7]:[])
 V.forEach((s,i)=>[1,2,4].forEach(j=>{if(!(i&j))line(s,V[i+j],ghost?'#a3bdd5':Z<0?blue:mint,ghost?2:3)}));g.setLineDash([])
 if(!ghost){[1,2,4].forEach((j,i)=>{line(V[0],V[j],cols[i],6);g.beginPath();g.arc(...V[j],7,0,7);g.fillStyle=cols[i];g.fill()})}}
 shape(1,0,1,true);shape(x,h,z,false)
 box(55,210,670,44,'#0c2034');txt('Objętość   '+fmt(Math.abs(det)),75,245,30,gold,700)
 box(45,683,700,48,'#0c2034');['Kolumna 1','Kolumna 2','Kolumna 3'].forEach((s,i)=>txt(s,90+i*213,718,25,cols[i],600))
 g.restore()
 txt('MACIERZ TRÓJKĄTNA',820,252,23,muted,700)
 ;[[x,0,h],[0,1,0],[0,0,z]].forEach((row,i)=>row.forEach((n,j)=>{if(i===j)box(866+j*164,286+i*68,115,60,'#24435b');txt(fmt(n),923+j*164,329+i*68,35,cols[j],700,'center')}))
 for(let i of [0,1]){let u=842+i*488;line([u,280],[u,487],muted,3);for(let y of [280,487])line([u,y],[u+14*(1-2*i),y],muted,3)}
 txt('Mnożymy liczby na przekątnej.',820,540,29,ice)
 txt('det A = '+fmt(x)+' · 1 · '+(z<0?'('+fmt(z)+')':fmt(z))+' = '+fmt(det),820,606,33,ice,700)
 txt('V = |det A| = '+fmt(Math.abs(det)),820,687,42,gold,700)
}
return determinant
})())

const hashes=['macierze','gauss','wyznacznik']
let t=0,dt=lesson?8:9,len=dt*steps[lesson].length,playing=false,angle=.58,tilt=.46,rate=1,now=0,drag=null,raf
seek.max=len
function crop(dest,x,y,w,h){if(dest.width!==w||dest.height!==h){dest.width=w;dest.height=h}dest.getContext('2d').drawImage(stage,x,y,w,h,0,0,w,h)}
function show(){
scenes[lesson](t,angle,tilt)
if(lesson){crop(fig,40,200,717,536);crop(math,777,200,623,536)}else{crop(fig,40,207,758,550);crop(math,818,207,582,550)}
let k=Math.min(steps[lesson].length-1,Math.floor(t/dt))
el('#part').textContent=hashes[lesson].toUpperCase()+'  /  KROK '+(k+1)+' Z '+steps[lesson].length
Array.from(el('#steps').children).forEach((b,i)=>b.setAttribute('aria-current',i===k))
seek.value=t;run.textContent=playing?'Pauza':t===len?'Powtórz':'Odtwórz';el('#viewtime').textContent=Math.floor(t)+' / '+len+' s'
}
el('#reset').onclick=()=>{angle=.58;tilt=.46;show()}
el('#speed').onclick=e=>{rate=rate===1?.5:rate===.5?1.5:1;e.target.textContent=String(rate).replace('.',',')+'×'}
run.onclick=()=>{if(!playing&&Math.abs(t%dt-(dt-.01))<.001)t=Math.floor(t/dt)*dt;else if(t>=len-.02)t=0;playing=!playing;show()}
seek.oninput=()=>{playing=false;t=+seek.value;show()}
fig.onpointerdown=e=>{fig.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,tilt];playing=false;show()}
function orient(x,y){angle=x;tilt=Math.min(1.25,Math.max(-.9,y));show()}
fig.onpointermove=e=>{if(drag)orient(drag[2]+(e.clientX-drag[0])*.009,drag[3]+(e.clientY-drag[1])*.007)}
fig.onlostpointercapture=()=>drag=null
fig.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();orient(angle+.12*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),tilt+.12*((e.key==='ArrowUp')-(e.key==='ArrowDown')))}}

steps[lesson].forEach((s,i)=>{let b=document.createElement('button');b.textContent=(i+1)+'. '+s;b.onclick=()=>{t=(i+1)*dt-.01;playing=false;show()};el('#steps').append(b)})
run.className='primary'
function frame(n){
 if(!host.isConnected||!playing)return
 t=Math.min(len,t+Math.min(.08,(n-now)/1000)*rate)
 if(t===len)playing=false
 show()
 now=n
 if(playing)raf=requestAnimationFrame(frame)
}
run.addEventListener('click',()=>{cancelAnimationFrame(raf);if(playing){now=performance.now();raf=requestAnimationFrame(frame)}})
show()
return ()=>{playing=false;cancelAnimationFrame(raf);show()}
}
const steps=[['Skalowanie','Obrót','R · S','S · R'],['Układ','Zero w W₂','Zero w W₃','Trójkąt','Oblicz z','Oblicz y','Oblicz x']]
const quiz=[
[['Podwajasz x punktu (3, 2, 1). Gdzie trafi?',['(6, 4, 2)','(6, 2, 1)','(3, 4, 1)'],1,'Zmieniasz tylko x. Dwa razy trzy daje sześć.'],
['Obrót o 90° wokół Z zamienia (x, y, z) w (−y, x, z). Co stanie się z (2, 3, 1)?',['(−3, 2, 1)','(3, −2, 1)','(2, −3, 1)'],0,'Zamień miejscami x i y, a potem zmień znak pierwszej współrzędnej.'],
['Która operacja działa pierwsza w R · S · P?',['Obrót R','Obie naraz','Skalowanie S'],2,'Na wektor kolumnowy P najpierw działa macierz stojąca tuż obok niego.']],
[['W₁ zaczyna się od x, a W₂ od 2x. Jak usunąć x z W₂?',['W₂ − W₁','W₂ + 2W₁','W₂ − 2W₁'],2,'Współczynnik przy x ma wynieść zero. 2 − 2 · 1 = 0.'],
['Masz y − z = −1 i z = 3. Ile wynosi y?',['2','−4','4'],0,'Po podstawieniu y − 3 = −1. Dodaj 3 po obu stronach.'],
['Co pozostaje bez zmian podczas eliminacji Gaussa?',['Nachylenie płaszczyzn','Zbiór rozwiązań','Wszystkie współczynniki'],1,'Operacje elementarne są odwracalne. Każdy równoważny układ ma te same rozwiązania.']]]
steps.push(['Skala','Ścinanie','Spłaszczenie','Orientacja'])
quiz.push([
 ['Boki sześcianu o boku 1 skalujemy przez 2, 3 i 4. Ile wynosi objętość?',['9','12','24'],2,'Mnożymy trzy długości. 2 · 3 · 4 = 24.'],
 ['Ścinamy bryłę równolegle do podstawy, zachowując jej wysokość. Co dzieje się z objętością?',['Nie zmienia się','Rośnie','Maleje'],0,'Objętość to pole podstawy razy wysokość. Obie wielkości zostały zachowane.'],
 ['Macierz o wyznaczniku −5 przekształca sześcian jednostkowy. Jaka jest objętość obrazu?',['−5','5','0'],1,'Objętość jest dodatnia i wynosi |−5| = 5. Znak minus oznacza zmianę orientacji.']
])
