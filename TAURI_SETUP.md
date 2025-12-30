# Konfiguracja Tauri dla Tale Viewer

## Wymagania

- Node.js >= 18
- Rust (zainstaluje się automatycznie przy pierwszym buildzie)
- System build tools:
  - Windows: Visual Studio Build Tools
  - macOS: Xcode Command Line Tools
  - Linux: build-essential, libwebkit2gtk-4.0-dev, libssl-dev

## Instalacja

```bash
npm install
```

## Development

```bash
# Uruchom Next.js dev server
npm run dev

# W osobnym terminalu uruchom Tauri
npm run tauri:dev
```

## Build

### Budowanie dla bieżącej platformy

```bash
# Najpierw zbuduj Next.js
npm run build

# Potem zbuduj Tauri
npm run tauri:build
```

### Budowanie dla Windows (cross-compilation z Linuxa)

**Wymagania:**
- MinGW: `sudo apt-get install mingw-w64`
- Rust target: `rustup target add x86_64-pc-windows-gnu`

```bash
npm run build
npm run tauri:build:windows
```

**Uwaga:** 
- Cross-compilation jest eksperymentalne. Dla pełnej kompatybilności zalecane jest budowanie na natywnej platformie Windows.
- Używamy flagi `--no-bundle`, aby pominąć próby tworzenia instalatorów (NSIS, MSI), które wymagają narzędzi dostępnych tylko na Windows. Zostanie utworzony tylko przenośny plik `.exe`.

### Lokalizacja plików wykonywalnych

- **Linux:** `src-tauri/target/release/bundle/`
  - `.deb` - instalator Debian/Ubuntu
  - `.rpm` - instalator RedHat/Fedora
  - `.AppImage` - przenośna aplikacja
- **Windows:** `src-tauri/target/x86_64-pc-windows-gnu/release/`
  - `tale-viewer-nextjs.exe` - plik wykonywalny (portable)
- **macOS:** `src-tauri/target/release/bundle/`
  - `.app` - aplikacja macOS
  - `.dmg` - instalator macOS

## Ikony

Ikony są generowane automatycznie z pliku `src-tauri/icons/512x512.png` przy użyciu:

```bash
npx @tauri-apps/cli icon src-tauri/icons/512x512.png
```

Jeśli ikona nie istnieje, skopiuj ją z `tale-viewer-app/src-tauri/icons/512x512.png`.

## Struktura

- `app/` - kod Next.js (komponenty, hooks, types)
- `out/` - zbudowane pliki statyczne Next.js (generowane przez `npm run build`)
- `src-tauri/` - kod Rust dla Tauri
  - `src/` - kod źródłowy Rust
  - `icons/` - ikony aplikacji
  - `capabilities/` - uprawnienia Tauri

