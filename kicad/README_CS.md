# Gramofon — Pico 2 + externí TB6600, revize A

Otevři `Gramofon.kicad_pro` v KiCadu 10. Deska je kompletně propojená; schéma má přehledový list a čtyři funkční listy. Projekt obsahuje lokální knihovny symbolů a pouzder, takže nezávisí na doplňkových knihovnách. Standardní 3D modely se načítají z instalace KiCadu; náhled nemusí zobrazit některé vlastní díly (měnič, pojistku a samotný TL072).

## Deska a výroba

- 100 × 80 mm, dvě měděné vrstvy, FR-4, celková tloušťka 1,6 mm, měď 35 µm / 1 oz.
- Černá maska, bílý potisk, ENIG. Tyto volby je třeba zadat také při objednání; Gerbery samy barvu nezaručují.
- Čtyři neprokovené otvory Ø 3,2 mm pro M3; středy 4 mm od každé přilehlé hrany, rozteč 92 × 72 mm. Kovové distanční sloupky/podložky nejvýše Ø 6 mm.
- Signálové spoje 0,35 mm, hlavní napájecí a motorová zemní větev 1,2 mm; guard u TL072 0,25 mm. Minimální návrhová mezera 0,20 mm, běžná 0,25 mm.
- `fabrication/` obsahuje sedm Gerber vrstev, Gerber job a oddělené vrtání PTH/NPTH. Používej tento adresář, nikoli pracovní exporty.
- `BOM.csv` obsahuje hodnoty a pouzdra. Pico potřebuje dvě dutinkové lišty 1×20 s roztečí 2,54 mm; TL072 patici DIP-8, šířka 7,62 mm. NT1 je měděný net-tie, nikoli osazovaná součástka. TP jsou měřicí plošky.

## Změny oproti původnímu zadání

TMC2209 byl na přání nahrazen externím modulem TB6600. Na desce není výkonový driver ani připojení vinutí motoru. Motor se připojuje přímo do TB6600. UART GP0/GP1 se nepoužívá; proud a mikrokrokování se nastavují přepínači na driveru.

J2 tvoří šest prokovených pájecích otvorů Ø 1,2 mm, plošky Ø 2,8 mm, rozteč 5,08 mm. J11 jsou dva stejné otvory pro napájení driveru. Nejde o patici pro TB6600 ani o 2,54mm pinovou lištu.

U2 je **RECOM R-78E5.0-1.0**, pevný měnič 5 V / 1 A v SIP-3. Pin 1 = VIN, 2 = GND, 3 = VOUT, rozteč 2,54 mm; tělo 11,6 × 8,5 mm. Nepoužívat jiný modul pouze podle podobného názvu. Tento měnič se nenastavuje trimrem. D2 přivádí jeho výstup na VSYS Pica; VBUS není připojeno.

Hlavní C1 a kondenzátor u napájecího vývodu driveru mají napěťovou rezervu 35 V. F1 musí skutečně splňovat **2 A hold, nejméně 30 V DC, pouzdro 1812**; běžné 2A varianty s dovoleným napětím 6–8 V sem nepatří. BOM je specifikace součástek, nikoli ověřený nákupní košík.

## Připojení

Číslování začíná čtvercovou ploškou. Pořadí platí pro PCB, nemusí odpovídat pořadí pinů zakoupeného breakout modulu.

| Konektor | Piny v pořadí 1…n |
|---|---|
| J1 — vstup | +12 V, GND |
| J2 — TB6600 řízení | PUL+, PUL−, DIR+, DIR−, ENA+, ENA− |
| J3 — AS5600 | 3V3, GND, SDA, SCL |
| J4 — SPI displej | GND, 3V3, SCK, MOSI, CS, DC, RST, BL |
| J5 — tlačítka | GND, B1, B2, B3 |
| J6 — přenoska | L HOT, L GND, R HOT, R GND |
| J7 — potenciometr | BUF OUT, běžec, GND |
| J8 — signál zesilovače | AUDIO, analogová GND / stínění |
| J9 — napájení zesilovače | chráněných přibližně 12 V, výkonová GND |
| J10 — rozšíření | 3V3, GND, GP13, GP14, GP15, GP26 |
| J11 — napájení TB6600 | chráněných přibližně 12 V, motorová GND |

Na J2 jsou kladné vstupy optočlenů připojené na 5 V. Q1–Q3 (MMBT3904, B/E/C = 1/2/3) spínají záporné vstupy proti DGND. Rezistory 1 kΩ omezují proud do bází, 100 kΩ zajišťují definovaný stav. TB6600 musí být modul s vnitřními proudovými odpory a podporou 5V společné anody; PCB nepřipojuje přímo samotné LED optočlenů bez odporů.

| Funkce | GPIO | Fyzický pin Pica |
|---|---|---|
| STEP, optočlen aktivní při HIGH | GP2 | 4 |
| DIR, optočlen aktivní při HIGH | GP3 | 5 |
| DISABLE / ENA, optočlen aktivní při HIGH | GP4 | 6 |
| SDA / SCL | GP8 / GP9 | 11 / 12 |
| B1 / B2 / B3 | GP10 / GP11 / GP12 | 14 / 15 / 16 |
| CS / SCK / MOSI | GP17 / GP18 / GP19 | 22 / 24 / 25 |
| DC / RST / BL | GP20 / GP21 / GP22 | 26 / 27 / 29 |

R7 přitahuje GP4 k 3V3. U modulů, které při svítícím ENA optočlenu odpojí motor, je tím výchozí stav vypnuto. Význam ENA a minimální délku pulzu ověř podle konkrétního driveru; klony se liší. Začni nízkým proudovým nastavením podle motoru. Použij STEP z PIO, nikoli UART/VACTUAL. Pro původní mechanický poměr a 1/16 mikrokrokování vychází přibližně 33,3 kHz při 33⅓ rpm.

## Audio a země

J6 je pro keramickou/krystalovou přenosku. Není to RIAA předzesilovač pro MM/MC. R17 a R18 jsou podle zadání 0Ω propojky pro mono; alternativně lze osadit jen jeden kanál. Změna typu přenosky vyžaduje úpravu obvodu.

TL072 je napájený z 12V větve přes R13/C12; výstupní kondenzátor C16 má kladný pól k TL072. Potenciometr má být 10–50 kΩ log. Zesilovač TDA2030A zůstává mimo desku a jeho napájení vede přes J9, nikoli z měniče 5 V.

PGND, MGND, DGND a AGND jsou na PCB spojeny jen měděným hvězdicovým bodem NT1 u C1. Analogová a digitální zemní plocha jsou oddělené na obou vrstvách. U vstupu TL072 je otevřený zemní guard na obou vrstvách; celková délka citlivé vstupní sítě je přibližně 8,9 mm. Oblast po pájení dobře očisti od tavidla.

Pokud má zesilovací modul interně spojenou vstupní a napájecí zem, propojení GND z J8 i J9 na zesilovači vytvoří další zemní smyčku. V takovém případě použij J8/2 jako stínění připojené pouze na straně této PCB; společná reference zesilovače se vrací přes J9/2. Zkontroluj skutečné zapojení modulu před připojením. Kovová skříň ani stínění nesmí neplánovaně přemostit zemní větve.

## První oživení

1. Nejprve bez Pica, TL072, zesilovače a TB6600 zkontroluj polaritu D1/D2/D3 a elektrolytů. Napájej J1 z laboratorního 12V zdroje s omezením proudu.
2. Ověř TP1 (napětí za Schottky), TP2 (5 V), VSYS za D2, poté osazuj Pico a ověř TP3 (3,3 V). R-78E5.0-1.0 nevyžaduje nastavení.
3. Po osazení TL072 ověř VBIAS přibližně v polovině filtrovaného napětí a stejnosměrné napětí jeho výstupu. TP6 za vazebním kondenzátorem má při připojeném potenciometru přibližně 0 V DC.
4. R11/R12 osadit pouze tehdy, pokud snímač nemá vlastní vhodné pull-up rezistory. Tlačítka ve firmwaru používají interní pull-up; RC členy jsou doplňkové odrušení.
5. J4 předpokládá 3,3V SPI modul s BL jako logickým vstupem. GP22 nesmí napájet holou LED podsvícení; takový displej potřebuje další driver. Celkový odběr periferií musí respektovat rezervu 3,3V regulátoru Pica.
6. Ověř driver na nízkém proudu, pulzy STEP a polaritu ENA. Motor nikdy neodpojuj ani nepřipojuj pod napětím. Proud motorové fáze není totéž co proud z 12V adaptéru; skutečnou rezervu původně uvažovaného 2A zdroje ověř při provozu.

## Ověření návrhu

- KiCad 10.0.7: ERC 0 hlášení; DRC 0 chyb a 0 nezapojených položek.
- Zůstává 1 varování `lib_footprint_mismatch` u lokální kopie pouzdra Pica. Není potlačené; je uvedeno v `reports/DRC.txt`. Rozteč a přiřazení pinů byly porovnány; všechny **191** schematické piny souhlasí s PCB včetně nepoužitých pinů.
- Modulové symboly jsou pinové bloky s pasivními typy pinů; ERC proto nenahrazuje kontrolu napětí, proudů a funkcí externích modulů.
- Vizuálně zkontrolováno rozmístění, náhled a schéma; návrh není ověřený fyzickým prototypem ani měřením audio šumu/EMC. Revize A je určena pro první prototyp.

## Podklady

- Raspberry Pi Pico 2: https://datasheets.raspberrypi.com/pico/pico-2-datasheet.pdf
- RECOM R-78E-1.0: https://recom-power.com/pdf/Innoline/R-78E-1.0.pdf
- Referenční TB6600 modul a vstupy: https://wiki.dfrobot.com/dri0043/
- TL072: https://www.ti.com/product/TL072

Skripty ve složce `scripts` jsou pracovní generátor a následné úpravy. Spuštění `build_board.py` přepíše PCB na nerozvedenou verzi; pro běžné úpravy pracuj přímo v hotovém KiCad projektu. Dodané Gerbery odpovídají finální desce, nikoli počátečnímu generátoru.
