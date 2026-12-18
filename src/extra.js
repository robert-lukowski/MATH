{
  const A = mat([[1, 2, 1], [1, 2, 2]])
  const P = mat([[1, 1], [1, 2]])
  const invP = mat([[2, -1], [-1, 1]])
  const M = mat([[1, 1], [-2, 4]])
  const col = (...values) => mat(values.map(x => [x]))
  const u = col(1, 1), w = col(1, 2), v = col(4, 7)

  lessons.push({
    id: 'jednorodne',
    name: 'Układ jednorodny i jądro',
    intro: 'Sprawdź, które wektory macierz A przekształca w wektor zerowy.',
    rule: 'Jądro A to zbiór rozwiązań Ax = 0. Jego wymiar to liczba kolumn A minus rząd A.',
    steps: [
      ['Ustaw zera po prawej',
        'W układzie jednorodnym wszystkie wyrazy wolne są równe zero. Rozwiązanie (0, 0, 0) mamy od razu, ale poszukamy też innych.',
        eq(A, col('x', 'y', 'z'), '=', col(0, 0)) +
        eq('x + 2y + z = 0') + eq('x + 2y + 2z = 0')],
      ['Odejmij równania',
        'Odejmij pierwszy wiersz od drugiego. W drugim równaniu zostaje samo z, więc z = 0.',
        eq('W₂ ← W₂ − W₁') +
        eq(mat([[1, 2, 1, 0], [1, 2, 2, 0]], [], 3), '→',
           mat([[1, 2, 1, 0], [0, 0, 1, 0]], [[1, 2]], 3))],
      ['Wybierz parametr',
        'Po podstawieniu z = 0 mamy jedno równanie z dwiema niewiadomymi. Możesz wybrać dowolną liczbę rzeczywistą t jako y, a wtedy x jest już wyznaczone.',
        eq('x + 2y = 0') + eq('y = t', '⇒', 'x = −2t')],
      ['Wyznacz bazę jądra',
        'Wyciągnij t przed wektor. Każde rozwiązanie jest wielokrotnością jednego niezerowego wektora, więc sam ten wektor tworzy bazę jądra.',
        eq(col('x', 'y', 'z'), '=', col('−2t', 't', 0), '=', 't', col(-2, 1, 0)) +
        eq('dim ker A = 3 − 2 = 1')],
      ['Sprawdź wynik',
        'Wybierz t = 2 i pomnóż macierz przez otrzymany wektor. Każdy z dwóch wierszy daje zero.',
        eq(A, col(-4, 2, 0), '=', col('−4 + 4 + 0', '−4 + 4 + 0'), '=', col(0, 0))]
    ],
    tip: 'Wektor zerowy zawsze należy do jądra, ale nigdy nie wchodzi do jego bazy. Jeśli jądro zawiera tylko zero, bazą jest zbiór pusty.',
    questions: [
      ['Macierz ma 5 kolumn i rząd 3. Ile parametrów swobodnych ma układ jednorodny?',
        ['3', '2', '5'], 1, 'Każda z trzech kolumn wiodących wyznacza jedną zmienną. Pozostają 5 − 3 = 2 zmienne swobodne.'],
      ['Który wektor należy do jądra tej macierzy?' + eq(A),
        ['(2, 1, 0)', '(0, 0, 1)', '(2, −1, 0)'], 2, 'Oba iloczyny wiersza przez wektor dają 2 + 2 · (−1) + 0 = 0. To rozwiązanie dla t = −1.'],
      ['Macierz kwadratowa A ma wyznacznik 7. Ile rozwiązań ma układ Ax = 0?',
        ['Jedno', 'Żadnego', 'Nieskończenie wiele'], 0, 'Macierz jest odwracalna. Po pomnożeniu obu stron przez A⁻¹ zostaje x = 0.']
    ]
  }, {
    id: 'baza',
    name: 'Baza kolumn i obraz',
    intro: 'Ustal, które kolumny wystarczą do zbudowania każdego możliwego wyniku mnożenia przez A.',
    rule: 'Obraz A składa się ze wszystkich kombinacji liniowych jej kolumn. Liczba wektorów w bazie obrazu to rząd A.',
    steps: [
      ['Rozpisz iloczyn na kolumny',
        'Wynik mnożenia to suma kolumn pomnożonych przez odpowiednie współrzędne wektora. Taka suma nazywa się kombinacją liniową.',
        eq(A, col('x', 'y', 'z'), '=', 'x', u, '+', 'y', col(2, 2), '+', 'z', w)],
      ['Znajdź zależność',
        'Druga kolumna to dwukrotność pierwszej. Każdą sumę tych dwóch kolumn z dowolnymi współczynnikami da się zapisać za pomocą samej pierwszej.',
        eq(col(2, 2), '=', '2', u) + eq('x', u, '+', 'y', col(2, 2), '=', '(x + 2y)', u)],
      ['Znajdź kolumny wiodące',
        'Odejmij pierwszy wiersz od drugiego. Pierwsze niezerowe liczby w kolejnych wierszach postaci schodkowej wskazują kolumny 1 i 3.',
        eq(A, '→', mat([[1, 2, 1], [0, 0, 1]], [[0, 0], [1, 2]]))],
      ['Wróć do macierzy A',
        'Wybierz kolumny 1 i 3 z pierwotnej macierzy. Są niezależne, bo żadna nie jest wielokrotnością drugiej, a razem tworzą bazę całej płaszczyzny ℝ².',
        eq(mat([[1, 2, 1], [1, 2, 2]], [[0, 0], [1, 0], [0, 2], [1, 2]]), '→', u, w) +
        eq('dim im A = 2')],
      ['Zbuduj konkretny wynik',
        'Aby otrzymać wektor (4, 7), wystarczy wziąć pierwszą kolumnę raz, a trzecią trzy razy. Współczynnik przy drugiej kolumnie ustawiamy na zero.',
        eq(A, col(1, 0, 3), '=', u, '+', '3', w, '=', v)]
    ],
    tip: 'Operacje na wierszach pomagają znaleźć numery kolumn wiodących. Ich wartości do bazy obrazu przepisuj zawsze z macierzy wyjściowej.',
    questions: [
      ['Które kolumny tworzą bazę obrazu tej macierzy?' + eq(mat([[1, 3, 0], [0, 0, 2]])),
        ['Pierwsza i druga', 'Tylko druga', 'Pierwsza i trzecia'], 2, 'Druga to trzykrotność pierwszej. Pierwsza i trzecia wskazują dwa niezależne kierunki na płaszczyźnie.'],
      ['Macierz o wymiarach 3 × 5 ma rząd 2. Ile wektorów ma baza jej obrazu?',
        ['2', '3', '5'], 0, 'Wymiar obrazu jest równy rzędowi macierzy. Każda baza ma dokładnie tyle wektorów, ile wynosi wymiar przestrzeni.'],
      ['Który wektor można otrzymać, mnożąc tę macierz przez wektor kolumnowy?' + eq(mat([[1, 2], [3, 6]])),
        ['(1, 2)', '(2, 6)', '(3, 1)'], 1, 'Obie kolumny są wielokrotnościami (1, 3). Druga współrzędna wyniku to pierwsza pomnożona przez trzy.']
    ]
  }, {
    id: 'zmiana',
    name: 'Zmiana bazy',
    intro: 'Opisz ten sam wektor za pomocą dwóch różnych par kierunków na płaszczyźnie.',
    rule: 'Zapis [v]ᴮ oznacza współrzędne v w bazie B. Gdy P zawiera wektory tej bazy w kolumnach, v = P[v]ᴮ oraz [v]ᴮ = P⁻¹v.',
    steps: [
      ['Zbuduj macierz bazy',
        'Ułóż wektory bazy B w kolumnach P, zachowując ich kolejność. Wyznacznik 1 potwierdza, że tworzą bazę płaszczyzny.',
        eq('u =', u, 'w =', w, 'P =', P) + eq('det P = 1 · 2 − 1 · 1 = 1')],
      ['Ustal, czego szukasz',
        'Współrzędne [v]ᴮ mówią, ile razy użyć u i w, żeby otrzymać wektor v = (4, 7). Oznacz te liczby przez a i b.',
        eq('a', u, '+', 'b', w, '=', v) + eq('a + b = 4', 'a + 2b = 7')],
      ['Oblicz nowe współrzędne',
        'Odejmij pierwsze równanie od drugiego, a dostaniesz b = 3. Teraz a = 4 − 3 = 1, co możesz też policzyć przez macierz odwrotną.',
        eq('[v]ᴮ = P⁻¹v') + eq(invP, v, '=', col('8 − 7', '−4 + 7'), '=', col(1, 3))],
      ['Wróć do bazy standardowej',
        'Pomnóż P przez kolumnę nowych współrzędnych. Otrzymasz z powrotem (4, 7), choć w bazie B ten sam wektor ma zapis (1, 3).',
        eq(P, col(1, 3), '=', col('1 + 3', '1 + 6'), '=', v)]
    ],
    tip: 'Kolejność wektorów w bazie ma znaczenie. Po zamianie miejscami u i w współrzędne tego samego wektora zmienią się z (1, 3) na (3, 1).',
    questions: [
      ['Kolumny P to wektory bazy B. Jak obliczysz współrzędne standardowe v, znając [v]ᴮ?',
        ['P⁻¹[v]ᴮ', 'P[v]ᴮ', 'Pᵀ[v]ᴮ'], 1, 'Mnożenie przez P sumuje jej kolumny ze współczynnikami podanymi w [v]ᴮ.'],
      ['Jakie są standardowe współrzędne wektora?' + eq('P =', P, '[v]ᴮ =', col(2, -1)),
        ['(1, 0)', '(0, 1)', '(2, −1)'], 0, 'Wystarczy policzyć 2 · (1, 1) − (1, 2) = (1, 0).'],
      ['Jakie są współrzędne v w bazie B?' + eq('P =', mat([[2, 0], [0, 3]]), 'v =', col(8, 6)),
        ['(8, 6)', '(16, 18)', '(4, 2)'], 2, 'Rozwiąż 2a = 8 oraz 3b = 6. Pierwszego wektora bazy potrzeba cztery razy, drugiego dwa.']
    ]
  }, {
    id: 'diagonalizacja',
    name: 'Diagonalizacja i potęgi',
    intro: 'Wykorzystaj bazę wektorów własnych, żeby obliczyć trzecią potęgę macierzy.',
    rule: 'Jeżeli A = PDP⁻¹ i D jest diagonalna, to Aⁿ = PDⁿP⁻¹ dla każdej dodatniej liczby całkowitej n.',
    steps: [
      ['Znajdź wartości własne',
        'Odejmij λ od obu liczb na przekątnej A i przyrównaj wyznacznik do zera. Pierwiastkami wielomianu są 2 i 3.',
        eq('A =', M) + eq('det(A − λI) = (1 − λ)(4 − λ) + 2') + eq('λ² − 5λ + 6 = (λ − 2)(λ − 3)')],
      ['Znajdź kierunki własne',
        'Pierwszy wiersz równania Av = λv daje y = (λ − 1)x. Wybierz x = 1 i sprawdź oba otrzymane wektory przez mnożenie.',
        eq(M, u, '=', col(2, 2), '=', '2', u) +
        eq(M, w, '=', col(3, 6), '=', '3', w)],
      ['Zbuduj P i D',
        'Wstaw wektory własne do P, a ich wartości własne na przekątną D w tej samej kolejności. Ponieważ det P = 1, macierz P ma odwrotność.',
        eq('P =', P, 'D =', mat([[2, 0], [0, 3]]), 'P⁻¹ =', invP) +
        eq('AP = PD', '⇒', 'A = PDP⁻¹')],
      ['Skróć iloczyn',
        'W iloczynie trzech kopii A sąsiadujące P⁻¹ i P dają macierz jednostkową. Wystarczy podnieść do trzeciej potęgi liczby na przekątnej D.',
        eq('A³ = PD(P⁻¹P)D(P⁻¹P)DP⁻¹') + eq('A³ = PD³P⁻¹') +
        eq('D³ =', mat([['2³', 0], [0, '3³']]), '=', mat([[8, 0], [0, 27]]))],
      ['Pomnóż macierze',
        'Najpierw pomnóż pierwszą kolumnę P przez 8, a drugą przez 27. Następnie pomnóż otrzymaną macierz z prawej strony przez P⁻¹.',
        eq('PD³ =', mat([[8, 27], [8, 54]])) +
        eq('A³ =', mat([[8, 27], [8, 54]]), invP, '=', mat([[-11, 19], [-38, 46]]))]
    ],
    tip: 'Dla macierzy n × n potrzebujesz n liniowo niezależnych wektorów własnych. Przy powtarzającej się wartości własnej sprawdź, czy można znaleźć ich wystarczająco dużo.',
    questions: [
      ['Kolumny P to kolejno wektory własne dla λ = 5 i λ = −2. Co wpiszesz na przekątną D?',
        ['−2, 5', '5, 2', '5, −2'], 2, 'Każda wartość własna musi być na tej samej pozycji co odpowiadający jej wektor w P.'],
      ['Jakie liczby znajdą się na przekątnej D⁴?' + eq('D =', mat([[-2, 0], [0, 3]])),
        ['16, 81', '−8, 12', '−16, 81'], 0, 'Potęgujemy każdą liczbę na przekątnej. Mamy (−2)⁴ = 16 oraz 3⁴ = 81.'],
      ['Macierz 3 × 3 ma tylko dwa liniowo niezależne wektory własne w ℝ³. Czy można ją zdiagonalizować nad ℝ?',
        ['Tak, zawsze', 'Nie', 'Tak, gdy det A ≠ 0'], 1, 'Do zbudowania odwracalnej macierzy P potrzeba trzech niezależnych kolumn będących wektorami własnymi.']
    ]
  })
}
