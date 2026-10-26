from pathlib import Path
import pcbnew as p
from collections import Counter
root=Path(__file__).resolve().parents[1]; out=root/'kicad'
b=p.LoadBoard(str(out/'Gramofon.kicad_pcb'))
assert p.ImportSpecctraSES(b,str(out/'Gramofon.ses'))
def pt(x,y):return p.VECTOR2I(p.FromMM(x),p.FromMM(y))
def zone(net,points,layer):
    z=p.ZONE(b); z.SetLayer(layer); z.SetNet(b.FindNet(net)); z.SetLocalClearance(p.FromMM(.4)); z.SetThermalReliefGap(p.FromMM(.3)); z.SetThermalReliefSpokeWidth(p.FromMM(.4)); z.SetMinThickness(p.FromMM(.25))
    z.SetPadConnection(p.ZONE_CONNECTION_THERMAL); z.SetIslandRemovalMode(0)
    ol=z.Outline(); ol.NewOutline()
    for x,y in points:ol.Append(int(p.FromMM(x)),int(p.FromMM(y)))
    b.Add(z)
for layer in [p.F_Cu,p.B_Cu]:
    zone('DGND',[(89,50.6),(149.4,50.6),(149.4,102.5),(89,102.5)],layer)
    zone('DGND',[(50.6,50.6),(88.4,50.6),(88.4,74.5),(50.6,74.5)],layer)
    zone('AGND',[(90,103.2),(149.4,103.2),(149.4,129.4),(90,129.4)],layer)
p.ZONE_FILLER(b).Fill(b.Zones())
p.SaveBoard(str(out/'Gramofon.kicad_pcb'),b)
print('Tracks/vias:',len(list(b.GetTracks())))
print('Widths mm:',Counter(round(p.ToMM(t.GetWidth()),3) for t in b.GetTracks() if not isinstance(t,p.PCB_VIA)))
