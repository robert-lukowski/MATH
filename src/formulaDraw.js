// Rysunki na karcie wzorów. Wszystkie współrzędne mieszczą się w układzie 340 × 112.
function volumeArt(){
  const q=28/Math.sqrt(3)
  function solid(x,y,n,sign){
    // Jednostkowe wektory w rzucie izometrycznym to (28,−q), (−28,−q), (0,−2q).
    const p=(a,b,c)=>[x+28*(a-b),y-q*(a+b+2*sign*c)]
    const top=sign>0?1:0
    const face=(points,color,alpha)=>`<polygon points="${points.join(' ')}" fill="var(--${color})" fill-opacity="${alpha}" stroke="var(--${color})"/>`
    return `<g stroke-width="1.6" stroke-linejoin="round">
      ${face([p(0,0,0),p(0,1,0),p(0,1,1),p(0,0,1)],'fc',.17)}
      ${face([p(0,0,0),p(n,0,0),p(n,0,1),p(0,0,1)],'fa',.14)}
      ${face([p(0,0,top),p(n,0,top),p(n,1,top),p(0,1,top)],'fa',.28)}
      ${n===2?`<path d="M${p(1,0,1)} L${p(1,0,0)} ${p(1,1,0)}" stroke="var(--fa)" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>`:''}
      <g transform="translate(${x} ${y}) scale(1 ${sign})" stroke="var(--fb)">
        <path d="M0 0 V-32 m-4 7 4-7 4 7" fill="none" stroke-width="2.4"/>
        <circle r="2.5" fill="var(--fb)"/>
      </g>
      <text x="${x+14}" y="${y-14*sign+1}" fill="var(--fb)">${sign>0?'z':'−z'}</text>
      <text x="${x+14*(n-1)}" y="106" fill="var(--text)">V = ${n}</text>
    </g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" class="f-art" viewBox="0 0 340 112" role="img" aria-label="Macierz diagonalna z liczbami 2, 1 i −1 podwaja długość wzdłuż osi x i odwraca kierunek z. Objętość rośnie z 1 do 2." font-size="15" font-weight="600" text-anchor="middle">
    ${solid(58,77,1,1)}
    <path d="M113 49H194m-8-6 8 6-8 6" fill="none" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="154" y="35" fill="var(--fa)">x → 2x</text>
    <text x="154" y="73" fill="var(--fb)">z → −z</text>
    ${solid(253,55,2,-1)}
  </svg>`
}

function systemsArt(){
  const cases=['1 punkt','0 punktów','∞ punktów']
  return `<svg xmlns="http://www.w3.org/2000/svg" class="f-art" viewBox="0 0 340 112" role="img" aria-label="Proste przecinające się mają jeden wspólny punkt. Różne proste równoległe nie mają punktów wspólnych. Pokrywające się proste mają ich nieskończenie wiele.">
    ${cases.map((label,i)=>`<g transform="translate(${56+i*114} 43)">
      <path d="M-45-36H45M-45-18H45M-45 18H45M-45 36H45 M-36-36V36 M-18-36V36 M18-36V36 M36-36V36" stroke="var(--line)" fill="none"/>
      <path d="M0-38V38 M-47 0H47" stroke="var(--muted)" stroke-opacity=".65"/>
      <g stroke-width="3" stroke-linecap="round">
        <path d="${i===1?'M-41 10L41-32':'M-41 28L41-28'}" stroke="var(--fa)"/>
        <path d="${['M-41-22L41 22','M-41 32L41-10','M-41 28L41-28'][i]}" stroke="var(--fb)" stroke-dasharray="6 7"/>
      </g>
      ${i===0?'<circle r="4" fill="var(--text)" stroke="var(--fc)" stroke-width="1.5"/>':''}
      <text x="0" y="60" fill="var(--text)" text-anchor="middle" font-size="13.5" font-weight="600">${label}</text>
    </g>`).join('')}
  </svg>`
}

function eigenArt(){
  return `<svg xmlns="http://www.w3.org/2000/svg" class="f-art" viewBox="0 0 340 112" role="img" aria-label="Macierz o wierszach (2, 1) i (1, 2) mnoży wektor (1, 1) przez 3, dając wektor (3, 3) w tym samym kierunku." font-size="14" font-weight="600">
    <g fill="none" stroke="var(--line)">
      <path d="M28 66H100M28 42H100M28 18H100 M52 18V90M76 18V90M100 18V90"/>
      <path d="M28 6V90H115" stroke="var(--muted)" stroke-width="1.5"/>
      <path d="M28 90L100 18M89 20L100 18L98 29" stroke="var(--fb)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M28 90L52 66M42 67L52 66L51 76" stroke="var(--fa)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g fill="var(--muted)" font-size="12" text-anchor="middle">
      <text x="22" y="106">0</text>
      ${[1,2,3].map(i=>`<text x="${28+i*24}" y="106">${i}</text><text x="16" y="${94-i*24}">${i}</text>`).join('')}
    </g>
    <text x="60" y="78" fill="var(--fa)">v</text>
    <text x="107" y="20" fill="var(--fb)">Av</text>
    <g font-size="16" text-anchor="middle">
      <text x="152" y="58" fill="var(--text)">A =</text>
      <path d="M181 30H175V76H181 M226 30H232V76H226" fill="none" stroke="var(--muted)" stroke-width="1.7"/>
      <text x="192" y="48" fill="var(--text)">2</text><text x="215" y="48" fill="var(--text)">1</text>
      <text x="192" y="69" fill="var(--text)">1</text><text x="215" y="69" fill="var(--text)">2</text>
      <text x="286" y="33" fill="var(--fa)">v = (1, 1)</text>
      <text x="286" y="59" fill="var(--fb)">Av = (3, 3)</text>
      <text x="286" y="85" fill="var(--text)">Av = 3v</text>
    </g>
  </svg>`
}
