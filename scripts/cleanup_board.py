from pathlib import Path
import pcbnew as p,json
out=Path(__file__).resolve().parents[1]/'kicad'
d=json.loads((out/'reports/drc.json').read_text(encoding='utf8'))
bad={i['uuid'] for v in d['violations'] if v['type']=='track_dangling' for i in v['items']}
path=out/'Gramofon.kicad_pcb'; src=path.read_text(encoding='utf8')
import re
for match in reversed(list(re.finditer(r'\(segment\s',src))):
    start=match.start(); depth=0
    for end in range(start,len(src)):
        if src[end]=='(':depth+=1
        elif src[end]==')':depth-=1
        if depth==0:break
    if any(k in src[start:end+1] for k in bad):src=src[:start]+src[end+1:]
path.write_text(src,encoding='utf8'); b=p.LoadBoard(str(path))
thermal={i['uuid'] for v in d['violations'] if v['type']=='starved_thermal' for i in v['items']}
for f in b.GetFootprints():
    changed=False
    for pad in f.Pads():
        if pad.m_Uuid.AsString() in thermal:pad.SetLocalZoneConnection(p.ZONE_CONNECTION_FULL); changed=True
    if changed:p.FootprintSave(str(out/'Gramofon.pretty'),f)
p.ZONE_FILLER(b).Fill(b.Zones()); p.SaveBoard(str(out/'Gramofon.kicad_pcb'),b)
