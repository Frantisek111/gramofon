# JLCPCB selected parts — 26 October 2026

[Saved design](https://cart.jlcpcb.com/smt-order/?pcbFileNo=e50290e6051b41c7871e1c4ce3379ea6) — access may require the original account.

All 32 uploaded BOM rows were matched: **52 components per board**, grouped into 28 unique catalogue codes. The recorded configuration was five boards, top-side Standard PCBA. At the last verification on 26 October 2026, the order was in the cart and unpaid.

The original quote showed PCB €22.26, assembly/components €93.95, and displayed merchandise total **€116.22**. Later, the cart showed estimated shipping €1.78 and coupon −€8.90, giving **€109.10**. Individual displayed values are rounded. Final taxes and charges require checkout confirmation. These are historical figures; stock and prices can change.

## Files for repeat orders

- **JLCPCB_BOM_selected.csv:** selected catalogue codes and actual replacement specifications.
- **JLCPCB_CPL_selected.csv:** placements with rotations verified in the supplier preview.
- **JLCPCB_hand_solder.csv:** remaining home-assembly items.
- **reports/JLCPCB-quote.jpg:** original quotation screenshot.

Q1–Q3 are rotated 180° relative to the original KiCad export because the supplier model uses a different default orientation. D2 has the same correction so its cathode stripe faces VSYS (the upper pad). In the original top-view orientation, D1's cathode is on the right and D3's at the bottom. These corrections are also stored in the saved supplier design. The PCB itself is unchanged.

**Upload the pair ending in _selected.csv.** The original BOM/CPL files are working inputs from before matching and rotation corrections. Always inspect the supplier's actual preview: catalogue models may change.

## Revision A.1

Use Gramofon_Gerber_revA1.zip for the revised PCB. The recorded cart/quote predates this revision and must be updated before ordering. TP7 is a bare AGND test pad, so the selected BOM and CPL remain at 52 assembled components per board. C13 was already selected as 35 V; schematic and generic BOM labels now agree.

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

