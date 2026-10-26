"""Replace pin blocks for passive parts with the standard KiCad symbols."""
from pathlib import Path
import re,json,copy
out=Path(__file__).resolve().parents[1]/'kicad'
def parse(s):
    tokens=re.findall(r'"(?:\\.|[^"\\])*"|[()]|[^\s()]+',s); stack=[]; root=None
    for t in tokens:
        if t=='(':
            n=[]
            if stack:stack[-1].append(n)
            stack.append(n)
        elif t==')':
            root=stack.pop()
        else:stack[-1].append(t)
    return root
def dump(n):return '('+' '.join(dump(x) if isinstance(x,list) else x for x in n)+')'
def children(n,key):return [x for x in n if isinstance(x,list) and x and x[0]==key]
def child(n,key):return next(iter(children(n,key)),None)
def val(s):return json.loads(s) if s.startswith('"') else s
def pinloc(sym):
    loc={}
    for unit in children(sym,'symbol'):
        for pin in children(unit,'pin'):
            loc[val(child(pin,'number')[1])]=tuple(map(float,child(pin,'at')[1:3]))
    return loc
lib=parse(Path(r'C:\Program Files\KiCad\10.0\share\kicad\symbols\Device.kicad_sym').read_text(encoding='utf8'))
standards={val(s[1]):s for s in children(lib,'symbol')}
parts=json.loads((out/'connections.json').read_text(encoding='utf8'))
which={c['ref']:('Fuse' if c['ref']=='F1' else 'D_Zener' if c['ref']=='D3' else {'r':'R','c':'C','cp':'C_Polarized','d':'D_Schottky'}.get(c['kind'])) for c in parts}
newdefs={}
for file in out.glob('*.kicad_sch'):
    doc=parse(file.read_text(encoding='utf8')); ls=child(doc,'lib_symbols'); moved={}
    if not ls:continue
    olddefs={val(s[1]).split(':')[-1]:s for s in children(ls,'symbol')}
    for inst in children(doc,'symbol'):
        ref=val(child(inst,'lib_id')[1]).split(':')[-1]; name=which.get(ref)
        if not name:continue
        old=olddefs[ref]; new=copy.deepcopy(standards[name]); new[1]=json.dumps('Gramofon:'+ref)
        for unit in children(new,'symbol'):unit[1]=json.dumps(val(unit[1]).replace(name,ref,1))
        for prop in children(new,'property'):
            if val(prop[1])=='Reference':prop[2]=json.dumps(ref)
            if val(prop[1])=='Value':prop[2]=next(p[2] for p in children(inst,'property') if val(p[1])=='Value')
        ox,oy=map(float,child(inst,'at')[1:3]); oldpos=pinloc(old); newpos=pinloc(new)
        for number,(dx,dy) in oldpos.items():
            moved[(round(ox+dx,4),round(oy-dy,4))]=(round(ox+newpos[number][0],4),round(oy-newpos[number][1],4))
        ls[ls.index(old)]=new; newdefs[ref]=new
    for lab in children(doc,'global_label'):
        at=child(lab,'at'); key=tuple(round(float(v),4) for v in at[1:3])
        if key in moved:at[1:3]=[str(v) for v in moved[key]]
    file.write_text(dump(doc),encoding='utf8')
libpath=out/'Gramofon.kicad_sym'; custom=parse(libpath.read_text(encoding='utf8'))
for sym in children(custom,'symbol'):
    ref=val(sym[1])
    if ref in newdefs:
        new=copy.deepcopy(newdefs[ref]);new[1]=json.dumps(ref);custom[custom.index(sym)]=new
libpath.write_text(dump(custom),encoding='utf8')
print('Standard passive symbols applied without changing component IDs or connectivity.')
