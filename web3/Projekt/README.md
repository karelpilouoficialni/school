# Spendly

Jednoduchá webová aplikace pro evidenci příjmů a výdajů. Školní projekt Webové technologie 2026/2027.

## Spuštění

Stačí otevřít `index.html` v prohlížeči. Žádný server, knihovny ani backend nejsou potřeba. Data se ukládají do `localStorage`, takže přežijí obnovení stránky (F5).

## Funkce

- přidávání, zobrazení, úprava a mazání transakcí (s potvrzením)
- druh a číslo dokladu (příjemka, výdejka, faktura vydaná, faktura přijatá, jiný doklad)
- kontrola vazby dokladu a pohybu (příjemka a faktura vydaná jsou příjem, výdejka a faktura přijatá jsou výdaj) a kontrola duplicitního čísla dokladu
- správa kategorií (druhý formulář)
- vyhledávání, filtrování a řazení záznamů
- souhrn: příjmy, výdaje a bilance
- částky formátované jako česká měna (např. `25 000,00 Kč`)
- export a import CSV
- skrytý panic button: po zadání `↑ ↑ ↓ ↓ ← → ← →` a potvrzení varování se smaže `localStorage`

## Formát CSV

Soubor je obyčejný text v UTF-8. Oddělovač je středník `;`.

První řádek je hlavička:

```csv
id;datum;doklad;cisloDokladu;typ;kategorie;popis;castka
```

Další řádky jsou jednotlivé záznamy. Když text obsahuje středník nebo uvozovku, je v uvozovkách.

Sloupce:

- `id` - kladné celé číslo
- `datum` - skutečně existující datum ve tvaru `YYYY-MM-DD`
- `doklad` - jedna z hodnot `prijemka`, `vydejka`, `faktura-vydana`, `faktura-prijata`, `jiny-doklad`
- `cisloDokladu` - neprázdné číslo dokladu
- `typ` - `prijem` nebo `vydaj`; musí odpovídat druhu dokladu (`prijemka` a `faktura-vydana` jen `prijem`, `vydejka` a `faktura-prijata` jen `vydaj`)
- `kategorie` a `popis` - neprázdný text
- `castka` - kladné číslo s tečkou nebo čárkou, bez záporného znaménka

Import kontroluje hlavičku, počet sloupců, datové typy, duplicity ID, duplicitu druhu a čísla dokladu a vadné záznamy (vadné řádky přeskočí). Přepsání existujících záznamů se vždy nechá potvrdit uživatelem. Export stahuje všechny záznamy bez ohledu na zvolený filtr, takže funguje cyklus export → smazání → import.

Starší CSV bez sloupců `doklad` a `cisloDokladu` se také naimportuje. Chybějící druh se doplní jako `jiny-doklad` a číslo dokladu zůstane prázdné. Dřívější druhy `interni-doklad` a `vypis-z-bankovniho-uctu` se v CSV importu přeskočí jako neplatné, ale záznamy už uložené v localStorage se při načtení stránky samy převedou na `jiny-doklad`.

## Využití AI

AI (OpenCode) byla použita především k vytvoření HTML a CSS. U JavaScriptu byla využita jen trochu, hlavně k vysvětlení kódu ve chvílích, kdy jsem se zasekl a nevěděl, jak dál. Každý krok jsem si sám ověřil a upravil, rozumím každému řádku a umím ho u obhajoby vysvětlit.

## Testovací data

Složka `test-data/` obsahuje:
- `validni.csv` - správné záznamy pro import
- `chybne.csv` - chyby, duplicita a špatný formát pro otestování importu
- `specialni-znaky.csv` - středník, uvozovky a diakritika

<details>
<summary>TO DO, plán kroků</summary>

- [x] 1. Struktura projektu, prázdné soubory, README
- [x] 2. HTML kostra: formulář, tabulka, místo pro souhrn
- [x] 3. Základní CSS (rozložení, responzivita)
- [x] 4. JS: pole transakcí a přidání záznamu (bez validace)
- [x] 5. Vykreslení tabulky přes DOM (textContent) + prázdný stav
- [x] 6. Uložení a načtení z localStorage
- [x] 7. Mazání s potvrzením
- [x] 8. Úprava záznamu
- [x] 9. Validace formuláře (povinná pole, rozsahy, pravidlo navíc)
- [x] 10. Souhrn: příjmy, výdaje, bilance
- [x] 11. Filtrování, vyhledávání, řazení
- [x] 12. Druhý formulář (kategorie)
- [x] 13. CSV export
- [x] 14. CSV import s kontrolou chyb a duplicit
- [x] 15. test-data, README, finální úpravy vzhledu a přístupnosti

</details>
