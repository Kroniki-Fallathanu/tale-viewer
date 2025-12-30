# Tale Viewer

Przeglądarka eksportowanych opowieści z platformy Hexah, zbudowana w Next.js z eksportem statycznym.

## Struktura projektu

```
tale-viewer/
├── app/
│   ├── components/          # Komponenty React
│   │   ├── Header.tsx
│   │   ├── InitialScreen.tsx
│   │   ├── LoadingScreen.tsx
│   │   ├── TaleListView.tsx
│   │   ├── TaleDetailView.tsx
│   │   ├── Filters.tsx
│   │   └── ScrollToTop.tsx
│   ├── hooks/               # Custom hooks
│   │   ├── useTales.ts      # Hook do zarządzania stanem opowieści
│   │   └── useFilters.ts    # Hook do filtrowania opowieści
│   ├── types/               # Typy TypeScript
│   │   └── index.ts
│   ├── globals.css          # Globalne style
│   ├── layout.tsx           # Layout aplikacji
│   └── page.tsx             # Główna strona
├── next.config.ts           # Konfiguracja Next.js (static export)
└── package.json
```

## Funkcjonalności

- ✅ Wczytywanie opowieści z pliku ZIP (przeglądarka + Tauri)
- ✅ Przechowywanie danych w localStorage
- ✅ Nadpisywanie istniejących danych przy kolejnych wczytaniach
- ✅ Wyświetlanie listy opowieści
- ✅ Wyświetlanie szczegółów opowieści (posty, członkowie, tagi, MG, summary, characterTaleHistories, offtop)
- ✅ Filtry (tagi, MG, status)
- ✅ Wyszukiwanie po tytule
- ✅ Obsługa Tauri dla desktop app
- ✅ Przycisk "Scroll to Top"
- ✅ Responsywny layout z filtrami po lewej, listą po prawej
- ✅ Regulacja szerokości wyświetlania opowieści

## Rozwój

```bash
# Instalacja zależności
npm install

# Development
npm run dev

# Build statyczny
npm run build

# Eksport statyczny (out/)
npm run build
```

## Użycie

1. Zbuduj aplikację: `npm run build`
2. Pliki statyczne będą w folderze `out/`
3. Możesz je hostować na dowolnym serwerze statycznym lub użyć z Tauri

## Integracja z Tauri

Aplikacja jest już skonfigurowana z Tauri! Zobacz `TAURI_SETUP.md` dla szczegółów.

### Szybki start z Tauri

```bash
# Development
npm run dev        # W terminalu 1 - Next.js
npm run tauri:dev  # W terminalu 2 - Tauri

# Build
npm run build      # Najpierw zbuduj Next.js
npm run tauri:build  # Potem zbuduj Tauri
```

Konfiguracja Tauri znajduje się w `src-tauri/` i automatycznie używa folderu `out/` z Next.js.

### Wymagania dla Windows

Aplikacja na Windows wymaga **Microsoft WebView2 Runtime**. 

**Automatyczna instalacja:**
- Aplikacja automatycznie zainstaluje WebView2 przy pierwszym uruchomieniu (jeśli używasz instalatora MSI/NSIS)

**Ręczna instalacja (jeśli używasz przenośnego .exe):**
1. Pobierz WebView2 Runtime: https://go.microsoft.com/fwlink/p/?LinkId=2124703
2. Zainstaluj WebView2 Runtime
3. Uruchom aplikację ponownie

**Uwaga:** Jeśli używasz przenośnego pliku `.exe` (z flagą `--no-bundle`), musisz ręcznie zainstalować WebView2 Runtime przed uruchomieniem aplikacji.

## Budowanie z GitHub Actions

Aplikacja może być automatycznie budowana na GitHub Actions dla Windows i Linux.

### Automatyczne buildy

Workflow są skonfigurowane w `.github/workflows/`:
- **`build-windows.yml`** - buduje instalator Windows (.exe) z automatyczną instalacją WebView2
- **`build-linux.yml`** - buduje pakiety Linux (.deb, .rpm, .AppImage)

### Uruchomienie builda

1. **Automatycznie** - przy pushu do `main` lub `release/**` branchy
2. **Ręcznie** - w zakładce "Actions" w GitHub, wybierz workflow i kliknij "Run workflow"
3. **Przy tagach** - przy pushu tagu `v*` (np. `v1.0.0`)

### Pobieranie artefaktów

Po zakończeniu builda:
1. Przejdź do zakładki "Actions" w GitHub
2. Wybierz zakończony workflow
3. W sekcji "Artifacts" pobierz:
   - **Windows**: `tale-viewer-windows-installer` (instalator .exe) lub `tale-viewer-windows-exe` (przenośny .exe)
   - **Linux**: `tale-viewer-linux` (wszystkie pakiety)

### Wymagania dla GitHub Actions

- Repozytorium musi być na GitHub
- Workflow są gotowe do użycia - nie wymagają dodatkowej konfiguracji

### Rozwiązywanie problemów z Windows Defender

Windows Defender może blokować instalację lub uruchomienie aplikacji, ponieważ nie jest ona podpisana cyfrowo. Oto sposoby rozwiązania tego problemu:

#### Metoda 1: Dodanie wyjątku w Windows Defender (zalecane dla użytkowników)

1. **Otwórz Windows Security:**
   - Naciśnij `Win + I` i przejdź do **Update & Security** → **Windows Security**
   - Lub wyszukaj "Windows Security" w menu Start

2. **Dodaj wyjątek:**
   - Kliknij **Virus & threat protection**
   - Przewiń w dół i kliknij **Manage settings** (Zarządzaj ustawieniami)
   - Przewiń do sekcji **Exclusions** (Wykluczenia)
   - Kliknij **Add or remove exclusions** (Dodaj lub usuń wykluczenia)
   - Kliknij **Add an exclusion** → **Folder** (lub **File** dla pojedynczego pliku)
   - Wybierz folder zawierający aplikację lub sam plik `.exe`

3. **Alternatywnie - przez PowerShell (jako Administrator):**
   ```powershell
   Add-MpPreference -ExclusionPath "C:\ścieżka\do\aplikacji"
   ```

#### Metoda 2: Tymczasowe wyłączenie ochrony w czasie rzeczywistym (niezalecane)

⚠️ **Uwaga:** Ta metoda obniża bezpieczeństwo systemu. Używaj tylko w ostateczności.

1. Otwórz Windows Security
2. Przejdź do **Virus & threat protection**
3. Kliknij **Manage settings**
4. Tymczasowo wyłącz **Real-time protection**
5. Zainstaluj/uruchom aplikację
6. **Pamiętaj, aby ponownie włączyć ochronę!**

#### Metoda 3: Podpis cyfrowy aplikacji (dla deweloperów)

Aplikacja jest skonfigurowana do automatycznego podpisywania certyfikatem cyfrowym podczas budowania. To najlepsze rozwiązanie, które eliminuje problemy z Windows Defender.

##### Uzyskanie certyfikatu

1. **Certyfikat z zaufanego urzędu certyfikacji (zalecane):**
   - DigiCert, Sectigo, GlobalSign - koszt ~$100-400/rok
   - Zapewnia pełne zaufanie Windows Defender i użytkowników
   - Certyfikat musi być typu "Code Signing Certificate"

2. **Certyfikat testowy (self-signed):**
   - Tylko do testów lokalnych
   - Nie będzie zaufany przez Windows Defender u innych użytkowników
   - Można utworzyć przez `New-SelfSignedCertificate` w PowerShell

##### Konfiguracja dla GitHub Actions

Aplikacja automatycznie używa certyfikatu podczas budowania w GitHub Actions, jeśli jest skonfigurowany:

1. **Przygotuj certyfikat:**
   - Eksportuj certyfikat do formatu PFX (z hasłem)
   - Konwertuj plik PFX do base64:
     ```powershell
     [Convert]::ToBase64String([IO.File]::ReadAllBytes("certificate.pfx"))
     ```

2. **Dodaj secrets w GitHub:**
   - Przejdź do Settings → Secrets and variables → Actions
   - Dodaj następujące secrets:
     - `WINDOWS_CERTIFICATE_PFX` - base64 zakodowany plik PFX
     - `WINDOWS_CERTIFICATE_PASSWORD` - hasło do certyfikatu PFX
   - Opcjonalnie: `WINDOWS_TIMESTAMP_URL` - URL serwera timestamp (domyślnie: `http://timestamp.digicert.com`)

3. **Automatyczne podpisywanie:**
   - Workflow automatycznie zaimportuje certyfikat i użyje go podczas budowania
   - Nie wymaga dodatkowej konfiguracji

##### Konfiguracja lokalna

Dla lokalnych buildów:

1. **Zaimportuj certyfikat do Windows Certificate Store:**
   ```powershell
   Import-PfxCertificate -FilePath "certificate.pfx" -CertStoreLocation Cert:\LocalMachine\My -Password (ConvertTo-SecureString -String "hasło" -Force -AsPlainText)
   ```

2. **Pobierz thumbprint certyfikatu:**
   ```powershell
   Get-ChildItem -Path Cert:\LocalMachine\My | Where-Object { $_.Subject -like "*Twoja Nazwa*" } | Select-Object Thumbprint
   ```

3. **Ustaw zmienną środowiskową przed buildem:**
   ```powershell
   $env:WINDOWS_CERTIFICATE_THUMBPRINT = "THUMBPRINT_CERTYFIKATU"
   $env:WINDOWS_TIMESTAMP_URL = "http://timestamp.digicert.com"
   npm run tauri:build:windows:installer
   ```

   Lub w bash/cmd:
   ```bash
   export WINDOWS_CERTIFICATE_THUMBPRINT="THUMBPRINT_CERTYFIKATU"
   export WINDOWS_TIMESTAMP_URL="http://timestamp.digicert.com"
   npm run tauri:build:windows:installer
   ```

##### Jak to działa

- Skrypt `scripts/setup-certificate.js` automatycznie konfiguruje `certificateThumbprint` w `tauri.conf.json` na podstawie zmiennej środowiskowej
- Tauri używa Windows Certificate Store do znalezienia certyfikatu po thumbprint
- Podczas budowania aplikacja i instalator są automatycznie podpisywane
- Timestamp URL zapewnia, że podpis pozostanie ważny nawet po wygaśnięciu certyfikatu

**Uwaga:** Certyfikaty z zaufanych urzędów certyfikacji są płatne, ale zapewniają, że aplikacja nie będzie blokowana przez Windows Defender i będzie zaufana przez użytkowników.

## Zalety nowej struktury

- **Łatwiejsze utrzymanie** - kod podzielony na komponenty
- **TypeScript** - pełne typowanie i bezpieczeństwo typów
- **Next.js** - optymalizacja i static export
- **Lepsza organizacja** - oddzielne pliki dla każdego komponentu
- **Łatwiejsze testowanie** - komponenty można testować osobno
- **Tailwind CSS** - nowoczesne style utility-first

## Autorzy

Projekt jest finansowany przez: Pracownię Aspiro sp. z o.o.

Konktak: marcin.karwowski@pracownia-aspiro.pl