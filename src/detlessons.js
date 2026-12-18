// Jedna macierz 3×3 w kilku metodach pozwala porównać wyniki rachunków.
;(() => {
  const B = [[2,-1],[1,3]]
  const A = [[2,0,1],[1,1,2],[0,1,1]]
  const I2 = [[1,0],[0,1]]
  const I3 = [[1,0,0],[0,1,0],[0,0,1]]
  const signs = [['+','−','+'],['−','+','−'],['+','−','+']]
  const extended = A.map(r => r.concat(r.slice(0,2)))
  const diagonal = [[0,0],[1,1],[2,2]]
  const minors = [[-1,1,1],[-1,2,2],[-1,3,2]]
  const cofactors = [[-1,-1,1],[1,2,-2],[-1,-3,2]]
  const adjugate = [[-1,1,-1],[-1,2,-3],[1,-2,2]]
  const inverse = [[1,-1,1],[1,-2,3],[-1,2,-2]]
  const flipped = [[3,1],[-1,2]]
  const traces = (down) => [0,1,2].map(j => {
    const cells = [0,1,2].map(i => [down ? i : 2-i, j+i])
    const values = cells.map(([r,c]) => extended[r][c])
    return eq(mat(extended,cells), (down ? '↘ ' : '↗ ') + values.join(' · ') + ' = ' + values.reduce((x,y) => x*y))
  }).join('')

  lessons.push({
    id:'det2', name:'Wyznacznik 2×2',
    intro:'Wyznacznik to liczba przypisana macierzy kwadratowej, którą dla rozmiaru 2×2 wyliczysz w trzech działaniach.',
    rule:'det A = ad − bc',
    steps:[
      ['Nazwij cztery pola','W pierwszym wierszu masz a i b, w drugim c i d. W tym przykładzie b jest ujemne.',
        eq('A =',mat([['a','b'],['c','d']]),'=',mat(B))],
      ['Pomnóż po głównej przekątnej','Zacznij w lewym górnym rogu i przejdź w prawo w dół.',
        eq(mat(B,[[0,0],[1,1]]),'↘','a · d = 2 · 3 = 6')],
      ['Pomnóż po drugiej przekątnej','Pomnóż liczbę z prawego górnego rogu przez tę z lewego dolnego. Zachowaj znak wyniku.',
        eq(mat(B,[[0,1],[1,0]]),'↙','b · c = (−1) · 1 = −1')],
      ['Odejmij drugi iloczyn','Odejmujesz liczbę ujemną, więc do sześciu dodajesz jeden. Niezerowy wynik oznacza, że ta macierz ma odwrotność.',
        eq('det A =','6 − (−1)','=','<b>7</b>')]
    ],
    tip:'Wstaw drugi iloczyn w nawias. Zapis 6 − (−1) ułatwia zauważenie dwóch minusów.',
    questions:[
      ['Ile wynosi wyznacznik tej macierzy?'+eq(mat([[4,2],[3,1]])),['2','−2','10'],1,'4 · 1 − 2 · 3 = 4 − 6 = −2.'],
      ['Oblicz det A dla poniższej macierzy.'+eq(mat([[1,-3],[2,4]])),['10','−2','2'],0,'1 · 4 − (−3) · 2 = 4 − (−6) = 10.'],
      ['Drugi wiersz jest podwojeniem pierwszego. Ile wynosi det A?'+eq(mat([[3,5],[6,10]])),['30','60','0'],2,'3 · 10 − 5 · 6 = 30 − 30 = 0. Proporcjonalne wiersze dają zerowy wyznacznik.']
    ]
  },{
    id:'sarrus', name:'Reguła Sarrusa',
    intro:'Dla macierzy 3×3 możesz obliczyć wyznacznik, śledząc sześć przekątnych.',
    rule:'det A = suma iloczynów ↘ − suma iloczynów ↗',
    steps:[
      ['Dopisz dwie kolumny','Przepisz pierwszą i drugą kolumnę z prawej strony. Dodatkowe kolumny służą tylko do śledzenia przekątnych.',
        eq('A =',mat(A),'→',mat(extended,[[0,3],[1,3],[2,3],[0,4],[1,4],[2,4]]))],
      ['Policz iloczyny w dół ↘','Zaczynaj kolejno od trzech pierwszych pól górnego wiersza. Dodaj trzy iloczyny.',
        traces(true)+eq('Suma ↘ = 2 + 0 + 1 = <b>3</b>')],
      ['Policz iloczyny w górę ↗','Teraz startuj od dolnego wiersza i przesuwaj się w prawo w górę. Ponownie dodaj trzy iloczyny.',
        traces(false)+eq('Suma ↗ = 0 + 4 + 0 = <b>4</b>')],
      ['Odejmij sumy','Od sumy z przekątnych biegnących w dół odejmij całą sumę z przekątnych biegnących w górę.',
        eq('det',mat(A),'= 3 − 4 = <b>−1</b>')]
    ],
    tip:'Reguła Sarrusa działa tylko dla 3×3. Przy większych macierzach użyj rozwinięcia Laplace’a albo operacji na wierszach.',
    questions:[
      ['Które kolumny dopisujesz z prawej strony w pokazanej wersji reguły Sarrusa?',['Drugą i trzecią','Trzecią i pierwszą','Pierwszą i drugą'],2,'Powtórzenie pierwszych dwóch kolumn pozwala dokończyć każdą przekątną.'],
      ['Suma ↘ wynosi 5, a suma ↗ wynosi −2. Ile wynosi wyznacznik?',['7','3','−7'],0,'5 − (−2) = 7. Od pierwszej sumy odejmujesz całą drugą sumę.'],
      ['Oblicz wyznacznik. Zacznij od przekątnych bez zer.'+eq(mat([[1,0,2],[3,1,0],[0,1,1]])),['1','7','−5'],1,'W dół dostajesz 1 · 1 · 1 + 0 + 2 · 3 · 1 = 7. W górę wszystkie trzy iloczyny są zerowe.']
    ]
  },{
    id:'wlasnosci', name:'Własności wyznacznika',
    intro:'Sprowadź macierz do postaci trójkątnej i śledź, jak każda operacja wpływa na wyznacznik.',
    rule:'Dla macierzy trójkątnej det T = t₁₁ · t₂₂ · … · tₙₙ',
    steps:[
      ['Zamiana wierszy zmienia znak','Zamień wiersze W₁ i W₂, żeby w lewym górnym rogu mieć jedynkę. Otrzymana macierz ma wyznacznik równy −det A.',
        eq('A =',mat(A),'→',mat([[1,1,2],[2,0,1],[0,1,1]],[[0,0]]))],
      ['Dodanie wielokrotności zachowuje wyznacznik','Od drugiego wiersza odejmij podwojony pierwszy wiersz. Zmieniają się liczby w wierszu, wyznacznik wciąż wynosi −det A.',
        eq('W₂ ← W₂ − 2W₁',mat([[1,1,2],[0,-2,-3],[0,1,1]],[[1,0],[1,1],[1,2]]))],
      ['Mnożenie wiersza skaluje wyznacznik','Pomnóż trzeci wiersz przez 2, żeby w drugiej kolumnie uzyskać 2 i −2. Wyznacznik też mnożysz przez 2, więc teraz wynosi −2 · det A.',
        eq('W₃ ← 2W₃',mat([[1,1,2],[0,-2,-3],[0,2,2]],[[2,0],[2,1],[2,2]]))],
      ['Odczytaj iloczyn na przekątnej','Dodaj drugi wiersz do trzeciego, eliminując ostatnią liczbę pod główną przekątną. Wyznacznik pozostaje równy −2 · det A.',
        eq('W₃ ← W₃ + W₂','T =',mat([[1,1,2],[0,-2,-3],[0,0,-1]],diagonal))+eq('det T = 1 · (−2) · (−1) = 2')],
      ['Uwzględnij wykonane operacje','Zamiana zmieniła znak, a podwojenie wiersza podwoiło wyznacznik. Podziel wynik przez −2, aby wrócić do wyznacznika A.',
        eq('−2 · det A = 2','⇒','<b>det A = −1</b>')],
      ['Sprawdź, co da pomnożenie całej macierzy','Dla macierzy kwadratowych tego samego stopnia det(AB) = det A · det B. Jeśli B = 2A, każdy z trzech wierszy dostaje czynnik 2.',
        eq('det B = 2³ · det A = −8')+eq('det(AB) = (−1) · (−8) = <b>8</b>')]
    ],
    tip:'Dla macierzy n×n zachodzi det(kA) = kⁿ · det A. Mnożenie tylko jednego wiersza przez k daje pojedynczy czynnik k. Operacje na kolumnach mają taki sam wpływ jak te na wierszach, bo det Aᵀ = det A.',
    questions:[
      ['Macierz A ma det A = 6. Zamieniasz dwa wiersze, a potem do jednego dodajesz trzykrotność drugiego. Jaki jest nowy wyznacznik?',['18','6','−6'],2,'Zamiana zmienia znak, dodanie wielokrotności innego wiersza nie zmienia wyznacznika.'],
      ['Macierz A ma rozmiar 3×3 i det A = 2. Ile wynosi det(3A)?',['6','54','18'],1,'Skalujesz trzy wiersze, więc det(3A) = 3³ · 2 = 54.'],
      ['Dwie macierze 2×2 mają det A = −3 i det B = 4. Ile wynosi det(AB)?',['−12','1','12'],0,'Wyznacznik iloczynu jest iloczynem wyznaczników. (−3) · 4 = −12.']
    ]
  },{
    id:'laplace', name:'Rozwinięcie Laplace’a',
    intro:'Rozbij wyznacznik na mniejsze wyznaczniki, wybierając dowolny wiersz lub kolumnę.',
    rule:'Dla pierwszego wiersza 3×3 mamy det A = a₁₁M₁₁ − a₁₂M₁₂ + a₁₃M₁₃',
    steps:[
      ['Wybierz wiersz z zerem','W pierwszym wierszu A środkowy element jest zerem. Odpada jeden z trzech składników.',
        eq('A =',mat(A,[[0,0],[0,1],[0,2]]))],
      ['Ustal znaki dopełnień','Minor Mᵢⱼ to wyznacznik po skreśleniu wiersza i oraz kolumny j. Dopełnienie algebraiczne Cᵢⱼ to ten minor pomnożony przez znak z szachownicy.',
        eq('Znaki',mat(signs,[[0,0],[0,1],[0,2]]))+eq('Cᵢⱼ = (−1)ⁱ⁺ʲ · Mᵢⱼ')],
      ['Policz minor dla liczby 2','Skreśl pierwszy wiersz i pierwszą kolumnę. Podświetlone liczby tworzą mniejszą macierz, której wyznacznik wynosi −1.',
        eq(mat(A,[[1,1],[1,2],[2,1],[2,2]]),'→','M₁₁ = det',mat([[1,2],[1,1]]))+eq('M₁₁ = 1 · 1 − 2 · 1 = −1')],
      ['Policz minor dla liczby 1','Pomiń zerowy składnik i przejdź do trzeciej kolumny. Skreśl pierwszy wiersz i trzecią kolumnę.',
        eq(mat(A,[[1,0],[1,1],[2,0],[2,1]]),'→','M₁₃ = det',mat([[1,1],[0,1]]))+eq('M₁₃ = 1 · 1 − 1 · 0 = 1')],
      ['Pomnóż i dodaj','Każdy element wybranego wiersza mnożysz przez jego dopełnienie. Oba wykorzystane pola mają na szachownicy znak dodatni.',
        eq('det A = 2 · (−1) − 0 + 1 · 1')+eq('det A = <b>−1</b>')]
    ],
    tip:'Znak zależy od położenia w macierzy. Gdy zaczynasz od drugiego wiersza, kolejność znaków to −, +, −.',
    questions:[
      ['Jaki znak stoi przy minorze M₂₃ w dopełnieniu C₂₃?',['Plus','Minus','Zależy od elementu'],1,'2 + 3 = 5, więc (−1)⁵ = −1.'],
      ['Ile wynosi minor M₁₂?'+eq(mat(A)),['1','−1','0'],0,'Po skreśleniu pierwszego wiersza i drugiej kolumny zostaje wyznacznik 1 · 1 − 2 · 0 = 1. Dopiero dopełnienie C₁₂ ma wartość −1.'],
      ['Drugi wiersz macierzy to [0, 0, 4], a M₂₃ = 3. Ile wynosi wyznacznik?',['12','0','−12'],2,'W drugim wierszu obowiązują znaki −, +, −. Jedyny niezerowy składnik ma wartość −4 · 3 = −12.']
    ]
  },{
    id:'odwrotna', name:'Macierz odwrotna 2×2',
    intro:'Macierz odwrotna cofa działanie macierzy A. Ich iloczyn w obu kolejnościach daje macierz jednostkową.',
    rule:'A · A⁻¹ = A⁻¹ · A = I',
    steps:[
      ['Sprawdź, czy odwrotność istnieje','Macierz kwadratowa ma odwrotność dokładnie wtedy, gdy jej wyznacznik jest różny od zera. Tutaj możesz dzielić przez 7.',
        eq('A =',mat(B),'det A = 2 · 3 − (−1) · 1 = 7')],
      ['Zamień liczby na głównej przekątnej','W macierzy 2×2 zamień miejscami a i d. Pozostałe pola zostaw na chwilę bez zmian.',
        eq(mat(B,[[0,0],[1,1]]),'→',mat([[3,-1],[1,2]],[[0,0],[1,1]]))],
      ['Zmień znaki poza przekątną','Zamiast b i c wpisz −b i −c. W prawym górnym rogu minus przed −1 daje 1.',
        eq(mat([[3,-1],[1,2]],[[0,1],[1,0]]),'→',mat(flipped,[[0,1],[1,0]]))],
      ['Podziel przez wyznacznik','Podziel wszystkie cztery liczby przez wyznacznik pierwotnej macierzy. Możesz zostawić wspólny ułamek przed nawiasem.',
        eq('A⁻¹ =','1/7 ·',mat(flipped),'=',mat([['3/7','1/7'],['−1/7','2/7']]))],
      ['Sprawdź iloczyn','Pomnóż wiersze A przez kolumny otrzymanej macierzy. Na głównej przekątnej powinny wyjść jedynki, a poza nią zera.',
        eq('A · A⁻¹ =','1/7 ·',mat(B), '·',mat(flipped))+eq('= 1/7 ·',mat([[7,0],[0,7]]),'=',mat(I2))]
    ],
    tip:'Skrót z zamianą dwóch liczb i zmianą dwóch znaków działa dla 2×2. Przy 3×3 możesz użyć macierzy dołączonej lub eliminacji Gaussa–Jordana.',
    questions:[
      ['Czy ta macierz ma odwrotność?'+eq(mat([[1,3],[2,6]])),['Tak, bo 6 ≠ 0','Nie, bo det A = 0','Tak, bo jest kwadratowa'],1,'1 · 6 − 3 · 2 = 0. Dla zerowego wyznacznika odwrotność nie istnieje.'],
      ['Ile wynosi element w pierwszym wierszu i drugiej kolumnie A⁻¹?'+eq('A =',mat([[2,1],[0,2]])),['−1/4','1/4','−1/2'],0,'Wyznacznik wynosi 4. Na pozycji (1, 2) wpisujesz −1 i dzielisz przez 4.'],
      ['Macierz A jest odwracalna. Co otrzymasz po pomnożeniu A⁻¹ przez A?',['Macierz zerową','Macierz A²','Macierz jednostkową'],2,'A⁻¹ · A = I, a także A · A⁻¹ = I.']
    ]
  },{
    id:'dolaczona', name:'Macierz dołączona i A⁻¹',
    intro:'Zbuduj macierz odwrotną z dziewięciu minorów i sprawdź wynik przez mnożenie.',
    rule:'A⁻¹ = (1 / det A) · adj A, gdy det A ≠ 0',
    steps:[
      ['Policz wyznacznik','Rozwiń wyznacznik według pierwszego wiersza. Wynik wynosi −1, więc macierz jest odwracalna.',
        eq('A =',mat(A),'det A = 2 · (−1) + 1 · 1 = −1')],
      ['Oblicz każdy minor','Dla przykładu skreśl trzeci wiersz i drugą kolumnę. Zostały cztery podświetlone liczby.',
        eq(mat(A,[[0,0],[0,2],[1,0],[1,2]]),'→','M₃₂ = det',mat([[2,1],[1,2]]))+eq('M₃₂ = 2 · 2 − 1 · 1 = 3')],
      ['Nałóż szachownicę znaków','Zapisz każdy minor na pozycji skreślonego elementu. Zmień znak na polach oznaczonych minusem, aby otrzymać macierz dopełnień C.',
        eq('M =',mat(minors,[[2,1]]),'Znaki',mat(signs,[[2,1]]))+eq('C =',mat(cofactors,[[2,1]]),'C₃₂ = −3')],
      ['Transponuj macierz dopełnień','Zamień wiersze C na kolumny. Powstaje macierz dołączona, a element −3 trafia z pozycji (3, 2) na (2, 3).',
        eq('C =',mat(cofactors,[[2,1]]),'→','adj A = Cᵀ =',mat(adjugate,[[1,2]]))],
      ['Podziel przez wyznacznik','Dzielenie przez −1 zmienia znak każdej liczby macierzy dołączonej.',
        eq('A⁻¹ = −1 ·',mat(adjugate),'=',mat(inverse))],
      ['Zweryfikuj wynik','Pomnóż A przez A⁻¹. Na przykład w pierwszym wierszu i drugiej kolumnie iloczynu dostajesz 2 · (−1) + 0 · (−2) + 1 · 2 = 0.',
        eq(mat(A,[[0,0],[0,1],[0,2]]),'·',mat(inverse,[[0,1],[1,1],[2,1]]),'=',mat(I3,[[0,1]]))]
    ],
    tip:'Macierz dopełnień C trzeba transponować przed dzieleniem przez wyznacznik. Wybierz do sprawdzenia macierz niesymetryczną, żeby pominięcie tego kroku było widoczne.',
    questions:[
      ['Jak powstaje macierz dołączona z macierzy dopełnień C?',['Przez transpozycję C','Przez zmianę wszystkich znaków','Przez podniesienie C do kwadratu'],0,'Macierz dołączona to adj A = Cᵀ.'],
      ['Jeśli C₃₂ = −3 i det A = −1, ile wynosi element (2, 3) macierzy odwrotnej?',['−3','−1/3','3'],2,'Po transpozycji −3 jest na pozycji (2, 3). Teraz (−3) / (−1) = 3.'],
      ['Dla macierzy 3×3 zachodzi det A = 4. Ile wynosi element (1, 1) iloczynu A · adj A?',['1','4','1/4'],1,'Z definicji odwrotności A · adj A = det A · I. Każdy element głównej przekątnej wynosi 4.']
    ]
  })
})()
