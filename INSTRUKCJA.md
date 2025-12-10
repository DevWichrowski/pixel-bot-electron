# 🎮 Pixel Bot - Instrukcja Instalacji (Windows)

## 📋 Spis treści
1. [Wymagania](#wymagania)
2. [Instalacja Node.js](#instalacja-nodejs)
3. [Pobieranie projektu](#pobieranie-projektu)
4. [Instalacja zależności](#instalacja-zależności)
5. [Uruchomienie aplikacji](#uruchomienie-aplikacji)
6. [Budowanie wersji EXE](#budowanie-wersji-exe)
7. [Jak używać bota](#jak-używać-bota)

---

## 📌 Wymagania

Przed rozpoczęciem upewnij się, że masz:
- **Windows 10 lub 11** (64-bit)
- **Połączenie z internetem** (tylko do pierwszej instalacji)
- **~500 MB wolnego miejsca** na dysku

---

## 📥 Instalacja Node.js

Node.js to środowisko, które pozwala uruchomić aplikację. **Musisz je zainstalować tylko raz.**

### Krok 1: Pobierz Node.js
1. Otwórz przeglądarkę i wejdź na: **https://nodejs.org/**
2. Kliknij duży zielony przycisk **"LTS"** (wersja rekomendowana)
   - Powinna to być wersja **20.x.x** lub nowsza
3. Poczekaj aż plik się pobierze (np. `node-v20.10.0-x64.msi`)

### Krok 2: Zainstaluj Node.js
1. Uruchom pobrany plik `.msi`
2. Klikaj **"Next"** na każdym ekranie
3. ✅ Zaznacz opcję **"Automatically install the necessary tools"** (jeśli pojawi się)
4. Kliknij **"Install"**
5. Poczekaj na zakończenie instalacji
6. Kliknij **"Finish"**

### Krok 3: Sprawdź czy instalacja się udała
1. Naciśnij **Windows + R**
2. Wpisz **cmd** i naciśnij Enter
3. W czarnym oknie wpisz:
   ```
   node --version
   ```
4. Powinno wyświetlić się coś takiego: `v20.10.0`
5. Wpisz też:
   ```
   npm --version
   ```
6. Powinno wyświetlić się np. `10.2.3`

**✅ Jeśli widzisz numery wersji - Node.js jest zainstalowany poprawnie!**

---

## 📂 Pobieranie projektu

### Opcja A: Jeśli masz plik ZIP
1. Rozpakuj plik ZIP do wybranego folderu, np. `C:\PixelBot`

### Opcja B: Jeśli masz link do Git
1. Otwórz **cmd** (Windows + R, wpisz cmd, Enter)
2. Przejdź do miejsca gdzie chcesz umieścić projekt:
   ```
   cd C:\
   ```
3. Sklonuj repozytorium:
   ```
   git clone [ADRES_REPOZYTORIUM] PixelBot
   ```

---

## 📦 Instalacja zależności

To krok, który pobiera wszystkie potrzebne biblioteki. **Robisz to tylko raz** (lub po każdej aktualizacji).

### Krok 1: Otwórz terminal w folderze projektu
1. Otwórz **Eksplorator plików**
2. Przejdź do folderu z projektem (np. `C:\PixelBot\pixel-bot-electron`)
3. Kliknij w pasek adresu na górze
4. Wpisz **cmd** i naciśnij Enter
   - Otworzy się czarne okno terminala w tym folderze

### Krok 2: Zainstaluj zależności
W terminalu wpisz:
```
npm install
```

Poczekaj aż zakończy się instalacja (może potrwać 1-3 minuty).

**❗ Możesz zobaczyć ostrzeżenia (warnings) - to normalne, ważne żeby nie było błędów (errors).**

---

## ▶️ Uruchomienie aplikacji

### Za każdym razem gdy chcesz uruchomić bota:

1. Otwórz **cmd** w folderze projektu (jak opisane wyżej)
2. Wpisz:
   ```
   npm start
   ```
3. Aplikacja powinna się uruchomić!

**🎉 Gotowe! Powinieneś zobaczyć okno Pixel Bot na ekranie.**

---

## 🔨 Budowanie wersji EXE (opcjonalne)

Jeśli chcesz stworzyć plik `.exe` który można uruchomić bez terminala:

### Krok 1: Zbuduj aplikację
```
npm run build
```

### Krok 2: Znajdź plik
Po zakończeniu budowania, znajdziesz pliki w folderze `dist`:
- **Pixel Bot.exe** - wersja portable (możesz skopiować gdziekolwiek)
- **Pixel Bot Setup.exe** - instalator Windows

---

## 🎯 Jak używać bota

### 1. Ustaw regiony HP i Mana
1. W bocie przejdź do zakładki **CONFIG**
2. Kliknij **SELECT** przy "HP Region"
3. Na ekranie narysuj prostokąt wokół wartości HP w grze (np. "1234/1500")
4. Powtórz dla **Mana Region**

### 2. Skonfiguruj hotkeys
W zakładce CONFIG ustaw klawisze które mają być naciskane:
- **Heal** - klawisz do normalnego leczenia (domyślnie F1)
- **Critical** - klawisz do krytycznego leczenia (domyślnie F2)
- **Mana** - klawisz do many (domyślnie F4)

### 3. Ustaw progi w zakładce STATUS
- **Heal @75%** - leczy gdy HP spadnie poniżej 75%
- **Critical @50%** - używa krytycznego leczenia poniżej 50%
- **Mana @60%** - odnawia manę poniżej 60%

### 4. Uruchom bota
Kliknij **START** - bot zacznie monitorować i automatycznie leczyć!

---

## ❓ Rozwiązywanie problemów

### Problem: "npm nie jest rozpoznawane jako polecenie"
**Rozwiązanie:** Zamknij terminal i otwórz go ponownie. Jeśli dalej nie działa, uruchom ponownie komputer.

### Problem: Bot nie czyta wartości HP/Mana
**Rozwiązanie:** 
- Upewnij się że zaznaczyłeś dokładnie TYLKO liczby (np. "1234/1500")
- Region nie może być za duży ani za mały
- Spróbuj zaznaczyć region ponownie

### Problem: Klawisze nie są naciskane
**Rozwiązanie:**
- Uruchom grę jako Administrator
- Uruchom Pixel Bot jako Administrator (prawy klik → Uruchom jako administrator)

### Problem: Błędy podczas "npm install"
**Rozwiązanie:**
1. Usuń folder `node_modules` z projektu
2. Usuń plik `package-lock.json`
3. Uruchom `npm install` ponownie

---

## 📞 Wsparcie

Jeśli masz pytania lub problemy, skontaktuj się z autorem projektu.

---

**Wersja:** 2.1.0  
**Platforma:** Windows 10/11 (64-bit)
