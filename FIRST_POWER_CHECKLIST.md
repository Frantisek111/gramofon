# First-power checklist — Gramofon A.1

Use this worksheet with [README build stages 5–9](README.md#5-inspect-and-finish-the-pcb), the [schematic](kicad/reports/Schematic.pdf), and the [hardware reference](kicad/README.md). Blank results mean **not measured**, not passed. This is a prototype acceptance record, not a factory test certificate.

| Build record | Fill in |
| --- | --- |
| Board revision / identifier | A.1 / __________ |
| Date / builder | __________ |
| Supply voltage / current limit | __________ V / __________ A |
| TB6600 model / motor model | __________ |
| Driver current / microstep setting | __________ |
| Firmware version / commit | Not supplied in this repository / __________ |

## 1. Unpowered inspection

- [ ] USB, supply, Pico, TL072, driver, amplifier, and peripherals disconnected.
- [ ] Solder joints inspected; no bridges or unexplained supply-to-ground shorts.
- [ ] D1, D2, D3 and every electrolytic capacitor match the schematic polarity.
- [ ] Pico sockets parallel; DIP-8 socket notch oriented correctly.
- [ ] C13 is at least 25 V; selected part is 100 µF / 35 V.
- [ ] Wiring labelled, insulated, and strain-relieved.
- [ ] High-impedance audio input area cleaned of flux.

## 2. Unloaded power checks

Leave socketed modules and external loads disconnected. Apply current-limited 12 V at J1. Begin with a conservative current limit for the unloaded board; this document does not prescribe an unverified whole-system current budget.

| Measurement | Positive probe | Reference / negative probe | Expected | Measured | Pass |
| --- | --- | --- | --- | --- | --- |
| Input | J1/1 | J1/2 (PGND) | Applied 12 V supply | _____ V | ☐ |
| Protected rail | TP1 | TP4 (PGND) | Input minus protection-path drop | _____ V | ☐ |
| Regulated rail | TP2 | U2/2 (DGND) | Approximately 5 V | _____ V | ☐ |
| Pico supply | U1/39 (VSYS) | U1/38 (DGND) | Slightly below 5 V after D2 | _____ V | ☐ |
| Unloaded input current | Supply display | — | Record; investigate unexpected draw | _____ mA | ☐ |

- [ ] No sustained current limiting, unexpected heating, smell, or unstable rail.
- [ ] Supply switched off before fitting Pico 2.

## 3. Pico and analog checks

Install Pico with USB toward the PCB top edge. Check 3.3 V, then power off before fitting TL072 and the volume potentiometer. Keep the amplifier off or muted. Allow about 20–25 seconds for bias settling and verify it has actually settled.

| Measurement | Positive probe | Reference / negative probe | Expected | Measured | Pass |
| --- | --- | --- | --- | --- | --- |
| Pico 3.3 V | TP3 | U1/38 (DGND) | Approximately 3.3 V | _____ V | ☐ |
| Analog supply VA | U3/8 | TP7 (AGND) | Filtered protected supply; record actual value | _____ V | ☐ |
| Bias | TP5 | TP7 (AGND) | Approximately VA / 2, stable after settling | _____ V | ☐ |
| TL072 output DC | U3/1 | TP7 (AGND) | Approximately VA / 2 | _____ V | ☐ |
| Coupled output DC | TP6 | TP7 (AGND) | Approximately 0 V with pot connected | _____ V | ☐ |

**Probe carefully around IC/socket pins.** TP5 is VBIAS, not ground. Use TP7 for analog measurements. Do not use grounded scope clips or multiple instruments to bridge the separate ground branches.

## 4. External modules — power off before connecting

- [ ] AS5600 pin order checked; chip DIR strapped to GND or its own VDD, never floating.
- [ ] I2C pull-ups checked together with installed R11/R12.
- [ ] Display uses 3.3 V signals; BL is a logic input, not a bare LED supply.
- [ ] TB6600 accepts 5 V common-anode inputs and has internal input resistors.
- [ ] Driver ENA polarity, minimum pulse width, current setting, and motor pairs verified.
- [ ] Amplifier input/power grounding checked against the hardware reference.
- [ ] Amplifier kept off/muted until bias settles; J9 itself provides no delay or mute.

## 5. Functional validation — requires application firmware

These checks cannot pass until suitable firmware and the mechanical assembly exist.

- [ ] STEP waveform, DIR, and ENA verified before loading the mechanism.
- [ ] Low-speed test completes without missed steps or unexpected heating.
- [ ] Buttons, display, and encoder respond correctly.
- [ ] Platter speed measured independently and compared with the requested speed.
- [ ] Audio tested at low volume; hum, distortion, and startup transient recorded.

| Result | Record |
| --- | --- |
| Requested / measured platter speed | _____ / _____ rpm |
| STEP pulse rate / pulse width | _____ Hz / _____ µs |
| Loaded supply current | _____ A |
| Run time / temperature observations | __________ |
| Audio and startup observations | __________ |
| Remaining faults / changes | __________ |

Stop at an unexplained failure. Switch power off, investigate that stage, and repeat affected checks after correcting it. Passing ERC/DRC is not a substitute for this record.
