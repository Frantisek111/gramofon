# Step-by-step build guide

This guide covers ordering, assembly, wiring, and staged electrical checks of the revision A.1 controller. Application firmware, mechanical construction, and final system calibration remain to be completed.

## 1. Download and open the project

1. On GitHub, select **Code → Download ZIP**, or clone the repository if you have access.
2. Extract the files into a normal folder and keep the directory structure intact.
3. Open **kicad/Gramofon.kicad_pro** in KiCad 10. The local symbol and footprint libraries are included.
4. Review the schematic, PCB, [hardware reference](kicad/README.md), and [recorded checks](kicad/reports/DRC.txt).

Alternatively, extract **Gramofon_KiCad_revA1.zip**. Its KiCad folder is named **Gramofon/**. The separate Gerber ZIP is for manufacturing. If you change the design, rerun ERC/DRC and regenerate all manufacturing exports; do not mix revisions.

## 2. Prepare the tools

Prepare a soldering iron, solder, flux, suitable cleaning materials, cutters, multimeter, and a current-limited 12 V bench supply. A scope or logic analyzer is useful for STEP pulse verification. Read the connector and grounding instructions before connecting anything.

## 3. Order boards and factory assembly

1. Upload **Gramofon_Gerber_revA1.zip** to the PCB supplier.
2. Verify the outline is **100 × 80 mm**. Select **two layers, FR-4, 1.6 mm, 1 oz copper**. The original finish is **black mask, white silkscreen, ENIG**, with tented vias.
3. Choose your quantity. The recorded quotation uses **five boards**, with **top-side Standard PCBA** on all five.
4. Upload **JLCPCB_BOM_selected.csv** and **JLCPCB_CPL_selected.csv** from the KiCad folder. Use the files ending in **_selected**.
5. Verify the supplier matches each LCSC code. There are **31 BOM rows (C6 and C13 share one row), 28 unique catalogue codes, and 52 placements per board**.
6. Review the [selection notes](kicad/JLCPCB_selection_notes.md) and placement preview. Q1–Q3 and D2 already have catalogue-specific rotation corrections; do not automatically rotate them again.
7. Confirm Pico 2, its sockets, TL072, and its socket are excluded from factory assembly. J2/J11 are solder holes; test pads and NT1 are copper features, not missing parts.
8. Check the final price, quantity, shipping, taxes, substitutions, and placement preview before ordering. Recorded prices are historical, not a current quotation.

## 4. Buy the remaining parts

Use the [Google Sheets shopping list](https://docs.google.com/spreadsheets/d/1anCTLmXJGgF5NY_hbknKv2t75n0XsbWzQaYSRynuCXE/edit) and select quantities for the number of boards you actually intend to complete.

| Part | Per board | For five boards |
|---|---:|---:|
| Raspberry Pi Pico 2 | 1 | 5 |
| Female header, 1×20, 2.54 mm pitch | 2 | 10 |
| DIP-8 socket, 7.62 mm width | 1 | 5 |
| TL072CP, DIP-8 | 1 | 5 |

If your Pico has no pins fitted, also provide two matching 1×20 male headers per Pico. They are needed to plug it into the female sockets and are not separately listed in the original four-line hand-assembly BOM.

External parts include the TB6600 module, compatible motor, AS5600 breakout, GC9A01 SPI display, ceramic/crystal cartridge, mono amplifier, speaker, 10–50 kΩ logarithmic volume potentiometer, three buttons, matching connector housings/contacts, wiring, power supply, and mechanical parts. Check what you already own.

## 5. Inspect and finish the PCB

1. Disconnect all power. Inspect both sides for solder bridges, damaged parts, and poor joints.
2. Verify diode and electrolytic capacitor polarity against the schematic and pad numbers.
3. Solder the two female headers at U1, keeping them parallel and flush. Fit the DIP-8 socket at U3 with its orientation mark aligned to the PCB.
4. Leave Pico 2 and TL072 out of their sockets for the first checks.
5. Prepare and label the TB6600 wires at J2/J11. Insulate exposed conductors and provide strain relief; keep the driver disconnected.
6. Clean flux from the high-impedance cartridge input area. With power off, check for unintended shorts between supply rails and ground.

**Checkpoint:** sockets fitted, polarity checked, and no unexplained supply-to-ground short.

## 6. Check power before installing peripherals

1. Disconnect USB, Pico, TL072, TB6600, amplifier, and peripherals.
2. Connect a current-limited 12 V supply to **J1/1 = +12 V, J1/2 = GND**. Use a conservative current limit for the unloaded board. Stop if the supply stays in current limit or a component heats unexpectedly.
3. Measure TP1: expect the input voltage minus the protection-path drop.
4. Measure TP2: expect approximately **5 V**. Check Pico VSYS after D2: slightly below 5 V. The RECOM regulator has no adjustment trimmer.
5. Turn power off. Install Pico 2 with its USB connector and pin numbers aligned to the PCB layout.
6. Power up and check TP3 is approximately **3.3 V**. Turn power off again.

**Checkpoint:** correct rails and no unexplained heating or excessive current. Do not connect peripherals until this passes.

## 7. Install TL072 and check the audio stage

1. With power off, insert TL072CP into U3, matching pin 1 and the socket notch.
2. Connect the volume potentiometer to **J7/1 = BUF OUT, J7/2 = wiper, J7/3 = GND**.
3. Keep the amplifier off or muted and power the controller. Measure VBIAS at TP5 relative to TP7 (AGND). R14/R15 and C13 give a nominal 5-second time constant; allow about 20–25 seconds and verify that VBIAS and the op-amp DC output have settled near half the filtered analog supply. C13 is 100 µF / 35 V (25 V minimum), connected across VBIAS and AGND.
4. Check TP6 after the coupling capacitor: approximately **0 V DC** with the potentiometer connected.
5. Turn power off before connecting the cartridge at J6 and amplifier signal at J8. Power the amplifier through J9, not from the 5 V regulator. J9 is unswitched: add an external power switch or use the amplifier mute input to keep it off/muted until the controller bias settles. No automatic mute or delay is fitted; simultaneous power-up can produce a thump.
6. Follow the grounding notes in the hardware reference. An amplifier that joins its input and power grounds internally can create a second ground loop if both return cables are connected.

This circuit is for a ceramic/crystal cartridge, not an MM/MC RIAA cartridge. Begin audio testing at low volume after checking the external amplifier's supply and speaker requirements.

## 8. Connect controls and peripherals

With power off, connect the AS5600 at J3, display at J4, and buttons at J5 using the [connector and GPIO tables](kicad/README.md#connectors). Verify each module's actual pinout: do not assume matching wire colours or connector order.

- Use 3.3 V-compatible signals. Display BL must be a logic input; GP22 must not directly power a bare backlight LED.
- Verify the AS5600 chip DIR pin is tied to GND or its own supply on the actual breakout, using its schematic and an unpowered continuity check. Do not leave it floating. J3 has only power and I2C; fit a strap on the module if needed. GND selects clockwise increasing angle, VDD counterclockwise. This is separate from TB6600 DIR.
- Check the AS5600 breakout's pull-ups. R11/R12 are in the selected factory BOM; omit or remove them if the combined pull-up arrangement is unsuitable for your module.
- Respect the available current capacity of the Pico's 3.3 V supply.
- Keep cartridge cables away from motor and switching-power wiring.

## 9. Wire the external motor driver

1. Keep power disconnected. Confirm the TB6600 module supports **5 V common-anode optocoupler inputs with internal current-limiting resistors**.
2. Connect J2 pins 1–6 to **PUL+, PUL−, DIR+, DIR−, ENA+, ENA−**, respectively.
3. Connect J11/1 to driver supply positive and J11/2 to supply ground. Verify the driver's allowed voltage range.
4. Identify the motor winding pairs and connect them to the driver's motor outputs according to its manual. The motor does not connect directly to this PCB.
5. Select a conservative phase-current setting appropriate to the motor and a known microstep setting.
6. Verify ENA polarity and minimum STEP pulse width for your module. Never connect or disconnect the motor while powered.

## 10. Add firmware before attempting operation

**No ready-to-flash application firmware is included.** The motor, display, buttons, and speed control will not work merely because the hardware is assembled.

Firmware must generate STEP on GP2, set DIR on GP3, handle ENA/DISABLE on GP4, read the encoder on GP8/GP9, read the buttons, and drive the display. See the hardware reference for all GPIO assignments. Use stable hardware-timed pulses such as PIO and meet the specific driver's timing requirements.

Once firmware is available:

1. Test enable/disable and direction with the mechanical load disconnected where practical.
2. Verify STEP pulses using a scope or logic analyzer.
3. Start at low speed and check direction, missed steps, supply current, and temperature.
4. Calculate the required pulse rate:

   **STEP Hz = platter RPM / 60 × full steps per motor revolution × microsteps per full step × motor revolutions per platter revolution**

5. Measure actual platter speed and tune for the mechanism you built. The original estimate of about 33.3 kHz at 33⅓ rpm and 1/16 microstepping depends on the original transmission ratio; it is not a universal setting.

## 11. Mount and validate the prototype

1. Use the four 3.2 mm holes for M3 mounting. Centres are 92 × 72 mm apart, 4 mm from the edges. Metal washers/spacers must stay within the documented 6 mm diameter clearance.
2. Ensure the enclosure cannot short conductors or bridge the separate ground regions.
3. Secure cables, maintain connector/USB access, and follow the external driver's and amplifier's cooling requirements.
4. Record rail voltages, current, motor settings, firmware version, platter speed, and audio results before treating the assembly as validated.

## Troubleshooting

| Symptom | First checks |
|---|---|
| No 5 V | J1 polarity, supply, F1, D1, U2 pinout; inspect unpowered first |
| 5 V present, no 3.3 V | D2/VSYS, Pico orientation, socket contacts |
| Motor does not move | Firmware, STEP waveform, ENA polarity, winding pairs, driver power |
| Wrong speed | Motor step count, microstep switches, transmission ratio, measured pulse rate |
| Display/encoder unresponsive | Module pinout, 3.3 V, GPIO mapping, pull-ups, firmware |
| Power-up thump | Keep amplifier off/muted until VBIAS settles; J9 has no sequencing |
| Hum or distortion | Cartridge type, VBIAS, C16 polarity, amplifier grounding, volume wiring |

Switch power off before changing wiring. Diagnose one stage at a time and record design changes.

