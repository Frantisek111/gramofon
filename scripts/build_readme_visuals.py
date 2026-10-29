"""Generate documentation SVGs from the verified PCB pad-coordinate export."""
from pathlib import Path
from html import escape
import json

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'kicad' / 'reports'
OUT.mkdir(exist_ok=True)
INK = '#182d3e'
def start(w,h,title,subtitle):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img"><title>{escape(title)}</title><rect width="100%" height="100%" fill="#f6f8fa"/>',
            '<style>text{font-family:Arial,sans-serif;fill:#182d3e}.title{font-size:30px;font-weight:700}.sub{font-size:15px;fill:#536576}.head{font-size:18px;font-weight:700}.body{font-size:15px}.small{font-size:13px}</style>',
            f'<text x="36" y="48" class="title">{escape(title)}</text><text x="36" y="78" class="sub">{escape(subtitle)}</text>']
def text(a,x,y,s,cls='body'):
    a.append(f'<text x="{x}" y="{y}" class="{cls}">{escape(s)}</text>')
def box(a,x,y,w,h,title,lines,color='#167c80'):
    a.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="white" stroke="#ced8df"/><rect x="{x}" y="{y}" width="5" height="{h}" rx="2" fill="{color}"/>')
    text(a,x+18,y+29,title,'head')
    for i,line in enumerate(lines):text(a,x+18,y+56+i*23,line)
def wire(a,pts,color='#167c80'):
    a.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="3"/>')

a=start(1240,1060,'Gramofon / system wiring','Revision A.1 · Functional cable map, not a substitute for module pinouts · Wire with power disconnected')
box(a,445,125,350,780,'GRAMOFON CONTROLLER',[
 'J1   12 V input', '', 'J2   Driver control', 'J11  Driver power', '',
 'J3   Encoder / I2C', '', 'J4   Display / SPI', '', 'J5   Three buttons', '',
 'J6   Cartridge input', '', 'J7   Volume potentiometer', '', 'J8   Amplifier signal', 'J9   Amplifier power', '', 'J10  Optional expansion'])
box(a,36,125,350,95,'12 V DC supply',['J1/1 → +12 V; J1/2 → supply GND','Current limit for first power-up'],'#b56730')
wire(a,'386,170 445,170','#b56730')
box(a,36,260,350,170,'External TB6600 module',['J2/1…6 → PUL+, PUL−, DIR+,', 'DIR−, ENA+, ENA− respectively', 'J11/1 → V+; J11/2 → power GND', '5 V common-anode inputs required', 'Internal input resistors required'])
wire(a,'386,282 415,282 415,226 445,226')
wire(a,'386,310 425,310 425,249 445,249','#b56730')
box(a,36,465,350,95,'Stepper motor',['Connect winding pairs to TB6600', 'A+/A− and B+/B−; never to the PCB'])
wire(a,'205,430 205,465')
box(a,854,125,350,140,'AS5600 breakout',['J3/1…4 → 3V3, GND, SDA, SCL', 'Strap chip DIR to GND or VDD', 'on the breakout; never floating.', 'J3 does not carry DIR.'])
wire(a,'795,295 825,295 825,195 854,195')
box(a,854,300,350,140,'GC9A01 display',['J4/1…8 → GND, 3V3, SCK, MOSI,', 'CS, DC, RST, BL respectively', 'BL must be a 3.3 V logic input.', 'Check the actual module pin order.'])
wire(a,'795,341 825,341 825,370 854,370')
box(a,854,475,350,115,'Three normally-open buttons',['J5/1 → common GND', 'J5/2, /3, /4 → B1, B2, B3', 'Each button closes its input to GND.'])
wire(a,'795,387 815,387 815,500 854,500')
box(a,36,605,350,115,'Ceramic / crystal cartridge',['J6/1…4 → L HOT, L GND,', 'R HOT, R GND respectively', 'This board is not an MM/MC preamp.'])
wire(a,'386,655 405,655 405,433 445,433')
box(a,36,760,350,130,'10–50 kΩ logarithmic pot',['J7/1 → high / BUF OUT', 'J7/2 → wiper', 'J7/3 → low / AGND', 'Check rotation before final mounting.'])
wire(a,'386,810 425,810 425,479 445,479')
box(a,854,635,350,175,'External amplifier + speaker',['J8/1 → audio input', 'J8/2 → shield / analog return*', 'J9/1 → power +; J9/2 → power GND', 'J9 is unswitched: use external', 'power sequencing or amplifier mute.'],'#b56730')
wire(a,'795,525 835,525 835,680 854,680')
wire(a,'795,548 825,548 825,726 854,726','#b56730')
box(a,36,940,1168,90,'Grounding and startup',['* If the amplifier joins signal and power grounds internally, follow the hardware-reference shield-only arrangement at J8.', 'Keep the amplifier off/muted for about 20–25 seconds and verify VBIAS settles. Connect the speaker to the amplifier.'],'#b56730')
a.append('</svg>');(OUT/'wiring.svg').write_text('\n'.join(a),encoding='utf-8')

data=json.loads((OUT/'board-map-data.json').read_text())
d={x['ref']:x for x in data}
a=start(1240,1040,'Gramofon / annotated board map','Revision A.1 · Top view · Pad locations from the KiCad PCB · Simplified component outlines; no copper shown')
ox,oy,scale=55,155,7
def pt(xy):return ox+(xy[0]-50)*scale,oy+(xy[1]-50)*scale
a.append(f'<rect x="{ox}" y="{oy}" width="700" height="560" rx="10" fill="#e5efeb" stroke="#23644e" stroke-width="3"/>')
for xy in [(54,54),(146,54),(54,126),(146,126)]:
    x,y=pt(xy);a.append(f'<circle cx="{x}" cy="{y}" r="11" fill="#f6f8fa" stroke="#759c8b"/>')
x,y=pt([92.5,50.5]);a.append(f'<rect x="{x}" y="{y}" width="145" height="356" rx="7" fill="#b7d8c4" stroke="#23644e"/>')
text(a,x+28,y+190,'U1 / PICO 2','head');text(a,x+35,y+214,'USB AT TOP','small')
a.append(f'<rect x="{x+48}" y="{y-9}" width="50" height="24" fill="#f6f8fa" stroke="#23644e"/>')
x,y=pt([118,109]);a.append(f'<rect x="{x}" y="{y}" width="68" height="85" rx="5" fill="#fff" stroke="#536576"/>')
text(a,x+17,y+43,'U3','head');text(a,x+10,y+63,'TL072','small');text(a,x+4,y-10,'notch ↑','small')
for ref,item in d.items():
    if not (ref.startswith(('J','TP')) or ref in ['U1','U3']):continue
    for p in item['pads']:
        x,y=pt(p['xy']);color='#e4ad36' if ref.startswith('TP') else '#fff'
        if p['n']=='1' and not ref.startswith('TP'):a.append(f'<rect x="{x-5}" y="{y-5}" width="10" height="10" fill="{color}" stroke="#23644e" stroke-width="2"/>')
        else:a.append(f'<circle cx="{x}" cy="{y}" r="5" fill="{color}" stroke="#23644e" stroke-width="2"/>')
    if ref not in ['U1','U3']:
        x,y=pt(item['xy']);text(a,x-5,y-13,ref,'small')
text(a,55,755,'Square pad = pin 1. Connector order follows PCB pin numbers, not cable colours.','body')
box(a,805,130,390,230,'CONNECTORS',[
 'J1   12 V input (+, GND)', 'J2   TB6600 control, pins 1–6', 'J11  TB6600 power (+, MGND)',
 'J3   AS5600 encoder', 'J4   GC9A01 display', 'J5   Buttons   ·   J10   Expansion', 'J6 / J7 / J8 / J9   Audio connections'])
box(a,805,385,390,225,'TEST POINTS',[
 'TP1  Protected input rail', 'TP2  5 V   ·   TP3  3.3 V', 'TP4  PGND / power return', 'TP5  VBIAS — not ground',
 'TP6  BUF OUT / AC-coupled audio', 'TP7  AGND / audio scope ground', 'Use the return for the measured branch.'])
box(a,805,635,390,155,'ORIENTATION',[
 'Pico USB connector faces the top edge.', 'U3 pin 1 is the upper-left socket pad.', 'TL072 notch faces the top edge.', 'Install modules only with power off.'])
box(a,55,825,1140,170,'POLARITY CHECKS — SAME TOP-VIEW ORIENTATION',[
 'J1/1 = +12 V; J9/1 and J11/1 = protected positive supply. The next pad is the corresponding ground.',
 'D1 cathode faces right; D2 cathode faces up toward VSYS; D3 cathode faces down.',
 'Electrolytic pad 1 is positive: verify every capacitor against the schematic and PCB markings.',
 'C13 positive = VBIAS. C16 positive faces TL072 output (FOLLOW). TP7 is the analog ground test pad.',
 'This map is a location aid. Use the schematic and hardware reference for assembly and grounding.'],'#b56730')
a.append('</svg>');(OUT/'board-map.svg').write_text('\n'.join(a),encoding='utf-8')
print('Created wiring.svg and board-map.svg')
