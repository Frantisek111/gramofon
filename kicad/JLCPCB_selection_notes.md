# JLCPCB — vybrané součástky, 26. 10. 2026

Uložený návrh: https://cart.jlcpcb.com/smt-order/?pcbFileNo=e50290e6051b41c7871e1c4ce3379ea6

Na stránce je potvrzeno všech 32 řádků nahraného kusovníku, tedy **52 osazovaných součástek na jednu desku**. JLCPCB slučuje shodná katalogová čísla na 28 druhů. Současný počet je 5 osazených desek, horní strana, Standard PCBA. Odeslání objednávky ani platba nebyly provedeny.

Zobrazená nabídka: PCB 22,26 €, osazení a součástky 93,95 €, celkem **116,22 €** před dopravou a případnými daněmi. Dostupnost a cena se mohou změnit; při opakované objednávce znovu ověřit stav.

## Soubory pro opakování objednávky

- `JLCPCB_BOM_selected.csv`: konkrétní vybraná katalogová čísla, skutečné parametry náhrad.
- `JLCPCB_CPL_selected.csv`: souřadnice a natočení včetně úprav ověřených v náhledu JLCPCB.
- `JLCPCB_hand_solder.csv`: díly, které se dokončí ručně.
- `reports/JLCPCB-quote.jpg`: snímek cenového přehledu.

V souřadnicích pro JLCPCB jsou Q1, Q2, Q3 otočeny o 180° vůči původnímu KiCad exportu, protože katalogový model má jinou výchozí orientaci. Stejná korekce byla provedena pro D2, aby katodový proužek mířil k VSYS (horní ploška). D1 má katodu vpravo, D3 dole. Tyto úpravy jsou také uložené přímo v návrhu JLCPCB. Samotný návrh PCB se nemění.

**Pro nové nahrání používej dvojici souborů s příponou `_selected.csv`.** Původní `JLCPCB_BOM.csv` a `JLCPCB_CPL.csv` jsou pracovní vstupy před párováním a korekcemi. Ani souřadnicový soubor nenahrazuje kontrolu skutečného náhledu JLCPCB, protože dodavatel může změnit knihovní model.

## Použité náhrady

- C3: Murata 10 µF / 50 V, X5R, 0805; C4: Samsung 10 µF / 25 V, X5R, 0805. Na těchto dvou filtračních pozicích je X5R přijatelné; všechny 100nF blokovací kondenzátory zůstávají X7R / 50 V.
- C13: stejných 100 µF / 35 V jako C6; vyšší napěťová rezerva, shodný průměr a rozteč.
- C16: 10 µF / 50 V, průměr 6,3 mm a rozteč 2,5 mm.
- J1/J9: WJ500V-5.08-2P, C8465. Ověřen výkres výrobce: rozteč 5,08 mm, doporučené otvory 1,2 mm proti otvorům 1,3 mm na PCB, tělo přibližně 10,16 × 10 mm. Výška je přibližně 14 mm nad deskou.
- J3–J8: skutečné JST-XH konektory bez přídavných polohovacích kolíků. Označení AS5600/GC9A01 v původním kusovníku popisuje účel konektoru, nikoli osazovaný integrovaný obvod či displej.
- F1: BSMD1812-200-30V, skutečně 2 A hold / 30 V, C960026.

## Domácí dokončení

Na každou desku: dvě samostatné dutinkové lišty 1×20 / 2,54 mm pro Pico, Pico 2, patice DIP-8 / 7,62 mm a TL072CP. Na PCB představuje dvojici lišt jediná reference U1, kterou nelze prostě osadit jedním katalogovým konektorem. TL072 má podle zadání zůstat v patici. Tyto položky byly proto z automatického osazení vynechány; nejde o tvrzení, že se samostatně neprodávají.

TB6600, motor, displej, AS5600 breakout, potenciometr, tlačítka, zesilovač a kabely zůstávají externí. Pájecí otvory J2/J11, testovací plošky a měděný net-tie NT1 nejsou nakupované součástky.
