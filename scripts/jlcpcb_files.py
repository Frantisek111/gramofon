from pathlib import Path
import csv,json,collections
import pcbnew as p
root=Path(__file__).resolve().parents[1]; out=root/'kicad'
parts=json.loads((out/'connections.json').read_text(encoding='utf8'))
groups=collections.OrderedDict()
skip={'U1':'Two separate 1x20 female sockets for Pico 2; hand assembly',
      'U3':'DIP-8 socket and TL072CP; hand assembly',
      'J2':'Solder wire holes, no component', 'J11':'Solder wire holes, no component',
      'NT1':'Copper net tie, no component'}
for c in parts:
    ref=c['ref']
    if ref in skip or ref.startswith('TP'):continue
    v=c['val']; fp=c['fp'].split(':')[-1].removeprefix('Local_')
    if ref.startswith('R'):
        val=v.split(' /')[0]; fp='1206' if ref=='R13' else '0805'
        v=val+' 1% '+('0.25W' if ref=='R13' else '0.125W')
    if ref.startswith('C') and '0805' in fp:
        fp='0805'
        if v.startswith('100n'):v='100nF 50V X7R 10%'
        elif ref=='C3':v='10uF 35V X7R 20%'
        elif ref=='C4':v='10uF 10V X7R 20%'
    groups.setdefault((v,fp),[]).append(ref)
with (out/'JLCPCB_BOM.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow(['Comment','Designator','Footprint','LCSC Part #'])
    for (v,fp),refs in groups.items():w.writerow([v,','.join(refs),fp,''])
board=p.LoadBoard(str(out/'Gramofon.kicad_pcb')); refs={r for rs in groups.values() for r in rs}
with (out/'JLCPCB_CPL.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow(['Designator','Mid X','Mid Y','Layer','Rotation'])
    for fp in board.GetFootprints():
        if fp.GetReference() not in refs:continue
        pads=list(fp.Pads())
        if any(a.GetDrillSize().x for a in pads):
            x=sum(p.ToMM(a.GetPosition().x) for a in pads)/len(pads)
            y=-sum(p.ToMM(a.GetPosition().y) for a in pads)/len(pads)
        else:x=p.ToMM(fp.GetPosition().x);y=-p.ToMM(fp.GetPosition().y)
        w.writerow([fp.GetReference(),f'{x:.4f}mm',f'{y:.4f}mm','Top',fp.GetOrientationDegrees()])
with (out/'JLCPCB_manual_initial.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow(['Reference','Reason']);w.writerows(skip.items())
print('JLCPCB BOM:',len(groups),'groups,',len(refs),'components. Excluded sockets, bare pads and net tie.')
