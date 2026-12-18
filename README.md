# Math Foundations

**[Otwórz kurs macierzy](https://robert-lukowski.github.io/MATH/)**

Pierwszy kurs to **Matematyka I · Macierze**. Każda z 26 lekcji po polsku zawiera interaktywny model 3D. Całość obejmuje 128 kroków i 78 pytań z wyjaśnieniami. Wybierz lekcję z planu albo wpisz w wyszukiwarce np. „Sarrus”. Kliknij **Kopiuj link do lekcji**, żeby wysłać komuś konkretny temat.

## Plan kursu

1. [Podstawy i działania](https://robert-lukowski.github.io/MATH/#modul-1) — wymiary, indeksy, rodzaje macierzy, dodawanie, odejmowanie, mnożenie przez skalar, transpozycja, iloczyn i potęgi.
2. [Wyznaczniki i odwrotność](https://robert-lukowski.github.io/MATH/#modul-2) — wyznacznik 2 × 2, reguła Sarrusa, własności wyznacznika, rozwinięcie Laplace’a, macierz odwrotna i dołączona.
3. [Układy równań](https://robert-lukowski.github.io/MATH/#modul-3) — eliminacja Gaussa, rząd, twierdzenie Kroneckera–Capellego, reguła Cramera, metoda Gaussa–Jordana i równania macierzowe.
4. [Bazy i wartości własne](https://robert-lukowski.github.io/MATH/#modul-4) — układ jednorodny, jądro, obraz, zmiana bazy, wartości i wektory własne, diagonalizacja.
5. [Modele 3D](https://robert-lukowski.github.io/MATH/#modul-5) — [mnożenie macierzy](https://robert-lukowski.github.io/MATH/#macierze), [płaszczyzny w metodzie Gaussa](https://robert-lukowski.github.io/MATH/#gauss) i [wyznacznik jako skala objętości ze znakiem](https://robert-lukowski.github.io/MATH/#wyznacznik). Obracaj model palcem, myszą lub strzałkami. Wybierz krok i naciśnij **Odtwórz**, aby powtórzyć animację.

W lekcjach 1–23 wybierz **Model 3D** nad opisem, np. w [mnożeniu](https://robert-lukowski.github.io/MATH/#mnozenie) kliknij pole wyniku, a w [rzędzie macierzy](https://robert-lukowski.github.io/MATH/#rzad) przesuń suwak. W ostatnich trzech lekcjach model prowadzi przez całą animację.

Na dole [strony głównej](https://robert-lukowski.github.io/MATH/) znajdziesz dwie zapowiedzi z suwakami. W **Matematyce II** możesz zbadać styczną do paraboli, a w **Matematyce dyskretnej** zobaczyć, jak liczba krawędzi grafu wpływa na stopnie wierzchołków. Pełne kursy są planowane.

## Samodzielna nauka

- **Zadanie dnia** na stronie głównej pozwala rozwiązać to samo zadanie w grupie. Data pochodzi z zegara urządzenia.
- [Moje postępy](https://robert-lukowski.github.io/MATH/#postepy) pokazują ukończone moduły, serię dni nauki, trafność pierwszych odpowiedzi, zalecane powtórki i ostatnie egzaminy. Wybierz wynik, żeby odtworzyć zestaw.

- [Kalkulator](https://robert-lukowski.github.io/MATH/#kalkulator) wykonuje 10 działań i pokazuje kolejne obliczenia dla macierzy do 4 × 4. Wpisuj liczby całkowite, ułamki lub liczby dziesiętne. W obliczeniach zachowuje dokładne ułamki.
- [Tablica Gaussa](https://robert-lukowski.github.io/MATH/#tablica) pozwala samodzielnie wybierać operacje na wierszach, cofać ruchy i korzystać z podpowiedzi. Na start dostajesz układ z animacji.
- [Trening](https://robert-lukowski.github.io/MATH/#trening) generuje zadania z 13 tematów. Wpisz wynik, sprawdź zaznaczone pola i porównaj swoje rachunki z rozwiązaniem.
- [Próbny egzamin](https://robert-lukowski.github.io/MATH/#egzamin) zawiera 10 zadań. Na koniec możesz poprawić błędne odpowiedzi. **Kopiuj link do zestawu** udostępnia grupie te same zadania bez odpowiedzi. [Przykładowy wspólny zestaw](https://robert-lukowski.github.io/MATH/?zestaw=2027#egzamin).
- [Karta wzorów](https://robert-lukowski.github.io/MATH/#wzory) prowadzi do przykładów. Możesz ją wydrukować na A4 lub zapisać jako PDF.

## Postęp i wersja offline

Trzy poprawne odpowiedzi w quizie zaliczają lekcję. Postęp w quizach i ostatnia lekcja zapisują się w lokalnej pamięci przeglądarki. Pola kalkulatora, tablicy, treningu i niezakończonego egzaminu pozostają do odświeżenia strony. Link do zestawu odtwarza pytania w tej samej wersji generatora.

W trybie gościa dziennik w przeglądarce obejmuje do 200 prób, 20 wyników egzaminu i 366 dni aktywności. **Moje postępy → Pobierz kopię** zapisuje wyniki i dziennik w pliku JSON. **Wczytaj kopię** pozwala je przenieść między domenami i urządzeniami. Import zachowuje lepszy wynik każdego quizu i po potwierdzeniu zastępuje dziennik kopią. Plik jest prywatny. Przed zmianą domeny pobierz kopię ze starego adresu.

[Pobierz ZIP](https://github.com/robert-lukowski/MATH/archive/refs/heads/main.zip), rozpakuj archiwum i otwórz `index.html` w nowoczesnej przeglądarce z włączonym JavaScriptem. Strona działa bez instalacji i zewnętrznych bibliotek. Kopiowanie publicznych linków jest dostępne w wersji online. Dostępność zapisu postępu przy otwieraniu pliku lokalnie zależy od przeglądarki.

## Opcjonalne konto i statystyki

Domyślnie strona działa na GitHub Pages bez kont i bez wysyłania statystyk do AWS. [Instrukcja uruchomienia AWS](infrastructure/README.md) opisuje wdrożenie z CloudShell oraz alternatywnie przez konsolę CloudFormation. [Kompletny szablon](infrastructure/math-foundations.yaml) zawiera funkcję Lambda. Wdrożenie może generować koszty.

Po konfiguracji otwórz licznik lekcji w nagłówku, żeby się zalogować. Konto synchronizuje wyniki quizów i ostatnią lekcję. Wyniki gościa można dołączyć na życzenie. Dziennik ćwiczeń zalogowanego użytkownika jest ograniczony do sesji na stronie. Przed odświeżeniem, wylogowaniem lub wygaśnięciem sesji można pobrać kopię.

Raport administratora pokazuje wizyty, szacunkowy zasięg, otwarcia i ukończenia lekcji oraz wyniki egzaminów po włączeniu analityki i zgodzie użytkowników. Własną domenę i [Amplify Hosting](amplify.yml) można podłączyć osobno.

## Rozwój i sprawdzanie zmian

Kod źródłowy jest w [src](src). Edytuj moduły i uruchom poniższe polecenia w katalogu repozytorium. Do budowania wystarczy Python 3. Testy klienta wymagają Node.js 20 lub nowszego, test całej strony wymaga także Chrome lub Chromium.

```bash
python3 build.py
python3 build.py --check
python3 -m unittest discover -s tests
node --test tests/*.test.cjs
python3 tests/browser.py
```

Dołącz do commitu wygenerowane `index.html` i `infrastructure/math-foundations.yaml`. Wersja `python3 build.py --dist` tworzy w `dist/` tylko stronę i publiczną konfigurację dla Amplify. W `config.js` nie wolno umieszczać sekretów, kluczy ani tokenów.

Przy dodawaniu lekcji zachowaj istniejące identyfikatory w `src/app.js`. Dodaj obiekt do `lessons`, przypisz grupę, trzy pytania, model i odpowiedni identyfikator w `infrastructure/handler.py`. Zaktualizuj liczby w opisach i testach. Testy używają osobnej kopii strony, bez konfiguracji chmury.
