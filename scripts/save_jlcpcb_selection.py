from pathlib import Path
import csv
out=Path(__file__).resolve().parents[1]/'kicad'
codes={
 'C1':'C165495','C2 C5 C7 C8 C9 C10 C11 C14':'C49678',
 'C3':'C440198','C4':'C15850','C6 C13':'C371254','C12':'C165498',
 'C15':'C97687','C16':'C2835646','D1':'C8678','D2':'C2474','D3':'C2760888',
 'F1':'C960026','J1 J9':'C8465','J3 J5 J6':'C144395','J4':'C157972',
 'J7':'C144394','J8':'C158012','J10':'C55629813','Q1 Q2 Q3':'C7420353',
 'R1 R2 R3 R8 R9 R10':'C17513','R4 R5 R6 R14 R15':'C96346',
 'R7':'C17414','R11 R12':'C26010','R13':'C17969','R16':'C17674',
 'R17 R18':'C17477','R19':'C17408','U2':'C22371890'}
byref={r:code for refs,code in codes.items() for r in refs.split()}
with (out/'JLCPCB_BOM.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
for row in rows:
    cs={byref[r] for r in row['Designator'].split(',')};assert len(cs)==1
    row['LCSC Part #']=cs.pop()
    replacements={'C3':'10uF 50V X5R 10%','C4':'10uF 25V X5R 10%',
      'C13':'100uF 35V D6.3mm P2.5mm','C16':'10uF 50V D6.3mm P2.5mm',
      'J1':'WJ500V-5.08-2P','J9':'WJ500V-5.08-2P',
      'J3':'B4B-XH-A(LF)(SN)','J5':'B4B-XH-A(LF)(SN)','J6':'B4B-XH-A(LF)(SN)',
      'J4':'B8B-XH-A(LF)(SN)','J7':'B3B-XH-A(LF)(SN)','J8':'B2B-XH-A(LF)(SN)',
      'J10':'SH-PZ254V-1x6P','C15':'MKS2C031001A00KSSD 100nF 63V',
      'F1':'BSMD1812-200-30V'}
    if row['Designator'] in replacements:row['Comment']=replacements[row['Designator']]
with (out/'JLCPCB_BOM_selected.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
with (out/'JLCPCB_hand_solder.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['Reference','Part','Quantity per PCB','Reason'])
    w.writerow(['U1','Raspberry Pi Pico 2',1,'Socketed module; install after power checks'])
    w.writerow(['U1','Female header 1x20, pitch 2.54mm',2,'One PCB footprint represents two separate sockets'])
    w.writerow(['U3','DIP-8 socket, width 7.62mm',1,'Socketed TL072 requested'])
    w.writerow(['U3','TL072CP DIP-8',1,'Insert into socket after power checks'])
with (out/'JLCPCB_CPL.csv').open(encoding='utf-8-sig',newline='') as f:cpl=list(csv.DictReader(f))
for row in cpl:
    if row['Designator'] in ['Q1','Q2','Q3','D2']:row['Rotation']=str((float(row['Rotation'])+180)%360)
with (out/'JLCPCB_CPL_selected.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.DictWriter(f,fieldnames=cpl[0].keys());w.writeheader();w.writerows(cpl)
print('Saved confirmed JLCPCB choices:',len(byref),'placements,',len(rows),'BOM rows')
