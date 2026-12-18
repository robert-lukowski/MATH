{
  const A = [[2,-1,3],[0,4,1]], B = [[1,2,0],[3,-2,1]]
  const C = [[1,2],[-2,1],[0,3]], I = [[1,0],[0,1]]
  const S = [[1,2],[0,1]], S2 = [[1,4],[0,1]]
  const row = [[0,0],[0,1],[0,2]], col = [[0,0],[1,0],[2,0]]
  const diag = [[0,0],[1,1]], off = [[0,1],[1,0]]

  lessons.push({
    id:'podstawy', name:'Wymiary i indeksy',
    intro:'Nauczysz się odczytywać rozmiar macierzy i znajdować liczbę na wskazanej pozycji.',
    rule:'Macierz m × n ma m wierszy i n kolumn. W zapisie aᵢⱼ indeks i wskazuje wiersz, a j kolumnę.',
    steps:[
      ['Policz wiersze','Macierz to prostokątna tablica liczb. W macierzy A widać dwa poziome wiersze, a wyróżniony jest pierwszy.',
        eq('A =',mat(A,row),'2 wiersze')],
      ['Policz kolumny','W pionie widzimy trzy kolumny. Zapisujemy wymiary w kolejności „wiersze × kolumny”.',
        eq('A =',mat(A,[[0,1],[1,1]]),'<b>2 × 3</b>')],
      ['Znajdź element a₂₃','Zacznij od drugiego wiersza. Przesuń się do trzeciej kolumny i odczytaj liczbę na przecięciu.',
        eq('A =',mat(A,[[1,2]]),'<b>a₂₃ = 1</b>')],
      ['Sprawdź, czy pozycja istnieje','Po zamianie indeksów dostajemy a₃₂. Tego elementu nie odczytamy, ponieważ A ma tylko dwa wiersze.',
        eq(mat([['a₁₁','a₁₂','a₁₃'],['a₂₁','a₂₂','a₂₃']]),'=',mat(A))]
    ],
    tip:'Numeruj wiersze od góry, a kolumny od lewej. W obu przypadkach zaczynaj od 1.',
    questions:[
      ['Jakie wymiary ma ta macierz?'+eq(mat([[5,0],[1,-3],[8,2]])),['2 × 3','3 × 2','3 × 3'],1,'Są trzy poziome wiersze i dwie pionowe kolumny.'],
      ['Ile wynosi a₁₂?'+eq('A =',mat(A)),['−1','0','4'],0,'W pierwszym wierszu drugą liczbą jest −1. Zero leży na pozycji a₂₁.'],
      ['Który element istnieje w macierzy 2 × 4?',['a₃₁','a₂₅','a₂₄'],2,'Możesz wybrać wiersz 1 lub 2 oraz kolumnę od 1 do 4.']
    ]
  },{
    id:'rodzaje', name:'Rodzaje macierzy',
    intro:'Zobacz, jak zmiana kilku liczb wpływa na rodzaj macierzy kwadratowej.',
    rule:'W macierzy kwadratowej liczba wierszy jest równa liczbie kolumn. Na głównej przekątnej leżą elementy aᵢᵢ.',
    steps:[
      ['Zacznij od macierzy zerowej','Wpisz zero w każde z czterech pól. Dodanie takiej macierzy do dowolnej macierzy 2 × 2 pozostawia ją bez zmian.',
        eq('O =',mat([[0,0],[0,0]]),'A + O = A')],
      ['Uzupełnij przekątną','Wstaw na głównej przekątnej 2 i 3. Powstaje macierz diagonalna, bo wszystkie elementy poza przekątną są zerami.',
        eq('D =',mat([[2,0],[0,3]],diag))],
      ['Zamień obie liczby na jedynki','Tak otrzymasz macierz jednostkową I. Przy mnożeniu pełni rolę jedynki, o ile wymiary pasują.',
        eq('I₂ =',mat(I,diag))+eq(mat(I),'·',mat(A),'=',mat(A))],
      ['Dopisz liczbę nad przekątną','Pod główną przekątną nadal są same zera, więc macierz jest górnotrójkątna. W macierzy dolnotrójkątnej zera muszą być nad przekątną.',
        eq('U =',mat(S,[[1,0]]),'L =',mat([[1,0],[2,1]],[[0,1]]))],
      ['Odbij wpis po drugiej stronie','W macierzy U dopisz 2 pod przekątną. Otrzymasz macierz symetryczną, w której każda para elementów aᵢⱼ i aⱼᵢ ma tę samą wartość.',
        eq(mat(S),'→',mat([[1,2],[2,1]],off),'<b>a₁₂ = a₂₁</b>')]
    ],
    tip:'Jedna macierz może należeć do kilku rodzajów. Macierz jednostkowa jest też diagonalna, symetryczna i trójkątna obu rodzajów.',
    questions:[
      ['Którą własność ma ta macierz?'+eq(mat([[2,0,0],[3,4,0],[1,-2,5]])),['Jest diagonalna','Jest symetryczna','Jest dolnotrójkątna'],2,'Wszystkie liczby nad główną przekątną są zerami.'],
      ['Jaką liczbą zastąpić x, żeby macierz była symetryczna?'+eq(mat([[1,-3],['x',4]])),['3','−3','4'],1,'Na pozycjach (1, 2) i (2, 1) muszą stać takie same liczby.'],
      ['A ma wymiary 2 × 3. Który iloczyn jest równy A?',['A · I₃','A · I₂','I₃ · A'],0,'Mnożąc z prawej strony, dobierasz rozmiar macierzy jednostkowej do liczby kolumn A. Z lewej pasowałaby I₂.']
    ]
  },{
    id:'dzialania', name:'Dodawanie, odejmowanie i skalar',
    intro:'Na jednej parze macierzy policzysz sumę, różnicę i wyrażenie 2A − B.',
    rule:'Dodawanie i odejmowanie wymagają identycznych wymiarów. Skalar to liczba, przez którą mnożysz każdy element macierzy.',
    steps:[
      ['Sprawdź rozmiary','Obie macierze mają po dwa wiersze i trzy kolumny. Każda liczba z A ma więc parę na tej samej pozycji w B.',
        eq('A =',mat(A,[[1,1]]),'B =',mat(B,[[1,1]]))],
      ['Dodaj odpowiadające sobie liczby','Na pozycji (2, 2) otrzymasz 4 + (−2) = 2. Tak samo dodaj pozostałe pary.',
        eq('A + B =',mat([['2+1','−1+2','3+0'],['0+3','4+(−2)','1+1']],[[1,1]]),'=',mat([[3,1,3],[3,2,2]],[[1,1]]))],
      ['Odejmij B od A','Tym razem oblicz 4 − (−2) = 6. Odejmowanie liczby ujemnej daje taki sam efekt jak dodanie jej wartości bezwzględnej.',
        eq(mat(A,[[1,1]]),'−',mat(B,[[1,1]]),'=',mat([[1,-3,3],[-3,6,0]],[[1,1]]))],
      ['Pomnóż A przez 2','Podwój każdą z sześciu liczb. Liczba −1 przechodzi w −2, a zero pozostaje zerem.',
        eq('2 ·',mat(A,[[0,1]]),'=',mat([[4,-2,6],[0,8,2]],[[0,1]]))],
      ['Dokończ wyrażenie 2A − B','Od podwojonej macierzy odejmij B. Na wyróżnionej pozycji dostajesz 8 − (−2) = 10.',
        eq(mat([[4,-2,6],[0,8,2]],[[1,1]]),'−',mat(B,[[1,1]]),'=',mat([[3,-4,6],[-3,10,1]],[[1,1]]))]
    ],
    tip:'W wyrażeniu 2A − B podwajasz tylko A. Gdy widzisz 2(A − B), podwajasz całą różnicę.',
    questions:[
      ['Którą macierz można dodać do macierzy 2 × 3?',['3 × 2','2 × 2','2 × 3'],2,'Każdy element musi mieć parę w tym samym wierszu i tej samej kolumnie.'],
      ['Jeśli a₁₂ = −1 i b₁₂ = 2, ile wynosi element (1, 2) w A − B?',['−3','1','3'],0,'Zachowaj kolejność macierzy. Otrzymasz −1 − 2 = −3.'],
      ['Jeśli a₂₁ = −3 i b₂₁ = 4, ile wynosi element (2, 1) w 2A − B?',['−14','−10','2'],1,'Najpierw pomnóż 2 · (−3) = −6. Potem odejmij 4 i otrzymasz −10.']
    ]
  },{
    id:'transpozycja', name:'Transpozycja',
    intro:'Zamienisz wiersze w kolumny i sprawdzisz, dokąd trafi każda liczba.',
    rule:'Po transpozycji macierz m × n ma rozmiar n × m. Element z pozycji (i, j) przechodzi na pozycję (j, i).',
    steps:[
      ['Zaplanuj miejsce na wynik','Macierz A ma dwa wiersze i trzy kolumny. Przygotuj trzy wiersze i dwie kolumny dla Aᵀ.',
        eq('A =',mat(A),'Aᵀ =',mat([['·','·'],['·','·'],['·','·']]))],
      ['Przepisz pierwszy wiersz','Czytaj od lewej do prawej. Liczby 2, −1 i 3 zapisz od góry do dołu w pierwszej kolumnie.',
        eq(mat(A,row),'→',mat([[2,'·'],[-1,'·'],[3,'·']],col))],
      ['Przepisz drugi wiersz','Z liczb 0, 4 i 1 powstaje druga kolumna. Ostatni element a₂₃ = 1 znajdziesz teraz na pozycji (3, 2).',
        eq(mat(A,[[1,0],[1,1],[1,2]]),'→',mat([[2,0],[-1,4],[3,1]],[[0,1],[1,1],[2,1]]))],
      ['Wykonaj transpozycję ponownie','Zamiana indeksów po raz drugi przywraca wyjściową kolejność. Odzyskujesz tę samą macierz A.',
        eq('(Aᵀ)ᵀ =',mat(A),'= A')]
    ],
    tip:'Przy transpozycji iloczynu odwróć kolejność czynników. Dla zgodnych wymiarów zachodzi (AB)ᵀ = BᵀAᵀ.',
    questions:[
      ['A ma wymiary 4 × 1. Jaki rozmiar ma Aᵀ?',['4 × 4','1 × 4','4 × 1'],1,'Jedna kolumna z czterema elementami staje się jednym wierszem z czterema elementami.'],
      ['Która liczba trafi na pozycję (2, 1) w Aᵀ?'+eq('A =',mat(A)),['0','4','−1'],2,'W macierzy A szukamy pozycji (1, 2). Znajduje się tam −1.'],
      ['Który wzór jest prawdziwy dla każdego wykonalnego iloczynu AB?',['(AB)ᵀ = BᵀAᵀ','(AB)ᵀ = AᵀBᵀ','(AB)ᵀ = AB'],0,'Najpierw odwróć kolejność czynników, potem transponuj każdy z nich.']
    ]
  },{
    id:'mnozenie', name:'Mnożenie macierzy',
    intro:'Policzysz iloczyn dwóch prostokątnych macierzy i sprawdzisz, co zmienia kolejność czynników.',
    rule:'W iloczynie (m × n) · (n × p) wynik ma rozmiar m × p. Każdy element to suma iloczynów z wiersza pierwszej macierzy i kolumny drugiej.',
    steps:[
      ['Porównaj wewnętrzne wymiary','A ma trzy kolumny, a B trzy wiersze. W wyniku AB zostają dwa wiersze z A i dwie kolumny z B.',
        eq('A =',mat(A),'B =',mat(C))+eq('(2 × <b>3</b>) · (<b>3</b> × 2) → 2 × 2')],
      ['Wiersz 1 razy kolumna 1','Pomnóż liczby parami i dodaj trzy wyniki. To pierwsza liczba w pierwszym wierszu iloczynu.',
        eq(mat(A,row),'·',mat(C,col),'=',mat([[4,'?'],['?','?']],[[0,0]]))+eq('2 · 1 + (−1) · (−2) + 3 · 0 = <b>4</b>')],
      ['Wiersz 1 razy kolumna 2','Zostań w pierwszym wierszu A. Przejdź do drugiej kolumny B, żeby uzupełnić prawy górny róg.',
        eq(mat(A,row),'·',mat(C,[[0,1],[1,1],[2,1]]),'=',mat([[4,12],['?','?']],[[0,1]]))+eq('2 · 2 + (−1) · 1 + 3 · 3 = <b>12</b>')],
      ['Oblicz drugi wiersz','Drugi wiersz A pomnóż kolejno przez obie kolumny B. Każda suma daje jedną liczbę.',
        eq('0 · 1 + 4 · (−2) + 1 · 0 = <b>−8</b>')+eq('0 · 2 + 4 · 1 + 1 · 3 = <b>7</b>')+eq('AB =',mat([[4,12],[-8,7]],[[1,0],[1,1]]))],
      ['Odwróć kolejność','W iloczynie BA rozmiary zmieniają się na (3 × 2) · (2 × 3). Już wymiary wyniku pokazują, że w tym przykładzie AB ≠ BA.',
        eq('AB =',mat([[4,12],[-8,7]]),'BA =',mat([[2,7,5],[-4,6,-5],[0,12,3]]))]
    ],
    tip:'Przy mnożeniu liczą się wewnętrzne wymiary. Dla A o rozmiarze 2 × 3 i B o rozmiarze 3 × 4 iloczyn AB istnieje, a BA już nie.',
    questions:[
      ['Jakie wymiary ma wynik (3 × 2) · (2 × 5)?',['2 × 2','5 × 3','3 × 5'],2,'Wewnętrzne dwójki się zgadzają. Na zewnątrz zostają 3 wiersze i 5 kolumn.'],
      ['Ile wynosi iloczyn tego wiersza i tej kolumny?'+eq(mat([[3,-2,1]]),'·',mat([[2],[4],[5]])),['3','19','−2'],0,'Dodaj trzy iloczyny. 3 · 2 + (−2) · 4 + 1 · 5 = 6 − 8 + 5 = 3.'],
      ['Które liczby mnożymy, aby znaleźć element (2, 1) iloczynu AB?',['Kolumnę 2 z A i wiersz 1 z B','Wiersz 2 z A i kolumnę 1 z B','Wiersz 1 z A i kolumnę 2 z B'],1,'Pierwszy indeks wskazuje wiersz A. Drugi wskazuje kolumnę B.']
    ]
  },{
    id:'potegi', name:'Potęgi macierzy',
    intro:'Zobaczysz, dlaczego w kolejnych potęgach tej macierzy jedna liczba rośnie o 2.',
    rule:'Dla macierzy kwadratowej A mamy A⁰ = I, A¹ = A oraz Aⁿ⁺¹ = Aⁿ · A dla całkowitych n ≥ 0.',
    steps:[
      ['Zacznij od potęg 0 i 1','Macierz A ma rozmiar 2 × 2, więc do potęgi zerowej otrzymasz I₂. Pierwszą potęgą jest sama macierz A.',
        eq('A⁰ =',mat(I),'A¹ =',mat(S))],
      ['Policz kwadrat','Pomnóż A przez A metodą wiersz razy kolumna. W prawym górnym rogu otrzymasz 1 · 2 + 2 · 1 = 4.',
        eq(mat(S,[[0,0],[0,1]]),'·',mat(S,[[0,1],[1,1]]),'=',mat(S2,[[0,1]]))],
      ['Policz sześcian','Pomnóż wynik przez A jeszcze raz. Teraz prawy górny element wynosi 1 · 2 + 4 · 1 = 6.',
        eq(mat(S2),'·',mat(S),'=',mat([[1,6],[0,1]],[[0,1]]))],
      ['Uzasadnij wzór','Jeśli w prawym górnym rogu wpiszesz k, kolejne mnożenie da tam 1 · 2 + k · 1 = k + 2. Zaczynając od zera w I₂, po n mnożeniach dostaniesz 2n.',
        eq(mat([[1,'k'],[0,1]]),'·',mat(S),'=',mat([[1,'k+2'],[0,1]]))+eq('Aⁿ =',mat([[1,'2n'],[0,1]],[[0,1]]))]
    ],
    tip:'Kwadrat macierzy liczysz przez mnożenie macierzowe. Podnoszenie każdej liczby osobno do kwadratu może dać inny wynik.',
    questions:[
      ['Czym jest A⁰ dla macierzy kwadratowej 3 × 3?',['Macierzą jednostkową I₃','Macierzą zerową','Macierzą A'],0,'Potęga zerowa to element neutralny mnożenia. Dla tego rozmiaru jest nim I₃.'],
      ['Jaki element znajdzie się na pozycji (1, 2) w A⁵ dla tej macierzy?'+eq('A =',mat(S)),['32','10','8'],1,'W tym przykładzie każdy kolejny czynnik zwiększa element o 2. Pięć czynników daje 2 · 5 = 10.'],
      ['Jaki jest element (1, 1) w B²?'+eq('B =',mat([[2,3],[1,0]])),['4','13','7'],2,'Pomnóż pierwszy wiersz przez pierwszą kolumnę. 2 · 2 + 3 · 1 = 7.']
    ]
  })
}
