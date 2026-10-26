# Gramofon


Řídicí PCB gramofonu s Raspberry Pi Pico 2, externím driverem TB6600 a analogovým předzesilovačem s TL072. Hardware revize A, KiCad 10.


## Projekt


- [KiCad projekt](kicad/Gramofon.kicad_pro)
- [Zapojení, napájení a pokyny pro oživení](kicad/README_CS.md)
- [Schéma v PDF](kicad/reports/Schematic.pdf)
- [Výrobní Gerbery a vrtání](kicad/fabrication/)
- [Kompletní projekt ZIP](Gramofon_KiCad_revA.zip)
- [Gerbery ZIP](Gramofon_Gerber_revA.zip)


Deska má 100 × 80 mm, dvě vrstvy, tloušťku 1,6 mm, měď 1 oz a čtyři montážní otvory pro M3. TB6600 se připojuje kabely k pájecím otvorům. Napájení 12 V převádí na 5 V RECOM R-78E5.0-1.0.


## Osazení

- **[Nákupní seznam a součástky v Google tabulce](https://docs.google.com/spreadsheets/d/1anCTLmXJGgF5NY_hbknKv2t75n0XsbWzQaYSRynuCXE/edit)** — list `JLCPCB – součástky` obsahuje celý kusovník s LCSC kódy a počty pro 1 i 5 desek, list `Doma – osazení` díly k samostatnému nákupu a list `JLCPCB – objednávka` cenový přehled. Původní nákupní seznam je v listu `List 1`.


- [Vybrané součástky JLCPCB](kicad/JLCPCB_BOM_selected.csv)
- [Pozice a opravené rotace pro JLCPCB](kicad/JLCPCB_CPL_selected.csv)
- [Díly pro domácí osazení](kicad/JLCPCB_hand_solder.csv)
- [Poznámky k výběru součástek](kicad/JLCPCB_selection_notes.md)


JLCPCB osazuje 52 součástek na desku. Doma se doplní dvě dutinkové lišty 1×20 / 2,54 mm, Pico 2, patice DIP-8 / 7,62 mm a TL072CP. Externí moduly, motor, ovládací prvky a kabeláž nejsou součástí osazení PCB.


## Stav


Návrh prošel ERC a DRC bez chyb a bez nepropojených spojů. DRC ponechává jedno upozornění na lokální footprint Pica. Výsledky jsou v [reports](kicad/reports/). Hardware zatím nebyl fyzicky otestován; před vložením modulů je nutné ověřit napájení podle dokumentace. Firmware zatím není součástí projektu.


## Pomocné skripty


Adresář `scripts/` obsahuje nástroje použité při návrhu a exportu. `build_board.py` vytváří výchozí **nepropojenou** desku; jeho spuštění přepíše dokončený návrh. Skripty nejsou nutné k otevření projektu v KiCadu.


![Náhled PCB](kicad/reports/PCB-top.png)

