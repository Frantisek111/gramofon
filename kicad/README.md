# Hardware reference — revision A.1

Open **Gramofon.kicad_pro** in KiCad 10. The board is routed; the schematic contains an overview and four functional sheets. Local symbols and footprints are included. Standard 3D models come from the KiCad installation; some custom parts may not appear in the 3D preview.

For the assembly sequence, use the [build guide](../BUILD_GUIDE.md).

## PCB specification

- 100 × 80 mm, two copper layers, FR-4, 1.6 mm total thickness, 35 µm / 1 oz copper.
- Black solder mask, white silkscreen, ENIG. Select these in the order; Gerbers do not specify mask colour.
- Four 3.2 mm non-plated M3 holes, centres 4 mm from adjacent edges; spacing 92 × 72 mm. Metal washers/spacers: maximum 6 mm diameter.
- Signal tracks 0.35 mm; main supply and motor ground branch 1.2 mm; TL072 guard 0.25 mm. Minimum design clearance 0.20 mm, usual clearance 0.25 mm.
- **fabrication/** contains seven Gerber layers, a Gerber job, and separate PTH/NPTH drills. Use these finished exports.
- Pico needs two 1×20 female headers at 2.54 mm pitch. TL072 needs a DIP-8 socket with 7.62 mm width. NT1 is a copper net tie; TP references are test pads.

## Power and external driver

The original TMC2209 was replaced by an external TB6600 module. No power driver or motor winding connection is present on the PCB. Connect the motor directly to the TB6600. GP0/GP1 UART is unused; set phase current and microstepping on the driver.

J2 consists of six plated solder holes, 1.2 mm drill, 2.8 mm pads, 5.08 mm pitch. J11 provides two equivalent power holes. These are not a TB6600 socket or a 2.54 mm header.

U2 is **RECOM R-78E5.0-1.0**, fixed 5 V / 1 A, SIP-3: pin 1 VIN, pin 2 GND, pin 3 VOUT, 2.54 mm pitch. The PCB envelope is 11.6 × 8.5 mm; check the actual manufacturer's drawing before substituting. No adjustment trimmer is required. D2 feeds Pico VSYS; VBUS is not connected.

C1 and the driver supply capacitor have 35 V ratings. F1 must have a genuine **2 A hold current and at least 30 V DC rating**, in 1812. A 2 A part rated for only 6–8 V is unsuitable.

## Connectors

Pin 1 is the square pad. This is the PCB pin order, which may differ from purchased breakout modules.

| Connector | Pins in order 1…n |
|---|---|
| J1 — input | +12 V, GND |
| J2 — TB6600 control | PUL+, PUL−, DIR+, DIR−, ENA+, ENA− |
| J3 — AS5600 | 3V3, GND, SDA, SCL |
| J4 — SPI display | GND, 3V3, SCK, MOSI, CS, DC, RST, BL |
| J5 — buttons | GND, B1, B2, B3 |
| J6 — cartridge | L HOT, L GND, R HOT, R GND |
| J7 — potentiometer | BUF OUT, wiper, GND |
| J8 — amplifier signal | AUDIO, analog GND / shield |
| J9 — amplifier power | protected approximately 12 V, power GND |
| J10 — expansion | 3V3, GND, GP13, GP14, GP15, GP26 |
| J11 — TB6600 power | protected approximately 12 V, motor GND |

J2 positive optocoupler inputs connect to 5 V. Q1–Q3 (MMBT3904, B/E/C = pins 1/2/3) switch the negative inputs to DGND. The 1 kΩ resistors limit base current; 100 kΩ resistors define the off state. The TB6600 module must have internal input current-limiting resistors and support 5 V common-anode wiring. The PCB does not drive bare optocoupler LEDs without resistors.

| Function | GPIO | Physical Pico pin |
|---|---|---|
| STEP; optocoupler active when HIGH | GP2 | 4 |
| DIR; optocoupler active when HIGH | GP3 | 5 |
| DISABLE / ENA; optocoupler active when HIGH | GP4 | 6 |
| SDA / SCL | GP8 / GP9 | 11 / 12 |
| B1 / B2 / B3 | GP10 / GP11 / GP12 | 14 / 15 / 16 |
| CS / SCK / MOSI | GP17 / GP18 / GP19 | 22 / 24 / 25 |
| DC / RST / BL | GP20 / GP21 / GP22 | 26 / 27 / 29 |

R7 pulls GP4 to 3V3. On drivers that disable the motor when the ENA optocoupler is active, this provides the default disabled state. Check ENA behaviour and minimum pulse duration for the actual driver; clones differ. Start with a conservative phase-current setting appropriate to the motor. Use hardware-timed STEP pulses such as PIO, not UART/VACTUAL. The original transmission assumption with 1/16 microstepping gives about 33.3 kHz at 33⅓ rpm; recalculate for your mechanism.

## AS5600 direction pin

J3 carries only 3V3, GND, SDA, and SCL. Verify the actual breakout straps the chip DIR pin to GND or its supply; do not leave DIR floating. Inspect its schematic and check continuity with power removed. Add a strap on the breakout if it has none. DIR tied to GND gives clockwise increasing angle; tied to VDD gives counterclockwise increasing angle. This is independent of the TB6600 DIR signal. The specific purchased breakout has not been inspected.

## Audio and grounding

J6 is intended for a ceramic/crystal cartridge. This is not an MM/MC RIAA preamplifier. R17/R18 are specified as 0Ω mono links; alternatively populate only one channel. A different cartridge type requires circuit review.

TL072 receives the 12 V branch through R13/C12. C16's positive terminal faces the TL072 output. Use a 10–50 kΩ logarithmic volume potentiometer. The external TDA2030A amplifier is powered through J9, not the 5 V regulator.

C13 is **100 µF / 35 V** in the selected BOM (25 V minimum). It is across **VBIAS–AGND**, not the approximately 12 V supply. R14 || R15 = 50 kΩ, so the nominal bias time constant is 5 seconds. Keep the amplifier off/muted for about 20–25 seconds and verify VBIAS has settled before enabling audio. **J9 is unswitched and no automatic mute is fitted**; use external sequencing or the amplifier mute input. A power-up thump is possible.

**TP7 is the AGND scope-ground pad** near the audio stage; TP5 measures VBIAS. TP4 remains PGND. VBIAS is not ground. Avoid using grounded instrument clips to bridge separate ground branches.

PGND, MGND, DGND, and AGND join only at the NT1 copper star point near C1. Analog and digital ground pours are separate on both layers. The TL072 input has an open ground guard on both layers; the sensitive input net is approximately 8.9 mm long. Clean flux carefully.

If the amplifier internally connects input ground and supply ground, joining both J8 and J9 grounds at the amplifier creates another ground loop. In that case, use J8/2 as a shield connected at this PCB end only; the amplifier reference returns through J9/2. Check the actual amplifier before wiring. Enclosures and shields must not unintentionally bridge the ground branches.

## First power-up checkpoints

1. With Pico, TL072, amplifier, and TB6600 absent, check D1/D2/D3 and electrolytic polarity. Power J1 from a current-limited 12 V bench supply.
2. Check TP1 after the Schottky protection, TP2 at 5 V, and VSYS after D2. Switch off before installing Pico; then check TP3 at 3.3 V.
3. After installing TL072 with power off, check VBIAS and its DC output are near half the filtered analog supply. TP6 after the coupling capacitor should be near 0 V DC with the volume potentiometer connected.
4. R11/R12 are only needed if the encoder has no suitable pull-ups of its own. They are included in the selected assembly BOM: review the combined pull-up arrangement before use. Button firmware should enable internal pull-ups; RC parts provide additional filtering.
5. J4 expects a 3.3 V SPI module with BL as a logic input. GP22 must not power a bare backlight LED. Respect the Pico regulator's available peripheral current.
6. Test STEP and ENA at low driver current. Never unplug or plug the motor while powered. Motor phase current is not the same as 12 V supply current; verify the capacity of the originally contemplated 2 A adapter in actual operation.

## Recorded verification

- KiCad 10.0.7: ERC 0 messages; DRC 0 errors and 0 unconnected items.
- One **lib_footprint_mismatch** warning remains for the local Pico footprint, recorded in **reports/DRC.txt**. It is not suppressed. Pitch and pin assignment were compared; all **192 schematic pins** match the PCB, including unused pins.
- Module symbols use passive pin types; ERC cannot verify external module voltages, currents, and behaviour.
- Placement, preview, and schematic were visually reviewed. There has been no physical prototype, audio-noise measurement, or EMC validation.

## Source references

- [Raspberry Pi Pico 2 datasheet](https://datasheets.raspberrypi.com/pico/pico-2-datasheet.pdf)
- [RECOM R-78E-1.0](https://recom-power.com/pdf/Innoline/R-78E-1.0.pdf)
- [Reference TB6600 module](https://wiki.dfrobot.com/dri0043/)
- [AS5600 datasheet](https://look.ams-osram.com/m/7059eac7531a86fd/original/AS5600-DS000365.pdf)
- [TL072](https://www.ti.com/product/TL072)

The scripts are working design/export utilities. Running **build_board.py** overwrites the PCB with an unrouted version. Edit the finished project directly for normal changes. Supplied Gerbers describe the finished board.

