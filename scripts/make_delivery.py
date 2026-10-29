from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]; out=root/'kicad'
reports=['DRC.txt','drc-A1.json','ERC.txt','Schematic.pdf','PCB-top.png','connectivity-check.txt','drill-report.txt','netlist.xml','JLCPCB-quote.jpg','JLCPCB-A1-quote.png','JLCPCB-A1-cart.png','wiring.svg','board-map.svg','board-map-data.json']
files=[p for p in out.iterdir() if p.suffix in ['.kicad_pro','.kicad_pcb','.kicad_sch','.kicad_sym','.csv','.md'] or p.name in ['fp-lib-table','sym-lib-table']]
files+=list((out/'Gramofon.pretty').glob('*.kicad_mod'))
files.append(out/'connections.json')
files+=[out/'reports'/n for n in reports]
files+=list((out/'fabrication').iterdir())
with ZipFile(root/'Gramofon_KiCad_revA1.zip','w',ZIP_DEFLATED) as z:
    for name in ['README.md','BUILD_GUIDE.md','CHANGELOG.md','FIRST_POWER_CHECKLIST.md']:
        text=(root/name).read_text(encoding='utf-8-sig').replace('kicad/','Gramofon/')
        z.writestr(name,text)
    for path in files:z.write(path,'Gramofon/'+path.relative_to(out).as_posix())
    for path in (root/'scripts').glob('*.py'):z.write(path,'scripts/'+path.name)
with ZipFile(root/'Gramofon_Gerber_revA1.zip','w',ZIP_DEFLATED) as z:
    for path in (out/'fabrication').iterdir():z.write(path,path.name)
print('Delivery ZIPs created:',len(files),'project files')
