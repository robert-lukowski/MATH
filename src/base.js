const lessons=[]
const $=s=>document.querySelector(s)
const main=$('main')
const paths={
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 calc:'M6 2H18Q20 2 20 4V20Q20 22 18 22H6Q4 22 4 20V4Q4 2 6 2ZM8 7H16M8 12H8.2M12 12H12.2M16 12H16.2M8 17H8.2M12 17H12.2M16 17H16.2',
 target:'M21 12A9 9 0 1 1 12 3M17 12A5 5 0 1 1 12 7M12 12L18 6M16 8V5L20 1V5H24L20 9Z',
 exam:'M8 4H5V22H19V4H16M9 2H15V6H9ZM8 13L11 16L16 10',
 notes:'M6 2H15L20 7V22H5V2ZM14 2V8H20M9 12H16M9 16H14',
 right:'M4 12H20M13 5L20 12L13 19',
 left:'M20 12H4M11 5L4 12L11 19',
 next:'M9 5L16 12L9 19',
 cube:'M12 2L22 7.5V17L12 22L2 17V7.5ZM2 7.5L12 13L22 7.5M12 13V22',
 search:'M18 10A7.5 7.5 0 1 1 3 10A7.5 7.5 0 1 1 18 10M16 16L22 22',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 det:'M3 3V21M21 3V21M8 8H8.3M16 8H16.3M8 16H8.3M16 16H16.3M8 8L16 16',
 rows:'M3 5H21M3 12H17M3 19H12M10 3V7M13 10V14M7 17V21',
 chart:'M4 18L11 5L20 17L4 18ZM4 18L15 12M11 5L15 12',
 check:'M4 12L10 18L21 6',
 link:'M10 14L14 10M8 12L6 14A3.5 3.5 0 0 0 11 19L14 16M10 8L13 5A3.5 3.5 0 0 1 18 10L16 12',
 reset:'M4 5V11H10M4 11A8 8 0 1 1 6 18',
 close:'M6 6L18 18M6 18L18 6',
 rotate:'M5 8C-1 10 0 16 12 16C24 16 25 10 19 8M9 13L12 16L9 19M12 10V4',
 print:'M6 9V3H18V9M6 17H2V9H22V17H18M6 14H18V22H6Z',
 tip:'M9 21H15M10 18H14C14 14 19 14 19 9A7 7 0 1 0 5 9C5 14 10 14 10 18Z',
}
function icon(name,size=19){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`}
function mat(rows,marked=[],cut=0){
 return '<span class="matrix" role="table" aria-label="Macierz">'+rows.map((r,i)=>'<span role="row">'+r.map((v,j)=>`<span role="cell" class="${cut&&j===cut?'split ':''}${marked.some(([y,x])=>y===i&&x===j)?'lit':''}">${typeof v==='number'?String(v).replace('-','−'):v}</span>`).join('')+'</span>').join('')+'</span>'
}
function eq(...items){return '<div class="equation">'+items.map(x=>'<span>'+x+'</span>').join('')+'</div>'}
