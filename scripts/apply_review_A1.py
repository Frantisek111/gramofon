"""Apply review changes to revision A once, without rerouting existing copper."""
from pathlib import Path
import re,json,copy,uuid,csv,shutil
import pcbnew as p
root=Path(__file__).resolve().parents[1]; out=root/'kicad'
backup=root/'.tools/review-before-A1'
if backup.exists(): raise SystemExit('Backup exists: review patch already started; do not reapply blindly.')
shutil.copytree(out,backup)
def parse(s):
 stack=[]; result=None
 for t in re.findall(r'"(?:\\.|[^"\\])*"|[()]|[^\s()]+',s):
  if t=='(':
   n=[]
   if stack:stack[-1].append(n)
   stack.append(n)
  elif t==')':result=stack.pop()
  else:stack[-1].append(t)
 return result
def dump(n):return '('+' '.join(dump(x) if isinstance(x,list) else x for x in n)+')'
def children(n,k):return [x for x in n if isinstance(x,list) and x and x[0]==k]
def child(n,k):return next(iter(children(n,k)),None)
def val(s):return json.loads(s) if s.startswith('"') else s
def q(s):return json.dumps(s)
def replace_tokens(n,old,new):
 for i,x in enumerate(n):
  if isinstance(x,list):replace_tokens(x,old,new)
  elif x.startswith('"'):n[i]=q(val(x).replace(old,new))
def fresh(n):
 for x in n:
  if isinstance(x,list):
   if x and x[0]=='uuid':x[1]=str(uuid.uuid4())
   else:fresh(x)
def shift(n,dy):
 for x in n:
  if isinstance(x,list):
   if x and x[0]=='at':x[2]=str(float(x[2])+dy)
   else:shift(x,dy)
def note(text,x,y):
 return parse('(text '+q(text)+' (at '+str(x)+' '+str(y)+' 0) (effects (font (size 1.1 1.1)) (justify left)) (uuid '+str(uuid.uuid4())+'))')
# Schematic and library rating, titles, and TP7.
for file in list(out.glob('*.kicad_sch'))+[out/'Gramofon.kicad_sym']:
 text=file.read_text(encoding='utf-8-sig').replace('100u / 16V','100u / 35V')
 text=text.replace('(rev "A")','(rev "A.1")')
 file.write_text(text,encoding='utf8')
doc=parse((out/'Audio.kicad_sch').read_text(encoding='utf8'))
lib=child(doc,'lib_symbols')
old=next(x for x in children(lib,'symbol') if val(x[1])=='Gramofon:TP6')
new=copy.deepcopy(old);replace_tokens(new,'TP6','TP7');replace_tokens(new,'BUF_OUT','AGND');lib.append(new)
inst=next(x for x in children(doc,'symbol') if val(child(x,'lib_id')[1])=='Gramofon:TP6')
newinst=copy.deepcopy(inst);fresh(newinst);replace_tokens(newinst,'TP6','TP7');replace_tokens(newinst,'BUF_OUT','AGND');shift(newinst,25.4);doc.append(newinst)
tp7uuid=child(newinst,'uuid')[1]
lab=next(x for x in children(doc,'global_label') if val(x[1])=='BUF_OUT' and abs(float(child(x,'at')[1])-224.79)<.01)
newlab=copy.deepcopy(lab);fresh(newlab);replace_tokens(newlab,'BUF_OUT','AGND');shift(newlab,25.4);doc.append(newlab)
doc.append(note('TP7: AGND scope reference. TP5: VBIAS.\nC13 fitted: 100 uF / 35 V (25 V minimum).\nR14 || R15 = 50 kohm; bias time constant ~5 s.\nKeep amplifier off/muted until VBIAS settles.\nJ9 is not sequenced: switch/mute amplifier externally.',220,120))
(out/'Audio.kicad_sch').write_text(dump(doc),encoding='utf8')
sym=parse((out/'Gramofon.kicad_sym').read_text(encoding='utf8'))
sym7=copy.deepcopy(new);sym7[1]=q('TP7');sym.append(sym7)
(out/'Gramofon.kicad_sym').write_text(dump(sym),encoding='utf8')
driver=parse((out/'Driver_UI.kicad_sch').read_text(encoding='utf8'))
driver.append(note('AS5600 breakout: verify DIR is strapped to GND or its supply.\nNever leave DIR floating. J3 carries power and I2C only.\nEncoder DIR is separate from the TB6600 DIR signal.',220,260))
(out/'Driver_UI.kicad_sch').write_text(dump(driver),encoding='utf8')
# Finished board; add a ground pad in the existing AGND zone.
b=p.LoadBoard(str(out/'Gramofon.kicad_pcb'))
assert not any(f.GetReference()=='TP7' for f in b.GetFootprints())
for f in b.GetFootprints():
 if f.GetReference()=='C13':f.SetValue('100u / 35V')
tp=p.FootprintLoad(str(out/'Gramofon.pretty'),'Local_TestPoint_Pad_D2.0mm')
tp.SetReference('TP7');tp.SetValue('AGND')
tp.SetPosition(p.VECTOR2I(p.FromMM(100),p.FromMM(126)))
base=next(f for f in b.GetFootprints() if f.GetReference()=='TP6')
path=base.GetPath().AsString().rsplit('/',1)[0]+'/'+tp7uuid
tp.SetPath(p.KIID_PATH(path))
tp.Reference().SetPosition(p.VECTOR2I(p.FromMM(100),p.FromMM(128.2)))
tp.Reference().SetTextSize(p.VECTOR2I(p.FromMM(.8),p.FromMM(.8)))
tp.Reference().SetTextThickness(p.FromMM(.12))
tp.Value().SetVisible(False)
for pad in tp.Pads():
 pad.SetNet(b.FindNet('AGND'));pad.SetLocalZoneConnection(p.ZONE_CONNECTION_FULL)
b.Add(tp)
label=p.PCB_TEXT(b);label.SetText('AGND');label.SetPosition(p.VECTOR2I(p.FromMM(100),p.FromMM(123.8)));label.SetLayer(p.F_SilkS);label.SetTextSize(p.VECTOR2I(p.FromMM(.8),p.FromMM(.8)));label.SetTextThickness(p.FromMM(.12));b.Add(label)
for d in b.GetDrawings():
 if isinstance(d,p.PCB_TEXT) and d.GetText()=='TB6600 EXT / REV A':d.SetText('TB6600 EXT / REV A.1')
b.GetTitleBlock().SetRevision('A.1')
p.ZONE_FILLER(b).Fill(b.Zones())
p.SaveBoard(str(out/'Gramofon.kicad_pcb'),b)
# Specification and reproducibility inputs.
parts=json.loads((out/'connections.json').read_text(encoding='utf8'))
for c in parts:
 if c['ref']=='C13':c['val']='100u / 35V'
base=copy.deepcopy(next(c for c in parts if c['ref']=='TP6'))
base.update(ref='TP7',val='AGND',nets=['AGND'],xy=[100,126],id=tp7uuid)
parts.append(base)
(out/'connections.json').write_text(json.dumps(parts,indent=2),encoding='utf8')
with (out/'BOM.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
for row in rows:
 if row['Reference']=='C13':row['Value']='100u / 35V'
base=copy.deepcopy(next(x for x in rows if x['Reference']=='TP6'));base['Reference']='TP7';base['Value']='AGND';rows.append(base)
with (out/'BOM.csv').open('w',encoding='utf8',newline='') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
path=root/'scripts/build_board.py';text=path.read_text(encoding='utf8').replace("'100u / 16V'","'100u / 35V'")
text=text.replace("('BUF_OUT',116,104)","('BUF_OUT',116,104),('AGND',100,126)")
path.write_text(text,encoding='utf8')
print('A.1 changes saved; TP7 AGND at (100,126). Run ERC/DRC before publishing.')


