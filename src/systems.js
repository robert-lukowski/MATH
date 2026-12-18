lessons.push(
  {
    id: 'eliminacja',
    name: 'Eliminacja Gaussa',
    intro: 'Rozwiąż układ z animacji 3D na kartce, zerując po jednym współczynniku.',
    rule: 'Możesz zamienić wiersze, pomnożyć wiersz przez liczbę różną od zera lub dodać do niego wielokrotność innego wiersza.',
    steps: [
      ['Zapisz układ w macierzy', 'Kolumny po lewej zawierają współczynniki przy x, y i z w tej kolejności. Za kreską zapisz prawe strony równań.',
        eq('x + y + z = 6') + eq('2x + 3y + z = 11') + eq('x − y + 2z = 5') +
        eq(mat([[1,1,1,6],[2,3,1,11],[1,-1,2,5]], [[0,3],[1,3],[2,3]], 3))],
      ['Usuń x z drugiego wiersza', 'W₂ oznacza drugi wiersz, a strzałka pokazuje, czym go zastąpić. Odejmij dwa razy pierwszy wiersz, również za kreską.',
        eq('W₂ ← W₂ − 2W₁') + eq(mat([[1,1,1,6],[0,1,-1,-1],[1,-1,2,5]], [[1,0],[1,1],[1,2],[1,3]], 3)) + eq('11 − 2 · 6 = −1')],
      ['Usuń x z trzeciego wiersza', 'W pierwszym i trzecim równaniu przy x stoi jedynka. Wystarczy odjąć pierwszy wiersz od trzeciego.',
        eq('W₃ ← W₃ − W₁') + eq(mat([[1,1,1,6],[0,1,-1,-1],[0,-2,1,-1]], [[2,0],[2,1],[2,2],[2,3]], 3)) + eq('−2y + z = −1')],
      ['Zostaw samo z w ostatnim równaniu', 'Do trzeciego wiersza dodaj dwa razy drugi wiersz. Wyzerujesz współczynnik przy y, bo −2 + 2 · 1 = 0.',
        eq('W₃ ← W₃ + 2W₂') + eq(mat([[1,1,1,6],[0,1,-1,-1],[0,0,-1,-3]], [[2,2],[2,3]], 3)) + eq('−z = −3', '⇒', '<b>z = 3</b>')],
      ['Podstawiaj od dołu', 'W drugim równaniu wstaw z = 3. W pierwszym równaniu znasz już dwie liczby, więc wyliczysz ostatnią.',
        eq('y − 3 = −1', '⇒', '<b>y = 2</b>') + eq('x + 2 + 3 = 6', '⇒', '<b>x = 1</b>') + eq('(x, y, z) = (1, 2, 3)')],
      ['Sprawdź wszystkie trzy równania', 'Wstaw wynik do układu sprzed eliminacji. Każda lewa strona daje oczekiwaną liczbę, więc punkt (1, 2, 3) leży na wszystkich trzech płaszczyznach.',
        eq('1 + 2 + 3 = 6') + eq('2 · 1 + 3 · 2 + 3 = 11') + eq('1 − 2 + 2 · 3 = 5')]
    ],
    tip: 'Gdy w miejscu dzielnika stoi zero, zamień wiersz z niższym, który ma w tej kolumnie liczbę różną od zera. Jeśli takiego wiersza nie ma, przejdź do następnej kolumny.',
    questions: [
      ['W pierwszej kolumnie stoją kolejno 2 i 6. Jak wyzerujesz drugą liczbę?', ['W₂ ← W₂ − 2W₁','W₂ ← W₂ − 3W₁','W₂ ← W₂ + 3W₁'], 1, 'Odejmujesz trzy razy pierwszy wiersz, bo 6 − 3 · 2 = 0.'],
      ['Za kreską stoją kolejno 4 i 7. Ile zostanie w drugim wierszu po W₂ ← W₂ − 2W₁?', ['−1','3','1'], 0, 'Wykonaj tę samą operację na prawej stronie. Otrzymasz 7 − 2 · 4 = −1.'],
      ['Ostatnie równania to y + 2z = 9 i −2z = −6. Ile wynosi y?', ['15','6','3'], 2, 'Najpierw z = 3, potem y = 9 − 2 · 3 = 3.']
    ]
  },
  {
    id: 'rzad',
    name: 'Rząd macierzy',
    intro: 'Sprawdź, ile niezależnych wierszy kryje się w prostokątnej macierzy.',
    rule: 'W postaci schodkowej rząd macierzy to liczba niezerowych wierszy. Każdy z nich ma jeden element wiodący, czyli pivot.',
    steps: [
      ['Znajdź pierwszy pivot', 'W pierwszym wierszu zaznacz pierwszą niezerową liczbę od lewej. Użyj jej, żeby otrzymać zera poniżej.',
        eq('A =', mat([[1,2,0,1],[2,4,0,2],[1,2,1,3]], [[0,0]]))],
      ['Odejmij wielokrotności W₁', 'Drugi wiersz to dokładnie dwa razy pierwszy, więc po odjęciu zostaną same zera. W trzecim wierszu znikną dwie pierwsze liczby.',
        eq('W₂ ← W₂ − 2W₁') + eq('W₃ ← W₃ − W₁') + eq(mat([[1,2,0,1],[0,0,0,0],[0,0,1,2]], [[1,0],[1,1],[1,2],[1,3]]))],
      ['Ustaw schodki', 'Przenieś zerowy wiersz na dół. Drugi pivot wypada w trzeciej kolumnie, na prawo od pierwszego.',
        eq('W₂ ↔ W₃') + eq(mat([[1,2,0,1],[0,0,1,2],[0,0,0,0]], [[0,0],[1,2]]))],
      ['Policz niezerowe wiersze', 'Masz dwa pivoty, więc dwa niezależne wiersze i tyle samo niezależnych kolumn. Zawsze obowiązuje ograniczenie przez mniejszy z wymiarów macierzy.',
        eq('<b>r(A) = 2</b>') + eq('r(A) ≤ min(3, 4) = 3')]
    ],
    tip: 'Przed eliminacją wszystkie trzy wiersze były niezerowe. Liczenie niezerowych wierszy daje rząd dopiero po ustawieniu schodków.',
    questions: [
      ['Jaki największy rząd może mieć macierz 4 × 3?', ['3','4','12'], 0, 'Każdy pivot potrzebuje osobnej kolumny i osobnego wiersza. Kolumny są tylko trzy.'],
      ['Jaki jest rząd tej macierzy?' + eq(mat([[2,1,4],[4,2,8]])), ['0','2','1'], 2, 'Drugi wiersz jest podwojonym pierwszym. Po odjęciu pozostanie jeden niezerowy wiersz.'],
      ['W których kolumnach są pivoty?' + eq(mat([[0,1,4,2],[0,0,0,3],[0,0,0,0]])), ['1 i 2','2 i 4','2 i 3'], 1, 'Szukaj pierwszego niezerowego elementu w każdym niezerowym wierszu. Są to 1 i 3 w kolumnach 2 i 4.']
    ]
  },
  {
    id: 'kronecker',
    name: 'Twierdzenie Kroneckera–Capellego',
    intro: 'Zobacz, jak jedna liczba w układzie decyduje o tym, czy rozwiązań jest zero, jedno czy nieskończenie wiele.',
    rule: 'Układ Ax = b ma rozwiązanie dokładnie wtedy, gdy r(A) = r([A|b]). Jeśli ten wspólny rząd to liczba niewiadomych, rozwiązanie jest jedno. Jeśli jest mniejszy, rozwiązań jest nieskończenie wiele.',
    steps: [
      ['Zapisz układ z parametrem a', 'Niewiadomymi są x i y, a parametr a to ustalona liczba rzeczywista. Macierz A kończy się przed kreską, a macierz rozszerzona [A|b] obejmuje też kolumnę po prawej.',
        eq('x + y = 2') + eq('2x + (a² + 1)y = a + 3') + eq(mat([[1,1,2],[2,'a² + 1','a + 3']], [], 2))],
      ['Znajdź szczególne wartości a', 'Po eliminacji x współczynnik przy y to a² − 1. Sprawdź osobno obie wartości, przy których znika.',
        eq('W₂ ← W₂ − 2W₁') + eq(mat([[1,1,2],[0,'a² − 1','a − 1']], [[1,1],[1,2]], 2)) + eq('a² − 1 = (a − 1)(a + 1)') + eq('<b>a = 1 lub a = −1</b>')],
      ['Dla a ≠ 1 i a ≠ −1', 'Mamy dwa pivoty w A i dwie niewiadome, więc rozwiązanie jest jedno. Możesz podzielić przez a² − 1 i skrócić czynnik a − 1.',
        eq('r(A) = r([A|b]) = 2') + eq('y = (a − 1)/(a² − 1)') + eq('<b>y = 1/(a + 1)</b>', '<b>x = 2 − y</b>')],
      ['Dla a = 1', 'Drugi wiersz mówi tylko, że 0 = 0, więc zostaje jedno równanie na dwie niewiadome. Wybierz dowolne rzeczywiste t jako y i oblicz x.',
        eq(mat([[1,1,2],[0,0,0]], [[1,1],[1,2]], 2)) + eq('r(A) = r([A|b]) = 1') + eq('(x, y) = (2 − t, t)') + eq('<b>Nieskończenie wiele rozwiązań</b>')],
      ['Dla a = −1', 'Drugi wiersz wymaga, żeby 0 było równe −2. W macierzy rozszerzonej pojawił się dodatkowy pivot za kreską, więc rzędy się różnią.',
        eq(mat([[1,1,2],[0,0,-2]], [[1,2]], 2)) + eq('r(A) = 1', 'r([A|b]) = 2') + eq('<b>Brak rozwiązań</b>')]
    ],
    tip: 'Przed skróceniem ułamka zapisz, kiedy mianownik znika. Skrócenie czynnika a − 1 za wcześnie ukryłoby przypadek a = 1.',
    questions: [
      ['Układ ma trzy niewiadome. Oba rzędy są równe 2. Ile jest rozwiązań?', ['Jedno','Nieskończenie wiele','Zero'], 1, 'Układ jest zgodny, a jedna z trzech niewiadomych pozostaje wolna.'],
      ['Co oznacza ostatni wiersz tej macierzy rozszerzonej?' + eq(mat([[1,1,3],[0,0,5]], [], 2)), ['x = 0 i y = 0','y = 5','Sprzeczność'], 2, 'Z wiersza wynika 0x + 0y = 5, co jest niemożliwe.'],
      ['W układzie z lekcji przyjmij a = 0. Która para spełnia oba równania?', ['(1, 1)','(2, 0)','(0, 2)'], 0, 'Po eliminacji mamy −y = −1, więc y = 1 i x = 2 − 1 = 1.']
    ]
  },
  {
    id: 'cramer',
    name: 'Metoda Cramera',
    intro: 'Wylicz każdą niewiadomą osobno, podmieniając po jednej kolumnie macierzy.',
    rule: 'Dla kwadratowej macierzy A i det A ≠ 0 dzielimy wyznacznik po wymianie kolumny przez det A.',
    steps: [
      ['Oddziel współczynniki od wyników', 'W pierwszej kolumnie A stoją liczby przy x, w drugiej przy y. Kolumna b zawiera prawe strony obu równań.',
        eq('2x + y = 7') + eq('x − y = 2') + eq('A =', mat([[2,1],[1,-1]]), 'b =', mat([[7],[2]]))],
      ['Sprawdź wyznacznik główny', 'Wyznacznik oznaczymy literą W. Ponieważ W jest różny od zera, układ ma dokładnie jedno rozwiązanie i możemy użyć wzorów Cramera.',
        eq('W = det A') + eq('W = 2 · (−1) − 1 · 1 = <b>−3</b>')],
      ['Zastąp kolumnę x', 'Wstaw b do pierwszej kolumny i pozostaw drugą bez zmian. Wyznacznik tej macierzy oznaczamy przez Wₓ.',
        eq('Wₓ = det', mat([[7,1],[2,-1]], [[0,0],[1,0]])) + eq('Wₓ = 7 · (−1) − 1 · 2 = −9') + eq('x = Wₓ / W = (−9)/(−3) = <b>3</b>')],
      ['Zastąp kolumnę y', 'Wróć do pierwotnej macierzy A i tym razem wstaw b do drugiej kolumny. Mianownik obu ułamków jest ten sam.',
        eq('Wᵧ = det', mat([[2,7],[1,2]], [[0,1],[1,1]])) + eq('Wᵧ = 2 · 2 − 7 · 1 = −3') + eq('y = Wᵧ / W = (−3)/(−3) = <b>1</b>')],
      ['Sprawdź wynik', 'Wstaw x = 3 i y = 1 do początkowych równań. Przy trzech niewiadomych postępujesz tak samo, dodatkowo wymieniając trzecią kolumnę na b przy obliczaniu z.',
        eq('2 · 3 + 1 = 7') + eq('3 − 1 = 2') + eq('<b>(x, y) = (3, 1)</b>')]
    ],
    tip: 'Jeśli W = 0, nie dziel przez W. Porównaj rzędy A i [A|b], żeby odróżnić brak rozwiązań od nieskończenie wielu.',
    questions: [
      ['W układzie zapisanym w kolejności x, y, z którą kolumnę zastąpisz, aby obliczyć Wᵧ?', ['Pierwszą','Trzecią','Drugą'], 2, 'Kolumny odpowiadają kolejnym niewiadomym. Współczynniki przy y są w drugiej.'],
      ['Jeśli W = −4 i Wₓ = 12, ile wynosi x?', ['−3','3','−1/3'], 0, 'x = Wₓ / W = 12/(−4) = −3.'],
      ['Dla kwadratowego układu W = 0. Co możesz stwierdzić na pewno?', ['Nie ma rozwiązań','Nie ma dokładnie jednego rozwiązania','Jest nieskończenie wiele rozwiązań'], 1, 'Macierz jest osobliwa. Dopiero sprawdzenie zgodności układu rozróżni dwa możliwe przypadki.']
    ]
  },
  {
    id: 'jordan',
    name: 'Metoda Gaussa–Jordana',
    intro: 'Znajdź macierz odwrotną 3 × 3, wykonując te same operacje po obu stronach kreski.',
    rule: '[A | I] → [I | A⁻¹]. Kiedy po lewej otrzymasz macierz jednostkową, po prawej odczytasz odwrotność.',
    steps: [
      ['Dopisz macierz jednostkową', 'Po prawej stronie umieść jedynki na przekątnej i zera poza nią. Każda operacja będzie obejmować wszystkie sześć liczb w wierszu.',
        eq(mat([[1,1,0,1,0,0],[1,2,1,0,1,0],[0,1,2,0,0,1]], [[0,3],[1,4],[2,5]], 3))],
      ['Wyzeruj dół pierwszej kolumny', 'Odejmij pierwszy wiersz od drugiego. Po prawej stronie drugiego wiersza pierwsza liczba zmienia się z 0 na −1.',
        eq('W₂ ← W₂ − W₁') + eq(mat([[1,1,0,1,0,0],[0,1,1,-1,1,0],[0,1,2,0,0,1]], [[1,0],[1,3]], 3))],
      ['Wyzeruj dół drugiej kolumny', 'Od trzeciego wiersza odejmij nowy drugi wiersz. Na przekątnej mamy już same jedynki, więc możemy od razu zerować liczby nad nimi.',
        eq('W₃ ← W₃ − W₂') + eq(mat([[1,1,0,1,0,0],[0,1,1,-1,1,0],[0,0,1,1,-1,1]], [[2,1],[2,3],[2,4],[2,5]], 3))],
      ['Usuń jedynkę nad trzecim pivotem', 'Od drugiego wiersza odejmij trzeci. Po prawej stronie pierwsza liczba w drugim wierszu to teraz −1 − 1 = −2.',
        eq('W₂ ← W₂ − W₃') + eq(mat([[1,1,0,1,0,0],[0,1,0,-2,2,-1],[0,0,1,1,-1,1]], [[1,2],[1,3],[1,4],[1,5]], 3))],
      ['Dokończ lewą stronę', 'Od pierwszego wiersza odejmij drugi. Lewa połowa to teraz I, więc prawa połowa jest szukaną odwrotnością.',
        eq('W₁ ← W₁ − W₂') + eq(mat([[1,0,0,3,-2,1],[0,1,0,-2,2,-1],[0,0,1,1,-1,1]], [[0,0],[1,1],[2,2]], 3))],
      ['Sprawdź przez mnożenie', 'Pomnóż wyjściową macierz A przez odczytaną odwrotność. Na przykład na początku pierwszego wiersza iloczynu otrzymasz 1 · 3 + 1 · (−2) + 0 · 1 = 1.',
        eq('A⁻¹ =', mat([[3,-2,1],[-2,2,-1],[1,-1,1]])) + eq('A · A⁻¹ =', mat([[1,0,0],[0,1,0],[0,0,1]], [[0,0]]))]
    ],
    tip: 'Jeśli podczas eliminacji po lewej powstaje cały wiersz zer, A nie ma odwrotności. Samo zero na przekątnej może wymagać tylko zamiany wierszy.',
    questions: [
      ['Co dopisujesz po prawej stronie A na początku odwracania?', ['Kopię A','Macierz zerową','Macierz jednostkową'], 2, 'Zaczynamy od [A | I], a kolejno wykonywane operacje przekształcają I w A⁻¹.'],
      ['W₂ ← W₂ − 3W₁. Za kreską w tej samej kolumnie mamy 2 w W₁ i 5 w W₂. Co wpiszesz w W₂?', ['1','−1','5'], 1, 'Obliczamy 5 − 3 · 2 = −1. Operacja dotyczy także liczb za kreską.'],
      ['Po lewej stronie macierzy rozszerzonej powstał wiersz złożony wyłącznie z zer. Co to oznacza?', ['A nie ma odwrotności','A⁻¹ = A','A⁻¹ = I'], 0, 'Rząd lewej macierzy jest mniejszy od jej wymiaru, więc nie da się uzyskać macierzy jednostkowej.']
    ]
  },
  {
    id: 'rownania',
    name: 'Równania macierzowe',
    intro: 'Rozwiąż AX = B i XA = B dla tych samych macierzy i porównaj oba wyniki.',
    rule: 'Gdy A jest odwracalna, pomnóż obie strony równania przez A⁻¹ z tej strony, po której stoi A względem X.',
    steps: [
      ['Oblicz odwrotność A', 'Wybieramy dwie macierze kwadratowe, żeby dało się wykonać oba mnożenia. Wyznacznik A to 1, więc odwrotność istnieje.',
        eq('A =', mat([[1,1],[0,1]]), 'B =', mat([[2,0],[1,3]])) + eq('A⁻¹ =', mat([[1,-1],[0,1]]))],
      ['Gdy A stoi z lewej', 'Pomnóż obie strony z lewej przez A⁻¹. Sąsiednie czynniki A⁻¹A dają I, a IX to po prostu X.',
        eq('AX = B') + eq('A⁻¹AX = A⁻¹B') + eq('<b>X = A⁻¹B</b>')],
      ['Policz pierwszy wynik', 'Pierwszy wiersz wyniku to różnica pierwszego i drugiego wiersza B. Drugi wiersz B przechodzi do wyniku bez zmian.',
        eq(mat([[1,-1],[0,1]], [[0,0],[0,1]]), '·', mat([[2,0],[1,3]])) + eq('X =', mat([[1,-3],[1,3]], [[0,0],[0,1]]))],
      ['Gdy A stoi z prawej', 'Zacznij od drugiego równania i pomnóż obie strony z prawej. Tym razem do I skraca się iloczyn AA⁻¹.',
        eq('XA = B') + eq('XAA⁻¹ = BA⁻¹') + eq('<b>X = BA⁻¹</b>')],
      ['Porównaj kolejność czynników', 'Teraz pierwsza kolumna B zostaje bez zmian, a od drugiej odejmujesz pierwszą. Widzisz różnicę już w lewym górnym rogu obu wyników.',
        eq(mat([[2,0],[1,3]]), '·', mat([[1,-1],[0,1]])) + eq('BA⁻¹ =', mat([[2,-2],[1,2]], [[0,0]])) + eq('A⁻¹B =', mat([[1,-3],[1,3]], [[0,0]]))]
    ],
    tip: 'W równaniu AX + C = B najpierw odejmij C. Potem pomnóż z lewej, otrzymując X = A⁻¹(B − C). Nawias obejmuje całą różnicę.',
    questions: [
      ['A jest odwracalna. Jak rozwiążesz XA = B?', ['X = A⁻¹B','X = BA⁻¹','X = AB'], 1, 'A stoi z prawej, więc pomnóż obie strony z prawej przez A⁻¹.'],
      ['A jest odwracalna. Który wzór rozwiązuje AX + C = B?', ['X = A⁻¹(B − C)','X = A⁻¹B − C','X = (B − C)A⁻¹'], 0, 'Po odjęciu C otrzymujesz AX = B − C. Przez A⁻¹ pomnóż z lewej całą różnicę.'],
      ['A i B są odwracalne. Jeśli AXB = C, to ile wynosi X?', ['B⁻¹CA⁻¹','A⁻¹B⁻¹C','A⁻¹CB⁻¹'], 2, 'Pomnóż najpierw z lewej przez A⁻¹, a potem z prawej przez B⁻¹.']
    ]
  },
  {
    id: 'wlasne',
    name: 'Wartości i wektory własne',
    intro: 'Znajdź kierunki, w których macierz rozciąga wektor, zachowuje go lub odwraca jego zwrot.',
    rule: 'Av = λv dla v ≠ 0. Liczba λ to wartość własna, a odpowiadający jej niezerowy wektor v to wektor własny.',
    steps: [
      ['Sprawdź jeden wektor', 'Pomnóż macierz A przez wektor o obu współrzędnych równych 1. Otrzymasz jego trzykrotność, więc znaleźliśmy wartość własną 3.',
        eq('A =', mat([[2,1],[1,2]])) + eq('A', mat([[1],[1]]), '=', mat([[3],[3]]), '= 3 ·', mat([[1],[1]]))],
      ['Zbuduj równanie dla λ', 'Przenieś λv na lewą stronę i wyłącz v przed nawias. Układ (A − λI)v = 0 ma niezerowe rozwiązanie dokładnie wtedy, gdy wyznacznik macierzy A − λI znika.',
        eq('Av − λv = 0') + eq('det', mat([['2 − λ',1],[1,'2 − λ']], [[0,0],[1,1]]), '= 0')],
      ['Znajdź obie wartości własne', 'Rozwiń wyznacznik macierzy 2 × 2. Rozłóż otrzymany trójmian na czynniki i sprawdź, kiedy któryś z nich jest równy zero.',
        eq('(2 − λ)² − 1 = 0') + eq('λ² − 4λ + 3 = 0') + eq('(λ − 1)(λ − 3) = 0') + eq('<b>λ₁ = 1</b>', '<b>λ₂ = 3</b>')],
      ['Dla λ = 1', 'Po odjęciu I oba wiersze dają równanie x + y = 0. Wybierz x = 1, wtedy y = −1 i działanie A pozostawi ten wektor bez zmian.',
        eq(mat([[1,1],[1,1]]), mat([['x'],['y']]), '=', mat([[0],[0]])) + eq('v₁ =', mat([[1],[-1]])) + eq('Av₁ = v₁')],
      ['Dla λ = 3', 'Po odjęciu 3I otrzymasz −x + y = 0 i równoważne równanie x − y = 0. Możesz wybrać x = y = 1, co potwierdza pierwszy rachunek.',
        eq(mat([[-1,1],[1,-1]]), mat([['x'],['y']]), '=', mat([[0],[0]])) + eq('v₂ =', mat([[1],[1]])) + eq('Av₂ = 3v₂')],
      ['Porównaj działanie A', 'Wzdłuż pierwszej prostej A zachowuje każdy wektor, a wzdłuż drugiej trzykrotnie zwiększa jego długość. Każda niezerowa wielokrotność wybranego wektora własnego ma tę samą wartość własną.',
        eq('A', mat([[2],[-2]]), '=', mat([[2],[-2]])) + eq('A', mat([[2],[2]]), '=', mat([[6],[6]]))]
    ],
    tip: 'Wektor zerowy jest wykluczony z definicji, ale sama wartość własna może wynosić zero. Wtedy macierz przekształca pewien niezerowy wektor w wektor zerowy.',
    questions: [
      ['Jeśli v ≠ 0 i Av = −2v, jaka jest wartość własna?', ['2','−2','−1/2'], 1, 'Liczba −2 oznacza podwojenie długości i zmianę zwrotu wektora.'],
      ['Który wektor odpowiada wartości własnej 1 dla macierzy z lekcji?' + eq(mat([[2,1],[1,2]])), ['(1, 1)','(0, 0)','(3, −3)'], 2, 'Szukasz niezerowego wektora spełniającego x + y = 0. Mnożenie daje (3, −3).'],
      ['Jakie wartości własne ma ta macierz diagonalna?' + eq(mat([[4,0],[0,2]])), ['4 i 2','4 i 0','8 i 6'], 0, 'Równanie (4 − λ)(2 − λ) = 0 ma pierwiastki 4 i 2.']
    ]
  }
)
