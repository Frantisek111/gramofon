# Change log

## A.1 — 27 October 2026

- Added TP7, a 2 mm AGND test pad near the audio stage, connected to the AGND pour.
- Corrected C13 labels from 100 µF / 16 V to 100 µF / 35 V, matching the existing selected JLCPCB part C371254. Minimum substitute rating is 25 V. C13 is on VBIAS, not the 12 V rail.
- Added AS5600 breakout DIR strapping instructions. J3 remains four pins; inspect and strap DIR on the breakout as required.
- Documented the nominal 5-second VBIAS time constant and external amplifier sequencing/muting. No automatic mute circuit was added.
- Corrected the local Pico library rule-area coordinates, resolving the library mismatch without changing the PCB or suppressing checks.
- Regenerated schematics, manufacturing files, and delivery packages. ERC: 0 violations. DRC: 0 errors, 0 unconnected items, 0 warnings. All 192 schematic pins match the PCB.

Use the revA1 ZIP files for new manufacture. The revA ZIP files and original quote are historical. On 28 October 2026 the A.1 assembly preview was reviewed and five assembled boards were saved to the cart, replacing revision A. C6/C13 now share one selected BOM row: 31 uploaded rows, 28 catalogue codes, and 52 placements per board; the selected CPL is unchanged. Hardware remains an untested prototype.
