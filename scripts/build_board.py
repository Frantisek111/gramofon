from pathlib import Path
import pcbnew as p
import uuid,json,csv,math

ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'kicad'; LIB=Path(r'C:\Program Files\KiCad\10.0\share\kicad\footprints')
OUT.mkdir(exist_ok=True); (OUT/'Gramofon.pretty').mkdir(exist_ok=True)
uid=lambda: str(uuid.uuid4())
rootid=uid(); sheets={n:uid() for n in ['Power','Controller','Driver_UI','Audio']}
parts=[]
R='Resistor_SMD:R_0805_2012Metric_Pad1.20x1.40mm_HandSolder'
C='Capacitor_SMD:C_0805_2012Metric_Pad1.18x1.45mm_HandSolder'
CP='Capacitor_THT:CP_Radial_D6.3mm_P2.50mm'
TERM='TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-2-5.08_1x02_P5.08mm_Horizontal'
def jst(n): return f'Connector_JST:JST_XH_B{n}B-XH-A_1x0{n}_P2.50mm_Vertical'
def add(ref,val,fp,nets,xy,section,kind='box',names=None,angle=0):
    if isinstance(nets,list): nets={str(i+1):n for i,n in enumerate(nets)}
    parts.append(dict(ref=ref,val=val,fp=fp,nets=nets,xy=xy,section=section,kind=kind,names=names or {},angle=angle,id=uid()))
def two(ref,val,n1,n2,xy,sec='Power',fp=None,kind=None,angle=0):
    kind=kind or ('r' if ref.startswith('R') else 'c')
    add(ref,val,fp or (R if kind=='r' else C),[n1,n2],xy,sec,kind,angle=angle)

# Power: intentionally distinct return nets meet only at NT1.
add('J1','12V INPUT',TERM,['VIN','PGND'],(56,94),'Power')
two('F1','PTC 2A / 30V','VIN','FUSED',(64,94),fp='Fuse:Fuse_1812_4532Metric_Pad1.30x3.40mm_HandSolder',kind='r',angle=90)
two('D3','SMBJ15A','FUSED','PGND',(65,102),fp='Diode_SMD:D_SMB',kind='d',angle=90)
two('D1','SS34','12V','FUSED',(71,94),fp='Diode_SMD:D_SMA',kind='d',angle=180)
two('C1','470u / 35V LOW ESR','12V','PGND',(80,96),fp='Capacitor_THT:CP_Radial_D10.0mm_P5.00mm',kind='cp')
two('C2','100n / 50V','12V','PGND',(80,104))
add('NT1','STAR AT C1','NetTie:NetTie-4_SMD_Pad2.0mm',['PGND','DGND','AGND','MGND'],(84,102),'Power')
add('U2','R-78E5.0-1.0','Gramofon:R78E_1A',['12V','DGND','5V'],(77,83),'Power',names={'1':'VIN','2':'GND','3':'VOUT'})
two('C3','10u / 35V','12V','DGND',(72,84))
two('C4','10u / 10V','5V','DGND',(85,84))
two('C5','100n / 25V','5V','DGND',(85,88))
two('D2','1N5819','VSYS','5V',(88,57),fp='Diode_THT:D_DO-41_SOD81_P7.62mm_Horizontal',kind='d',angle=270)
add('J9','AMP 12V',TERM,['12V','PGND'],(58,115),'Power')
add('J11','TB6600 POWER','Gramofon:Solder_2',['12V','MGND'],(57,72),'Power')
two('C6','100u / 35V','12V','MGND',(66,76),fp=CP,kind='cp')
two('C7','100n / 50V','12V','MGND',(65,81))

gp={0:1,1:2,2:4,3:5,4:6,5:7,6:9,7:10,8:11,9:12,10:14,11:15,12:16,13:17,14:19,15:20,16:21,17:22,18:24,19:25,20:26,21:27,22:29,26:31,27:32,28:34}
mapping={2:'STEP',3:'DIR',4:'DISABLE',8:'SDA',9:'SCL',10:'BTN1',11:'BTN2',12:'BTN3',13:'GP13',14:'GP14',15:'GP15',17:'LCD_CS',18:'LCD_SCK',19:'LCD_MOSI',20:'LCD_DC',21:'LCD_RST',22:'LCD_BL',26:'GP26'}
pn={str(i):None for i in range(1,41)}; names={str(v):f'GP{k}' for k,v in gp.items()}
for g,n in mapping.items(): pn[str(gp[g])]=n
for pin in [3,8,13,18,23,28,33,38]: pn[str(pin)]='DGND'; names[str(pin)]='GND'
pn['36']='3V3'; pn['39']='VSYS'; names.update({'36':'3V3_OUT','39':'VSYS','40':'VBUS','37':'3V3_EN','35':'ADC_VREF','30':'RUN'})
add('U1','Raspberry Pi Pico 2 / SOCKETS','Module:RaspberryPi_Pico_Common_THT',pn,(94,52),'Controller',names=names)
add('J10','EXPANSION','Connector_PinHeader_2.54mm:PinHeader_1x06_P2.54mm_Vertical',['3V3','DGND','GP13','GP14','GP15','GP26'],(116,93),'Controller',angle=90)

# Open collector outputs: no 5V is applied to Pico GPIOs.
add('J2','TB6600 CONTROL','Gramofon:Solder_6',['5V','PUL_N','5V','DIR_N','5V','ENA_N'],(57,58),'Driver_UI')
for i,(sig,coll,x) in enumerate([('STEP','PUL_N',65),('DIR','DIR_N',73),('DISABLE','ENA_N',81)],1):
    add(f'Q{i}','MMBT3904','Package_TO_SOT_SMD:SOT-23',[f'BASE{i}','DGND',coll],(x,65),'Driver_UI',names={'1':'B','2':'E','3':'C'})
    two(f'R{i}','1k',sig,f'BASE{i}',(x,70),'Driver_UI')
    two(f'R{i+3}','100k',f'BASE{i}','DGND',(x,74),'Driver_UI')
two('R7','10k','3V3','DISABLE',(87,72),'Driver_UI')
add('J3','AS5600',jst(4),['3V3','DGND','SDA','SCL'],(123,58),'Driver_UI')
add('J4','GC9A01 SPI',jst(8),['DGND','3V3','LCD_SCK','LCD_MOSI','LCD_CS','LCD_DC','LCD_RST','LCD_BL'],(123,70),'Driver_UI')
add('J5','BUTTONS',jst(4),['DGND','B1_RAW','B2_RAW','B3_RAW'],(131,88),'Driver_UI')
for i,x in enumerate([127,133,139],1):
    two(f'R{7+i}','1k',f'B{i}_RAW',f'BTN{i}',(x,96),'Driver_UI',angle=90)
    two(f'C{7+i}','100n / 25V',f'BTN{i}','DGND',(x,101),'Driver_UI',angle=90)
two('R11','3k3 / OMIT IF ON MODULE','3V3','SDA',(123,63),'Driver_UI')
two('R12','3k3 / OMIT IF ON MODULE','3V3','SCL',(133,63),'Driver_UI')
two('C11','100n / 25V','3V3','DGND',(122,80),'Driver_UI')

# Ceramic/crystal cartridge buffer, not an MM/MC RIAA stage.
two('R13','47R / 0.25W','12V','VA',(96,108),'Audio',fp='Resistor_SMD:R_1206_3216Metric_Pad1.30x1.75mm_HandSolder')
two('C12','220u / 25V','VA','AGND',(99,115),'Audio',fp='Capacitor_THT:CP_Radial_D8.0mm_P3.50mm',kind='cp')
two('R14','100k','VA','VBIAS',(106,110),'Audio')
two('R15','100k','VBIAS','AGND',(110,115),'Audio',angle=90)
two('C13','100u / 35V','VBIAS','AGND',(106,122),'Audio',fp=CP,kind='cp')
add('U3','TL072CP / DIP SOCKET','Package_DIP:DIP-8_W7.62mm_Socket_LongPads',['FOLLOW','FOLLOW','AUDIO_IN','AGND','VBIAS','UNUSED_FB','UNUSED_FB','VA'],(119,111),'Audio',names={'1':'OUT_A','2':'IN_A-','3':'IN_A+','4':'V-','5':'IN_B+','6':'IN_B-','7':'OUT_B','8':'V+'})
two('C14','100n / 25V','VA','AGND',(123,107),'Audio')
two('R16','4M7','AUDIO_IN','VBIAS',(115,116),'Audio',angle=90)
two('C15','100n FILM','MONO','AUDIO_IN',(137,116),'Audio',fp='Capacitor_THT:C_Rect_L7.2mm_W2.5mm_P5.00mm',angle=180)
two('R17','0R','L_HOT','MONO',(138,110),'Audio')
two('R18','0R','R_HOT','MONO',(144,110),'Audio')
add('J6','CERAMIC CARTRIDGE',jst(4),['L_HOT','AGND','R_HOT','AGND'],(135,123),'Audio')
two('C16','10u / 25V','FOLLOW','BUF_OUT',(119,104),'Audio',fp=CP,kind='cp',angle=180)
add('J7','VOLUME',jst(3),['BUF_OUT','WIPER','AGND'],(119,125),'Audio')
two('R19','100R','WIPER','AMP_IN',(96,123),'Audio')
add('J8','AMP SIGNAL',jst(2),['AMP_IN','AGND'],(86,123),'Audio')
for i,(net,x,y) in enumerate([('12V',74,104),('5V',85,80),('3V3',116,83),('PGND',79,109),('VBIAS',112,121),('BUF_OUT',116,104),('AGND',100,126)],1):
    add(f'TP{i}',net,'TestPoint:TestPoint_Pad_D2.0mm',[net],(x,y),'Power' if i<5 else 'Audio')

reposition={'J2':(59,59),'J11':(57,80),'C6':(65,85),'C7':(65,89),
 'F1':(68,92),'D3':(65,105),'C2':(78,104),'C3':(71,85),
 'C4':(85,88),'C5':(85,91),'TP2':(88,82),'TP5':(112,125),
 'TP6':(113,108),'J6':(133,123),'J10':(119,82)}
reposition.update({'F1':(69,100),'C7':(71,89),'C5':(89,88),'D2':(89,62),'TP3':(116,78),'C11':(127,80)})
reposition.update({'J11':(57,77),'C3':(72,87),'D3':(63,105),'J6':(131.7,123)})
reposition.update({'R4':(66,73)})
reposition.update({'C15':(109,117),'R16':(115,113.5),'R14':(105,106),'R15':(110,110)})
for c in parts:
    if c['ref'] in reposition:c['xy']=reposition[c['ref']]
    if c['ref']=='J10':c['angle']=0
    if c['ref'] in ['C15','R16','R15']:c['angle']=0

def custom_fp(name,pads,box):
    s=f'(footprint "{name}" (version 20241229) (generator pcbnew) (layer "F.Cu") (attr through_hole)\n'
    s+='(property "Reference" "REF**" (at 0 -3) (layer "F.SilkS") (effects (font (size 1 1) (thickness 0.15))))\n'
    s+='(property "Value" "'+name+'" (at 0 4) (layer "F.Fab") (effects (font (size 1 1) (thickness 0.15))))\n'
    for n,x,y,d,drill in pads:
        s+=f'(pad "{n}" thru_hole {"rect" if n==1 else "circle"} (at {x} {y}) (size {d} {d}) (drill {drill}) (layers "*.Cu" "*.Mask"))\n'
    x1,y1,x2,y2=box
    for layer,margin in [('F.SilkS',0),('F.CrtYd',0.5)]:
        s+=f'(fp_rect (start {x1-margin} {y1-margin}) (end {x2+margin} {y2+margin}) (stroke (width 0.12) (type solid)) (fill none) (layer "{layer}"))\n'
    (OUT/'Gramofon.pretty'/f'{name}.kicad_mod').write_text(s+')',encoding='utf8')
custom_fp('R78E_1A',[(i+1,i*2.54,0,1.8,1) for i in range(3)],[-3.26,-6.5,8.34,2])
for n in [2,6]: custom_fp(f'Solder_{n}',[(i+1,i*5.08,0,2.8,1.2) for i in range(n)],[-2,-2,(n-1)*5.08+2,2])

b=p.BOARD(); b.SetCopperLayerCount(2); b.GetDesignSettings().SetBoardThickness(p.FromMM(1.6))
nets={}
for name in sorted({n for c in parts for n in c['nets'].values() if n}):
    ni=p.NETINFO_ITEM(b,name); b.Add(ni); nets[name]=ni
def pt(x,y):return p.VECTOR2I(p.FromMM(x),p.FromMM(y))
for c in parts:
    lib,name=c['fp'].split(':'); path=OUT/'Gramofon.pretty' if lib=='Gramofon' else LIB/f'{lib}.pretty'
    f=p.FootprintLoad(str(path),name)
    if not f: raise RuntimeError(c['fp'])
    f.SetReference(c['ref']); f.SetValue(c['val']); f.SetFPID(p.LIB_ID(lib,name))
    f.SetPath(p.KIID_PATH('/'+rootid+'/'+sheets[c['section']]+'/'+c['id']))
    f.SetPosition(pt(*c['xy'])); f.SetOrientationDegrees(c['angle']); b.Add(f)
    f.Value().SetVisible(False); f.Reference().SetTextSize(pt(0.85,0.85)); f.Reference().SetTextThickness(p.FromMM(.13))
    for graphic in list(f.GraphicalItems()):
        if graphic.GetLayer()==p.F_SilkS:graphic.SetLayer(p.F_Fab)
    localname='Local_'+name
    f.SetFPID(p.LIB_ID('Gramofon',localname)); c['fp']='Gramofon:'+localname
    p.FootprintSave(str(OUT/'Gramofon.pretty'),f)
    if c['ref']=='C7':f.Reference().SetPosition(pt(71,91))
    if c['ref']=='C15':f.Reference().SetPosition(pt(110,119.3))
    if c['ref']=='C13':f.Reference().SetPosition(pt(105,126.8))
    for pad in f.Pads():
        n=c['nets'].get(pad.GetNumber())
        if n: pad.SetNet(nets[n])
    c['footprint']=f
for i,(x,y) in enumerate([(54,54),(146,54),(54,126),(146,126)],1):
    f=p.FootprintLoad(str(LIB/'MountingHole.pretty'),'MountingHole_3.2mm_M3'); f.SetPosition(pt(x,y)); f.SetReference(f'H{i}'); f.Value().SetVisible(False); b.Add(f)
    f.Reference().SetVisible(False)
for a,z in [((50,50),(150,50)),((150,50),(150,130)),((150,130),(50,130)),((50,130),(50,50))]:
    sh=p.PCB_SHAPE(); sh.SetShape(p.SHAPE_T_SEGMENT); sh.SetStart(pt(*a)); sh.SetEnd(pt(*z)); sh.SetLayer(p.Edge_Cuts); sh.SetWidth(p.FromMM(.05)); b.Add(sh)
def text(txt,x,y,size=1,layer=p.F_SilkS):
    t=p.PCB_TEXT(b); t.SetText(txt); t.SetPosition(pt(x,y)); t.SetTextSize(pt(size,size)); t.SetTextThickness(p.FromMM(.15)); t.SetLayer(layer); b.Add(t)
text('GRAMOFON / PICO 2',78,114,1)
text('TB6600 EXT / REV A',78,117,.85)
text('P+   P-   D+   D-   E+   E-',71.7,54.5,.8)
text('+12V  GND',59.5,81,.8)
text('CERAMIC INPUT',137,128,.8)
# Direct local follower feedback; remaining routes handled separately.
def direct(ref,a,z):
    f=next(c['footprint'] for c in parts if c['ref']==ref); pads={q.GetNumber():q for q in f.Pads()}
    tr=p.PCB_TRACK(b); tr.SetStart(pads[a].GetPosition()); tr.SetEnd(pads[z].GetPosition()); tr.SetLayer(p.B_Cu); tr.SetWidth(p.FromMM(.35)); tr.SetNet(pads[a].GetNet()); b.Add(tr)
direct('U3','1','2'); direct('U3','6','7')
# Grounded U-shaped guard around the sensitive input; open left for its signal.
for layer in [p.F_Cu,p.B_Cu]:
    vertices=[(117,114.81),(121,114.81),(121,117.35),(117,117.35),(117,118.62),(119,118.62)]
    for start,end in zip(vertices,vertices[1:]):
        tr=p.PCB_TRACK(b); tr.SetStart(pt(*start)); tr.SetEnd(pt(*end)); tr.SetLayer(layer); tr.SetWidth(p.FromMM(.25)); tr.SetNet(nets['AGND']); b.Add(tr)
via=p.PCB_VIA(b); via.SetPosition(pt(117,114.81)); via.SetWidth(p.FromMM(.6)); via.SetDrill(p.FromMM(.3)); via.SetViaType(p.VIATYPE_THROUGH); via.SetLayerPair(p.F_Cu,p.B_Cu); via.SetNet(nets['AGND']); b.Add(via)
p.SaveBoard(str(OUT/'Gramofon.kicad_pcb'),b)
(OUT/'fp-lib-table').write_text('(fp_lib_table (version 7) (lib (name "Gramofon")(type "KiCad")(uri "${KIPRJMOD}/Gramofon.pretty")(options "")(descr "Project footprints")))')

# Self-contained schematic symbols with named module pins; every net is explicit.
def q(s):return json.dumps(str(s),ensure_ascii=False)
def effects(size=1,extra=''):return f'(effects (font (size {size} {size})) {extra})'
def symbol_def(c):
    n=len(c['nets']); h=max(5.08,(n-1)*2.54/2+2.54); out=[]; loc={}
    # All pins at left: module/interface harness drawing with readable pin names.
    for i,k in enumerate(c['nets']):
        y=(n-1)*1.27-i*2.54; loc[k]=(-15.24,y)
        name=c['names'].get(k,k if c['kind'] not in ['d','cp'] else ({'1':'K','2':'A'} if c['kind']=='d' else {'1':'+','2':'-'}).get(k,k))
        out.append(f'(pin passive line (at -15.24 {y} 0) (length 5.08) (name {q(name)} {effects()}) (number {q(k)} {effects()}))')
    c['pinloc']=loc; c['height']=h
    return f'''(symbol "Gramofon:{c['ref']}" (pin_names (offset 0.5)) (in_bom yes) (on_board yes)
      (property "Reference" "{c['ref']}" (at 0 {h+2.54} 0) {effects()})
      (property "Value" {q(c['val'])} (at 0 {-h-2.54} 0) {effects()})
      (symbol "{c['ref']}_0_1" (rectangle (start -10.16 {h}) (end 10.16 {-h}) (stroke (width 0.254) (type default)) (fill (type background))))
      (symbol "{c['ref']}_1_1" {''.join(out)}))'''
defs={c['ref']:symbol_def(c) for c in parts}
header=lambda id,title: f'(kicad_sch (version 20250114) (generator "eeschema") (uuid {id}) (paper "A3") (title_block (title {q(title)}) (date "2026-10-26") (rev "A") (comment 1 "TB6600 external; ceramic cartridge buffer"))'
libfile='(kicad_symbol_lib (version 20250114) (generator "kicad_symbol_editor")'+''.join(s.replace('Gramofon:','',1) for s in defs.values())+')'
(OUT/'Gramofon.kicad_sym').write_text(libfile,encoding='utf8')
(OUT/'sym-lib-table').write_text('(sym_lib_table (version 7) (lib (name "Gramofon")(type "KiCad")(uri "${KIPRJMOD}/Gramofon.kicad_sym")(options "")(descr "Pin-explicit project symbols")))')
root=header(rootid,'GRAMOFON - Pico 2 / TB6600')+'(lib_symbols)'
for idx,(sec,sid) in enumerate(sheets.items()):
    cs=[c for c in parts if c['section']==sec]; s=header(uid(),f'GRAMOFON / {sec}')+'(lib_symbols '+''.join(defs[c['ref']] for c in cs)+')'
    x,y=70,35
    for c in cs:
        h=c['height']
        if y+2*h+12>253: x+=85; y=35
        x=round(x/1.27)*1.27; cy=round((y+h)/1.27)*1.27; y=cy+h+15
        if x>365: raise ValueError(('sheet overflow',sec,c['ref']))
        s+=f'''(symbol (lib_id "Gramofon:{c['ref']}") (at {x} {cy} 0) (unit 1) (in_bom yes) (on_board yes) (dnp no) (uuid {c['id']})
        (property "Reference" "{c['ref']}" (at {x} {cy-h-3} 0) {effects()})
        (property "Value" {q(c['val'])} (at {x} {cy+h+3} 0) {effects(.95)})
        (property "Footprint" {q(c['fp'])} (at {x} {cy} 0) {effects(1,'hide')})
        (instances (project "Gramofon" (path "/{rootid}/{sid}" (reference "{c['ref']}") (unit 1)))))'''
        for pin,net in c['nets'].items():
            dx,dy=c['pinloc'][pin]; px,py=x+dx,cy-dy
            if net:
                s+=f'(global_label {q(net)} (shape bidirectional) (at {px} {py} 0) {effects(.95,"(justify right)")} (uuid {uid()}) (property "Intersheetrefs" "${{INTERSHEET_REFS}}" (at {px} {py} 0) {effects(1,"hide")}))'
            else:s+=f'(no_connect (at {px} {py}) (uuid {uid()}))'
    s+=')'; (OUT/f'{sec}.kicad_sch').write_text(s,encoding='utf8')
    yy=45+idx*45
    root+=f'''(sheet (at 50 {yy}) (size 80 25) (stroke (width 0.1524) (type solid)) (fill (color 0 0 0 0)) (uuid {sid})
    (property "Sheetname" "{sec}" (at 50 {yy-1} 0) {effects(1.5,'(justify left bottom)')})
    (property "Sheetfile" "{sec}.kicad_sch" (at 50 {yy+26} 0) {effects(1,'(justify left top)')})
    (instances (project "Gramofon" (path "/{rootid}" (page "{idx+2}")))))'''
root+='(sheet_instances (path "/" (page "1"))))'; (OUT/'Gramofon.kicad_sch').write_text(root,encoding='utf8')
classes=[dict(name='Default',clearance=.25,track_width=.35,via_diameter=.7,via_drill=.35,microvia_diameter=.3,microvia_drill=.1,diff_pair_width=.25,diff_pair_gap=.25,diff_pair_via_gap=.25),dict(name='Power',clearance=.3,track_width=1.2,via_diameter=1,via_drill=.5,microvia_diameter=.3,microvia_drill=.1,diff_pair_width=.25,diff_pair_gap=.25,diff_pair_via_gap=.25)]
project={'meta':{'filename':'Gramofon.kicad_pro','version':1},'net_settings':{'classes':classes,'netclass_assignments':{n:'Power' for n in ['VIN','FUSED','12V','PGND','MGND']},'netclass_patterns':[{'netclass':'Power','pattern':n} for n in ['VIN','FUSED','12V','PGND','MGND']]},'board':{'design_settings':{'rules':{'min_clearance':.2,'min_track_width':.25,'min_via_diameter':.6,'min_through_hole_diameter':.3,'min_hole_clearance':.25}}}}
(OUT/'Gramofon.kicad_pro').write_text(json.dumps(project,indent=2))
with (OUT/'BOM.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f); w.writerow(['Reference','Value','Footprint','Section']); w.writerows([c['ref'],c['val'],c['fp'],c['section']] for c in parts)
(OUT/'connections.json').write_text(json.dumps([{k:v for k,v in c.items() if k not in ['footprint','pinloc']} for c in parts],indent=2),encoding='utf8')
print(f'Created {len(parts)} components, {len(nets)} nets, four schematic sheets')
