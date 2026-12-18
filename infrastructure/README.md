# Math Foundations na AWS

Kurs na GitHub Pages działa samodzielnie. Ten opcjonalny backend dodaje logowanie e-mailem, synchronizację postępów i panel ze zbiorczymi statystykami z ostatnich 30 dni. Samo opublikowanie plików w repozytorium nie tworzy żadnych zasobów AWS.

## Pierwsze uruchomienie

Wybierz jedną metodę. Na swoim **prywatnym koncie AWS** sprawdź region i ustaw [alert kosztowy](https://console.aws.amazon.com/billing/home#/budgets). Domyślna propozycja to Frankfurt (`eu-central-1`). Alert ostrzega o wydatkach, ale ich nie blokuje.

### Metoda A · CloudShell lub terminal

Potrzebujesz Pythona 3.8 lub nowszego, Git i AWS CLI v2 z aktywną sesją. W [CloudShell](https://console.aws.amazon.com/cloudshell/home?region=eu-central-1) korzystasz z sesji bieżącego konta. Lokalnie możesz wcześniej wybrać właściwy profil przez `AWS_PROFILE`. W obu przypadkach sprawdź tożsamość w konsoli i wpisz poniżej **oczekiwany numer prywatnego konta AWS** bez myślników. Nie kopiuj numeru automatycznie z STS.

```bash
git clone https://github.com/robert-lukowski/MATH.git
cd MATH
python3 infrastructure/deploy.py --account 123456789012
```

Ostatnie polecenie **tworzy lub aktualizuje** stos `math-foundations` i jego rolę IAM. Skrypt porównuje wynik `sts get-caller-identity` z podanym numerem. Po wdrożeniu wypisuje publiczną konfigurację oraz zastępuje lokalny plik `config.js`. Nie publikuje zmian na GitHubie. W CloudShell skopiuj wiersz zaczynający się od `window.MF_CONFIG` do [config.js](../config.js) w repozytorium i zapisz zmianę. Przejdź do sekcji „Test logowania”.

- Domyślny region to `eu-central-1`. Zmienisz go przez `--region`. Zmiana regionu tworzy osobny stos.
- Jeśli masz już własną domenę, dodaj np. `--site-url https://math.example.org/`. Skrypt sam wyliczy `SiteOrigin`. Bez tej opcji nowe wdrożenie używa GitHub Pages, a aktualizacja zachowuje obecny adres.
- Skrypt za każdym razem zapisuje konfigurację z wyłączoną analityką. Opcja `--analytics` udostępnia użytkownikom wybór udziału w statystykach.
- Przed użyciem przejrzyj [deploy.py](deploy.py) i [szablon](math-foundations.yaml). Szczegóły działania poleceń opisano w instrukcjach AWS [deploy](https://docs.aws.amazon.com/cli/latest/reference/cloudformation/deploy.html) i [get-caller-identity](https://docs.aws.amazon.com/cli/latest/reference/sts/get-caller-identity.html).

### Metoda B · Konsola CloudFormation

1. Pobierz [math-foundations.yaml](math-foundations.yaml) przez **Download raw file**. Szablon zawiera kod funkcji Lambda. Zajrzyj do pliku przed wdrożeniem.
2. W [CloudFormation we Frankfurcie](https://eu-central-1.console.aws.amazon.com/cloudformation/home?region=eu-central-1#/stacks/create/template) wybierz **Create stack → With new resources (standard) → Choose an existing template → Upload a template file**. Wskaż pobrany plik. Konsola sama zapisze go w S3 na Twoim koncie.
3. Nazwij stos `math-foundations`. Dla obecnej strony zostaw oba parametry bez zmian. Przejdź do podsumowania i sprawdź zasoby. Szablon tworzy jedną rolę IAM dla Lambdy. Zaznacz potwierdzenie utworzenia roli i wybierz **Submit**.
4. Po `CREATE_COMPLETE` otwórz **Outputs** i skopiuj całą wartość `FrontendConfig`. Wklej ją jako zawartość głównego pliku [config.js](../config.js) w repozytorium i zapisz zmianę. Zawiera publiczne adresy i identyfikatory. **Nigdy nie umieszczaj tam kluczy AWS, haseł, tokenów ani sekretu klienta.**

### Test logowania

Po publikacji otwórz kurs pod dokładnym adresem `SiteUrl`. Kliknij licznik postępu → **Zaloguj się lub załóż konto**. Utwórz konto i potwierdź kod z e-maila. Zrób quiz. W prywatnym oknie zaloguj się na to samo konto i sprawdź, czy widać postęp. Osobne konto powinno mieć własne wyniki. Wyniki gościa przeniesiesz na wybrane konto przyciskiem **Dodaj wyniki gościa**.

### Adresy

| Parametr | Obecna strona | Przykład na własnej subdomenie |
| --- | --- | --- |
| `SiteUrl` | `https://robert-lukowski.github.io/MATH/` | `https://math.example.org/` |
| `SiteOrigin` | `https://robert-lukowski.github.io` | `https://math.example.org` |

Wpisz tę samą domenę w obu polach. `SiteUrl` jest pełnym adresem katalogu strony, z końcowym ukośnikiem i bez `?` ani `#`. `SiteOrigin` zawiera tylko protokół i nazwę hosta. Przy zmianie adresu zaktualizuj oba pola w **tym samym** stosie i ponownie sprawdź wynik `FrontendConfig`.

Przed włączeniem logowania na domenie `github.io` sprawdź, czy ufasz wszystkim stronom na tym samym hoście. Ścieżki różnych projektów pod `robert-lukowski.github.io` mają wspólne pochodzenie w przeglądarce. Oddzielna subdomena kursu izoluje jego pamięć lokalną od pozostałych projektów. Postęp zapisany tylko lokalnie nie przeniesie się automatycznie po zmianie domeny.

## Panel i statystyki

1. W **Cognito → User pools** wybierz pulę według `UserPoolId` z Outputs. W **Groups → Admins** dodaj tylko swoje zweryfikowane konto. Grupa służy wyłącznie do odczytu zbiorczych statystyk w aplikacji.
2. Wyloguj się i zaloguj ponownie, żeby pobrać token z nową grupą. Kliknij licznik postępu → **Raport administratora**. Zwykłe konto powinno dostać odpowiedź `403` na `GET /stats`.
3. Po sprawdzeniu informacji o prywatności i ustawień zgody zmień `"analyticsEnabled":false` na `"analyticsEnabled":true` w `config.js` i opublikuj. Sprawdź wysyłkę po wyrażeniu zgody w przeglądarce ucznia. Bez zebranych zdarzeń panel będzie pokazywał zera.

**Wizytę liczymy raz na sesję karty przeglądarki.** Jedna osoba może mieć wiele wizyt. Panel sumuje nadesłane wizyty, otwarcia i ukończenia lekcji, egzaminy oraz punkty. Liczby zależą od zgody, blokad w przeglądarce i jakości połączenia. Publiczny endpoint można wywołać również poza aplikacją, więc dane mają charakter orientacyjny. Nie wykorzystuj ich do oceniania studentów.

| Dane | Miejsce i okres przechowywania |
| --- | --- |
| Konto i adres e-mail | Cognito do usunięcia konta lub puli |
| Postęp, ostatnia lekcja, wersja zapisu | DynamoDB pod identyfikatorem `sub` z Cognito, bez automatycznego terminu wygaśnięcia |
| Sumy dzienne według UTC | DynamoDB, TTL po 35 dniach od ostatniej aktualizacji danego dnia. Usuwanie przez TTL jest asynchroniczne |
| Logi funkcji | CloudWatch Logs, retencja 7 dni. Kod nie zapisuje treści żądań ani tokenów |

Usunięcie konta z Cognito nie usuwa automatycznie postępów z DynamoDB. Przed usunięciem konta odczytaj jego `sub`. W tabeli wskazanej przez zasób `Records` usuń osobno rekord `pk = USER#<sub>` i `sk = MATRICES`, gdy chcesz usunąć dane tego konta.

## Zakres i ograniczenia

- Cognito Lite obsługuje logowanie przez e-mail i klasyczny Hosted UI. Klient przeglądarkowy korzysta z OAuth code + PKCE. Domyślna wysyłka kodów ma niskie [limity Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/quotas.html). Sprawdź je przed większą falą rejestracji.
- HTTP API przyjmuje token dostępu dla odczytu i zapisu postępów oraz odczytu statystyk. Lambda rozpoznaje konto po `sub` z autoryzatora. Przy synchronizacji zachowuje najwyższy wynik każdego quizu.
- `POST /events` jest publiczny od chwili wdrożenia. Przełącznik analityki steruje aplikacją w przeglądarce. Endpoint ma walidację, kontrolę nagłówka `Origin` i docelowy limit 2 żądań na sekundę z chwilowym wzrostem do 6. Pozostałe trasy mają limit 5 na sekundę z chwilowym wzrostem do 12. [Limity API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html) mogą być chwilowo przekroczone. Nie zapewniają limitu wydatków.
- Stos uruchamia usługi rozliczane według użycia. Przed publikacją dla większej grupy przejrzyj ceny, limity rejestracji i monitorowanie w swoim koncie. Sprawdź także dane wymagane w informacji o prywatności.
- Powrót do trybu lokalnego wymaga przywrócenia konfiguracji bez adresu API i ponownej publikacji. Samo wyłączenie frontendu pozostawia usługi AWS aktywne. **Delete stack** usuwa m.in. pulę użytkowników i logi. Po poprawnym utworzeniu stosu tabela DynamoDB pozostaje przy usunięciu stosu i może nadal generować koszty. W S3 zostaje też kopia przesłanego szablonu. Przed usuwaniem zabezpiecz potrzebne dane.

## Opcjonalna zmiana hostingu

Jeśli chcesz użyć [Amplify Hosting](https://docs.aws.amazon.com/amplify/latest/userguide/getting-started.html), podłącz repozytorium GitHub `robert-lukowski/MATH` i gałąź `main`. Sprawdź statyczne pliki publikowane przez Amplify oraz testowy adres HTTPS. Przy przełączeniu na ten adres lub własną domenę zaktualizuj `SiteUrl` i `SiteOrigin`. Obecne wdrożenie CloudFormation nie zmienia wpisów DNS ani hostingu.
