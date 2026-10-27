from pathlib import Path
root=Path(__file__).resolve().parents[1]
def edit(name, changes):
 p=root/name;t=p.read_text(encoding='utf-8-sig')
 for a,b in changes:
  assert a in t,(name,a)
  t=t.replace(a,b)
 p.write_text(t,encoding='utf8')
edit('README.md',[('Hardware revision A,','Hardware revision A.1,'),('Gramofon_KiCad_revA.zip','Gramofon_KiCad_revA1.zip'),('Gramofon_Gerber_revA.zip','Gramofon_Gerber_revA1.zip'),('## Verification and tools','Revision A.1 adds TP7 (AGND), aligns C13 with the selected 35 V part, and documents encoder DIR strapping and amplifier power sequencing. See the [change log](CHANGELOG.md). The recorded JLCPCB cart predates A.1; upload the new manufacturing ZIP before ordering.\n\n## Verification and tools')])
edit('BUILD_GUIDE.md',[('revision A controller','revision A.1 controller'),('Gramofon_KiCad_revA.zip','Gramofon_KiCad_revA1.zip'),('Gramofon_Gerber_revA.zip','Gramofon_Gerber_revA1.zip'),('3. Power up. VBIAS and the op-amp DC output should be approximately half the filtered analog supply.','3. Keep the amplifier off or muted and power the controller. Measure VBIAS at TP5 relative to TP7 (AGND). R14/R15 and C13 give a nominal 5-second time constant; allow about 20–25 seconds and verify that VBIAS and the op-amp DC output have settled near half the filtered analog supply. C13 is 100 µF / 35 V (25 V minimum), connected across VBIAS and AGND.'),('Power the amplifier through J9, not from the 5 V regulator.','Power the amplifier through J9, not from the 5 V regulator. J9 is unswitched: add an external power switch or use the amplifier mute input to keep it off/muted until the controller bias settles. No automatic mute or delay is fitted; simultaneous power-up can produce a thump.'),('- Check the AS5600 breakout\'s pull-ups.','- Verify the AS5600 chip DIR pin is tied to GND or its own supply on the actual breakout, using its schematic and an unpowered continuity check. Do not leave it floating. J3 has only power and I2C; fit a strap on the module if needed. GND selects clockwise increasing angle, VDD counterclockwise. This is separate from TB6600 DIR.\n- Check the AS5600 breakout\'s pull-ups.'),('| Hum or distortion |','| Power-up thump | Keep amplifier off/muted until VBIAS settles; J9 has no sequencing |\n| Hum or distortion |')])
edit('kicad/README.md',[('revision A\n','revision A.1\n'),('191 schematic pins','192 schematic pins'),('## Audio and grounding','## AS5600 direction pin\n\nJ3 carries only 3V3, GND, SDA, and SCL. Verify the actual breakout straps the chip DIR pin to GND or its supply; do not leave DIR floating. Inspect its schematic and check continuity with power removed. Add a strap on the breakout if it has none. DIR tied to GND gives clockwise increasing angle; tied to VDD gives counterclockwise increasing angle. This is independent of the TB6600 DIR signal. The specific purchased breakout has not been inspected.\n\n## Audio and grounding'),('PGND, MGND, DGND, and AGND join','C13 is **100 µF / 35 V** in the selected BOM (25 V minimum). It is across **VBIAS–AGND**, not the approximately 12 V supply. R14 || R15 = 50 kΩ, so the nominal bias time constant is 5 seconds. Keep the amplifier off/muted for about 20–25 seconds and verify VBIAS has settled before enabling audio. **J9 is unswitched and no automatic mute is fitted**; use external sequencing or the amplifier mute input. A power-up thump is possible.\n\n**TP7 is the AGND scope-ground pad** near the audio stage; TP5 measures VBIAS. TP4 remains PGND. VBIAS is not ground. Avoid using grounded instrument clips to bridge separate ground branches.\n\nPGND, MGND, DGND, and AGND join'),('- [TL072]','- [AS5600 datasheet](https://look.ams-osram.com/m/7059eac7531a86fd/original/AS5600-DS000365.pdf)\n- [TL072]')])
edit('kicad/JLCPCB_selection_notes.md',[('## Selected substitutions','## Revision A.1\n\nUse Gramofon_Gerber_revA1.zip for the revised PCB. The recorded cart/quote predates this revision and must be updated before ordering. TP7 is a bare AGND test pad, so the selected BOM and CPL remain at 52 assembled components per board. C13 was already selected as 35 V; schematic and generic BOM labels now agree.\n\n## Selected substitutions')])
(root/'CHANGELOG.md').write_text('''# Change log

## A.1 — 27 October 2026

- Added TP7, a 2 mm AGND test pad near the audio stage, connected to the AGND pour.
- Corrected C13 labels from 100 µF / 16 V to 100 µF / 35 V, matching the existing selected JLCPCB part C371254. Minimum substitute rating is 25 V. C13 is on VBIAS, not the 12 V rail.
- Added AS5600 breakout DIR strapping instructions. J3 remains four pins; inspect and strap DIR on the breakout as required.
- Documented the nominal 5-second VBIAS time constant and external amplifier sequencing/muting. No automatic mute circuit was added.
- Regenerated schematics, manufacturing files, and delivery packages. ERC: 0 violations. DRC: 0 errors, 0 unconnected items, 1 existing Pico library-footprint mismatch warning. All 192 schematic pins match the PCB.

Use the revA1 ZIP files for new manufacture. The revA ZIP files and recorded JLCPCB cart/quote are historical. Update the manufacturing upload and review the assembly preview before ordering. The selected assembly BOM/CPL are unchanged. Hardware remains an untested prototype.
''',encoding='utf8')
(root/'kicad/reports/DRC.txt').write_text('''KiCad 10.0.7 DRC — revision A.1 — 27 October 2026
English summary of the generated DRC report; raw results: drc-A1.json.
Errors: 0
Warnings: 1
Unconnected items: 0

[lib_footprint_mismatch] U1 at (94,52) mm:
Local_RaspberryPi_Pico_Common_THT differs from its Gramofon library copy.
This existing warning remains unsuppressed. See connectivity-check.txt for the independent 192-pin schematic/PCB net comparison.
''',encoding='utf8')
print('English A.1 documentation updated')
