# JLCPCB selected parts — 28 October 2026

[Saved A.1 design](https://cart.jlcpcb.com/smt-order/?pcbFileNo=7665a0c785504cb689df504bb26b9110) — access requires the original account.

All **31 uploaded BOM rows** were matched and selected: **52 components per board**, grouped into **28 unique catalogue codes**. C6 and C13 share one BOM row because they use the same C371254 capacitor. The Google Sheet parts tab may list those references separately. Five boards are configured for top-side Standard PCBA.

Revision A.1 was saved to the cart, unpaid, on 28 October 2026 as **Gramofon_Gerber_revA1_Y3** (PCB Y3-13915445A; PCBA SMT026102863925-13915445A). The old revision A cart item was removed.

| Cart item | EUR |
| --- | ---: |
| PCB fabrication | 19.39 |
| Assembly and components | 94.81 |
| Merchandise total | 114.20 |
| Estimated shipping | 27.40 |
| Displayed coupon | -8.98 |
| Cart subtotal | **132.62** |

These are cart estimates recorded on 28 October 2026, not a paid invoice. Confirm final taxes and charges at checkout. Quoted production: PCB 24 hours, assembly 4–5 days; estimated dispatch 2 November 2026, subject to payment and production review. The board is 100 × 80 mm; assembly rails increase the quoted outline to 100 × 90 mm. Stock and prices can change.

## Files for repeat orders

- **JLCPCB_BOM_selected.csv:** selected catalogue codes and actual replacement specifications.
- **JLCPCB_CPL_selected.csv:** placements with rotations verified in the supplier preview.
- **JLCPCB_hand_solder.csv:** remaining home-assembly items.
- **reports/JLCPCB-A1-quote.png** and **reports/JLCPCB-A1-cart.png:** current quotation and unpaid cart screenshots.
- **reports/JLCPCB-quote.jpg:** historical revision A quotation.

Q1–Q3 are rotated 180° relative to the original KiCad export because the supplier model uses a different default orientation. D2 has the same correction so its cathode stripe faces VSYS (the upper pad). In the original top-view orientation, D1's cathode is on the right and D3's at the bottom. These corrections are also stored in the saved supplier design. The PCB itself is unchanged.

**Upload the pair ending in _selected.csv.** The original BOM/CPL files are working inputs from before matching and rotation corrections. Always inspect the supplier's actual preview: catalogue models may change.

## Revision A.1

Use Gramofon_Gerber_revA1.zip for the revised PCB. The cart now contains this revision, and the assembly preview has been checked. TP7 is a bare AGND test pad, so the selected BOM and CPL remain at 52 assembled components per board. C13 was already selected as 35 V; schematic and generic BOM labels now agree.

## Selected substitutions

- C3: Murata 10 µF / 50 V, X5R, 0805; C4: Samsung 10 µF / 25 V, X5R, 0805. X5R was selected for these filtering positions. All 100 nF decoupling capacitors remain X7R / 50 V.
- C13: 100 µF / 35 V, identical to C6; higher voltage rating with matching diameter/pitch.
- C16: 10 µF / 50 V, 6.3 mm diameter, 2.5 mm lead pitch.
- J1/J9: WJ500V-5.08-2P, C8465. Manufacturer drawing checked: 5.08 mm pitch, recommended 1.2 mm holes versus 1.3 mm PCB holes, body about 10.16 × 10 mm, height about 14 mm above the board.
- J3–J8: JST-XH connectors without additional locating posts. AS5600/GC9A01 labels in the original BOM describe connector purpose, not an assembled sensor/display module.
- F1: BSMD1812-200-30V, genuine 2 A hold / 30 V, C960026.

## Home assembly

Per board: two separate 1×20 female headers at 2.54 mm pitch, Pico 2, a DIP-8 socket of 7.62 mm width, and TL072CP. U1 represents two physical sockets under one reference. TL072 is intentionally socketed. These items were excluded from factory assembly for that reason, not because all are unavailable individually.

An unpinned Pico also needs matching male headers; check what the purchased module includes.

TB6600, motor, display, AS5600 breakout, potentiometer, buttons, amplifier, and cables are external. J2/J11 solder holes, test pads, and the NT1 copper net tie are not purchased components.

