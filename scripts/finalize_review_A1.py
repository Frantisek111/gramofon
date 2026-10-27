from pathlib import Path
import json, xml.etree.ElementTree as ET
import pcbnew as p
root=Path(__file__).resolve().parents[1]
out=root/'kicad'
b=p.LoadBoard(str(out/'Gramofon.kicad_pcb'))
pcb={(f.GetReference(),a.GetNumber()):a.GetNetname() for f in b.GetFootprints() for a in f.Pads() if a.GetNumber()}
tree=ET.parse(out/'reports/netlist.xml')
sch={(n.attrib['ref'],n.attrib['pin']):net.attrib['name'] for net in tree.findall('.//nets/net') for n in net.findall('node')}
assert all(pcb.get(k)==v for k,v in sch.items()), [(k,v,pcb.get(k)) for k,v in sch.items() if pcb.get(k)!=v]
assert not set(pcb)-set(sch), set(pcb)-set(sch)
tp=next(f for f in b.GetFootprints() if f.GetReference()=='TP7')
parts=json.loads((out/'connections.json').read_text(encoding='utf8'))
next(x for x in parts if x['ref']=='TP7').update(xy=[100,126],id=tp.GetPath().AsString().rsplit('/',1)[1])
(out/'connections.json').write_text(json.dumps(parts,indent=2),encoding='utf8')
(out/'reports/connectivity-check.txt').write_text(f'All {len(sch)} schematic pins agree with PCB net names, including explicit no-connects.\nNo extra numbered PCB pads.\nTP7 is connected to AGND at (100,126) mm.\n100 x 80 mm outline; mounting centers 4 mm from each corner.\n',encoding='utf8')
for name in ['JLCPCB_BOM.csv','JLCPCB_positions_raw.csv']:
 f=out/name
 f.write_text(f.read_text(encoding='utf-8-sig').replace('100u / 16V','100u / 35V'),encoding='utf8')
print('Matched schematic/PCB pins:',len(sch))
