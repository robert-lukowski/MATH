try{
 let errors=[]
 const verify=(ok,what)=>{if(!ok)errors.push(what)}
 const go=id=>{history.replaceState(null,null,'#'+id);route()}
 const check=label=>verify(document.documentElement.scrollWidth<=innerWidth+1,label+' overflow')
 progress={}
 const sel=(s,v)=>{let item=$(s);item.value=v;item.dispatchEvent(new Event('change'))}
 go('kurs');check('kurs')
 $('#point').value=-1;$('#point').oninput();verify($('#slope').textContent.includes('−2'),'derivative')
 $('#edges').value=6;$('#edges').oninput();verify($('#degrees').textContent.includes('12'),'degrees')
 $('#progress').click();verify($('.mf-summary'),'summary');$('#dismiss').click()
 renderPractice.daily();go('trening');verify($('.pr small').textContent.includes('Zadanie dnia'),'daily')
 const daily=$('.pr h2').textContent
 renderPractice.choose('5');renderPractice.daily();go('trening');verify($('.pr h2').textContent===daily,'daily mismatch')
 let qs=0,st=0
 for(const id of all){
  go(id);check(id)
  for(const node of document.querySelectorAll('#steps button,#stages button')){st++;node.click();check(id)}
  let l=findLesson(id)
  const c=$('main canvas')
  verify(c&&c.width&&c.height,id+' model')
  c.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
  if(l.video===undefined){
    $('#toLab').click()
    for(const slider of document.querySelectorAll('#playground input[type=range]')){
      slider.value=slider.max
      slider.dispatchEvent(new Event('input',{bubbles:true}))
      check(id+' slider')
    }
    verify(!$('#playground').textContent.includes('NaN'),id+' not a number')
  }
  for(let j=0;j<3;j++){
   const answer=l.questions[j][2],btns=document.querySelectorAll('.options button')
   verify(btns.length===3,'option count')
   btns[(answer+1)%3].click();btns[answer].click();check(id+'quiz')
   verify($('.good'),id+' quiz');qs++
   if(j!==2)$('#continue button').click()
  }
  verify(progress[id]===3,id+' progress')
 }
 go('kalkulator')
 for(const mode of ['gauss','det','mul','inv','pow','tr','rank','add','sub','cramer']){
 sel('[data-calc="op"]',mode)
 sel('[data-calc="m"]','4')
 $('.calc-actions .primary').click()
 verify($('.calc-answer'),mode)
 check('calc-'+mode)
 }
 go('tablica')
 function walk(){
  for(let i=0;i<30&&$('.suggest');i++){
   $('.suggest').click()
   $('.board form').requestSubmit()
   check('board'+i)
  }
  verify($('.final'),'board unsolved')
 }
 walk()
 verify($('.final')?.innerText.includes('Jedno rozwiązanie'),'solution')
 $('.undo').click()
 verify($('.suggest'),'undo')
 walk()
 for(let m=1;m<=4;m++){
  sel('[data-calc="m"]',m)
  sel('[data-calc="n"]',5-m)
  $('.calc-random').click()
  $('.calc-actions .primary').click()
  walk()
 }
 go('trening')
 for(let j=0;j<13;j++){
  sel('.pr select',String(j))
  $('[data-do="show"]').click()
  check('training-'+j)
 }
 go('egzamin')
 for(let i=0;i<10;i++){
  for(let node of document.querySelectorAll('.pr input')){node.value='0';node.dispatchEvent(new Event('input'))}
  $('.pr form').requestSubmit()
 }
 verify($(".pr h2").textContent.includes("Wynik"),"exam");check('exam')
 $('[data-do="reset"]').click()
 go('postepy');check('dashboard')
 verify($('.metrics strong').textContent==='26 / 26','completion')
 verify(document.querySelectorAll('[data-seed]').length===1,'exam history')
 go('wzory');check('sheet')
 verify(main.querySelectorAll('.ref-set').length>=5,'formula examples')
 const n=JSON.parse(localStorage.getItem(storageKey))
 verify(all.every(id=>n[id]===3),'storage')
 document.body.innerHTML='<p>'+innerWidth+'px / '+all.length+' lessons / '+st+' steps / '+qs+' quizzes / 10 ops / 13 topics / exam / storage. Errors '+errors.length+' '+errors.join(', ').slice(0,200)+'</p>'
}catch(e){document.body.textContent=String(e.stack).slice(0,400)}
