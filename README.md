# Gramofon

A turntable controller PCB using Raspberry Pi Pico 2, an external TB6600 stepper driver, and a TL072 audio buffer. Hardware revision A.1, designed in KiCad 10.

**Start here: [step-by-step build guide](BUILD_GUIDE.md).**

This is a first hardware prototype and has not been physically tested. **Application firmware and a complete mechanical design are not included.** Assembling the PCB alone does not produce a working turntable.

## Parts and shopping list

**[Open the Google Sheets shopping list](https://docs.google.com/spreadsheets/d/1anCTLmXJGgF5NY_hbknKv2t75n0XsbWzQaYSRynuCXE/edit).**

- **Shopping list:** overall project shopping list.
- **JLCPCB - Parts:** full assembly BOM, LCSC codes, and quantities for one or five boards.
- **Home assembly:** sockets, Pico 2, and TL072 to buy separately.
- **JLCPCB - Order:** recorded quotation and cost breakdown.

JLCPCB assembles 52 components per board. Home assembly adds two 1×20 female headers (2.54 mm pitch), Pico 2, a DIP-8 socket (7.62 mm width), and TL072CP. The driver, motor, display, encoder module, amplifier, controls, and wiring are external.

## Project files

- [KiCad project](kicad/Gramofon.kicad_pro)
- [Hardware reference and connector pinout](kicad/README.md)
- [Schematic PDF](kicad/reports/Schematic.pdf)
- [Gerbers and drill files](kicad/fabrication/)
- [Selected JLCPCB BOM](kicad/JLCPCB_BOM_selected.csv)
- [Selected JLCPCB placement file](kicad/JLCPCB_CPL_selected.csv)
- [Home assembly parts](kicad/JLCPCB_hand_solder.csv)
- [Assembly selection notes](kicad/JLCPCB_selection_notes.md)
- [Complete KiCad package](Gramofon_KiCad_revA1.zip)
- [Manufacturing ZIP](Gramofon_Gerber_revA1.zip)

The board is 100 × 80 mm, two-layer FR-4, 1.6 mm thick, with 1 oz copper and four M3 mounting holes. The external TB6600 connects through solder holes. A RECOM R-78E5.0-1.0 converts the 12 V input to 5 V.

Revision A.1 adds TP7 (AGND), aligns C13 with the selected 35 V part, and documents encoder DIR strapping and amplifier power sequencing. See the [change log](CHANGELOG.md). The JLCPCB cart was updated to A.1 on 28 October 2026: five assembled boards, unpaid. The old revision A cart item was removed. See [assembly selection and prices](kicad/JLCPCB_selection_notes.md).

## Verification and tools

The recorded KiCad checks found no ERC errors, no DRC errors, and no unrouted connections. No DRC warnings remain; see [reports](kicad/reports/). These checks do not replace prototype testing.

The scripts directory contains design and export utilities. **Running build_board.py overwrites the finished PCB with the initial unrouted layout.** These scripts are not required to open or edit the finished KiCad project.

![PCB preview](kicad/reports/PCB-top.png)

