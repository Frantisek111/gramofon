from pathlib import Path
import pcbnew as p,json,xml.etree.ElementTree as E,re
out=Path(__file__).resolve().parents[1]/'kicad'; path=out/'Gramofon.kicad_pcb'
b=p.LoadBoard(str(path))
for t in b.GetDrawings():
    if isinstance(t,p.PCB_TEXT) and t.GetText().startswith('P+ '):t.SetLayer(p.Dwgs_User)
def label(s,x,y,size=.85):
    t=p.PCB_TEXT(b);t.SetText(s);t.SetPosition(p.VECTOR2I(p.FromMM(x),p.FromMM(y)));t.SetLayer(p.F_SilkS);t.SetTextSize(p.VECTOR2I(p.FromMM(size),p.FromMM(size)));t.SetTextThickness(p.FromMM(.13));b.Add(t)
for i,s in enumerate(['P+','P-','D+','D-','E+','E-']):label(s,59+5.08*i,54.5)
label('+12V',55,87,.8);label('GND',61,87,.8)
label('AMP +12 / GND',61,122,.8)
label('NO MOTOR HOT-PLUG',72,62,.7)
label('AS5600',138,58,.8);label('SPI DISPLAY',135,76,.8)
# Assign unused Pico pins to the explicit no-connect nets from the schematic.
xml=E.parse(out/'reports/netlist.xml')
for net in xml.findall('./nets/net'):
    name=net.attrib['name']
    if name.startswith('unconnected-'):
        ni=p.NETINFO_ITEM(b,name);b.Add(ni)
        for node in net.findall('node'):
            for f in b.GetFootprints():
                if f.GetReference()==node.attrib['ref']:
                    for pad in f.Pads():
                        if pad.GetNumber()==node.attrib['pin']:pad.SetNet(ni)
p.SaveBoard(str(path),b)
src=path.read_text(encoding='utf8')
stack='''(stackup
 (layer "F.SilkS" (type "Top Silk Screen") (color "White"))
 (layer "F.Mask" (type "Top Solder Mask") (color "Black") (thickness 0.01))
 (layer "F.Cu" (type "copper") (thickness 0.035))
 (layer "dielectric 1" (type "core") (thickness 1.51) (material "FR4") (epsilon_r 4.5) (loss_tangent 0.02))
 (layer "B.Cu" (type "copper") (thickness 0.035))
 (layer "B.Mask" (type "Bottom Solder Mask") (color "Black") (thickness 0.01))
 (layer "B.SilkS" (type "Bottom Silk Screen") (color "White"))
 (copper_finish "ENIG") (dielectric_constraints no))'''
assert '(stackup' not in src
src=src.replace('(setup','(setup\n'+stack,1);path.write_text(src,encoding='utf8')
boardnets={(f.GetReference(),a.GetNumber()):a.GetNetname() for f in b.GetFootprints() for a in f.Pads()}
sch={(node.attrib['ref'],node.attrib['pin']):net.attrib['name'] for net in xml.findall('./nets/net') for node in net.findall('node')}
differences=[(k,v,boardnets.get(k)) for k,v in sch.items() if boardnets.get(k)!=v]
assert not differences,differences
(out/'reports/connectivity-check.txt').write_text(f'All {len(sch)} schematic pins agree with PCB net names, including explicit no-connects.\n100 x 80 mm outline; mounting centers 4 mm from each corner.\n',encoding='utf8')
print('Schematic/PCB connectivity matches:',len(sch),'pins')
